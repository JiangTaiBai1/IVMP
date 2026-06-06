import csv
import json
import math
import os
from datetime import datetime
from typing import Any, Dict, List, Optional, Tuple
from collections import deque

import config
from .adwin_drift_detector import HybridDriftDetector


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
    # 优化后的特征维度名（扩展到20+维）
    FEATURE_NAMES = [
        # 基础特征
        "fruit_eff_base", "season_f", "terrain_f", "skill_f",
        "weather_eff_f", "urgency_cost_f", "weather_cost_f",
        "requested_weight_norm", "feedback_count_log",
        # 新增时间序列特征
        "hist_yield_3m", "hist_yield_6m", "hist_yield_1y",
        "weather_cumulative_rain", "weather_cumulative_temp", "weather_cumulative_sun",
        # 新增季节性特征
        "month_sin", "month_cos", "day_of_year_sin", "day_of_year_cos",
        # 新增交互特征
        "fruit_season_interaction", "terrain_weather_interaction",
        # 新增质量特征
        "soil_quality_score", "irrigation_efficiency"
    ]
    N_FEATURES = len(FEATURE_NAMES)

    def __init__(self):
        # 线性模型参数：w（权重向量）和 b（偏置）
        self.w: List[float] = [0.0] * self.N_FEATURES
        self.b: float = 0.0
        self.feedback_count: int = 0
        # 训练集上的 MAE 滑动均值（用于置信度估计）
        self.running_mae: float = 0.0
        self.mae_alpha: float = 0.1  # 滑动平均系数
        
        # 自适应超参数
        self.base_learning_rate = 0.01
        self.learning_rate = 0.01
        self.l2_reg = 0.001
        self.min_samples_start = 20
        self.min_samples_full = 100
        self.max_alpha = 0.70
        self.performance_history = deque(maxlen=50)  # 性能历史用于自适应调整
        
        # 特征统计信息（用于归一化）
        self.feature_means = [0.0] * self.N_FEATURES
        self.feature_stds = [0.0] * self.N_FEATURES  # 改为存储方差累积
        self.feature_update_count = 0
        
        # Adam风格的动量参数
        self.momentum_w = [0.0] * self.N_FEATURES
        self.momentum_b = 0.0
        self.velocity_w = [0.0] * self.N_FEATURES
        self.velocity_b = 0.0
        self.beta1 = 0.9  # 一阶动量衰减率
        self.beta2 = 0.999  # 二阶动量衰减率
        self.epsilon = 1e-8  # 数值稳定性参数
        
        # 自适应正则化
        self.adaptive_l2_reg = 0.001
        self.reg_update_count = 0

    # ── 编码 ────────────────────────────────────────────────────────────────
    def _encode(self, feature_row: Dict[str, Any]) -> List[float]:
        """将特征字典转换为 23 维浮点向量，包含时间序列、季节性和交互特征。"""
        from app.services.prediction_algorithm import PredictionAlgorithm as PA
        import math
        from datetime import datetime
        
        fruit_type = str(feature_row.get("fruit_type", "orange"))
        season = str(feature_row.get("season", "autumn"))
        terrain = str(feature_row.get("terrain_type", "plain"))
        skill = str(feature_row.get("worker_skill_level", "medium"))
        weather = str(feature_row.get("weather_condition", "sunny")).lower()
        urgency = str(feature_row.get("urgency", "normal"))
        req_w = float(feature_row.get("requested_weight", 0.0))
        
        # 基础特征（原有9维）
        fruit_base_eff = PA.FRUIT_BASE.get(fruit_type, {"efficiency": 40.0})["efficiency"]
        basic_features = [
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
        
        # 时间序列特征（3维）- 模拟历史产量趋势
        hist_3m = self._get_historical_yield_trend(3)   # 3个月趋势
        hist_6m = self._get_historical_yield_trend(6)   # 6个月趋势
        hist_1y = self._get_historical_yield_trend(12)  # 1年趋势
        
        # 天气累积特征（3维）
        weather_features = self._get_weather_cumulative_features(weather)
        
        # 季节性特征（4维）- 使用三角函数编码周期性
        current_date = datetime.now()
        month = current_date.month
        day_of_year = current_date.timetuple().tm_yday
        seasonal_features = [
            math.sin(2 * math.pi * month / 12),           # 月份正弦
            math.cos(2 * math.pi * month / 12),           # 月份余弦
            math.sin(2 * math.pi * day_of_year / 365),    # 年内日期正弦
            math.cos(2 * math.pi * day_of_year / 365),    # 年内日期余弦
        ]
        
        # 交互特征（2维）
        fruit_season_score = self._get_fruit_season_interaction(fruit_type, season)
        terrain_weather_score = self._get_terrain_weather_interaction(terrain, weather)
        
        # 质量特征（2维）
        soil_quality = self._get_soil_quality_score(terrain)
        irrigation_eff = self._get_irrigation_efficiency(terrain, weather)
        
        # 组合所有特征
        all_features = (basic_features + 
                       [hist_3m, hist_6m, hist_1y] +
                       weather_features +
                       seasonal_features +
                       [fruit_season_score, terrain_weather_score] +
                       [soil_quality, irrigation_eff])
        
        # 在线特征归一化
        normalized_features = self._normalize_features_online(all_features)
        
        return normalized_features

    # ── 预测 ────────────────────────────────────────────────────────────────
    def predict_efficiency(self, feature_row: Dict[str, Any]) -> Optional[float]:
        """
        返回 SGD 预测的采摘效率（kg/人/天）。
        未达到冷启动阈值时返回 None，由调用方决定是否使用。
        """
        if self.feedback_count < self.min_samples_start:
            return None
        x = self._encode(feature_row)
        raw = self.b + sum(wi * xi for wi, xi in zip(self.w, x))
        # 效率物理下界 5，上界 200
        return max(5.0, min(raw, 200.0))

    def blend_alpha(self) -> float:
        """
        使用贝叶斯置信区间判断SGD权重占比
        不再使用固定阈值，而是基于数据质量和置信度
        """
        if self.feedback_count < 5:  # 绝对最小值
            return 0.0
        
        # 计算预测质量的置信区间
        if len(self.performance_history) < 10:
            return 0.0
        
        # 使用Beta分布估计成功率的置信区间
        recent_errors = list(self.performance_history)[-20:]  # 最近20次
        success_count = sum(1 for error in recent_errors if error < 5.0)  # 误差小于5认为成功
        total_count = len(recent_errors)
        
        if total_count < 10:
            return 0.0
        
        # Beta分布参数
        alpha_beta = success_count + 1
        beta_beta = total_count - success_count + 1
        
        # 计算95%置信区间的下界
        from scipy.stats import beta
        confidence_lower = beta.ppf(0.025, alpha_beta, beta_beta)
        
        # 如果置信区间下界大于0.6，说明模型足够可靠
        if confidence_lower > 0.6:
            # 根据置信度动态调整权重
            confidence_strength = min(confidence_lower, 0.9)
            return min(self.max_alpha * confidence_strength / 0.6, self.max_alpha)
        
        # 渐进式增长，但基于实际性能
        base_alpha = min(self.feedback_count / 200.0, 0.3)  # 更保守的增长
        quality_multiplier = confidence_lower / 0.6 if confidence_lower > 0 else 0.1
        
        return base_alpha * quality_multiplier

    # ── 在线学习 ─────────────────────────────────────────────────────────────
    def partial_fit(self, feature_row: Dict[str, Any], actual_efficiency: float):
        """
        改进的增量学习，使用Adam优化器和自适应正则化
        actual_efficiency = actual_weight / (actual_workers * actual_work_days)
        """
        x = self._encode(feature_row)
        y_pred = self.b + sum(wi * xi for wi, xi in zip(self.w, x))
        error = y_pred - actual_efficiency  # 残差

        self.feedback_count += 1
        
        # 自适应正则化调整
        self._adapt_regularization(abs(error))
        
        # Adam优化器更新
        self._adam_update(x, error)

        # 滑动 MAE（用于置信区间）
        abs_err = abs(actual_efficiency - y_pred)
        self.running_mae = (
            (1 - self.mae_alpha) * self.running_mae + self.mae_alpha * abs_err
        )
        
        # 记录性能用于自适应调整
        self.performance_history.append(abs_err)
    
    def _adam_update(self, x: List[float], error: float):
        """Adam风格的参数更新"""
        # 计算梯度
        grad_b = error
        grad_w = [error * xi + self.adaptive_l2_reg * wi for xi, wi in zip(x, self.w)]
        
        # 更新一阶动量
        self.momentum_b = self.beta1 * self.momentum_b + (1 - self.beta1) * grad_b
        for i in range(self.N_FEATURES):
            self.momentum_w[i] = self.beta1 * self.momentum_w[i] + (1 - self.beta1) * grad_w[i]
        
        # 更新二阶动量
        self.velocity_b = self.beta2 * self.velocity_b + (1 - self.beta2) * grad_b * grad_b
        for i in range(self.N_FEATURES):
            self.velocity_w[i] = self.beta2 * self.velocity_w[i] + (1 - self.beta2) * grad_w[i] * grad_w[i]
        
        # 偏差修正
        bias_correction1 = 1 - self.beta1 ** self.feedback_count
        bias_correction2 = 1 - self.beta2 ** self.feedback_count
        
        # 更新参数
        corrected_momentum_b = self.momentum_b / bias_correction1
        corrected_velocity_b = self.velocity_b / bias_correction2
        self.b -= self.learning_rate * corrected_momentum_b / (math.sqrt(corrected_velocity_b) + self.epsilon)
        
        for i in range(self.N_FEATURES):
            corrected_momentum_w = self.momentum_w[i] / bias_correction1
            corrected_velocity_w = self.velocity_w[i] / bias_correction2
            self.w[i] -= self.learning_rate * corrected_momentum_w / (math.sqrt(corrected_velocity_w) + self.epsilon)
    
    def _adapt_regularization(self, current_error: float):
        """自适应正则化调整"""
        self.reg_update_count += 1
        
        if len(self.performance_history) < 10:
            return
        
        # 计算最近的平均误差
        recent_errors = list(self.performance_history)[-10:]
        avg_error = sum(recent_errors) / len(recent_errors)
        
        # 如果误差增大，增加正则化（防止过拟合）
        if current_error > avg_error * 1.2:
            self.adaptive_l2_reg = min(self.adaptive_l2_reg * 1.1, 0.01)
        # 如果误差稳定下降，减少正则化（允许更复杂的模型）
        elif current_error < avg_error * 0.8:
            self.adaptive_l2_reg = max(self.adaptive_l2_reg * 0.95, 0.0001)



    # ── 新增特征工程方法 ─────────────────────────────────────────────────────
    def _get_historical_yield_trend(self, months: int) -> float:
        """
        获取历史产量趋势（改进版）
        优先使用真实历史数据，回退到智能模拟
        """
        try:
            # 尝试从数据库获取真实历史数据
            historical_data = self._query_historical_data(months)
            if historical_data and len(historical_data) >= 3:
                return self._calculate_trend_from_data(historical_data)
        except Exception:
            # 数据库查询失败，使用改进的模拟方法
            pass
        
        # 改进的模拟方法：基于反馈质量而非数量
        if self.feedback_count < 5:
            return 0.0
        
        # 基于最近的预测准确率计算趋势强度
        if len(self.performance_history) >= 10:
            recent_errors = list(self.performance_history)[-10:]
            accuracy_trend = 1.0 - (sum(recent_errors) / len(recent_errors)) / 10.0
            trend_strength = max(0.0, min(1.0, accuracy_trend))
        else:
            trend_strength = 0.1
        
        # 季节性模式（更真实的农业周期）
        seasonal_factor = self._get_agricultural_seasonal_pattern(months)
        
        return trend_strength * seasonal_factor
    
    def _query_historical_data(self, months: int) -> List[Dict]:
        """
        查询历史数据（预留接口）
        实际部署时需要连接到数据库
        """
        # TODO: 实现真实的数据库查询
        # 示例查询逻辑：
        # SELECT harvest_weight, harvest_date FROM daily_harvest 
        # WHERE harvest_date >= DATE_SUB(NOW(), INTERVAL {months} MONTH)
        # ORDER BY harvest_date DESC
        return None
    
    def _calculate_trend_from_data(self, historical_data: List[Dict]) -> float:
        """从真实历史数据计算趋势"""
        if len(historical_data) < 3:
            return 0.0
        
        # 简单线性回归计算趋势
        weights = [float(d.get('harvest_weight', 0)) for d in historical_data]
        n = len(weights)
        x_values = list(range(n))
        
        # 计算斜率
        x_mean = sum(x_values) / n
        y_mean = sum(weights) / n
        
        numerator = sum((x_values[i] - x_mean) * (weights[i] - y_mean) for i in range(n))
        denominator = sum((x_values[i] - x_mean) ** 2 for i in range(n))
        
        if denominator == 0:
            return 0.0
        
        slope = numerator / denominator
        # 归一化到[-1, 1]范围
        return max(-1.0, min(1.0, slope / 1000.0))
    
    def _get_agricultural_seasonal_pattern(self, months: int) -> float:
        """更真实的农业季节性模式"""
        # 基于实际农业周期的季节性调整
        seasonal_patterns = {
            1: -0.3,   # 1月：冬季低产
            2: -0.2,   # 2月：准备期
            3: 0.1,    # 3月：春季开始
            4: 0.3,    # 4月：春季高产
            5: 0.4,    # 5月：春季峰值
            6: 0.2,    # 6月：夏季开始
            7: 0.0,    # 7月：夏季平稳
            8: 0.1,    # 8月：夏末
            9: 0.5,    # 9月：秋季丰收
            10: 0.6,   # 10月：秋季峰值
            11: 0.3,   # 11月：秋季后期
            12: -0.1   # 12月：冬季准备
        }
        
        from datetime import datetime
        current_month = datetime.now().month
        target_month = (current_month - months) % 12
        if target_month == 0:
            target_month = 12
            
        return seasonal_patterns.get(target_month, 0.0)

    def _get_weather_cumulative_features(self, weather: str) -> List[float]:
        """
        获取天气累积特征（改进版）
        优先使用真实天气API数据，回退到智能估算
        """
        try:
            # 尝试获取真实天气数据
            weather_data = self._query_weather_api()
            if weather_data:
                return self._extract_weather_features(weather_data)
        except Exception:
            # API调用失败，使用改进的估算方法
            pass
        
        # 改进的天气特征估算
        weather_profiles = {
            "sunny": {
                "rain_intensity": 0.0,
                "temperature_factor": 1.2,
                "sunlight_hours": 1.0
            },
            "cloudy": {
                "rain_intensity": 0.1,
                "temperature_factor": 0.9,
                "sunlight_hours": 0.7
            },
            "rainy": {
                "rain_intensity": 0.8,
                "temperature_factor": 0.8,
                "sunlight_hours": 0.3
            },
            "foggy": {
                "rain_intensity": 0.2,
                "temperature_factor": 0.7,
                "sunlight_hours": 0.4
            },
            "stormy": {
                "rain_intensity": 1.0,
                "temperature_factor": 0.6,
                "sunlight_hours": 0.1
            }
        }
        
        profile = weather_profiles.get(weather, weather_profiles["sunny"])
        
        # 考虑季节性调整
        seasonal_adjustment = self._get_seasonal_weather_adjustment()
        
        return [
            profile["rain_intensity"] * seasonal_adjustment["rain"],
            profile["temperature_factor"] * seasonal_adjustment["temperature"],
            profile["sunlight_hours"] * seasonal_adjustment["sunlight"]
        ]
    
    def _query_weather_api(self) -> Dict:
        """
        查询天气API（预留接口）
        实际部署时需要接入真实天气服务
        """
        # TODO: 实现真实的天气API调用
        # 例如：OpenWeatherMap, AccuWeather等
        return None
    
    def _extract_weather_features(self, weather_data: Dict) -> List[float]:
        """从真实天气数据提取特征"""
        # 从API数据中提取关键特征
        rainfall = weather_data.get('rainfall', 0.0) / 100.0  # 归一化
        temperature = weather_data.get('temperature', 20.0) / 40.0  # 归一化到0-1
        sunlight = weather_data.get('sunlight_hours', 8.0) / 12.0  # 归一化
        
        return [rainfall, temperature, sunlight]
    
    def _get_seasonal_weather_adjustment(self) -> Dict[str, float]:
        """季节性天气调整因子"""
        from datetime import datetime
        month = datetime.now().month
        
        # 基于月份的季节性调整
        if month in [12, 1, 2]:  # 冬季
            return {"rain": 1.2, "temperature": 0.6, "sunlight": 0.7}
        elif month in [3, 4, 5]:  # 春季
            return {"rain": 1.1, "temperature": 0.9, "sunlight": 1.0}
        elif month in [6, 7, 8]:  # 夏季
            return {"rain": 0.8, "temperature": 1.3, "sunlight": 1.2}
        else:  # 秋季
            return {"rain": 1.0, "temperature": 1.0, "sunlight": 0.9}

    def _get_fruit_season_interaction(self, fruit_type: str, season: str) -> float:
        """水果类型与季节的交互特征"""
        interaction_matrix = {
            ("apple", "autumn"): 1.2, ("apple", "winter"): 0.8,
            ("orange", "winter"): 1.1, ("orange", "spring"): 0.9,
            ("grape", "autumn"): 1.3, ("grape", "summer"): 1.0,
            ("strawberry", "spring"): 1.2, ("strawberry", "summer"): 0.7,
        }
        return interaction_matrix.get((fruit_type, season), 1.0)

    def _get_terrain_weather_interaction(self, terrain: str, weather: str) -> float:
        """地形与天气的交互特征"""
        if terrain == "mountain" and weather in ["rainy", "stormy"]:
            return 0.6  # 山地雨天影响大
        elif terrain == "plain" and weather == "sunny":
            return 1.2  # 平原晴天效果好
        elif terrain == "hilly" and weather == "cloudy":
            return 0.9  # 丘陵多云适中
        return 1.0

    def _get_soil_quality_score(self, terrain: str) -> float:
        """土壤质量评分"""
        soil_scores = {
            "plain": 0.9,    # 平原土壤肥沃
            "hilly": 0.7,    # 丘陵土壤一般
            "mountain": 0.5  # 山地土壤贫瘠
        }
        return soil_scores.get(terrain, 0.7)

    def _get_irrigation_efficiency(self, terrain: str, weather: str) -> float:
        """灌溉效率评估"""
        base_efficiency = {"plain": 0.9, "hilly": 0.7, "mountain": 0.5}
        weather_modifier = {"sunny": 1.1, "cloudy": 1.0, "rainy": 0.8}
        
        base = base_efficiency.get(terrain, 0.7)
        modifier = weather_modifier.get(weather, 1.0)
        return base * modifier

    def _normalize_features_online(self, features: List[float]) -> List[float]:
        """
        改进的在线特征归一化，使用标准Z-Score方法
        使用Welford算法进行数值稳定的在线方差计算
        """
        self.feature_update_count += 1
        normalized = []
        
        for i, feature in enumerate(features):
            # Welford算法更新均值和方差
            if self.feature_update_count == 1:
                self.feature_means[i] = feature
                self.feature_stds[i] = 0.0
            else:
                # 更新均值
                delta = feature - self.feature_means[i]
                self.feature_means[i] += delta / self.feature_update_count
                
                # 更新方差（使用Welford算法）
                delta2 = feature - self.feature_means[i]
                self.feature_stds[i] += delta * delta2
            
            # 计算标准差
            if self.feature_update_count > 1:
                variance = self.feature_stds[i] / (self.feature_update_count - 1)
                std_dev = math.sqrt(max(variance, 1e-8))  # 避免除零
            else:
                std_dev = 1.0
            
            # Z-Score归一化
            if std_dev > 1e-6:
                normalized_feature = (feature - self.feature_means[i]) / std_dev
                # 限制极值，避免梯度爆炸
                normalized_feature = max(-5.0, min(5.0, normalized_feature))
            else:
                normalized_feature = 0.0
            
            normalized.append(normalized_feature)
        
        return normalized

    # ── 序列化 ───────────────────────────────────────────────────────────────
    def to_dict(self) -> Dict[str, Any]:
        return {
            "w": self.w,
            "b": self.b,
            "feedback_count": self.feedback_count,
            "running_mae": self.running_mae,
            "feature_means": self.feature_means,
            "feature_stds": self.feature_stds,
            "feature_update_count": self.feature_update_count,
            "adaptive_l2_reg": self.adaptive_l2_reg,
            "momentum_w": self.momentum_w,
            "momentum_b": self.momentum_b,
            "velocity_w": self.velocity_w,
            "velocity_b": self.velocity_b,
        }

    @classmethod
    def from_dict(cls, d: Dict[str, Any]) -> "SGDPredictor":
        obj = cls()
        obj.w = list(d.get("w", [0.0] * cls.N_FEATURES))
        obj.b = float(d.get("b", 0.0))
        obj.feedback_count = int(d.get("feedback_count", 0))
        obj.running_mae = float(d.get("running_mae", 0.0))
        
        # 新增参数的兼容性处理
        obj.feature_means = list(d.get("feature_means", [0.0] * cls.N_FEATURES))
        obj.feature_stds = list(d.get("feature_stds", [0.0] * cls.N_FEATURES))
        obj.feature_update_count = int(d.get("feature_update_count", 0))
        obj.adaptive_l2_reg = float(d.get("adaptive_l2_reg", 0.001))
        obj.momentum_w = list(d.get("momentum_w", [0.0] * cls.N_FEATURES))
        obj.momentum_b = float(d.get("momentum_b", 0.0))
        obj.velocity_w = list(d.get("velocity_w", [0.0] * cls.N_FEATURES))
        obj.velocity_b = float(d.get("velocity_b", 0.0))
        
        # 兼容旧模型参数长度不一致
        if len(obj.w) != cls.N_FEATURES:
            obj.w = [0.0] * cls.N_FEATURES
        if len(obj.feature_means) != cls.N_FEATURES:
            obj.feature_means = [0.0] * cls.N_FEATURES
        if len(obj.feature_stds) != cls.N_FEATURES:
            obj.feature_stds = [0.0] * cls.N_FEATURES
        if len(obj.momentum_w) != cls.N_FEATURES:
            obj.momentum_w = [0.0] * cls.N_FEATURES
        if len(obj.velocity_w) != cls.N_FEATURES:
            obj.velocity_w = [0.0] * cls.N_FEATURES
            
        return obj


class AdvancedEnsembleClassifier:
    """增强的集成分类器，支持多种机器学习算法"""
    
    def __init__(self, classifier_id: str, model_type: str = "heuristic"):
        self.classifier_id = classifier_id
        self.model_type = model_type
        self.weight = 1.0
        self.accuracy = 0.5
        self.error_count = 0
        self.correct_count = 0
        self.total_predictions = 0
        self.created_at = datetime.now()
        
        # 根据类型初始化不同的模型
        self.model = self._initialize_model(model_type)
        self.feature_buffer = []  # 用于批量训练
        self.target_buffer = []
        
    def _initialize_model(self, model_type: str):
        """初始化不同类型的机器学习模型"""
        try:
            if model_type == "random_forest":
                from sklearn.ensemble import RandomForestRegressor
                return RandomForestRegressor(n_estimators=50, max_depth=10, random_state=42)
            elif model_type == "xgboost":
                try:
                    from xgboost import XGBRegressor
                    return XGBRegressor(n_estimators=50, max_depth=6, random_state=42)
                except ImportError:
                    # 如果没有xgboost，回退到随机森林
                    from sklearn.ensemble import RandomForestRegressor
                    return RandomForestRegressor(n_estimators=50, max_depth=10, random_state=42)
            elif model_type == "linear":
                from sklearn.linear_model import SGDRegressor
                return SGDRegressor(learning_rate='adaptive', random_state=42)
            else:
                return None  # 启发式模型
        except ImportError:
            return None  # 回退到启发式
    
    def predict(self, feature_row: Dict[str, Any]) -> float:
        """使用该分类器进行预测"""
        if self.model is None:
            return self._heuristic_predict(feature_row)
        
        # 如果是sklearn模型且已训练
        if hasattr(self.model, 'predict') and len(self.feature_buffer) >= 10:
            try:
                # 将特征转换为模型可用格式
                features = self._extract_features_for_ml(feature_row)
                prediction = self.model.predict([features])[0]
                return max(prediction, 5.0)  # 确保预测值合理
            except:
                return self._heuristic_predict(feature_row)
        else:
            return self._heuristic_predict(feature_row)
    
    def _extract_features_for_ml(self, feature_row: Dict[str, Any]) -> List[float]:
        """为机器学习模型提取特征"""
        # 简化的特征提取，实际中应该与SGDPredictor的_encode方法保持一致
        fruit_type = str(feature_row.get("fruit_type", "apple"))
        season = str(feature_row.get("season", "autumn"))
        terrain_type = str(feature_row.get("terrain_type", "plain"))
        worker_skill_level = str(feature_row.get("worker_skill_level", "medium"))
        
        # 数值化特征
        fruit_map = {"apple": 1, "pear": 2, "grape": 3, "orange": 4, "strawberry": 5}
        season_map = {"spring": 1, "summer": 2, "autumn": 3, "winter": 4}
        terrain_map = {"plain": 1, "hilly": 2, "mountain": 3}
        skill_map = {"low": 1, "medium": 2, "high": 3}
        
        return [
            fruit_map.get(fruit_type, 1),
            season_map.get(season, 3),
            terrain_map.get(terrain_type, 1),
            skill_map.get(worker_skill_level, 2),
            float(feature_row.get("requested_weight", 0)) / 1000.0,  # 归一化
        ]
    
    def _heuristic_predict(self, feature_row: Dict[str, Any]) -> float:
        """改进的启发式预测"""
        fruit_type = feature_row.get("fruit_type", "apple")
        season = feature_row.get("season", "autumn")
        terrain_type = feature_row.get("terrain_type", "plain")
        worker_skill_level = feature_row.get("worker_skill_level", "medium")
        weather_condition = feature_row.get("weather_condition", "sunny")
        
        base_efficiency = (
            PredictionAlgorithm.FRUIT_BASE.get(fruit_type, {"efficiency": 40.0})["efficiency"]
            * PredictionAlgorithm.SEASON_FACTOR.get(season, 1.0)
            * PredictionAlgorithm.TERRAIN_FACTOR.get(terrain_type, 1.0)
            * PredictionAlgorithm.SKILL_FACTOR.get(worker_skill_level, 1.0)
            * PredictionAlgorithm.WEATHER_EFFICIENCY_FACTOR.get(weather_condition, 1.0)
        )
        
        # 添加一些随机性以增加多样性
        import random
        diversity_factor = 1.0 + (random.random() - 0.5) * 0.1  # ±5%的随机性
        
        return max(base_efficiency * diversity_factor, 5.0)
    
    def update_weight(self, is_correct: bool, error_magnitude: float = 0.0, 
                     feature_row: Dict[str, Any] = None, actual_value: float = None):
        """
        改进的权重更新，考虑预测置信度和分类器多样性
        """
        self.total_predictions += 1
        
        if is_correct:
            self.correct_count += 1
            # 预测正确，根据置信度调整权重增长
            confidence_bonus = 1.0 + (1.0 - error_magnitude) * 0.1  # 误差越小奖励越大
            self.weight = min(self.weight * 1.05 * confidence_bonus, 2.0)
        else:
            self.error_count += 1
            # 预测错误，根据误差大小调整权重衰减
            error_penalty = max(0.7, 1.0 - error_magnitude * 0.5)  # 误差越大惩罚越重
            self.weight = max(self.weight * error_penalty, 0.1)
        
        # 更新准确率
        if self.total_predictions > 0:
            self.accuracy = self.correct_count / self.total_predictions
        
        # 如果有机器学习模型，收集训练数据
        if self.model is not None and feature_row is not None and actual_value is not None:
            features = self._extract_features_for_ml(feature_row)
            self.feature_buffer.append(features)
            self.target_buffer.append(actual_value)
            
            # 当有足够数据时进行训练
            if len(self.feature_buffer) >= 20 and len(self.feature_buffer) % 10 == 0:
                self._train_model()
    
    def calculate_diversity_score(self, other_classifiers: List['AdvancedEnsembleClassifier'], 
                                 feature_row: Dict[str, Any]) -> float:
        """
        计算与其他分类器的多样性分数
        多样性越高，集成效果越好
        """
        if not other_classifiers:
            return 1.0
        
        my_prediction = self.predict(feature_row)
        other_predictions = [c.predict(feature_row) for c in other_classifiers]
        
        # 计算预测差异的标准差
        all_predictions = [my_prediction] + other_predictions
        mean_pred = sum(all_predictions) / len(all_predictions)
        variance = sum((p - mean_pred) ** 2 for p in all_predictions) / len(all_predictions)
        
        # 多样性分数：方差越大，多样性越高
        diversity_score = min(math.sqrt(variance) / mean_pred, 1.0) if mean_pred > 0 else 0.0
        
        return diversity_score
    
    def _train_model(self):
        """训练机器学习模型"""
        if self.model is None or len(self.feature_buffer) < 10:
            return
        
        try:
            # 只保留最近的数据
            max_samples = 200
            if len(self.feature_buffer) > max_samples:
                self.feature_buffer = self.feature_buffer[-max_samples:]
                self.target_buffer = self.target_buffer[-max_samples:]
            
            self.model.fit(self.feature_buffer, self.target_buffer)
        except Exception as e:
            # 训练失败时不影响主流程
            pass
    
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
        self.ensemble_classifiers: List[AdvancedEnsembleClassifier] = []
        self.max_ensemble_size = 5
        self.prediction_history = deque(maxlen=1000)
        self.concept_drift_threshold = 0.15
        
        # 集成ADWIN概念漂移检测器
        self.adwin_detector = HybridDriftDetector(
            adwin_delta=0.002,  # 99.8%置信度
            ddm_alpha_warning=2.0,
            ddm_alpha_drift=3.0
        )

        self.load_models()
        self._initialize_ensemble()

    def _initialize_ensemble(self):
        """初始化增强的集成分类器"""
        # 创建多样化的分类器组合
        classifier_types = ["heuristic", "linear", "random_forest", "xgboost", "heuristic"]
        
        for i, model_type in enumerate(classifier_types):
            classifier = AdvancedEnsembleClassifier(
                classifier_id=f"classifier_{i}_{model_type}",
                model_type=model_type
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
        # 输入数据验证
        is_valid, validation_message = self._validate_input_data(**kwargs)
        if not is_valid:
            raise ValueError(f"输入数据验证失败: {validation_message}")
        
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

        # 增强的概念漂移检测
        drift_info = self._detect_concept_drift_enhanced()

        # 预测质量评估
        prediction_quality = self._assess_prediction_quality(feature_row, efficiency)

        algorithm_summary = {
            "base_efficiency": round(self._base_efficiency(fruit_type, season, terrain_type, worker_skill_level), 2),
            "base_cost_per_kg": round(self._base_cost_per_kg(fruit_type, season, urgency), 2),
            "adaptive_efficiency": round(efficiency, 2),
            "adaptive_cost_per_kg": round(cost_per_kg, 2),
            "loss_rate": round(loss_rate, 4),
            "model_weight": round(model_weight, 4),
            "ensemble_size": len(self.ensemble_classifiers),
            "drift_info": drift_info,
            "prediction_quality": prediction_quality,
            "weather_condition": weather_condition,
            "weather_efficiency_factor": self.WEATHER_EFFICIENCY_FACTOR.get(weather_condition, 1.0),
            "demand_dimension": "orange_size" if mode == "demand" and fruit_type == "orange" else "fruit_type",
            # SGD 在线学习状态
            "sgd_feedback_count": self.sgd.feedback_count,
            "sgd_blend_alpha": round(self.sgd.blend_alpha(), 3),
            "sgd_stage": (
                "冷启动（规则兜底）" if self.sgd.feedback_count < self.sgd.min_samples_start
                else "成长期（SGD逐步接管）" if self.sgd.feedback_count < self.sgd.min_samples_full
                else "成熟期（SGD主导）"
            ),
            "sgd_running_mae": round(self.sgd.running_mae, 3),
            "sgd_learning_rate": round(self.sgd.learning_rate, 6),
            "strategy": "Enhanced SGD online learning + Advanced ensemble + Drift detection",
            "validation_status": validation_message,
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

    def _assess_prediction_quality(self, feature_row: Dict[str, Any], efficiency: float) -> Dict[str, Any]:
        """评估预测质量"""
        quality_score = 0.8  # 基础质量分数
        
        # 基于反馈数量调整
        if self.sgd.feedback_count > 100:
            quality_score += 0.15
        elif self.sgd.feedback_count > 50:
            quality_score += 0.1
        elif self.sgd.feedback_count < 10:
            quality_score -= 0.2
        
        # 基于集成分类器一致性调整
        predictions = []
        for classifier in self.ensemble_classifiers:
            pred = classifier.predict(feature_row)
            predictions.append(pred)
        
        if len(predictions) > 1:
            pred_std = (sum((p - sum(predictions)/len(predictions))**2 for p in predictions) / len(predictions)) ** 0.5
            consistency_score = max(0, 1 - pred_std / (sum(predictions)/len(predictions)))
            quality_score = quality_score * 0.7 + consistency_score * 0.3
        
        # 基于SGD运行MAE调整
        if self.sgd.running_mae > 0:
            mae_penalty = min(self.sgd.running_mae / 10.0, 0.3)
            quality_score -= mae_penalty
        
        quality_score = max(0.1, min(1.0, quality_score))
        
        return {
            "overall_score": round(quality_score, 3),
            "feedback_count": self.sgd.feedback_count,
            "ensemble_consistency": round(1 - pred_std / (sum(predictions)/len(predictions)), 3) if len(predictions) > 1 else 1.0,
            "sgd_mae": round(self.sgd.running_mae, 3),
            "confidence_level": "高" if quality_score > 0.8 else "中" if quality_score > 0.6 else "低"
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
        """
        改进的集成学习预测，考虑分类器多样性
        """
        if not self.ensemble_classifiers:
            return self._base_efficiency(
                feature_row["fruit_type"],
                feature_row["season"],
                feature_row["terrain_type"],
                feature_row["worker_skill_level"],
            )
        
        # 计算每个分类器的预测和多样性权重
        predictions = []
        diversity_weights = []
        
        for i, classifier in enumerate(self.ensemble_classifiers):
            prediction = classifier.predict(feature_row)
            
            # 计算多样性分数
            other_classifiers = [c for j, c in enumerate(self.ensemble_classifiers) if j != i]
            diversity_score = classifier.calculate_diversity_score(other_classifiers, feature_row)
            
            # 综合权重：准确率权重 × 多样性权重
            accuracy_weight = classifier.weight * classifier.accuracy
            diversity_weight = diversity_score * 0.3 + 0.7  # 多样性占30%权重
            final_weight = accuracy_weight * diversity_weight
            
            predictions.append(prediction)
            diversity_weights.append(final_weight)
        
        # 加权平均预测
        total_weight = sum(diversity_weights)
        if total_weight <= 0:
            total_weight = 1.0
        
        weighted_prediction = sum(
            pred * weight for pred, weight in zip(predictions, diversity_weights)
        ) / total_weight
        
        return weighted_prediction
    
    def _detect_concept_drift(self) -> bool:
        """检测概念漂移（DWM思想）"""
        if len(self.prediction_history) < 100:
            return False
        
        # 计算最近100条预测的准确率
        recent_predictions = list(self.prediction_history)[-100:]
        recent_accuracy = sum(1 for p in recent_predictions if p.get("is_correct", False)) / len(recent_predictions)
        
        # 计算历史平均准确率
        historical_accuracy = sum(1 for p in self.prediction_history if p.get("is_correct", False)) / len(self.prediction_history)
        
        # 如果准确率下降超过阈值，说明发生了概念漂移
        drift_detected = (historical_accuracy - recent_accuracy) > self.concept_drift_threshold
        
        if drift_detected:
            # 概念漂移时，引入新分类器
            self._add_new_classifier()
            # 淘汰表现最差的分类器
            self._retire_worst_classifier()
        
        return drift_detected
    
    def _add_new_classifier(self):
        """添加新的分类器（DWM的"引进新人"）"""
        if len(self.ensemble_classifiers) < self.max_ensemble_size:
            # 随机选择一种模型类型
            import random
            model_types = ["heuristic", "linear", "random_forest", "xgboost"]
            model_type = random.choice(model_types)
            
            new_id = f"classifier_{len(self.ensemble_classifiers)}_{model_type}"
            new_classifier = AdvancedEnsembleClassifier(new_id, model_type)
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
    
    def _validate_input_data(self, **kwargs) -> Tuple[bool, str]:
        """验证输入数据质量"""
        try:
            # 基本参数检查
            mode = kwargs.get("mode")
            if mode not in ["target", "budget", "demand"]:
                return False, f"无效的预测模式: {mode}"
            
            fruit_type = kwargs.get("fruit_type")
            if not fruit_type or fruit_type not in self.FRUIT_BASE:
                return False, f"无效的水果类型: {fruit_type}"
            
            # 数值范围检查
            if mode == "target":
                target_weight = kwargs.get("target_weight")
                if not target_weight or float(target_weight) <= 0 or float(target_weight) > 100000:
                    return False, "目标重量必须在0-100000kg之间"
            
            elif mode == "budget":
                budget = kwargs.get("budget")
                if not budget or float(budget) <= 0 or float(budget) > 1000000:
                    return False, "预算必须在0-1000000元之间"
            
            # 异常值检测
            requested_weight = kwargs.get("target_weight") or kwargs.get("budget", 0)
            if requested_weight and self._is_outlier(float(requested_weight)):
                return False, f"检测到异常值，请检查输入: {requested_weight}"
            
            return True, "验证通过"
            
        except Exception as e:
            return False, f"数据验证失败: {str(e)}"
    
    def _is_outlier(self, value: float) -> bool:
        """简单的异常值检测"""
        # 基于历史数据的简单异常检测
        if len(self.prediction_history) < 10:
            return False
        
        # 获取历史预测值
        historical_values = [p.get("predicted_value", 0) for p in self.prediction_history]
        if not historical_values:
            return False
        
        # 使用IQR方法检测异常值
        historical_values.sort()
        n = len(historical_values)
        q1 = historical_values[n // 4]
        q3 = historical_values[3 * n // 4]
        iqr = q3 - q1
        
        lower_bound = q1 - 1.5 * iqr
        upper_bound = q3 + 1.5 * iqr
        
        return value < lower_bound or value > upper_bound
    
    def _detect_concept_drift_enhanced(self) -> Dict[str, Any]:
        """增强的概念漂移检测"""
        if len(self.prediction_history) < 100:
            return {"drift_detected": False, "confidence": 0.0, "drift_type": "insufficient_data"}
        
        # 计算最近100条预测的准确率
        recent_predictions = list(self.prediction_history)[-100:]
        recent_accuracy = sum(1 for p in recent_predictions if p.get("is_correct", False)) / len(recent_predictions)
        
        # 计算历史平均准确率
        historical_accuracy = sum(1 for p in self.prediction_history if p.get("is_correct", False)) / len(self.prediction_history)
        
        # 计算准确率下降幅度
        accuracy_drop = historical_accuracy - recent_accuracy
        drift_detected = accuracy_drop > self.concept_drift_threshold
        
        # 计算置信度
        confidence = min(accuracy_drop / self.concept_drift_threshold, 1.0) if drift_detected else 0.0
        
        # 检测漂移类型
        drift_type = self._classify_drift_type(recent_predictions)
        
        result = {
            "drift_detected": drift_detected,
            "confidence": confidence,
            "drift_type": drift_type,
            "recent_accuracy": recent_accuracy,
            "historical_accuracy": historical_accuracy,
            "accuracy_drop": accuracy_drop,
            "threshold": self.concept_drift_threshold
        }
        
        if drift_detected:
            # 概念漂移时，引入新分类器
            self._add_new_classifier()
            # 淘汰表现最差的分类器
            self._retire_worst_classifier()
        
        return result
    
    def _classify_drift_type(self, recent_predictions: List[Dict]) -> str:
        """分类漂移类型"""
        if len(recent_predictions) < 50:
            return "insufficient_data"
        
        # 计算误差趋势
        errors = [p.get("error_rate", 0) for p in recent_predictions[-50:]]
        
        # 线性趋势检测
        x = list(range(len(errors)))
        n = len(errors)
        sum_x = sum(x)
        sum_y = sum(errors)
        sum_xy = sum(x[i] * errors[i] for i in range(n))
        sum_x2 = sum(x[i] ** 2 for i in range(n))
        
        # 计算斜率
        slope = (n * sum_xy - sum_x * sum_y) / (n * sum_x2 - sum_x ** 2) if (n * sum_x2 - sum_x ** 2) != 0 else 0
        
        # 计算方差
        variance = sum((e - sum_y/n) ** 2 for e in errors) / n
        
        if abs(slope) > 0.01 and variance < 0.1:
            return "gradual_drift"  # 渐变漂移
        elif variance > 0.2:
            return "abrupt_drift"   # 突变漂移
        elif self._detect_periodicity(errors):
            return "periodic_drift" # 周期漂移
        else:
            return "random_drift"   # 随机漂移
    
    def _detect_periodicity(self, errors: List[float]) -> bool:
        """检测周期性"""
        if len(errors) < 20:
            return False
        
        # 简单的自相关检测
        n = len(errors)
        mean_error = sum(errors) / n
        
        # 检测周期长度为7的周期性（可能的周期性模式）
        period = 7
        if n < period * 2:
            return False
        
        correlation = 0
        for i in range(n - period):
            correlation += (errors[i] - mean_error) * (errors[i + period] - mean_error)
        
        correlation /= (n - period)
        
        # 如果相关性足够强，认为存在周期性
        return abs(correlation) > 0.1
    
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
        增强的预测反馈记录，集成ADWIN概念漂移检测
        """
        error = abs(actual_value - predicted_value)
        error_rate = error / max(actual_value, 1.0)
        is_correct = error_rate < 0.1

        # ── 1. ADWIN概念漂移检测 ──────────────────────────────────────────────
        adwin_drift_detected = self.adwin_detector.add_element(error, not is_correct)
        
        # ── 2. DWM 权重更新 + ML模型训练 ──────────────────────────────────────
        for classifier in self.ensemble_classifiers:
            # 传递更多信息给分类器进行训练
            classifier.update_weight(
                is_correct=is_correct, 
                error_magnitude=error_rate,
                feature_row=feature_row,
                actual_value=actual_value
            )

        # ── 3. SGD 在线学习 ──────────────────────────────────────────────────
        sgd_updated = False
        if feature_row and actual_workers > 0 and actual_work_days > 0:
            actual_efficiency = actual_value / (actual_workers * actual_work_days)
            # 效率物理上界 200，下界 1
            if 1.0 <= actual_efficiency <= 200.0:
                self.sgd.partial_fit(feature_row, actual_efficiency)
                self._save_sgd_model()
                sgd_updated = True

        # ── 4. 历史记录 ──────────────────────────────────────────────────────
        feedback_record = {
            "prediction_id": prediction_id,
            "actual_value": actual_value,
            "predicted_value": predicted_value,
            "error": error,
            "error_rate": error_rate,
            "is_correct": is_correct,
            "timestamp": datetime.now().isoformat(),
            "feature_row": feature_row,
            "actual_workers": actual_workers,
            "actual_work_days": actual_work_days,
            "adwin_drift": adwin_drift_detected,
        }
        
        self.prediction_history.append(feedback_record)

        # ── 5. 概念漂移响应 ──────────────────────────────────────────────────
        drift_response_triggered = False
        if adwin_drift_detected:
            self._handle_concept_drift()
            drift_response_triggered = True
        
        return {
            "feedback_processed": True,
            "error_rate": error_rate,
            "is_correct": is_correct,
            "ensemble_size": len(self.ensemble_classifiers),
            "sgd_updated": sgd_updated,
            "adwin_drift_detected": adwin_drift_detected,
            "drift_response_triggered": drift_response_triggered,
            "adwin_info": self.adwin_detector.get_drift_info()
        }
    
    def _handle_concept_drift(self):
        """处理概念漂移事件"""
        # 1. 降低所有分类器的权重（概念可能已经改变）
        for classifier in self.ensemble_classifiers:
            classifier.weight *= 0.8
        
        # 2. 添加新的分类器
        self._add_new_classifier()
        
        # 3. 淘汰表现最差的分类器
        self._retire_worst_classifier()
        
        # 4. 重置SGD的部分参数（保留学到的知识但降低置信度）
        if hasattr(self.sgd, 'performance_history'):
            # 只保留最近的性能历史
            recent_history = list(self.sgd.performance_history)[-10:]
            self.sgd.performance_history.clear()
            self.sgd.performance_history.extend(recent_history)

    def _trigger_model_retraining(self):
        """触发模型重训练（当检测到严重概念漂移时）"""
        try:
            # 收集最近的训练数据
            recent_data = []
            for record in list(self.prediction_history)[-100:]:  # 最近100条
                if (record.get("feature_row") and 
                    record.get("actual_workers", 0) > 0 and 
                    record.get("actual_work_days", 0) > 0):
                    
                    actual_efficiency = (record["actual_value"] / 
                                       (record["actual_workers"] * record["actual_work_days"]))
                    
                    if 1.0 <= actual_efficiency <= 200.0:
                        recent_data.append({
                            "features": record["feature_row"],
                            "target": actual_efficiency
                        })
            
            # 如果有足够的数据，重训练所有ML分类器
            if len(recent_data) >= 20:
                for classifier in self.ensemble_classifiers:
                    if hasattr(classifier, '_train_model') and classifier.model is not None:
                        # 清空缓冲区并重新填充
                        classifier.feature_buffer = []
                        classifier.target_buffer = []
                        
                        for data_point in recent_data:
                            features = classifier._extract_features_for_ml(data_point["features"])
                            classifier.feature_buffer.append(features)
                            classifier.target_buffer.append(data_point["target"])
                        
                        classifier._train_model()
                        
        except Exception as e:
            # 重训练失败不影响主流程
            pass

    def _detect_concept_drift(self) -> bool:
        """保持向后兼容的简单漂移检测"""
        drift_info = self._detect_concept_drift_enhanced()
        return drift_info["drift_detected"]
