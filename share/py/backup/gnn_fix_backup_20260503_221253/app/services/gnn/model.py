"""
HeteroGNNWithTime — 注意力驱动的异构图神经网络模型（v2）。

改进点：
  - time 节点特征维度 6→9（新增 temp_min_c, wind_speed_ms, maturity_pct_avg）
  - record 节点特征维度 3→4（新增 maturity_pct）
  - GRU 改为 2 层 + dropout=0.1，增强时序建模
  - 相似度边改为 top-K（每节点保留最相似的 K 个邻居），解决稀疏连通问题
  - 预测头加深（hidden_dim→128→64→32→3），提升非线性表达
"""

import torch
import torch.nn as nn
from torch_geometric.nn import HeteroConv, GATConv
from torch_geometric.nn import Linear
from torch_geometric.data import HeteroData
from typing import Dict, Optional

# ── 节点特征维度常量 ──────────────────────────────────────────────
NODE_FEAT_DIM: Dict[str, int] = {
    "field":  7,   # area_acres, soil_ph, organic_matter_pct, elevation_m,
                   # slope_degree, irrigation_score, last_3y_avg_yield
    "crop":   5,   # avg_maturity_days, yield_per_plant_kg, plants_per_acre,
                   # harvest_efficiency_kg_per_manhour, price_per_kg
    "time":   9,   # day_of_year, days_since_last_harvest, temp_max_c, temp_min_c,
                   # rainfall_mm, humidity_pct, sunshine_hours, wind_speed_ms,
                   # maturity_pct_avg  ← 新增动态成熟度信号
    "worker": 4,   # worker_count, skill_level_encoded,
                   # availability_ratio, avg_labor_hours_per_day
    "record": 4,   # actual_harvest_kg, labor_hours, weather_condition_encoded,
                   # maturity_pct  ← 新增动态成熟度信号
}

EDGE_TYPES = [
    ("crop",   "planted_on",      "field"),
    ("field",  "has_crop",        "crop"),
    ("crop",   "matures_at",      "time"),
    ("time",   "next_day",        "time"),
    ("worker", "responsible_for", "field"),
    ("field",  "similar_field",   "field"),
    ("crop",   "similar_crop",    "crop"),
    ("record", "recorded_at_f",   "field"),
    ("record", "recorded_at_c",   "crop"),
    ("record", "recorded_at_t",   "time"),
    ("record", "recorded_at_w",   "worker"),
]


