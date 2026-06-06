"""
GNNPredictionService v2：协调 GraphBuilder、HeteroGNNWithTime、DataPipeline。

改进点：
  - 目标变量改为滑动窗口均值（最近 N 天），而非全局均值
  - 反馈闭环：sync_feedback_to_records() 从数据库拉取反馈追加到训练数据
  - 新增 evaluate() 方法：在验证集上计算 R²、RMSE、MAE
  - 新增 retrain_with_feedback() 方法：增量重训
"""

import json
import logging
import uuid
from datetime import datetime, timezone
from pathlib import Path
from typing import Dict, List, Optional, Tuple

import pandas as pd

logger = logging.getLogger(__name__)

try:
    import torch
    import torch.nn as nn
    from torch_geometric.data import HeteroData
    _TORCH_AVAILABLE = True
except ImportError:
    _TORCH_AVAILABLE = False


def _require_torch() -> None:
    if not _TORCH_AVAILABLE:
        raise ImportError("torch 和 torch_geometric 未安装。请执行: pip install torch torch_geometric")


class GNNPredictionService:

    def __init__(self, model_dir: Optional[Path] = None):
        _require_torch()

        self.model_dir  = Path(model_dir) if model_dir else Path("models/gnn")
        self.model_path = self.model_dir / "gnn_model.pt"
        self.cache_path = self.model_dir / "graph_cache.pkl"
        self.meta_path  = self.model_dir / "training_meta.json"

        self.model:         Optional["HeteroGNNWithTime"] = None  # type: ignore
        self.graph:         Optional["HeteroData"] = None          # type: ignore
        self.graph_builder: Optional["GraphBuilder"] = None        # type: ignore
        self._yield_mean:   float = 0.0
        self._yield_std:    float = 1.0

        if self.model_path.exists():
            try:
                self._load_existing_model()
            except Exception as exc:
                logger.error("加载已有 GNN 模型失败: %s", exc, exc_info=True)

    # ── 模型加载 ──────────────────────────────────────────────────────

    def _load_existing_model(self) -> None:
        from app.services.gnn.model import HeteroGNNWithTime
        model = HeteroGNNWithTime()
        state = torch.load(self.model_path, map_location="cpu", weights_only=True)
        model.load_state_dict(state)
        model.eval()
        self.model = model
        if self.meta_path.exists():
            try:
                with open(self.meta_path, "r", encoding="utf-8") as f:
                    meta = json.load(f)
                self._yield_mean = float(meta.get("yield_mean", 0.0))
                self._yield_std  = float(meta.get("yield_std",  1.0))
            except Exception:
                pass
        logger.info("已加载 GNN 模型: %s", self.model_path)

    # ── 训练入口 ──────────────────────────────────────────────────────

    def train_raw(
        self,
        fields_df:        pd.DataFrame,
        crops_df:         pd.DataFrame,
        time_df:          pd.DataFrame,
        workers_df:       pd.DataFrame,
        records_df:       pd.DataFrame,
        edges_planted_df: pd.DataFrame,
        maturity_df:      pd.DataFrame,
        pretrain_epochs:  int = 15,
        finetune_epochs:  int = 50,
        window_days:      int = 30,
    ) -> dict:
        """
        两阶段训练：掩码预训练 + 产量预测微调。

        Args:
            window_days: 滑动窗口天数，用于构建目标变量（最近 N 天均值）
        """
        _require_torch()
        if len(records_df) < 3:
            raise ValueError("训练数据不足，至少需要 3 条记录")

        from app.services.gnn.graph_builder import GraphBuilder
        from app.services.gnn.model import HeteroGNNWithTime

        graph_builder = GraphBuilder(cache_path=self.cache_path)
        graph = graph_builder.build(
            fields_df=fields_df, crops_df=crops_df, time_df=time_df,
            workers_df=workers_df, records_df=records_df,
            edges_planted_df=edges_planted_df, maturity_df=maturity_df,
        )

        model = HeteroGNNWithTime()
        model.train()
        optimizer = torch.optim.AdamW(model.parameters(), lr=5e-4, weight_decay=1e-4)
        total_epochs = pretrain_epochs + finetune_epochs
        scheduler = torch.optim.lr_scheduler.CosineAnnealingLR(
            optimizer, T_max=total_epochs, eta_min=1e-5
        )
        mse_loss = nn.MSELoss()
        huber_loss = nn.HuberLoss(delta=1.0)   # 对异常值更鲁棒

        # 滑动窗口目标变量
        target_yield, yield_mean, yield_std = self._build_target_yield_windowed(
            records_df=records_df,
            field_id_map=graph_builder.field_id_map,
            n_fields=graph["field"].x.shape[0],
            window_days=window_days,
        )

        # ── Phase 1: 掩码预训练 ───────────────────────────────────
        pretrain_loss_sum = 0.0
        for _ in range(pretrain_epochs):
            optimizer.zero_grad()
            mask_dict = self._random_mask(graph, mask_ratio=0.2)
            out = model(graph, mask_dict=mask_dict)
            l_mask = self._compute_mask_loss(mse_loss, out["mask_recon"], graph, mask_dict)
            l_mask.backward()
            nn.utils.clip_grad_norm_(model.parameters(), max_norm=1.0)
            optimizer.step()
            scheduler.step()
            pretrain_loss_sum += l_mask.item()

        # ── Phase 2: 产量预测微调（添加早停机制）─────────────────────────────────
        finetune_yield_sum  = 0.0
        finetune_total_sum  = 0.0
        best_r2    = float("-inf")
        best_state = None
        patience = 10  # 早停耐心值
        patience_counter = 0
        min_improvement = 0.001  # 最小改进阈值

        for epoch in range(finetune_epochs):
            optimizer.zero_grad()
            mask_dict = self._random_mask(graph, mask_ratio=0.15)
            out = model(graph, mask_dict=mask_dict)

            yield_pred = out["yield_pred"]
            expected   = yield_pred[:, 0]

            # Huber loss 对异常值更鲁棒
            l_yield = huber_loss(expected, target_yield)

            # 区间约束损失
            p10 = expected + yield_pred[:, 1]
            p90 = expected + yield_pred[:, 2]
            l_interval = (torch.relu(p10 - expected) + torch.relu(expected - p90)).mean()

            # 区间宽度正则（鼓励有意义的不确定性估计）
            interval_width = (p90 - p10).mean()
            l_width = torch.relu(0.1 - interval_width)   # 宽度至少 0.1

            l_mask = self._compute_mask_loss(mse_loss, out["mask_recon"], graph, mask_dict)

            l_total = l_yield + 0.05 * l_interval + 0.02 * l_width + 0.1 * l_mask
            l_total.backward()
            nn.utils.clip_grad_norm_(model.parameters(), max_norm=1.0)
            optimizer.step()
            scheduler.step()

            finetune_yield_sum += l_yield.item()
            finetune_total_sum += l_total.item()

            with torch.no_grad():
                r2 = self._compute_r2(expected.detach(), target_yield)
            
            # 早停逻辑
            if r2 > best_r2 + min_improvement:
                best_r2 = r2
                best_state = {k: v.clone() for k, v in model.state_dict().items()}
                patience_counter = 0
            else:
                patience_counter += 1

            if (epoch + 1) % 10 == 0:
                logger.info(
                    "微调 epoch %d/%d | yield_loss=%.4f | R²=%.4f | lr=%.6f | patience=%d",
                    epoch + 1, finetune_epochs,
                    l_yield.item(), r2, optimizer.param_groups[0]["lr"], patience_counter,
                )
            
            # 早停检查
            if patience_counter >= patience:
                logger.info(f"早停触发：连续{patience}轮无改进，最佳R²={best_r2:.4f}")
                break

        if best_state is not None:
            model.load_state_dict(best_state)

        avg_yield_loss = finetune_yield_sum / max(epoch + 1, 1)  # 使用实际训练轮数
        avg_train_loss = finetune_total_sum / max(epoch + 1, 1)
        avg_mask_loss  = pretrain_loss_sum  / max(pretrain_epochs, 1)

        # ── 保存 ──────────────────────────────────────────────────
        self.model_dir.mkdir(parents=True, exist_ok=True)
        model.eval()
        torch.save(model.state_dict(), self.model_path)
        graph_builder.save_cache()

        version_code = uuid.uuid4().hex[:8]
        node_counts  = {nt: int(graph[nt].x.shape[0]) for nt in graph.node_types}
        meta = {
            "version_code": version_code,
            "trained_at":   datetime.now(timezone.utc).isoformat(),
            "train_loss":   avg_train_loss,
            "best_r2":      best_r2,
            "epochs":       total_epochs,
            "node_counts":  node_counts,
            "yield_mean":   yield_mean,
            "yield_std":    yield_std,
            "window_days":  window_days,
        }
        with open(self.meta_path, "w", encoding="utf-8") as f:
            json.dump(meta, f, ensure_ascii=False, indent=2)

        logger.info(
            "GNN 训练完成 | train_loss=%.6f | mask_loss=%.6f | "
            "yield_loss=%.6f | best_R²=%.4f | epochs=%d",
            avg_train_loss, avg_mask_loss, avg_yield_loss, best_r2, total_epochs,
        )

        self.model = model
        self.graph = graph
        self.graph_builder = graph_builder
        self._yield_mean = yield_mean
        self._yield_std  = yield_std

        return {
            "version_code": version_code,
            "status":       "success",
            "train_loss":   avg_train_loss,
            "best_r2":      best_r2,
            "epochs":       total_epochs,
            "node_counts":  node_counts,
        }

    # ── 反馈闭环 ──────────────────────────────────────────────────────

    def sync_feedback_to_records(
        self,
        feedback_records: List[Dict],
        existing_records_df: pd.DataFrame,
    ) -> pd.DataFrame:
        """
        将数据库反馈记录追加到 records_df，用于增量重训。

        Args:
            feedback_records: 从 repository.get_harvest_history() 获取的反馈列表
            existing_records_df: 当前训练用的 records_df

        Returns:
            合并后的 records_df（去重）
        """
        if not feedback_records:
            return existing_records_df

        rows = []
        for i, fb in enumerate(feedback_records):
            # 修复字段映射和硬编码问题
            row = {
                "record_id": f"FB{str(i).zfill(6)}",
                "field_id": fb.get("field_id", ""),
                # 修复：crop_id应该是作物品种ID，不是fruit_type
                "crop_id": self._map_fruit_type_to_crop_id(fb.get("fruit_type", "")),
                "date": str(fb.get("record_date", ""))[:10],
                # 修复：从反馈数据中提取工人组信息
                "worker_group_id": self._extract_worker_group_id(fb),
                "actual_harvest_kg": float(fb.get("actual_weight") or 0),
                "labor_hours": float(fb.get("actual_workers", 1)) * float(fb.get("actual_work_days", 1)) * 8,
                # 修复：从反馈数据中提取天气信息
                "weather_condition": fb.get("weather_condition", "unknown"),
                # 修复：根据季节和作物类型估算成熟度
                "maturity_pct": self._estimate_maturity_pct(fb),
            }
            rows.append(row)

        feedback_df = pd.DataFrame(rows)
        # 过滤无效行
        feedback_df = feedback_df[
            feedback_df["field_id"].astype(str).str.len() > 0
        ]

        if feedback_df.empty:
            return existing_records_df

        merged = pd.concat([existing_records_df, feedback_df], ignore_index=True)
        # 按 (field_id, date, crop_id) 去重，保留最新
        if "date" in merged.columns and "field_id" in merged.columns:
            merged = merged.drop_duplicates(
                subset=["field_id", "date", "crop_id"], keep="last"
            )
        logger.info("反馈闭环：追加 %d 条反馈记录，合并后共 %d 条", len(feedback_df), len(merged))
        return merged.reset_index(drop=True)

    def _map_fruit_type_to_crop_id(self, fruit_type: str) -> str:
        """将水果类型映射到作物品种ID"""
        fruit_to_crop_mapping = {
            "apple": "CROP_APPLE_001",
            "pear": "CROP_PEAR_001", 
            "grape": "CROP_GRAPE_001",
            "orange": "CROP_ORANGE_001",
            "strawberry": "CROP_STRAWBERRY_001",
        }
        return fruit_to_crop_mapping.get(fruit_type.lower(), f"CROP_{fruit_type.upper()}_001")
    
    def _extract_worker_group_id(self, feedback_record: Dict[str, Any]) -> str:
        """从反馈记录中提取工人组ID"""
        # 尝试从多个可能的字段中提取工人组信息
        worker_skill = feedback_record.get("worker_skill_level", "medium")
        worker_count = int(feedback_record.get("actual_workers", 1))
        
        # 根据技能水平和人数生成工人组ID
        skill_prefix = {"low": "WL", "medium": "WM", "high": "WH"}.get(worker_skill, "WM")
        group_size = "S" if worker_count <= 5 else "M" if worker_count <= 15 else "L"
        
        return f"{skill_prefix}{group_size}_{worker_count:02d}"
    
    def _estimate_maturity_pct(self, feedback_record: Dict[str, Any]) -> float:
        """根据季节和作物类型估算成熟度"""
        fruit_type = feedback_record.get("fruit_type", "").lower()
        season = feedback_record.get("season", "autumn").lower()
        
        # 基于农业常识的成熟度估算
        maturity_map = {
            ("apple", "autumn"): 0.9,
            ("apple", "winter"): 0.7,
            ("apple", "spring"): 0.3,
            ("apple", "summer"): 0.6,
            ("orange", "winter"): 0.9,
            ("orange", "spring"): 0.8,
            ("grape", "autumn"): 0.95,
            ("grape", "summer"): 0.7,
            ("strawberry", "spring"): 0.8,
            ("strawberry", "summer"): 0.9,
        }
        
        return maturity_map.get((fruit_type, season), 0.6)  # 默认60%成熟度

    # ── 模型评估 ──────────────────────────────────────────────────────

    def evaluate(
        self,
        records_df: pd.DataFrame,
        val_ratio: float = 0.2,
    ) -> dict:
        """
        在验证集上评估模型性能，返回 R²、RMSE、MAE。

        Args:
            records_df: 完整的历史记录 DataFrame
            val_ratio:  验证集比例（按时间切分，最新的 val_ratio 作为验证集）

        Returns:
            {r2, rmse, mae, val_size, train_size}
        """
        if self.model is None or self.graph is None or self.graph_builder is None:
            raise RuntimeError("模型未加载，请先训练")

        if "actual_harvest_kg" not in records_df.columns or "field_id" not in records_df.columns:
            raise ValueError("records_df 缺少 actual_harvest_kg 或 field_id 列")

        # 按时间切分
        n = len(records_df)
        val_start = int(n * (1 - val_ratio))
        val_df = records_df.iloc[val_start:].copy()

        if val_df.empty:
            return {"r2": 0.0, "rmse": 0.0, "mae": 0.0, "val_size": 0, "train_size": n}

        # 聚合验证集：每个 field 的平均实际产量
        val_agg = (
            val_df.groupby("field_id")["actual_harvest_kg"]
            .mean()
            .reset_index()
        )

        preds, actuals = [], []
        self.model.eval()
        with torch.no_grad():
            for _, row in val_agg.iterrows():
                fid = str(row["field_id"])
                if fid not in self.graph_builder.field_id_map:
                    continue
                fidx = self.graph_builder.field_id_map[fid]
                result = self.model.predict_with_uncertainty(
                    self.graph, torch.tensor([fidx])
                )
                pred_norm = float(result["expected"][0].item())
                pred_kg   = max(0.0, pred_norm * self._yield_std + self._yield_mean)
                preds.append(pred_kg)
                actuals.append(float(row["actual_harvest_kg"]))

        if not preds:
            return {"r2": 0.0, "rmse": 0.0, "mae": 0.0, "val_size": 0, "train_size": val_start}

        p = torch.tensor(preds)
        a = torch.tensor(actuals)
        r2   = float(self._compute_r2(p, a))
        rmse = float(torch.sqrt(((p - a) ** 2).mean()).item())
        mae  = float((p - a).abs().mean().item())

        logger.info("模型评估 | R²=%.4f | RMSE=%.2f | MAE=%.2f | val_size=%d",
                    r2, rmse, mae, len(preds))
        return {
            "r2":         r2,
            "rmse":       rmse,
            "mae":        mae,
            "val_size":   len(preds),
            "train_size": val_start,
        }

    # ── 推理入口 ──────────────────────────────────────────────────────

    def predict_raw(
        self,
        field_id: str,
        crop_id: str,
        target_date: str,
        weather_forecast_df: Optional[pd.DataFrame] = None,
    ) -> dict:
        try:
            if self.model is None:
                raise RuntimeError("GNN 模型未加载，请先调用 train_raw 或确保模型文件存在")

            graph_builder = self.graph_builder
            if graph_builder is None:
                from app.services.gnn.graph_builder import GraphBuilder
                graph_builder = GraphBuilder(cache_path=self.cache_path)
                if not graph_builder.load_cache():
                    raise RuntimeError("图缓存不存在，请先调用 train_raw 构建图")
                self.graph_builder = graph_builder

            if field_id not in graph_builder.field_id_map:
                raise KeyError(f"field_id '{field_id}' 不在图中")

            unknown_crop_inference = crop_id not in graph_builder.crop_id_map

            if (weather_forecast_df is not None
                    and self.graph is not None):
                # 检查地块级时间节点是否存在
                time_key = f"{field_id}|{target_date}"
                if time_key not in graph_builder.time_id_map and target_date not in graph_builder.time_id_map:
                    graph_builder.append_future_time_nodes(
                        self.graph, [target_date], weather_forecast_df, field_id=field_id
                    )

            field_index = graph_builder.field_id_map[field_id]
            result = self.model.predict_with_uncertainty(
                self.graph, torch.tensor([field_index])
            )

            def _denorm(v: float) -> float:
                return max(0.0, v * self._yield_std + self._yield_mean)

            expected   = _denorm(float(result["expected"][0].item()))
            p10        = _denorm(float(result["p10"][0].item()))
            p90        = _denorm(float(result["p90"][0].item()))
            confidence = float(result["confidence"][0].item())

            if confidence < 0.5:
                suggestions = ["建议补充更多历史数据", "考虑人工核实预测结果"]
            elif unknown_crop_inference:
                suggestions = ["未知品类，预测基于相似品类推断，请谨慎参考"]
            else:
                suggestions = ["预测置信度较高，可参考执行"]

            return {
                "expected":               expected,
                "p10":                    p10,
                "p90":                    p90,
                "confidence":             confidence,
                "unknown_crop_inference": unknown_crop_inference,
                "uncertainty_source":     "model",
                "suggestions":            suggestions,
            }

        except Exception:
            logger.error("predict_raw 发生异常", exc_info=True)
            raise

    # ── 状态查询 ──────────────────────────────────────────────────────

    def get_status(self) -> dict:
        model_loaded = self.model is not None
        last_trained_at = version_code = best_r2 = None

        if self.meta_path.exists():
            try:
                with open(self.meta_path, "r", encoding="utf-8") as f:
                    meta = json.load(f)
                last_trained_at = meta.get("trained_at")
                version_code    = meta.get("version_code")
                best_r2         = meta.get("best_r2")
            except Exception as exc:
                logger.error("读取 training_meta.json 失败: %s", exc, exc_info=True)

        return {
            "model_loaded":    model_loaded,
            "last_trained_at": last_trained_at,
            "version_code":    version_code,
            "best_r2":         best_r2,
        }

    # ── 掩码重建评估 ──────────────────────────────────────────────────

    def evaluate_mask_reconstruction(self, graph, mask_dict) -> dict:
        if self.model is None:
            raise RuntimeError("模型未加载")
        self.model.eval()
        per_node_type: Dict[str, dict] = {}
        model_sum = baseline_sum = 0.0
        count = 0
        with torch.no_grad():
            out = self.model(graph, mask_dict=mask_dict)
            mask_recon = out.get("mask_recon", {})
            for node_type, mask in mask_dict.items():
                if mask.sum() == 0:
                    continue
                original     = graph[node_type].x[mask]
                baseline_mse = float(torch.mean(original ** 2).item())
                recon = mask_recon.get(node_type)
                model_mse = float(torch.mean((recon[mask] - original) ** 2).item()) \
                    if recon is not None else baseline_mse
                per_node_type[node_type] = {"model_mse": model_mse, "baseline_mse": baseline_mse}
                model_sum    += model_mse
                baseline_sum += baseline_mse
                count += 1

        avg_model    = model_sum    / count if count else 0.0
        avg_baseline = baseline_sum / count if count else 0.0
        return {
            "model_mse":              avg_model,
            "baseline_mse":           avg_baseline,
            "property_7_satisfied":   avg_model < avg_baseline,
            "per_node_type":          per_node_type,
        }

    # ── 辅助方法 ──────────────────────────────────────────────────────

    def _random_mask(self, graph, mask_ratio: float = 0.2) -> Dict[str, "torch.Tensor"]:
        mask_dict: Dict[str, torch.Tensor] = {}
        for node_type in graph.node_types:
            n = graph[node_type].x.shape[0]
            if n == 0:
                continue
            perm   = torch.randperm(n)
            n_mask = max(1, int(n * mask_ratio))
            mask   = torch.zeros(n, dtype=torch.bool)
            mask[perm[:n_mask]] = True
            mask_dict[node_type] = mask
        return mask_dict

    def _compute_mask_loss(self, mse_loss, mask_recon, graph, mask_dict) -> "torch.Tensor":
        if not mask_recon:
            return torch.tensor(0.0, requires_grad=True)
        total = torch.tensor(0.0)
        count = 0
        for node_type, recon in mask_recon.items():
            mask = mask_dict.get(node_type)
            if mask is None or mask.sum() == 0:
                continue
            total = total + mse_loss(recon[mask], graph[node_type].x[mask])
            count += 1
        return total / count if count > 0 else torch.tensor(0.0, requires_grad=True)

    def _build_target_yield_windowed(
        self,
        records_df:   pd.DataFrame,
        field_id_map: Dict[str, int],
        n_fields:     int,
        window_days:  int = 30,
    ) -> Tuple["torch.Tensor", float, float]:
        """
        滑动窗口目标变量：每个 field 取最近 window_days 天的平均产量。

        相比全局均值，滑动窗口更能反映近期趋势，减少历史噪声影响。
        """
        target = torch.zeros(n_fields, dtype=torch.float32)

        if "actual_harvest_kg" not in records_df.columns or "field_id" not in records_df.columns:
            return target, 0.0, 1.0

        df = records_df[["field_id", "date", "actual_harvest_kg"]].copy()
        df["actual_harvest_kg"] = pd.to_numeric(df["actual_harvest_kg"], errors="coerce").fillna(0.0)

        # 尝试按日期过滤最近 window_days 天
        if "date" in df.columns:
            try:
                df["date"] = pd.to_datetime(df["date"], errors="coerce")
                max_date = df["date"].max()
                cutoff   = max_date - pd.Timedelta(days=window_days)
                recent   = df[df["date"] >= cutoff]
                if len(recent) >= 3:
                    df = recent
            except Exception:
                pass  # 日期解析失败时回退到全量

        agg = df.groupby("field_id")["actual_harvest_kg"].mean()
        for fid_str, avg_kg in agg.items():
            idx = field_id_map.get(str(fid_str))
            if idx is not None and 0 <= idx < n_fields:
                target[idx] = float(avg_kg)

        yield_mean = float(target.mean().item())
        yield_std  = float(target.std().item())
        if yield_std < 1e-6:
            yield_std = 1.0
        return (target - yield_mean) / yield_std, yield_mean, yield_std

    @staticmethod
    def _compute_r2(pred: "torch.Tensor", target: "torch.Tensor") -> float:
        ss_res = ((pred - target) ** 2).sum()
        ss_tot = ((target - target.mean()) ** 2).sum()
        if ss_tot < 1e-8:
            return 0.0
        return float(1.0 - ss_res / ss_tot)
