"""
GraphBuilder v2：将规范化后的 DataFrame 构建为 PyG HeteroData 图对象。

改进点：
  - 时间节点改为地块级别（time_id = "field_id|date"），保留地块天气差异
  - 相似度边改为 top-K（每节点保留最相似的 K 个邻居），解决稀疏连通问题
  - matures_at 边支持 (field_id, crop_id, date) 三元组精确匹配
  - 缓存新增 time_id_map 的 field_id|date 格式
"""

import logging
import pickle
from pathlib import Path
from typing import Dict, List, Optional, Tuple

import pandas as pd
import torch
from torch_geometric.data import HeteroData

logger = logging.getLogger(__name__)

# top-K 相似邻居数（替代固定阈值，保证图连通性）
TOP_K_SIMILAR = 5


class GraphBuilder:

    SIMILARITY_THRESHOLD = 0.70   # 降低阈值，配合 top-K 使用

    def __init__(
        self,
        cache_path: Optional[Path] = None,
        similarity_threshold: float = SIMILARITY_THRESHOLD,
        top_k_similar: int = TOP_K_SIMILAR,
    ):
        self.cache_path = cache_path
        self.similarity_threshold = similarity_threshold
        self.top_k_similar = top_k_similar

        self.field_id_map:  Dict[str, int] = {}
        self.crop_id_map:   Dict[str, int] = {}
        self.time_id_map:   Dict[str, int] = {}   # "field_id|date" → index
        self.worker_id_map: Dict[str, int] = {}
        self.record_id_map: Dict[str, int] = {}

    # ── 主构建方法 ────────────────────────────────────────────────────

    def build(
        self,
        fields_df:        pd.DataFrame,
        crops_df:         pd.DataFrame,
        time_df:          pd.DataFrame,
        workers_df:       pd.DataFrame,
        records_df:       pd.DataFrame,
        edges_planted_df: pd.DataFrame,
        maturity_df:      pd.DataFrame,
    ) -> HeteroData:
        data = HeteroData()
        self._build_node_maps(fields_df, crops_df, time_df, workers_df, records_df)
        self._add_node_features(data, fields_df, crops_df, time_df, workers_df, records_df)
        self._add_structural_edges(data, edges_planted_df, records_df, maturity_df)
        self._add_similarity_edges_topk(data)
        self._add_time_sequence_order(data, time_df)
        return data

    # ── 节点映射 ──────────────────────────────────────────────────────

    def _build_node_maps(self, fields_df, crops_df, time_df, workers_df, records_df):
        self.field_id_map  = {str(v): i for i, v in enumerate(fields_df["field_id"])}
        self.crop_id_map   = {str(v): i for i, v in enumerate(crops_df["crop_id"])}
        self.worker_id_map = {str(v): i for i, v in enumerate(workers_df["worker_group_id"])}
        self.record_id_map = {str(v): i for i, v in enumerate(records_df["record_id"])}

        # 时间节点：优先用 time_id 列（地块级），回退到 date 列
        if "time_id" in time_df.columns:
            self.time_id_map = {str(v): i for i, v in enumerate(time_df["time_id"])}
        else:
            self.time_id_map = {str(v): i for i, v in enumerate(time_df["date"])}

    # ── 节点特征 ──────────────────────────────────────────────────────

    def _add_node_features(self, data, fields_df, crops_df, time_df, workers_df, records_df):
        from app.services.gnn.model import NODE_FEAT_DIM

        field_cols  = ["area_acres","soil_ph","organic_matter_pct",
                       "elevation_m","slope_degree","irrigation_score","last_3y_avg_yield"]
        crop_cols   = ["avg_maturity_days","yield_per_plant_kg","plants_per_acre",
                       "harvest_efficiency_kg_per_manhour","price_per_kg"]
        time_cols   = ["day_of_year","days_since_last_harvest","temp_max_c","temp_min_c",
                       "rainfall_mm","humidity_pct","sunshine_hours","wind_speed_ms",
                       "maturity_pct_avg"]
        worker_cols = ["worker_count","skill_level_encoded",
                       "availability_ratio","avg_labor_hours_per_day"]
        record_cols = ["actual_harvest_kg","labor_hours",
                       "weather_condition_encoded","maturity_pct"]

        data["field"].x  = self._to_tensor(fields_df,  field_cols,  NODE_FEAT_DIM["field"])
        data["crop"].x   = self._to_tensor(crops_df,   crop_cols,   NODE_FEAT_DIM["crop"])
        data["time"].x   = self._to_tensor(time_df,    time_cols,   NODE_FEAT_DIM["time"])
        data["worker"].x = self._to_tensor(workers_df, worker_cols, NODE_FEAT_DIM["worker"])
        data["record"].x = self._to_tensor(records_df, record_cols, NODE_FEAT_DIM["record"])

    def _to_tensor(self, df: pd.DataFrame, cols: List[str], expected_dim: int) -> torch.Tensor:
        """DataFrame → float32 张量，缺失列补 0，已归一化（DataPipeline 已处理）。"""
        existing = [c for c in cols if c in df.columns]
        missing  = [c for c in cols if c not in df.columns]
        if missing:
            logger.debug("_to_tensor: 列缺失补0: %s", missing)

        sub = df[existing].copy() if existing else pd.DataFrame(index=df.index)
        for col in missing:
            sub[col] = 0.0
        sub = sub[cols]
        arr = sub.fillna(0.0).values.astype("float32")
        t = torch.tensor(arr)

        # 移除重复归一化：假设DataPipeline已经完成归一化
        # 只在数据明显未归一化时才进行（通过方差检测）
        if t.shape[0] > 1:
            variance = t.var(dim=0)
            # 如果方差过大（>100），说明可能未归一化
            if variance.max() > 100:
                mean = t.mean(dim=0, keepdim=True)
                std = t.std(dim=0, keepdim=True)
                t = (t - mean) / (std + 1e-6)
                print(f"警告：检测到未归一化数据，在GraphBuilder中进行归一化")

        return t

    # ── 结构性边 ──────────────────────────────────────────────────────

    def _add_structural_edges(self, data, edges_planted_df, records_df, maturity_df):
        self._add_planted_edges(data, edges_planted_df)
        self._add_maturity_edges(data, maturity_df, edges_planted_df)
        self._add_next_day_edges(data)
        self._add_responsible_for_edges(data, records_df)
        self._add_recorded_at_edges(data, records_df)

    def _add_planted_edges(self, data, edges_planted_df):
        if edges_planted_df.empty:
            return
        src_c, dst_f = [], []
        for _, row in edges_planted_df.iterrows():
            c = self.crop_id_map.get(str(row["crop_id"]))
            f = self.field_id_map.get(str(row["field_id"]))
            if c is not None and f is not None:
                src_c.append(c); dst_f.append(f)
        if src_c:
            data["crop",  "planted_on", "field"].edge_index = torch.tensor([src_c, dst_f], dtype=torch.long)
            data["field", "has_crop",   "crop" ].edge_index = torch.tensor([dst_f, src_c], dtype=torch.long)

    def _add_maturity_edges(self, data, maturity_df, edges_planted_df):
        """
        matures_at (crop→time) 边。
        地块级时间节点：time_id = "field_id|date"，需要三元组 (field_id, crop_id, date) 匹配。
        """
        if maturity_df is None or maturity_df.empty:
            # 回退：从 edges_planted 建立 crop→time 边（按日期匹配）
            self._add_maturity_edges_from_planted(data, edges_planted_df)
            return

        src_c, dst_t = [], []
        for _, row in maturity_df.iterrows():
            c = self.crop_id_map.get(str(row.get("crop_id", "")))
            fid = str(row.get("field_id", ""))
            date_str = str(row.get("date", ""))
            # 地块级时间节点 key
            time_key = f"{fid}|{date_str}"
            t = self.time_id_map.get(time_key)
            # 回退到纯日期 key（兼容旧格式）
            if t is None:
                t = self.time_id_map.get(date_str)
            if c is not None and t is not None:
                src_c.append(c); dst_t.append(t)

        if src_c:
            # 去重
            pairs = list(set(zip(src_c, dst_t)))
            src_c, dst_t = zip(*pairs)
            data["crop", "matures_at", "time"].edge_index = torch.tensor(
                [list(src_c), list(dst_t)], dtype=torch.long
            )

    def _add_maturity_edges_from_planted(self, data, edges_planted_df):
        """无 maturity_df 时，从 edges_planted 建立 crop→time 边。"""
        if edges_planted_df.empty:
            return
        src_c, dst_t = [], []
        for _, row in edges_planted_df.iterrows():
            c = self.crop_id_map.get(str(row["crop_id"]))
            fid = str(row["field_id"])
            pd_str = str(row.get("planting_date", ""))
            time_key = f"{fid}|{pd_str}"
            t = self.time_id_map.get(time_key) or self.time_id_map.get(pd_str)
            if c is not None and t is not None:
                src_c.append(c); dst_t.append(t)
        if src_c:
            data["crop", "matures_at", "time"].edge_index = torch.tensor(
                [src_c, dst_t], dtype=torch.long
            )

    def _add_next_day_edges(self, data):
        """next_day (time→time)：地块级时间节点按 (field_id, date) 排序后连接相邻天。"""
        if len(self.time_id_map) < 2:
            return

        # 解析 time_id：支持 "field_id|date" 和纯 "date" 两种格式
        parsed: List[Tuple] = []
        for tid, idx in self.time_id_map.items():
            if "|" in tid:
                fid, date_str = tid.split("|", 1)
            else:
                fid, date_str = "", tid
            parsed.append((fid, date_str, idx))

        # 按 (field_id, date) 排序
        parsed.sort(key=lambda x: (x[0], x[1]))

        src_t, dst_t = [], []
        for i in range(len(parsed) - 1):
            fid_cur,  date_cur,  idx_cur  = parsed[i]
            fid_next, date_next, idx_next = parsed[i + 1]
            # 只连接同一地块的相邻天
            if fid_cur == fid_next:
                src_t.append(idx_cur)
                dst_t.append(idx_next)

        if src_t:
            data["time", "next_day", "time"].edge_index = torch.tensor(
                [src_t, dst_t], dtype=torch.long
            )

    def _add_responsible_for_edges(self, data, records_df):
        if records_df.empty or "worker_group_id" not in records_df.columns:
            return
        seen = set()
        src_w, dst_f = [], []
        for _, row in records_df.iterrows():
            w = self.worker_id_map.get(str(row["worker_group_id"]))
            f = self.field_id_map.get(str(row["field_id"]))
            if w is not None and f is not None and (w, f) not in seen:
                seen.add((w, f)); src_w.append(w); dst_f.append(f)
        if src_w:
            data["worker", "responsible_for", "field"].edge_index = torch.tensor(
                [src_w, dst_f], dtype=torch.long
            )

    def _add_recorded_at_edges(self, data, records_df):
        if records_df.empty:
            return

        # recorded_at_t 需要匹配地块级时间节点
        def _get_time_idx(row) -> Optional[int]:
            fid = str(row.get("field_id", ""))
            date_str = str(row.get("date", ""))
            t = self.time_id_map.get(f"{fid}|{date_str}")
            if t is None:
                t = self.time_id_map.get(date_str)
            return t

        edge_specs = [
            ("f", "field_id",        self.field_id_map,  "field",  None),
            ("c", "crop_id",         self.crop_id_map,   "crop",   None),
            ("t", None,              None,               "time",   _get_time_idx),
            ("w", "worker_group_id", self.worker_id_map, "worker", None),
        ]

        for suffix, id_col, id_map, dst_type, custom_fn in edge_specs:
            src_r, dst_x = [], []
            for _, row in records_df.iterrows():
                r = self.record_id_map.get(str(row.get("record_id", "")))
                if r is None:
                    continue
                if custom_fn is not None:
                    x = custom_fn(row)
                else:
                    x = id_map.get(str(row.get(id_col, ""))) if id_col else None
                if x is not None:
                    src_r.append(r); dst_x.append(x)
            if src_r:
                data["record", f"recorded_at_{suffix}", dst_type].edge_index = torch.tensor(
                    [src_r, dst_x], dtype=torch.long
                )

    # ── top-K 相似度边（替代固定阈值） ───────────────────────────────

    def _add_similarity_edges_topk(self, data: HeteroData) -> None:
        """
        top-K 相似度边：每个节点保留最相似的 top_k_similar 个邻居。

        相比固定阈值，top-K 保证每个节点至少有 K 条相似边，
        解决数据量小时图连通性差的问题。
        同时仍过滤余弦相似度 < similarity_threshold 的边，避免噪声。
        """
        for feat_key, edge_type in [
            ("field", ("field", "similar_field", "field")),
            ("crop",  ("crop",  "similar_crop",  "crop")),
        ]:
            feat = data[feat_key].x
            if feat is None or feat.shape[0] < 2:
                continue

            n = feat.shape[0]
            k = min(self.top_k_similar, n - 1)

            norm = feat / (feat.norm(dim=1, keepdim=True) + 1e-8)
            sim  = norm @ norm.T                                  # [N, N]

            # 对角线置 -inf，排除自环
            sim.fill_diagonal_(float("-inf"))

            # 取每行 top-K
            topk_vals, topk_idx = sim.topk(k, dim=1)             # [N, K]

            src_list, dst_list = [], []
            for i in range(n):
                for j_pos in range(k):
                    sim_val = topk_vals[i, j_pos].item()
                    j = topk_idx[i, j_pos].item()
                    if sim_val >= self.similarity_threshold:
                        src_list.append(i)
                        dst_list.append(j)

            if src_list:
                data[edge_type].edge_index = torch.tensor(
                    [src_list, dst_list], dtype=torch.long
                )

    # ── 时间序列顺序 ──────────────────────────────────────────────────

    def _add_time_sequence_order(self, data: HeteroData, time_df: pd.DataFrame) -> None:
        """
        设置时间节点排序索引，供 GRU 使用。
        地块级时间节点按 (field_id, date) 排序。
        """
        n = len(self.time_id_map)
        if n == 0:
            data["time_sequence_order"] = torch.arange(0, dtype=torch.long)
            return

        # 构建 (sort_key, index) 列表
        items = []
        for tid, idx in self.time_id_map.items():
            if "|" in tid:
                fid, date_str = tid.split("|", 1)
            else:
                fid, date_str = "", tid
            items.append((fid, date_str, idx))

        items.sort(key=lambda x: (x[0], x[1]))
        order = [x[2] for x in items]
        data["time_sequence_order"] = torch.tensor(order, dtype=torch.long)

    # ── 缓存序列化 ────────────────────────────────────────────────────

    def save_cache(self) -> None:
        if self.cache_path:
            self.cache_path.parent.mkdir(parents=True, exist_ok=True)
            with open(self.cache_path, "wb") as f:
                pickle.dump({
                    "field_id_map":  self.field_id_map,
                    "crop_id_map":   self.crop_id_map,
                    "time_id_map":   self.time_id_map,
                    "worker_id_map": self.worker_id_map,
                    "record_id_map": self.record_id_map,
                }, f)

    def load_cache(self) -> bool:
        if self.cache_path and self.cache_path.exists():
            with open(self.cache_path, "rb") as f:
                maps = pickle.load(f)
            self.field_id_map  = maps["field_id_map"]
            self.crop_id_map   = maps["crop_id_map"]
            self.time_id_map   = maps["time_id_map"]
            self.worker_id_map = maps["worker_id_map"]
            self.record_id_map = maps["record_id_map"]
            return True
        return False

    # ── 增量时间节点追加（推理用） ────────────────────────────────────

    def append_future_time_nodes(
        self,
        data: HeteroData,
        future_dates: List[str],
        weather_forecasts: pd.DataFrame,
        field_id: Optional[str] = None,
    ) -> HeteroData:
        """
        推理时追加未来时间节点。
        支持地块级 time_id = "field_id|date"。
        """
        time_cols = ["day_of_year","days_since_last_harvest","temp_max_c","temp_min_c",
                     "rainfall_mm","humidity_pct","sunshine_hours","wind_speed_ms",
                     "maturity_pct_avg"]

        new_added = False
        for date_str in future_dates:
            tid = f"{field_id}|{date_str}" if field_id else date_str
            if tid in self.time_id_map:
                continue
            idx = len(self.time_id_map)
            self.time_id_map[tid] = idx
            new_added = True

        if not new_added:
            return data

        new_rows = weather_forecasts[
            weather_forecasts["date"].astype(str).isin(future_dates)
        ].copy()
        if "day_of_year" not in new_rows.columns:
            new_rows["day_of_year"] = pd.to_datetime(new_rows["date"]).dt.dayofyear.astype(float)
        new_rows["days_since_last_harvest"] = 0.0
        new_rows["maturity_pct_avg"] = 0.0

        new_feat = self._to_tensor(new_rows, time_cols, 9)
        data["time"].x = torch.cat([data["time"].x, new_feat], dim=0)
        self._add_next_day_edges(data)
        return data