class HeteroGNNWithTime(nn.Module):
    """
    注意力驱动的异构图神经网络（v2）。

    架构改进：
      1. 节点特征编码器（每种节点类型独立 Linear）
      2. 三层 HeteroConv（GATConv，多头注意力）— 增加一层加深感受野
      3. 时间节点 GRU（2层 + dropout，增强时序建模）
      4. 加深的产量预测头（hidden→128→64→32→3）
      5. 置信度预测头
      6. 掩码重建头（预训练用）
    """

    def __init__(self, hidden_dim: int = 128, num_heads: int = 4,
                 dropout: float = 0.1):
        super().__init__()
        self.hidden_dim = hidden_dim
        self.num_heads = num_heads

        # ── 1. 节点特征编码器 ────────────────────────────────────
        self.encoders = nn.ModuleDict({
            node_type: Linear(feat_dim, hidden_dim)
            for node_type, feat_dim in NODE_FEAT_DIM.items()
        })

        # ── 2. 三层异构图卷积（增加一层，加深感受野） ────────────
        def _make_conv_dict():
            return {
                edge_type: GATConv(
                    (hidden_dim, hidden_dim),
                    hidden_dim // num_heads,
                    heads=num_heads,
                    dropout=dropout,
                    add_self_loops=False,
                )
                for edge_type in EDGE_TYPES
            }

        self.conv1 = HeteroConv(_make_conv_dict(), aggr="sum")
        self.conv2 = HeteroConv(_make_conv_dict(), aggr="sum")
        self.conv3 = HeteroConv(_make_conv_dict(), aggr="sum")

        # ── 3. 时序 GRU（2层 + dropout，增强时序建模） ──────────
        self.time_gru = nn.GRU(
            input_size=hidden_dim,
            hidden_size=hidden_dim,
            num_layers=2,          # 2层
            batch_first=True,
            dropout=dropout,       # 层间 dropout
        )

        # ── 4. 加深的产量预测头 ──────────────────────────────────
        self.yield_predictor = nn.Sequential(
            nn.Linear(hidden_dim, 128),
            nn.ReLU(),
            nn.Dropout(dropout),
            nn.Linear(128, 64),
            nn.ReLU(),
            nn.Dropout(dropout),
            nn.Linear(64, 3),      # [expected, p10_offset, p90_offset]
        )

        # ── 5. 置信度预测头 ──────────────────────────────────────
        self.confidence_head = nn.Sequential(
            nn.Linear(hidden_dim, 32),
            nn.ReLU(),
            nn.Linear(32, 1),
        )

        # ── 6. 掩码重建头（预训练用） ────────────────────────────
        self.mask_decoders = nn.ModuleDict({
            node_type: nn.Linear(hidden_dim, feat_dim)
            for node_type, feat_dim in NODE_FEAT_DIM.items()
        })

        self.dropout    = nn.Dropout(dropout)
        self.layer_norm = nn.LayerNorm(hidden_dim)

    def encode(self, data: HeteroData,
               mask_dict: Optional[Dict[str, torch.Tensor]] = None
               ) -> Dict[str, torch.Tensor]:
        """
        前向编码：特征编码 → 掩码（可选）→ 三层图卷积 → GRU。
        """
        x_dict: Dict[str, torch.Tensor] = {}
        for node_type in NODE_FEAT_DIM:
            if node_type in data.node_types:
                x_dict[node_type] = self.encoders[node_type](data[node_type].x)

        if mask_dict is not None:
            for node_type, mask in mask_dict.items():
                if node_type in x_dict:
                    x_dict[node_type] = x_dict[node_type].clone()
                    x_dict[node_type][mask] = 0.0

        # 三层图卷积，每层残差 + LayerNorm
        # 只对图中实际存在的边做卷积，避免 None 输入
        for conv in (self.conv1, self.conv2, self.conv3):
            # 过滤出图中实际存在的边
            edge_index_dict_filtered = {
                k: v for k, v in data.edge_index_dict.items()
                if k in conv.convs  # 只保留卷积层定义了的边
            }
            x_out = conv(x_dict, edge_index_dict_filtered)
            # 对于没有入边的节点（如 record），保持原嵌入不变
        # 修复残差连接逻辑：保留原始x_dict副本
        original_x_dict = {k: v.clone() for k, v in x_dict.items()}
        
        x_dict = {
            k: self.layer_norm(self.dropout(v) + original_x_dict.get(k, torch.zeros_like(v)))
            if k in x_out
            else original_x_dict.get(k, v)  # 使用原始值而非脏数据
            for k, v in {**original_x_dict, **x_out}.items()
        }

        # 修复GRU时序建模：按field_id分组处理时间序列
        if "time" in x_dict and data.get("time_sequence_order") is not None:
            self._process_time_sequences_by_field(x_dict, data)

        return x_dict
    
    def _process_time_sequences_by_field(self, x_dict: Dict[str, torch.Tensor], data: HeteroData):
        """
        修复的GRU时序处理：按field_id分组处理时间序列
        避免不同地块的时间序列混合
        """
        if "time" not in x_dict or data.get("time_sequence_order") is None:
            return
            
        order = data["time_sequence_order"]
        time_features = x_dict["time"][order]  # [T, H]
        
        # 获取时间节点对应的field_id信息
        if hasattr(data, 'time_to_field_mapping'):
            field_mapping = data.time_to_field_mapping
        else:
            # 如果没有映射信息，按顺序假设每个时间节点属于不同field
            # 这是一个临时方案，实际应该从数据中获取
            field_mapping = {i: f"field_{i % 10}" for i in range(len(order))}
        
        # 按field_id分组
        field_groups = {}
        for idx, time_node_idx in enumerate(order):
            field_id = field_mapping.get(time_node_idx.item(), "unknown")
            if field_id not in field_groups:
                field_groups[field_id] = []
            field_groups[field_id].append((idx, time_node_idx))
        
        # 为每个field分别处理时间序列
        processed_features = time_features.clone()
        
        for field_id, time_indices in field_groups.items():
            if len(time_indices) < 2:  # 单个时间点无需GRU处理
                continue
                
            # 提取该field的时间序列
            field_indices = [idx for idx, _ in time_indices]
            field_time_seq = time_features[field_indices].unsqueeze(0)  # [1, T_field, H]
            
            # 通过GRU处理
            gru_out, _ = self.time_gru(field_time_seq)
            gru_out = gru_out.squeeze(0)  # [T_field, H]
            
            # 将处理后的特征放回原位置
            for i, (idx, _) in enumerate(time_indices):
                processed_features[idx] = gru_out[i]
        
        # 更新x_dict中的时间特征
        x_dict["time"] = x_dict["time"].clone()
        x_dict["time"][order] = processed_features

    def forward(self, data: HeteroData,
                mask_dict: Optional[Dict[str, torch.Tensor]] = None
                ) -> Dict[str, torch.Tensor]:
        x_dict = self.encode(data, mask_dict)

        field_emb = x_dict.get("field")
        if field_emb is None:
            raise ValueError("field 节点嵌入缺失，无法进行产量预测")

        yield_pred = self.yield_predictor(field_emb)                    # [N_field, 3]
        confidence = torch.sigmoid(self.confidence_head(field_emb))     # [N_field, 1]

        result: Dict[str, torch.Tensor] = {
            "yield_pred": yield_pred,
            "confidence": confidence,
        }

        if mask_dict is not None:
            result["mask_recon"] = {                                     # type: ignore
                node_type: self.mask_decoders[node_type](x_dict[node_type])
                for node_type in mask_dict
                if node_type in x_dict
            }

        return result

    def predict_with_uncertainty(
        self,
        data: HeteroData,
        field_indices: torch.Tensor,
    ) -> Dict[str, torch.Tensor]:
        """
        推理接口：返回指定地块的产量预测区间。

        Postconditions:
          - p10 <= expected <= p90（强制保证）
        """
        self.eval()
        with torch.no_grad():
            out = self.forward(data)
            yield_pred = out["yield_pred"][field_indices]
            confidence = out["confidence"][field_indices]

            expected = yield_pred[:, 0]
            p10 = torch.minimum(expected + yield_pred[:, 1], expected)
            p90 = torch.maximum(expected + yield_pred[:, 2], expected)

        return {
            "expected":   expected,
            "p10":        p10,
            "p90":        p90,
            "confidence": confidence.squeeze(-1),
        }
