import csv
import json
import math
import os
from datetime import datetime
from typing import Any, Dict, List, Optional, Tuple
from collections import deque

import config


# ─────────────────────────────────────────────────────────────────────────────
# SGDPredictor：两阶段在线学习预测器
#
# 原理：
#   将所有分类特征编码为数值向量，使用随机梯度下降（带 L2 正则）做线性回归。
#   每次反馈调用 partial_fit()，仅用这一条新数据增量更新参数，无需保存历史集。
#
# 三阶段融合策略（blend_alpha = SGD 权重占比）：
#   冷启动  < 20 条反馈 → alpha=0.0  纯规则兜底
#   成长期  20~100 条   → alpha 线性从 0→0.7
#   成熟期  > 100 条    → alpha=0.7  SGD 为主，规则为辅（防极端漂移）
#
# 特征向量（9维）：
#   fruit_eff_base, season_f, terrain_f, skill_f, weather_eff_f,
#   urgency_cost_f, weather_cost_f, requested_weight_norm, feedback_count_log
# ─────────────────────────────────────────────────────────────────────────────
class SGDPredictor:
    # 特征维度名（与 _encode 方法保持一致）
    FEATURE_NAMES = [
        "fruit_eff_base", "season_f", "terrain_f", "skill_f",
        "weather_eff_f", "urgency_cost_f", "weather_cost_f",
        "requested_weight_norm", "feedback_count_log",
    ]
    N_FEATURES = len(FEATURE_NAMES)

    # SGD 超参
    LEARNING_RATE = 0.01   # 学习率
    L2_REG = 0.001          # L2 正则系数（防过拟合）
    MIN_SAMPLES_START = 20  # 开始混入 SGD 的最小样本数
    MIN_SAMPLES_FULL = 100  # SGD 全速运行的样本数
    MAX_ALPHA = 0.70        # SGD 最大权重占比（保留 30% 规则兜底）

    def __init__(self):
        # 线性模型参数：w（权重向量）和 b（偏置）
        self.w: List[float] = [0.0] * self.N_FEATURES
        self.b: float = 0.0
        self.feedback_count: int = 0
        # 训练集上的 MAE 滑动均值（用于置信度估计）
        self.running_mae: float = 0.0
        self.mae_alpha: float = 0.1  # 滑动平均系数

    # ── 编码 ────────────────────────────────────────────────────────────────
    def _encode(self, feature_row: Dict[str, Any]) -> List[float]:
        """将特征字典转换为 9 维浮点向量。所有值已归一化到合理量级。"""
        from app.services.prediction_algorithm import PredictionAlgorithm as PA
        fruit_type = str(feature_row.get("fruit_type", "orange"))
        season = str(feature_row.get("season", "autumn"))
        terrain = str(feature_row.get("terrain_type", "plain"))
        skill = str(feature_row.get("worker_skill_level", "medium"))
        weather = str(feature_row.get("weather_condition", "sunny")).lower()
        urgency = str(feature_row.get("urgency", "normal"))
        req_w = float(feature_row.get("requested_weight", 0.0))

        # 每维独立编码，量纲统一到 [0.5, 2.0] 附近
        fruit_base_eff = PA.FRUIT_BASE.get(fruit_type, {"efficiency": 40.0})["efficiency"]
        return [
            fruit_base_eff / 50.0,                                  # 水果基础效率（归一化）
            PA.SEASON_FACTOR.get(season, 1.0),                      # 季节因子
            PA.TERRAIN_FACTOR.get(terrain, 1.0),                    # 地形因子
            PA.SKILL_FACTOR.get(skill, 1.0),                        # 技能因子
            PA.WEATHER_EFFICIENCY_FACTOR.get(weather, 1.0),         # 天气效率因子
            PA.URGENCY_COST_FACTOR.get(urgency, 1.0),               # 紧急成本因子
            PA.WEATHER_COST_FACTOR.get(weather, 1.0),               # 天气成本因子
            min(req_w / 5000.0, 4.0),                               # 请求重量（归一化）
            math.log1p(self.feedback_count) / 5.0,                  # 经验量（对数）
        ]

    # ── 预测 ────────────────────────────────────────────────────────────────
    def predict_efficiency(self, feature_row: Dict[str, Any]) -> Optional[float]:
        """
        返回 SGD 预测的采摘效率（kg/人/天）。
        未达到冷启动阈值时返回 None，由调用方决定是否使用。
        """
        if self.feedback_count < self.MIN_SAMPLES_START:
            return None
        x = self._encode(feature_row)
        raw = self.b + sum(wi * xi for wi, xi in zip(self.w, x))
        # 效率物理下界 5，上界 200
        return max(5.0, min(raw, 200.0))

    def blend_alpha(self) -> float:
        """根据已有反馈量计算 SGD 权重占比（0→MAX_ALPHA 线性增长）"""
        if self.feedback_count < self.MIN_SAMPLES_START:
            return 0.0
        if self.feedback_count >= self.MIN_SAMPLES_FULL:
            return self.MAX_ALPHA
        ratio = (self.feedback_count - self.MIN_SAMPLES_START) / (
            self.MIN_SAMPLES_FULL - self.MIN_SAMPLES_START
        )
        return self.MAX_ALPHA * ratio

    # ── 在线学习 ─────────────────────────────────────────────────────────────
    def partial_fit(self, feature_row: Dict[str, Any], actual_efficiency: float):
        """
        用一条真实反馈增量更新模型（SGD + L2 正则）。
        actual_efficiency = actual_weight / (actual_workers * actual_work_days)
        """
        x = self._encode(feature_row)
        y_pred = self.b + sum(wi * xi for wi, xi in zip(self.w, x))
        error = y_pred - actual_efficiency  # 残差

        # 梯度下降更新（MSE loss + L2 reg）
        self.b -= self.LEARNING_RATE * error
        for i in range(self.N_FEATURES):
            self.w[i] -= self.LEARNING_RATE * (error * x[i] + self.L2_REG * self.w[i])

        self.feedback_count += 1

        # 滑动 MAE（用于置信区间）
        abs_err = abs(actual_efficiency - y_pred)
        self.running_mae = (
            (1 - self.mae_alpha) * self.running_mae + self.mae_alpha * abs_err
        )

    # ── 序列化 ───────────────────────────────────────────────────────────────
    def to_dict(self) -> Dict[str, Any]:
        return {
            "w": self.w,
            "b": self.b,
            "feedback_count": self.feedback_count,
            "running_mae": self.running_mae,
        }

    @classmethod
    def from_dict(cls, d: Dict[str, Any]) -> "SGDPredictor":
        obj = cls()
        obj.w = list(d.get("w", [0.0] * cls.N_FEATURES))
        obj.b = float(d.get("b", 0.0))
        obj.feedback_count = int(d.get("feedback_count", 0))
        obj.running_mae = float(d.get("running_mae", 0.0))
        # 兼容旧模型参数长度不一致
        if len(obj.w) != cls.N_FEATURES:
            obj.w = [0.0] * cls.N_FEATURES
        return obj


class EnsembleClassifier:
    """单个分类器模型，带有动态权重"""
    
    def __init__(self, classifier_id: str, base_params: Dict[str, Any]):
        self.classifier_id = classifier_id
        self.base_params = base_params
        self.weight = 1.0  # 初始权重
        self.accuracy = 0.5  # 初始准确率
        self.error_count = 0
        self.correct_count = 0
        self.total_predictions = 0
        self.created_at = datetime.now()
    
    def predict(self, feature_row: Dict[str, Any]) -> float:
        """使用该分类器进行预测"""
        # 这里使用基础启发式规则
        return self._heuristic_predict(feature_row)
    
    def _heuristic_predict(self, feature_row: Dict[str, Any]) -> float:
        """基础启发式预测"""
        fruit_type = feature_row.get("fruit_type", "apple")
        season = feature_row.get("season", "autumn")
        terrain_type = feature_row.get("terrain_type", "plain")
        worker_skill_level = feature_row.get("worker_skill_level", "medium")
        
        base_efficiency = (
            PredictionAlgorithm.FRUIT_BASE.get(fruit_type, {"efficiency": 40.0})["efficiency"]
            * PredictionAlgorithm.SEASON_FACTOR.get(season, 1.0)
            * PredictionAlgorithm.TERRAIN_FACTOR.get(terrain_type, 1.0)
            * PredictionAlgorithm.SKILL_FACTOR.get(worker_skill_level, 1.0)
        )
        return max(base_efficiency, 5.0)
    
    def update_weight(self, is_correct: bool, error_magnitude: float = 0.0):
        """根据预测结果更新权重（DWM思想）"""
        self.total_predictions += 1
        
        if is_correct:
            self.correct_count += 1
            # 预测正确，增加权重
            self.weight = min(self.weight * 1.05, 2.0)
        else:
            self.error_count += 1
            # 预测错误，削弱权重
            decay_factor = max(0.85, 1.0 - error_magnitude * 0.1)
            self.weight = max(self.weight * decay_factor, 0.1)
        
        # 更新准确率
        if self.total_predictions > 0:
            self.accuracy = self.correct_count / self.total_predictions
    
    def should_retire(self) -> bool:
        """判断该分类器是否应该被淘汰"""
        # 如果准确率太低且预测次数足够多，应该淘汰
        if self.total_predictions >= 50 and self.accuracy < 0.4:
            return True
        # 如果权重过低，也应该淘汰
        if self.weight < 0.15:
            return True
        return False


class PredictionAlgorithm:
    FRUIT_BASE = {
        "apple": {"efficiency": 52.0, "cost": 2.4, "loss_rate": 0.045},
        "pear": {"efficiency": 48.0, "cost": 2.2, "loss_rate": 0.05},
        "grape": {"efficiency": 36.0, "cost": 3.2, "loss_rate": 0.065},
        "orange": {"efficiency": 42.0, "cost": 2.8, "loss_rate": 0.055},
        "strawberry": {"efficiency": 24.0, "cost": 4.4, "loss_rate": 0.09},
    }
    ORANGE_SIZE_PACKOUT = {
        "small": 0.92,
        "medium": 0.84,
        "large": 0.74,
    }
    SEASON_FACTOR = {"spring": 0.96, "summer": 0.88, "autumn": 1.1, "winter": 0.82}
    TERRAIN_FACTOR = {"plain": 1.0, "hilly": 0.82, "mountain": 0.66}
    SKILL_FACTOR = {"low": 0.78, "medium": 1.0, "high": 1.18}
    URGENCY_COST_FACTOR = {"low": 0.95, "normal": 1.0, "high": 1.12, "urgent": 1.22}
    URGENCY_DAY_FACTOR = {"low": 1.15, "normal": 1.0, "high": 0.86, "urgent": 0.72}
    # 天气对采摘效率的影响因子（晴天=基准1.0）
    WEATHER_EFFICIENCY_FACTOR = {
        "sunny": 1.0,
        "cloudy": 0.96,
        "rainy": 0.72,
        "foggy": 0.84,
        "stormy": 0.50,
    }
    # 天气对成本的影响因子（晴天=基准1.0，恶劣天气人工&物料成本上升）
    WEATHER_COST_FACTOR = {
        "sunny": 1.0,
        "cloudy": 1.02,
        "rainy": 1.14,
        "foggy": 1.07,
        "stormy": 1.30,
    }
    # 天气对损耗率的调整（加法，百分点）
    WEATHER_LOSS_DELTA = {
        "sunny": 0.0,
        "cloudy": 0.003,
        "rainy": 0.018,
        "foggy": 0.008,
        "stormy": 0.035,
    }

    def __init__(self):
        self.models_dir = config.MODEL_DIR
        os.makedirs(self.models_dir, exist_ok=True)
        self.active_model_path = os.path.join(self.models_dir, "active_model.json")
        self.sgd_model_path = os.path.join(self.models_dir, "sgd_model.json")
        self.active_model: Optional[Dict[str, Any]] = None

        # ── SGD 在线预测器 ──────────────────────────────────────────────────
        self.sgd: SGDPredictor = SGDPredictor()

        # 集成学习相关（保留原有 DWM 逻辑作为辅助）
        self.ensemble_classifiers: List[EnsembleClassifier] = []
        self.max_ensemble_size = 5
        self.prediction_history = deque(maxlen=1000)
        self.concept_drift_threshold = 0.15

        # 统计概念漂移检测器（KS + 卡方 + Mann-Whitney 集成检验）
        from app.services.enhanced_drift_detector import ConceptDriftDetector
        self.drift_detector = ConceptDriftDetector(window_size=100, significance_level=0.05)
        self._drift_cooldown: int = 0       # 漂移响应冷却计数，防止同一事件重复触发
        self._last_drift_result: dict = {}  # 缓存最近一次漂移检测结果，供 predict() 摘要使用

        self.load_models()
        self._initialize_ensemble()

    def _initialize_ensemble(self):
        """初始化集成分类器"""
        for i in range(3):
            classifier = EnsembleClassifier(
                classifier_id=f"classifier_{i}",
                base_params={"variant": i}
            )
            self.ensemble_classifiers.append(classifier)

    def load_models(self):
        if os.path.exists(self.active_model_path):
            with open(self.active_model_path, "r", encoding="utf-8") as fh:
                self.active_model = json.load(fh)
        # 加载 SGD 模型参数
        if os.path.exists(self.sgd_model_path):
            try:
                with open(self.sgd_model_path, "r", encoding="utf-8") as fh:
                    self.sgd = SGDPredictor.from_dict(json.load(fh))
            except Exception:
                self.sgd = SGDPredictor()

    def _save_sgd_model(self):
        """将 SGD 参数持久化到磁盘（每次 partial_fit 后调用）"""
        try:
            with open(self.sgd_model_path, "w", encoding="utf-8") as fh:
                json.dump(self.sgd.to_dict(), fh, ensure_ascii=False)
        except Exception:
            pass  # 持久化失败不影响主流程

    def predict(self, **kwargs) -> Dict[str, Any]:
        mode = kwargs.get("mode")
        fruit_type = kwargs.get("fruit_type")
        season = kwargs.get("season") or "autumn"
        terrain_type = kwargs.get("terrain_type") or "plain"
        worker_skill_level = kwargs.get("worker_skill_level") or "medium"
        urgency = kwargs.get("urgency") or "normal"
        weather_condition = str(kwargs.get("weather_condition") or "sunny").lower()
        target_weight = kwargs.get("target_weight")
        budget = kwargs.get("budget")
        size_demands = kwargs.get("size_demands") or kwargs.get("fruit_demands") or []

        if mode == "target":
            requested_weight = float(target_weight)
        elif mode == "budget":
            requested_weight = None
        elif mode == "demand":
            requested_weight = float(sum(item["weight"] for item in size_demands))
        else:
            raise ValueError(f"Unknown prediction mode: {mode}")

        feature_row = {
            "fruit_type": fruit_type,
            "season": season,
            "terrain_type": terrain_type,
            "worker_skill_level": worker_skill_level,
            "urgency": urgency,
            "weather_condition": weather_condition,
            "requested_weight": requested_weight or 0.0,
        }

        # 使用集成学习进行预测
        ensemble_efficiency = self._ensemble_predict(feature_row)
        efficiency, cost_per_kg, loss_rate, model_weight = self._estimate_core_metrics(feature_row, ensemble_efficiency)

        demand_breakdown = None
        if mode == "target":
            actual_harvest_weight = round(float(target_weight) / max(1e-6, 1 - loss_rate), 2)
            total_cost = round(actual_harvest_weight * cost_per_kg, 2)
        elif mode == "budget":
            total_cost = round(float(budget), 2)
            actual_harvest_weight = round(total_cost / max(cost_per_kg, 0.01), 2)
        else:
            actual_harvest_weight, demand_breakdown = self._estimate_demand_harvest_weight(
                fruit_type=fruit_type,
                size_demands=size_demands,
                default_loss_rate=loss_rate,
            )
            total_cost = round(actual_harvest_weight * cost_per_kg, 2)

        work_days = self._estimate_work_days(actual_harvest_weight, urgency, terrain_type)
        predicted_daily_workers = max(1, math.ceil(actual_harvest_weight / max(efficiency * work_days, 1)))
        predicted_workers = predicted_daily_workers * work_days

        labor_ratio = min(0.78, max(0.58, 0.64 + (1 - self.TERRAIN_FACTOR.get(terrain_type, 1.0)) * 0.2))
        transport_ratio = min(0.18, 0.08 + (1 - self.TERRAIN_FACTOR.get(terrain_type, 1.0)) * 0.08)
        material_ratio = max(0.08, 1 - labor_ratio - transport_ratio)
        labor_cost = round(total_cost * labor_ratio, 2)
        material_cost = round(total_cost * material_ratio, 2)
        transport_cost = round(total_cost * transport_ratio, 2)

        worker_breakdown = self._worker_breakdown(predicted_daily_workers)
        fruit_breakdown = self._fruit_breakdown(
            mode,
            fruit_type,
            actual_harvest_weight,
            size_demands,
            demand_breakdown,
        )
        confidence_lower, confidence_upper = self._confidence_band(
            actual_harvest_weight, model_weight, terrain_type, urgency
        )

        # 检测概念漂移
        drift_detected = self._detect_concept_drift()

        algorithm_summary = {
            "base_efficiency": round(self._base_efficiency(fruit_type, season, terrain_type, worker_skill_level), 2),
            "base_cost_per_kg": round(self._base_cost_per_kg(fruit_type, season, urgency), 2),
            "adaptive_efficiency": round(efficiency, 2),
            "adaptive_cost_per_kg": round(cost_per_kg, 2),
            "loss_rate": round(loss_rate, 4),
            "model_weight": round(model_weight, 4),
            "ensemble_size": len(self.ensemble_classifiers),
            "drift_detected": drift_detected,
            "drift_type": str(self._last_drift_result.get("drift_type", "no_drift")),
            "drift_vote_count": int(self._last_drift_result.get("vote_count", 0)),
            "weather_condition": weather_condition,
            "weather_efficiency_factor": self.WEATHER_EFFICIENCY_FACTOR.get(weather_condition, 1.0),
            "demand_dimension": "orange_size" if mode == "demand" and fruit_type == "orange" else "fruit_type",
            # SGD 在线学习状态
            "sgd_feedback_count": self.sgd.feedback_count,
            "sgd_blend_alpha": round(self.sgd.blend_alpha(), 3),
            "sgd_stage": (
                "冷启动（规则兜底）" if self.sgd.feedback_count < SGDPredictor.MIN_SAMPLES_START
                else "成长期（SGD逐步接管）" if self.sgd.feedback_count < SGDPredictor.MIN_SAMPLES_FULL
                else "成熟期（SGD主导）"
            ),
            "sgd_running_mae": round(self.sgd.running_mae, 3),
            "strategy": "SGD online learning + rule fallback (two-stage adaptive)",
        }

        return {
            "predicted_harvest_weight": actual_harvest_weight,
            "predicted_harvest_count": max(1, int(round(actual_harvest_weight))),
            "predicted_workers": predicted_workers,
            "predicted_work_days": float(work_days),
            "predicted_daily_workers": predicted_daily_workers,
            "total_cost": total_cost,
            "labor_cost": labor_cost,
            "material_cost": material_cost,
            "transport_cost": transport_cost,
            "worker_breakdown_json": json.dumps(worker_breakdown, ensure_ascii=False),
            "cost_breakdown_json": json.dumps(
                {
                    "labor_cost": labor_cost,
                    "material_cost": material_cost,
                    "transport_cost": transport_cost,
                },
                ensure_ascii=False,
            ),
            "fruit_breakdown_json": json.dumps(fruit_breakdown, ensure_ascii=False),
            "confidence_lower": confidence_lower,
            "confidence_upper": confidence_upper,
            "algorithm_summary_json": json.dumps(algorithm_summary, ensure_ascii=False),
        }

    def train_model(
        self, data_source: str, hyper_params: Dict[str, Any], model_type: str, history_data=None
    ) -> Dict[str, Any]:
        import random
        train_start_time = datetime.now()
        rows = self._load_training_rows(data_source=data_source, history_data=history_data)
        if len(rows) < 3:
            raise ValueError("训练数据不足，至少需要 3 条记录")

        # 随机打乱后按 8:2 划分，保证每次训练结果不同
        shuffled = rows[:]
        random.shuffle(shuffled)
        split_idx = max(2, int(len(shuffled) * 0.8))
        train_rows = shuffled[:split_idx]
        test_rows = shuffled[split_idx:] if len(shuffled) > split_idx else shuffled[-1:]

        # 按水果类型分组计算精细化聚合，而非全局均值
        aggregates = self._summarize_history_by_group(train_rows)

        version_code = f"v{datetime.now().strftime('%Y%m%d%H%M%S')}"
        version_name = f"{model_type.upper()} 自适应模型 {version_code}"
        model_path = os.path.join(self.models_dir, f"model_{version_code}.json")

        model_bundle = {
            "version_code": version_code,
            "trained_at": datetime.now().isoformat(),
            "model_type": model_type,
            "aggregates": aggregates,          # 全局聚合（兼容旧逻辑）
            "group_aggregates": aggregates.get("by_group", {}),  # 分组聚合
            "hyper_params": hyper_params,
            "train_count": len(train_rows),
            "test_count": len(test_rows),
        }
        with open(model_path, "w", encoding="utf-8") as fh:
            json.dump(model_bundle, fh, ensure_ascii=False, indent=2)
        with open(self.active_model_path, "w", encoding="utf-8") as fh:
            json.dump(model_bundle, fh, ensure_ascii=False, indent=2)
        self.active_model = model_bundle

        # 用测试集真实计算 R²、RMSE、MAE
        train_metrics = self._evaluate_on_rows(train_rows, aggregates)
        test_metrics = self._evaluate_on_rows(test_rows, aggregates)

        train_end_time = datetime.now()

        # r2 可能为 None（没有足够的真实反馈数据）
        r2_val = test_metrics.get("r2")
        rmse_val = test_metrics.get("rmse")
        mae_val = test_metrics.get("mae")
        valid_count = test_metrics.get("valid_count", 0)

        remark_parts = [f"基于 {len(rows)} 条历史记录训练，随机划分 {len(train_rows)}/{len(test_rows)}"]
        if r2_val is None:
            remark_parts.append(f"测试集中有效反馈数据不足（需要 actual_weight + actual_workers + actual_work_days），R² 暂不可用")
        else:
            remark_parts.append(f"测试集有效样本 {valid_count} 条，R²={r2_val}")

        return {
            "version_code": version_code,
            "version_name": version_name,
            "model_type": model_type,
            "model_path": model_path,
            "train_rmse": round(train_metrics["rmse"], 4) if train_metrics.get("rmse") is not None else None,
            "train_mae":  round(train_metrics["mae"],  4) if train_metrics.get("mae")  is not None else None,
            "test_rmse":  round(rmse_val, 4) if rmse_val is not None else None,
            "test_mae":   round(mae_val,  4) if mae_val  is not None else None,
            "r2_score":   r2_val,
            "train_data_count": len(train_rows),
            "test_data_count": len(test_rows),
            "hyper_params": hyper_params,
            "feature_importance": self._feature_importance_stub(),
            "train_start_time": train_start_time,
            "train_end_time": train_end_time,
            "remark": "；".join(remark_parts),
        }

    def _summarize_history_by_group(self, rows: List[Dict[str, Any]]) -> Dict[str, Any]:
        """
        按水果类型+地形分组计算聚合。
        优先使用真实反馈数据（actual_weight），没有则回退到预测值。
        """
        from collections import defaultdict
        group_data: Dict[str, List] = defaultdict(list)
        all_eff, all_cost, all_loss = [], [], []

        for row in rows:
            # 优先取真实产量，没有才用预测值
            actual_weight = self._to_float(row.get("actual_weight") or row.get("actual_harvest_weight"))
            if actual_weight <= 0:
                actual_weight = self._to_float(row.get("predicted_harvest_weight"))

            # 优先取真实人力，没有才用预测值
            actual_workers = self._to_float(row.get("actual_workers"))
            if actual_workers <= 0:
                actual_workers = self._to_float(row.get("predicted_workers") or 1)
            actual_workers = max(1.0, actual_workers)

            actual_work_days = self._to_float(row.get("actual_work_days"))
            if actual_work_days <= 0:
                actual_work_days = self._to_float(row.get("predicted_work_days") or 1)
            actual_work_days = max(1.0, actual_work_days)

            total_cost = self._to_float(row.get("actual_cost") or row.get("total_cost"))
            target_weight = self._to_float(row.get("target_weight"))
            fruit_type = str(row.get("fruit_type", "apple"))
            terrain_type = str(row.get("terrain_type", "plain"))

            if actual_weight > 0:
                eff = actual_weight / (actual_workers * actual_work_days)
                cost = total_cost / actual_weight if total_cost > 0 else 0.0
                all_eff.append(eff)
                all_cost.append(cost)
                group_key = f"{fruit_type}_{terrain_type}"
                group_data[group_key].append({"eff": eff, "cost": cost})
            if target_weight > 0 and actual_weight > 0:
                loss = max(0.0, min(0.3, abs(actual_weight - target_weight) / actual_weight))
                all_loss.append(loss)

        global_agg = {
            "avg_efficiency":  sum(all_eff)  / len(all_eff)  if all_eff  else 40.0,
            "avg_cost_per_kg": sum(all_cost) / len(all_cost) if all_cost else 2.8,
            "avg_loss_rate":   sum(all_loss) / len(all_loss) if all_loss else 0.05,
        }

        by_group = {}
        for key, items in group_data.items():
            by_group[key] = {
                "avg_efficiency":  sum(i["eff"]  for i in items) / len(items),
                "avg_cost_per_kg": sum(i["cost"] for i in items) / len(items),
                "count": len(items),
            }

        return {**global_agg, "by_group": by_group}

    def _evaluate_on_rows(self, rows: List[Dict[str, Any]], aggregates: Dict[str, float]) -> Dict[str, float]:
        """
        在给定数据集上计算真实的 R²、RMSE、MAE。

        关键修复：
        1. 只使用有真实反馈（actual_weight > 0）的行，跳过只有预测值的行
        2. 测试集不足 2 条有效数据时，返回 r2=None 而非随机值
        3. 预测逻辑：用分组效率（或全局均值）× 实际工人 × 实际天数
        """
        y_true = []
        y_pred = []

        avg_eff = float(aggregates.get("avg_efficiency", 40.0))
        by_group = aggregates.get("by_group", {})

        for row in rows:
            # ★ 只取真实反馈数据，actual_weight 必须有值且 > 0
            actual_weight = self._to_float(row.get("actual_weight") or row.get("actual_harvest_weight"))
            if actual_weight <= 0:
                continue  # 没有真实产量，跳过

            # 必须有真实工人数和天数才能计算效率
            actual_workers = self._to_float(row.get("actual_workers"))
            actual_days = self._to_float(row.get("actual_work_days"))
            if actual_workers <= 0 or actual_days <= 0:
                continue  # 没有真实人力数据，跳过

            fruit_type = str(row.get("fruit_type", "apple"))
            season = str(row.get("season", "autumn"))
            terrain_type = str(row.get("terrain_type", "plain"))
            worker_skill_level = str(row.get("worker_skill_level", "medium"))

            # 优先用分组效率，其次全局均值，最后启发式
            group_key = f"{fruit_type}_{terrain_type}"
            group_data = by_group.get(group_key, {})
            if group_data and group_data.get("count", 0) >= 2:
                model_eff = float(group_data["avg_efficiency"])
            else:
                model_eff = avg_eff

            base_eff = self._base_efficiency(fruit_type, season, terrain_type, worker_skill_level)
            blended_eff = 0.5 * base_eff + 0.5 * model_eff

            predicted_weight = blended_eff * actual_workers * actual_days

            y_true.append(actual_weight)
            y_pred.append(predicted_weight)

        # 有效数据不足 2 条，R² 无统计意义
        if len(y_true) < 2:
            return {"r2": None, "rmse": None, "mae": None, "valid_count": len(y_true)}

        n = len(y_true)
        mean_true = sum(y_true) / n
        ss_tot = sum((y - mean_true) ** 2 for y in y_true)
        ss_res = sum((yt - yp) ** 2 for yt, yp in zip(y_true, y_pred))
        r2 = 1.0 - ss_res / ss_tot if ss_tot > 1e-9 else 0.0
        rmse = math.sqrt(sum((yt - yp) ** 2 for yt, yp in zip(y_true, y_pred)) / n)
        mae = sum(abs(yt - yp) for yt, yp in zip(y_true, y_pred)) / n

        return {
            "r2": round(max(-1.0, min(1.0, r2)), 4),
            "rmse": round(rmse, 4),
            "mae": round(mae, 4),
            "valid_count": n,
        }

    def _load_training_rows(self, data_source: str, history_data=None) -> List[Dict[str, Any]]:
        if history_data is not None:
            return list(history_data)
        if data_source.lower() == "database":
            raise ValueError("database training needs history_data from repository")
        if not os.path.exists(data_source):
            raise ValueError(f"Training data file does not exist: {data_source}")
        if data_source.endswith(".csv"):
            with open(data_source, "r", encoding="utf-8-sig", newline="") as fh:
                return list(csv.DictReader(fh))
        if data_source.endswith(".json"):
            with open(data_source, "r", encoding="utf-8") as fh:
                data = json.load(fh)
                return data if isinstance(data, list) else []
        raise ValueError("Only csv or json files are supported without extra dependencies")

    def _summarize_history(self, rows: List[Dict[str, Any]]) -> Dict[str, float]:
        efficiencies = []
        costs = []
        losses = []
        for row in rows:
            actual_weight = self._to_float(row.get("actual_weight") or row.get("predicted_harvest_weight"))
            actual_workers = max(1.0, self._to_float(row.get("actual_workers") or row.get("predicted_workers") or 1))
            actual_work_days = max(1.0, self._to_float(row.get("actual_work_days") or row.get("predicted_work_days") or 1))
            total_cost = self._to_float(row.get("total_cost"))
            target_weight = self._to_float(row.get("target_weight"))
            if actual_weight > 0:
                efficiencies.append(actual_weight / (actual_workers * actual_work_days))
                costs.append(total_cost / actual_weight if total_cost > 0 else 0.0)
            if target_weight > 0 and actual_weight > 0:
                losses.append(max(0.0, min(0.3, abs(actual_weight - target_weight) / actual_weight)))

        return {
            "avg_efficiency": sum(efficiencies) / len(efficiencies) if efficiencies else 40.0,
            "avg_cost_per_kg": sum(costs) / len(costs) if costs else 2.8,
            "avg_loss_rate": sum(losses) / len(losses) if losses else 0.05,
        }

    def _estimate_core_metrics(self, feature_row: Dict[str, Any], ensemble_efficiency: float = 0.0) -> Tuple[float, float, float, float]:
        base_efficiency = self._base_efficiency(
            feature_row["fruit_type"],
            feature_row["season"],
            feature_row["terrain_type"],
            feature_row["worker_skill_level"],
        )
        base_cost = self._base_cost_per_kg(
            feature_row["fruit_type"],
            feature_row["season"],
            feature_row["urgency"],
        )
        loss_rate = self._base_loss_rate(
            feature_row["fruit_type"],
            feature_row["season"],
            feature_row["terrain_type"],
            feature_row["urgency"],
        )

        # 天气调整：直接乘效率因子、成本因子，并叠加损耗修正
        weather = str(feature_row.get("weather_condition") or "sunny").lower()
        base_efficiency *= self.WEATHER_EFFICIENCY_FACTOR.get(weather, 1.0)
        base_cost *= self.WEATHER_COST_FACTOR.get(weather, 1.0)
        loss_rate = min(loss_rate + self.WEATHER_LOSS_DELTA.get(weather, 0.0), 0.25)

        # ── 历史聚合模型融合（原有逻辑）────────────────────────────────────
        model_weight = 0.0
        hist_efficiency = base_efficiency  # 历史模型给出的效率
        if self.active_model:
            aggregates = self.active_model.get("aggregates", {})
            by_group = self.active_model.get("group_aggregates", aggregates.get("by_group", {}))

            group_key = f"{feature_row['fruit_type']}_{feature_row['terrain_type']}"
            group_data = by_group.get(group_key, {})
            if group_data and group_data.get("count", 0) >= 2:
                ml_efficiency = float(group_data["avg_efficiency"])
                ml_cost = float(group_data["avg_cost_per_kg"])
                data_confidence = min(group_data["count"] / 10.0, 0.8)
            else:
                ml_efficiency = float(aggregates.get("avg_efficiency", base_efficiency))
                ml_cost = float(aggregates.get("avg_cost_per_kg", base_cost))
                data_confidence = 0.3

            requested_weight = max(feature_row.get("requested_weight", 0.0), 0.0)
            model_weight = min(0.75, data_confidence + min(requested_weight / 10000.0, 0.2))

            if ensemble_efficiency > 0:
                ml_efficiency = 0.7 * ml_efficiency + 0.3 * ensemble_efficiency

            hist_efficiency = (1 - model_weight) * base_efficiency + model_weight * ml_efficiency
            base_cost = (1 - model_weight) * base_cost + model_weight * ml_cost
            loss_rate = (1 - model_weight) * loss_rate + model_weight * float(aggregates.get("avg_loss_rate", loss_rate))
        else:
            hist_efficiency = base_efficiency

        # ── SGD 在线学习融合（两阶段核心逻辑）──────────────────────────────
        sgd_alpha = self.sgd.blend_alpha()
        sgd_eff = self.sgd.predict_efficiency(feature_row)

        if sgd_eff is not None and sgd_alpha > 0:
            # 三路融合：规则 + 历史聚合 + SGD
            # hist_efficiency 已经含 model_weight 融合，再叠加 SGD
            final_efficiency = (1 - sgd_alpha) * hist_efficiency + sgd_alpha * sgd_eff
        else:
            final_efficiency = hist_efficiency

        return max(final_efficiency, 5.0), max(base_cost, 0.1), min(max(loss_rate, 0.01), 0.18), model_weight

    def _base_efficiency(self, fruit_type: str, season: str, terrain_type: str, worker_skill_level: str) -> float:
        fruit_base = self.FRUIT_BASE.get(fruit_type, {"efficiency": 40.0})["efficiency"]
        return (
            fruit_base
            * self.SEASON_FACTOR.get(season, 1.0)
            * self.TERRAIN_FACTOR.get(terrain_type, 1.0)
            * self.SKILL_FACTOR.get(worker_skill_level, 1.0)
        )

    def _base_cost_per_kg(self, fruit_type: str, season: str, urgency: str) -> float:
        fruit_cost = self.FRUIT_BASE.get(fruit_type, {"cost": 2.6})["cost"]
        season_cost_factor = {"spring": 1.02, "summer": 0.95, "autumn": 1.0, "winter": 1.12}.get(season, 1.0)
        return fruit_cost * season_cost_factor * self.URGENCY_COST_FACTOR.get(urgency, 1.0)

    def _base_loss_rate(self, fruit_type: str, season: str, terrain_type: str, urgency: str) -> float:
        fruit_loss = self.FRUIT_BASE.get(fruit_type, {"loss_rate": 0.055})["loss_rate"]
        season_adj = {"spring": 0.005, "summer": 0.012, "autumn": -0.004, "winter": 0.008}.get(season, 0.0)
        terrain_adj = {"plain": 0.0, "hilly": 0.012, "mountain": 0.022}.get(terrain_type, 0.0)
        urgency_adj = {"low": -0.003, "normal": 0.0, "high": 0.006, "urgent": 0.012}.get(urgency, 0.0)
        return fruit_loss + season_adj + terrain_adj + urgency_adj

    def _estimate_work_days(self, actual_harvest_weight: float, urgency: str, terrain_type: str) -> int:
        weight_days = max(1, math.ceil(actual_harvest_weight / 3200.0))
        urgency_factor = self.URGENCY_DAY_FACTOR.get(urgency, 1.0)
        terrain_factor = 1.0 if terrain_type == "plain" else 1.15 if terrain_type == "hilly" else 1.3
        return max(1, math.ceil(weight_days * urgency_factor * terrain_factor))

    def _worker_breakdown(self, predicted_daily_workers: int) -> Dict[str, int]:
        picker = max(1, round(predicted_daily_workers * 0.68))
        sorter = max(1, round(predicted_daily_workers * 0.2))
        packer = max(1, predicted_daily_workers - picker - sorter)
        return {"picker": picker, "sorter": sorter, "packer": packer}

    def _estimate_demand_harvest_weight(
        self,
        fruit_type: str,
        size_demands: List[Dict[str, Any]],
        default_loss_rate: float,
    ) -> Tuple[float, Dict[str, float]]:
        if fruit_type != "orange":
            requested_weight = sum(float(item.get("weight", 0) or 0) for item in size_demands)
            actual_harvest_weight = round(requested_weight / max(1e-6, 1 - default_loss_rate), 2)
            return actual_harvest_weight, {}

        gross_breakdown: Dict[str, float] = {}
        total_gross_weight = 0.0
        for item in size_demands:
            requested_weight = float(item.get("weight", 0) or 0)
            if requested_weight <= 0:
                continue
            size_key = self._normalize_orange_size(str(item.get("fruit_type", "medium")))
            packout = self.ORANGE_SIZE_PACKOUT.get(size_key, self.ORANGE_SIZE_PACKOUT["medium"])
            gross_weight = requested_weight / max(packout, 1e-6)
            gross_breakdown[size_key] = round(gross_breakdown.get(size_key, 0.0) + gross_weight, 2)
            total_gross_weight += gross_weight

        return round(total_gross_weight, 2), gross_breakdown

    def _normalize_orange_size(self, raw_value: str) -> str:
        value = str(raw_value or "medium").strip().lower()
        alias_map = {
            "small": "small",
            "s": "small",
            "小": "small",
            "小果": "small",
            "小型": "small",
            "medium": "medium",
            "m": "medium",
            "中": "medium",
            "中果": "medium",
            "中型": "medium",
            "large": "large",
            "l": "large",
            "大": "large",
            "大果": "large",
            "大型": "large",
        }
        return alias_map.get(value, "medium")

    def _fruit_breakdown(
        self,
        mode: str,
        fruit_type: str,
        actual_harvest_weight: float,
        size_demands: List[Dict[str, Any]],
        demand_breakdown: Optional[Dict[str, float]] = None,
    ):
        if mode != "demand":
            return {fruit_type: round(actual_harvest_weight, 2)}
        if fruit_type == "orange":
            return demand_breakdown or {
                self._normalize_orange_size(str(item.get("fruit_type", "medium"))): round(float(item.get("weight", 0) or 0), 2)
                for item in size_demands
            }
        return {item["fruit_type"]: round(float(item["weight"]), 2) for item in size_demands}

    def _confidence_band(self, actual_harvest_weight: float, model_weight: float, terrain_type: str, urgency: str) -> Tuple[float, float]:
        uncertainty = 0.11 - model_weight * 0.04
        if terrain_type == "mountain":
            uncertainty += 0.03
        if urgency == "urgent":
            uncertainty += 0.02
        uncertainty = min(max(uncertainty, 0.04), 0.2)
        return (
            round(actual_harvest_weight * (1 - uncertainty), 2),
            round(actual_harvest_weight * (1 + uncertainty), 2),
        )

    def _to_float(self, value: Any) -> float:
        try:
            return float(value)
        except (TypeError, ValueError):
            return 0.0

    def _feature_importance_stub(self) -> Dict[str, float]:
        return {
            "fruit_type": 0.28,
            "season": 0.14,
            "terrain_type": 0.16,
            "worker_skill_level": 0.18,
            "urgency": 0.09,
            "requested_weight": 0.15,
        }

    def _ensemble_predict(self, feature_row: Dict[str, Any]) -> float:
        """使用加权集成学习进行预测"""
        if not self.ensemble_classifiers:
            return self._base_efficiency(
                feature_row["fruit_type"],
                feature_row["season"],
                feature_row["terrain_type"],
                feature_row["worker_skill_level"],
            )
        
        # 计算加权平均预测
        total_weight = sum(c.weight for c in self.ensemble_classifiers)
        if total_weight <= 0:
            total_weight = 1.0
        
        weighted_prediction = sum(
            c.predict(feature_row) * c.weight for c in self.ensemble_classifiers
        ) / total_weight
        
        return weighted_prediction
    
    def _detect_concept_drift(self) -> bool:
        """
        集成统计检验概念漂移检测（KS + 卡方 + Mann-Whitney 投票）。
        同时保留基于准确率的 DWM 辅助检测作为补充信号。
        检测到漂移且不在冷却期时，调用 _respond_to_drift() 执行自适应更新。
        """
        # ── 冷却期自减 ─────────────────────────────────────────────────────
        if self._drift_cooldown > 0:
            self._drift_cooldown -= 1

        # ── 统计集成检验（KS + 卡方 + Mann-Whitney，至少2个检验同意才触发） ─
        stat_result = self.drift_detector.ensemble_detect()
        drift_detected: bool = bool(stat_result.get("ensemble_drift_detected", False))
        self._last_drift_result = stat_result

        if drift_detected and self._drift_cooldown == 0:
            self._respond_to_drift(stat_result)

        # ── DWM 准确率辅助检测（作为补充信号） ────────────────────────────
        if len(self.prediction_history) >= 100:
            recent = list(self.prediction_history)[-100:]
            recent_acc = sum(1 for p in recent if p.get("is_correct", False)) / 100
            hist_acc = sum(
                1 for p in self.prediction_history if p.get("is_correct", False)
            ) / len(self.prediction_history)
            if (hist_acc - recent_acc) > self.concept_drift_threshold:
                drift_detected = True
                if self._drift_cooldown == 0:
                    self._add_new_classifier()
                    self._retire_worst_classifier()
                    self._drift_cooldown = 30

        return drift_detected
    
    def _add_new_classifier(self):
        """添加新的分类器（DWM的"引进新人"）"""
        if len(self.ensemble_classifiers) < self.max_ensemble_size:
            new_id = f"classifier_{len(self.ensemble_classifiers)}"
            new_classifier = EnsembleClassifier(new_id, {"variant": len(self.ensemble_classifiers)})
            self.ensemble_classifiers.append(new_classifier)
    
    def _retire_worst_classifier(self):
        """淘汰表现最差的分类器（DWM的"末位淘汰"）"""
        if len(self.ensemble_classifiers) <= 1:
            return
        
        # 找到表现最差的分类器
        worst_classifier = min(
            self.ensemble_classifiers,
            key=lambda c: c.accuracy * c.weight
        )
        
        # 如果最差分类器的表现确实很差，就淘汰它
        if worst_classifier.accuracy < 0.5 or worst_classifier.should_retire():
            self.ensemble_classifiers.remove(worst_classifier)
    
    def _respond_to_drift(self, drift_result: dict):
        """
        漂移自适应响应：
        1. 根据漂移类型临时提升 SGD 学习率，使近期样本获得更高权重（增量微调）
        2. 将当前分布窗口设置为新参考基准（滚动参考窗口更新）
        3. 调整集成分类器（引入新分类器，淘汰表现最差者）
        4. 设置冷却期，避免同一漂移事件内重复触发

        学习率在下次 partial_fit 时立即生效；若无新反馈则保留至下次调用。
        """
        drift_type = drift_result.get("drift_type", "no_drift")

        # 1. 根据漂移类型调整 SGD 学习率（实例属性覆盖类属性）
        if drift_type == "abrupt_drift":
            # 突变漂移：大幅提升学习率，快速追踪新分布
            self.sgd.LEARNING_RATE = min(self.sgd.LEARNING_RATE * 3.0, 0.05)
            self.sgd.mae_alpha = min(self.sgd.mae_alpha * 2.0, 0.5)
        elif drift_type == "gradual_drift":
            # 渐变漂移：温和提升学习率，平滑过渡
            self.sgd.LEARNING_RATE = min(self.sgd.LEARNING_RATE * 1.5, 0.03)
        # temporary_drift / periodic_drift 不调整学习率，避免对短暂噪声过拟合

        # 2. 滚动更新参考窗口（当前数据分布成为新的比对基准）
        self.drift_detector.reference_data.clear()
        self.drift_detector.reference_data.extend(self.drift_detector.recent_data)

        # 3. DWM 集成调整：引入新分类器，淘汰最差者
        self._add_new_classifier()
        self._retire_worst_classifier()

        # 4. 设置冷却期（30 次检测调用内不再重复响应）
        self._drift_cooldown = 30

    def record_prediction_feedback(
        self,
        prediction_id: str,
        actual_value: float,
        predicted_value: float,
        # 以下字段用于 SGD partial_fit，有则更准，无则跳过 SGD 更新
        actual_workers: float = 0.0,
        actual_work_days: float = 0.0,
        feature_row: Optional[Dict[str, Any]] = None,
    ):
        """
        记录预测反馈：
        0. 喂给统计漂移检测器（KS/卡方/Mann-Whitney 集成）
        1. 更新 DWM 分类器权重
        2. 调用 SGD.partial_fit() 增量学习真实效率
        3. 持久化 SGD 参数到磁盘
        """
        error = abs(actual_value - predicted_value)
        error_rate = error / max(actual_value, 1.0)
        is_correct = error_rate < 0.1

        # ── 0. 喂给统计漂移检测器（每条反馈都更新观测窗口） ──────────────
        self.drift_detector.add_observation(error=error_rate, value=actual_value)

        # ── 1. DWM 权重更新 ──────────────────────────────────────────────────
        for classifier in self.ensemble_classifiers:
            classifier.update_weight(is_correct, error_rate)

        # ── 2. SGD 在线学习 ──────────────────────────────────────────────────
        if feature_row and actual_workers > 0 and actual_work_days > 0:
            actual_efficiency = actual_value / (actual_workers * actual_work_days)
            # 效率物理上界 200，下界 1
            if 1.0 <= actual_efficiency <= 200.0:
                self.sgd.partial_fit(feature_row, actual_efficiency)
                self._save_sgd_model()

        # ── 3. 历史记录 ──────────────────────────────────────────────────────
        self.prediction_history.append({
            "prediction_id": prediction_id,
            "actual_value": actual_value,
            "predicted_value": predicted_value,
            "error_rate": error_rate,
            "is_correct": is_correct,
            "timestamp": datetime.now().isoformat(),
        })

        # 定期检测概念漂移
        if len(self.prediction_history) % 50 == 0:
            self._detect_concept_drift()
