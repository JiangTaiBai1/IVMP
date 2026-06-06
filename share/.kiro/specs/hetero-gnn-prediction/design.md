
# Design Document: 注意力驱动的异构图神经网络预测模块（hetero-gnn-prediction）

## 概述

本模块在现有 SCIW（Smart Crop Intelligence Workflow）采摘预测系统之上，新增一个**注意力驱动的异构图神经网络（HeteroGNN）预测引擎**。现有系统基于集成学习（EnsembleClassifier）+ 概念漂移检测，以水果类型、季节、地形等标量特征为输入，输出采摘重量、人力、成本等预测值。新模块将地块、品类、时间、人力、历史记录五类实体建模为异构图节点，通过图注意力网络（GAT）捕捉跨实体的复杂关联，并引入 GRU 处理时序演化，最终输出带置信区间的产量预测及未知品类推断结果。

新模块以**并行引擎**方式接入，通过新增 `/api/gnn/predict` 和 `/api/gnn/train` 端点对外暴露，不修改任何现有 API 接口、数据库表结构或前端页面，完全向后兼容。

---

## Part 1：High-Level Design（高层设计）

### 1.1 整体系统架构

下图展示 HeteroGNN 模块如何嵌入现有 SCIW 系统，两套预测引擎并行存在，共享同一 FastAPI 进程和数据库。

```mermaid
graph TD
    subgraph 前端 React/UmiJS
        UI_Pred[现有预测页面]
        UI_Model[现有模型页面]
        UI_GNN[新增 GNN 预测页面（可选）]
    end

    subgraph FastAPI 服务 py/prediction_service
        subgraph 现有路由 /api/prediction
            R_Predict[POST /predict]
            R_Train[POST /train]
            R_Feedback[POST /feedback]
            R_List[GET /list]
        end

        subgraph 新增路由 /api/gnn
            G_Predict[POST /gnn/predict]
            G_Train[POST /gnn/train]
            G_Status[GET /gnn/status]
        end

        subgraph 现有服务层
            EA[EnsembleClassifier]
            DD[DriftDetector]
        end

        subgraph 新增 GNN 服务层
            GB[GraphBuilder]
            PM[PhenologyModel]
            GNN[HeteroGNNWithTime]
            GNNSvc[GNNPredictionService]
        end

        subgraph 数据管道
            CSV[CSV 数据文件]
            DP[DataPipeline]
        end
    end

    subgraph 数据库 MySQL/SQLite
        DB_Pred[(xm_prediction_record)]
        DB_FB[(xm_prediction_feedback_history)]
        DB_CW[(xm_classifier_weight_history)]
    end

    subgraph 模型存储
        M_Ensemble[models/active_model.json]
        M_GNN[models/gnn/gnn_model.pt]
        M_Graph[models/gnn/graph_cache.pkl]
    end

    UI_Pred --> R_Predict
    UI_Model --> R_Train
    UI_GNN --> G_Predict
    UI_GNN --> G_Train

    R_Predict --> EA
    R_Train --> EA
    R_Feedback --> DD

    G_Predict --> GNNSvc
    G_Train --> GNNSvc

    GNNSvc --> GB
    GNNSvc --> GNN
    GB --> PM
    GB --> DP
    DP --> CSV

    EA --> DB_Pred
    GNNSvc --> DB_Pred

    GNN --> M_GNN
    GB --> M_Graph
    EA --> M_Ensemble
```

### 1.2 异构图节点与边类型定义

#### 节点类型（5 种）

| 节点类型 | 标识符 | 特征维度 | 核心特征字段 |
|---------|--------|---------|------------|
| 地块 Field | `field` | 7 | area_acres, soil_ph, organic_matter_pct, elevation_m, slope_degree, irrigation_score, last_3y_avg_yield |
| 品类 Crop | `crop` | 5 | avg_maturity_days, yield_per_plant_kg, plants_per_acre, harvest_efficiency_kg_per_manhour, price_per_kg |
| 时间 Time | `time` | 6 | day_of_year, days_since_last_harvest, temp_max_c, rainfall_mm, humidity_pct, sunshine_hours |
| 人力 Worker | `worker` | 4 | worker_count, skill_level_encoded, availability_ratio, avg_labor_hours_per_day |
| 记录 Record | `record` | 3 | actual_harvest_kg, labor_hours, weather_condition_encoded |

#### 边类型（7 种）

| 边类型 | 源节点 | 目标节点 | 方向 | 语义 |
|-------|--------|---------|------|------|
| `planted_on` | crop | field | 无向（双向） | 品类种植于地块 |
| `has_crop` | field | crop | 无向（双向） | 地块包含品类 |
| `matures_at` | crop | time | 有向 | 品类在某时间节点成熟 |
| `next_day` | time | time | 有向 | 时间序列连续关系 |
| `responsible_for` | worker | field | 无向（双向） | 人力负责某地块 |
| `similar_field` | field | field | 无向 | 土壤/气候相似地块 |
| `similar_crop` | crop | crop | 无向 | 生长特性相似品类 |
| `recorded_at` | record | field/crop/time/worker | 有向 | 历史记录关联实体 |

```mermaid
graph LR
    F1[地块 Field] -- planted_on/has_crop --> C1[品类 Crop]
    C1 -- matures_at --> T1[时间 Time]
    T1 -- next_day --> T2[时间 Time+1]
    W1[人力 Worker] -- responsible_for --> F1
    R1[记录 Record] -- recorded_at --> F1
    R1 -- recorded_at --> C1
    R1 -- recorded_at --> T1
    R1 -- recorded_at --> W1
    F1 -- similar_field --> F2[地块 Field']
    C1 -- similar_crop --> C2[品类 Crop']
```

### 1.3 数据管道设计（CSV → 图构建 → 训练/推理）

```mermaid
sequenceDiagram
    participant CSV as CSV 数据文件
    participant DP as DataPipeline
    participant PM as PhenologyModel
    participant GB as GraphBuilder
    participant GNN as HeteroGNNWithTime
    participant API as GNN API

    Note over CSV,API: 训练阶段
    CSV->>DP: 加载 fields/crops/daily_harvest/weather/edges
    DP->>PM: 请求成熟度数据（若 daily_maturity.csv 缺失）
    PM-->>DP: GDD 积温计算的成熟度序列
    DP->>GB: 传入规范化后的 DataFrame
    GB->>GB: 构建 HeteroData 图对象
    GB->>GB: 计算相似地块/品类边（余弦相似度）
    GB-->>GNN: HeteroData（含节点特征、边索引）
    GNN->>GNN: 掩码预训练（随机隐藏 20% 节点）
    GNN->>GNN: 产量预测微调
    GNN-->>API: 保存 gnn_model.pt + graph_cache.pkl

    Note over CSV,API: 推理阶段
    API->>GB: 传入预测请求（目标日期、地块、品类）
    GB->>GB: 加载 graph_cache.pkl，追加新时间节点
    GB-->>GNN: 增量 HeteroData
    GNN-->>API: production_forecast + unknown_crop_inference
```

### 1.4 与现有 EnsembleClassifier 的关系

采用**并行引擎策略**，两套引擎独立运行，互不干扰：

| 维度 | EnsembleClassifier（现有） | HeteroGNNWithTime（新增） |
|------|--------------------------|--------------------------|
| 输入粒度 | 单次请求标量特征 | 多实体异构图结构 |
| 数据依赖 | 无需外部 CSV | 需要 fields/crops/harvest CSV |
| 输出 | 重量/人力/成本预测 | 产量区间 + 未知品类推断 |
| 训练触发 | POST /api/prediction/train | POST /api/gnn/train |
| 推理端点 | POST /api/prediction/predict | POST /api/gnn/predict |
| 数据库写入 | xm_prediction_record | xm_prediction_record（可选） |
| 概念漂移 | DWM 动态权重 | 掩码预训练 + 在线微调 |

未来可通过配置项 `GNN_ENGINE_MODE=parallel|replace` 切换为替换模式，届时 `/api/prediction/predict` 内部调用 GNN 引擎，但该切换不在本期范围内。

---

## Part 2：Low-Level Design（低层设计）

### 2.1 新增文件结构

在 `py/prediction_service/` 下新增以下文件，不修改任何现有文件：

```
py/prediction_service/
├── app/
│   ├── api/
│   │   ├── prediction_api.py          # 现有，不修改
│   │   └── gnn_api.py                 # 新增：GNN 路由
│   ├── services/
│   │   ├── prediction_algorithm.py    # 现有，不修改
│   │   └── gnn/                       # 新增目录
│   │       ├── __init__.py
│   │       ├── model.py               # HeteroGNNWithTime 模型定义
│   │       ├── graph_builder.py       # GraphBuilder 图构建器
│   │       ├── phenology_model.py     # PhenologyModel 物候/GDD 模型
│   │       ├── data_pipeline.py       # DataPipeline CSV 加载与规范化
│   │       └── gnn_service.py         # GNNPredictionService 业务逻辑
│   └── models/
│       ├── schemas.py                 # 现有，不修改
│       └── gnn_schemas.py             # 新增：GNN 请求/响应 Pydantic 模型
├── data/                              # 新增：CSV 数据目录
│   ├── fields.csv
│   ├── crops.csv
│   ├── daily_harvest.csv
│   ├── daily_weather.csv
│   ├── edges_planted.csv
│   ├── daily_maturity.csv             # 可由 PhenologyModel 自动生成
│   └── feedback_predictions.csv
├── models/
│   ├── active_model.json              # 现有
│   └── gnn/                           # 新增：GNN 模型存储
│       ├── gnn_model.pt               # 训练好的模型权重
│       ├── graph_cache.pkl            # 序列化的图结构缓存
│       └── training_meta.json         # 训练元数据
└── main.py                            # 现有，仅追加一行 include_router
```

`main.py` 唯一改动：在现有 `include_router` 之后追加：
```python
from app.api.gnn_api import router as gnn_router
app.include_router(gnn_router, prefix="/api/gnn", tags=["gnn"])
```

### 2.2 HeteroGNNWithTime 完整类设计

文件：`py/prediction_service/app/services/gnn/model.py`

```python
import torch
import torch.nn as nn
from torch_geometric.nn import HeteroConv, GATConv, Linear
from torch_geometric.data import HeteroData
from typing import Dict, Tuple

# ── 节点特征维度常量 ──────────────────────────────────────────────
NODE_FEAT_DIM = {
    "field":  7,   # area_acres, soil_ph, organic_matter_pct, elevation_m,
                   # slope_degree, irrigation_score, last_3y_avg_yield
    "crop":   5,   # avg_maturity_days, yield_per_plant_kg, plants_per_acre,
                   # harvest_efficiency_kg_per_manhour, price_per_kg
    "time":   6,   # day_of_year, days_since_last_harvest, temp_max_c,
                   # rainfall_mm, humidity_pct, sunshine_hours
    "worker": 4,   # worker_count, skill_level_encoded,
                   # availability_ratio, avg_labor_hours_per_day
    "record": 3,   # actual_harvest_kg, labor_hours, weather_condition_encoded
}

# ── 边类型定义（PyG 三元组格式）────────────────────────────────────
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
    注意力驱动的异构图神经网络，含时序 GRU 和掩码预训练支持。

    架构层次：
      1. 节点特征编码器（每种节点类型独立 Linear）
      2. 两层 HeteroConv（GATConv，多头注意力）
      3. 时间节点 GRU（处理 next_day 序列）
      4. 产量预测头（field 节点 → 标量）
      5. 置信度预测头（field 节点 → 标量）
      6. 掩码重建头（用于预训练，各节点类型独立）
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

        # ── 2. 异构图卷积层（两层） ──────────────────────────────
        conv_dict = {
            edge_type: GATConv(
                (hidden_dim, hidden_dim),
                hidden_dim // num_heads,
                heads=num_heads,
                dropout=dropout,
                add_self_loops=False,
            )
            for edge_type in EDGE_TYPES
        }
        self.conv1 = HeteroConv(conv_dict, aggr="sum")
        self.conv2 = HeteroConv(conv_dict, aggr="sum")

        # ── 3. 时序 GRU（处理时间节点序列） ─────────────────────
        self.time_gru = nn.GRU(
            input_size=hidden_dim,
            hidden_size=hidden_dim,
            num_layers=1,
            batch_first=True,
        )

        # ── 4. 产量预测头（field 节点） ──────────────────────────
        self.yield_predictor = nn.Sequential(
            nn.Linear(hidden_dim, 64),
            nn.ReLU(),
            nn.Dropout(dropout),
            nn.Linear(64, 3),   # [expected, p10_offset, p90_offset]
        )

        # ── 5. 置信度预测头 ──────────────────────────────────────
        self.confidence_head = nn.Linear(hidden_dim, 1)

        # ── 6. 掩码重建头（预训练用） ────────────────────────────
        self.mask_decoders = nn.ModuleDict({
            node_type: nn.Linear(hidden_dim, feat_dim)
            for node_type, feat_dim in NODE_FEAT_DIM.items()
        })

        self.dropout = nn.Dropout(dropout)
        self.layer_norm = nn.LayerNorm(hidden_dim)

    def encode(self, data: HeteroData,
               mask_dict: Dict[str, torch.Tensor] = None
               ) -> Dict[str, torch.Tensor]:
        """
        前向编码：特征编码 → 掩码（可选）→ 两层图卷积 → GRU。

        Preconditions:
          - data 包含所有 NODE_FEAT_DIM 中定义的节点类型
          - 每种节点的 x 张量形状为 [N_type, feat_dim]
          - mask_dict 若非 None，则每个值为 bool 张量 [N_type]，True 表示被掩码

        Postconditions:
          - 返回 Dict[node_type, Tensor[N_type, hidden_dim]]
          - 所有节点嵌入已经过 LayerNorm
        """
        # 特征编码
        x_dict = {
            node_type: self.encoders[node_type](data[node_type].x)
            for node_type in NODE_FEAT_DIM
            if node_type in data.node_types
        }

        # 掩码：将被掩码节点的特征置零（强迫从邻居重建）
        if mask_dict is not None:
            for node_type, mask in mask_dict.items():
                if node_type in x_dict:
                    x_dict[node_type] = x_dict[node_type].clone()
                    x_dict[node_type][mask] = 0.0

        # 第一层图卷积 + 残差
        x_dict1 = self.conv1(x_dict, data.edge_index_dict)
        x_dict = {k: self.layer_norm(self.dropout(v) + x_dict.get(k, 0))
                  for k, v in x_dict1.items()}

        # 第二层图卷积 + 残差
        x_dict2 = self.conv2(x_dict, data.edge_index_dict)
        x_dict = {k: self.layer_norm(self.dropout(v) + x_dict.get(k, 0))
                  for k, v in x_dict2.items()}

        # 时间节点 GRU（按时间序列顺序处理）
        if "time" in x_dict and data.get("time_sequence_order") is not None:
            order = data["time_sequence_order"]          # [T] 排序索引
            time_seq = x_dict["time"][order].unsqueeze(0)  # [1, T, H]
            gru_out, _ = self.time_gru(time_seq)
            x_dict["time"] = x_dict["time"].clone()
            x_dict["time"][order] = gru_out.squeeze(0)

        return x_dict

    def forward(self, data: HeteroData,
                mask_dict: Dict[str, torch.Tensor] = None
                ) -> Dict[str, torch.Tensor]:
        """
        完整前向传播，返回预测结果和（可选）掩码重建结果。

        Returns:
          {
            "yield_pred":      Tensor[N_field, 3],  # [expected, p10_off, p90_off]
            "confidence":      Tensor[N_field, 1],
            "mask_recon":      Dict[node_type, Tensor] | None,
          }
        """
        x_dict = self.encode(data, mask_dict)

        field_emb = x_dict.get("field")
        if field_emb is None:
            raise ValueError("field 节点嵌入缺失，无法进行产量预测")

        yield_pred = self.yield_predictor(field_emb)       # [N_field, 3]
        confidence = torch.sigmoid(self.confidence_head(field_emb))  # [N_field, 1]

        result = {"yield_pred": yield_pred, "confidence": confidence}

        # 掩码重建（预训练阶段）
        if mask_dict is not None:
            mask_recon = {
                node_type: self.mask_decoders[node_type](x_dict[node_type])
                for node_type in mask_dict
                if node_type in x_dict
            }
            result["mask_recon"] = mask_recon

        return result

    def predict_with_uncertainty(
        self, data: HeteroData, field_indices: torch.Tensor
    ) -> Dict[str, torch.Tensor]:
        """
        推理接口：返回指定地块的产量预测区间。

        Preconditions:
          - field_indices: [B] 需要预测的地块节点索引
          - 模型处于 eval 模式

        Postconditions:
          - expected >= 0
          - p10 <= expected <= p90
        """
        self.eval()
        with torch.no_grad():
            out = self.forward(data)
            yield_pred = out["yield_pred"][field_indices]   # [B, 3]
            confidence = out["confidence"][field_indices]   # [B, 1]

            expected = torch.relu(yield_pred[:, 0])
            p10 = torch.relu(expected + yield_pred[:, 1])  # offset 可为负
            p90 = torch.relu(expected + yield_pred[:, 2])  # offset 应为正

            # 保证 p10 <= expected <= p90
            p10 = torch.minimum(p10, expected)
            p90 = torch.maximum(p90, expected)

        return {
            "expected": expected,
            "p10": p10,
            "p90": p90,
            "confidence": confidence.squeeze(-1),
        }
```

### 2.3 GraphBuilder 接口设计

文件：`py/prediction_service/app/services/gnn/graph_builder.py`

```python
import pickle
from pathlib import Path
from typing import Dict, List, Optional, Tuple
import pandas as pd
import torch
from torch_geometric.data import HeteroData


class GraphBuilder:
    """
    将规范化后的 DataFrame 构建为 PyG HeteroData 图对象。

    职责：
      - 节点特征矩阵构建（含归一化）
      - 边索引构建（含相似度边计算）
      - 图缓存序列化/反序列化
      - 增量节点追加（推理时追加新时间节点）

    Invariants:
      - 所有节点 ID 映射在构建后保持稳定
      - 相似度边阈值 similarity_threshold 在实例生命周期内不变
    """

    SIMILARITY_THRESHOLD = 0.85   # 余弦相似度阈值，超过则建立相似边

    def __init__(self, cache_path: Optional[Path] = None,
                 similarity_threshold: float = SIMILARITY_THRESHOLD):
        self.cache_path = cache_path
        self.similarity_threshold = similarity_threshold
        # 节点 ID → 整数索引映射
        self.field_id_map:  Dict[str, int] = {}
        self.crop_id_map:   Dict[str, int] = {}
        self.time_id_map:   Dict[str, int] = {}   # date string → index
        self.worker_id_map: Dict[str, int] = {}
        self.record_id_map: Dict[str, int] = {}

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
        """
        从各类 DataFrame 构建完整的 HeteroData 图。

        Preconditions:
          - fields_df 包含列: field_id, area_acres, soil_ph, organic_matter_pct,
                              elevation_m, slope_degree, irrigation_score, last_3y_avg_yield
          - crops_df 包含列: crop_id, avg_maturity_days, yield_per_plant_kg,
                             plants_per_acre, harvest_efficiency_kg_per_manhour, price_per_kg
          - time_df 包含列: date, day_of_year, days_since_last_harvest,
                            temp_max_c, rainfall_mm, humidity_pct, sunshine_hours
          - workers_df 包含列: worker_group_id, worker_count, skill_level_encoded,
                               availability_ratio, avg_labor_hours_per_day
          - records_df 包含列: record_id, field_id, crop_id, date, worker_group_id,
                               actual_harvest_kg, labor_hours, weather_condition_encoded
          - edges_planted_df 包含列: field_id, crop_id

        Postconditions:
          - 返回的 HeteroData 包含所有 5 种节点类型的 x 张量
          - 返回的 HeteroData 包含所有 7 种边类型的 edge_index 张量
          - time_sequence_order 属性已设置（按日期排序的索引）
        """
        data = HeteroData()
        self._build_node_maps(fields_df, crops_df, time_df, workers_df, records_df)
        self._add_node_features(data, fields_df, crops_df, time_df, workers_df, records_df)
        self._add_structural_edges(data, edges_planted_df, records_df, maturity_df)
        self._add_similarity_edges(data, fields_df, crops_df)
        self._add_time_sequence_order(data, time_df)
        return data

    def _build_node_maps(self, fields_df, crops_df, time_df,
                         workers_df, records_df) -> None:
        """构建各节点类型的 ID → 整数索引映射。"""
        self.field_id_map  = {fid: i for i, fid in enumerate(fields_df["field_id"])}
        self.crop_id_map   = {cid: i for i, cid in enumerate(crops_df["crop_id"])}
        self.time_id_map   = {str(d): i for i, d in enumerate(time_df["date"])}
        self.worker_id_map = {wid: i for i, wid in enumerate(workers_df["worker_group_id"])}
        self.record_id_map = {rid: i for i, rid in enumerate(records_df["record_id"])}

    def _add_node_features(self, data: HeteroData, fields_df, crops_df,
                           time_df, workers_df, records_df) -> None:
        """将 DataFrame 转换为归一化特征张量并写入 HeteroData。"""
        field_feat_cols  = ["area_acres", "soil_ph", "organic_matter_pct",
                            "elevation_m", "slope_degree", "irrigation_score",
                            "last_3y_avg_yield"]
        crop_feat_cols   = ["avg_maturity_days", "yield_per_plant_kg",
                            "plants_per_acre", "harvest_efficiency_kg_per_manhour",
                            "price_per_kg"]
        time_feat_cols   = ["day_of_year", "days_since_last_harvest", "temp_max_c",
                            "rainfall_mm", "humidity_pct", "sunshine_hours"]
        worker_feat_cols = ["worker_count", "skill_level_encoded",
                            "availability_ratio", "avg_labor_hours_per_day"]
        record_feat_cols = ["actual_harvest_kg", "labor_hours",
                            "weather_condition_encoded"]

        data["field"].x  = self._to_tensor(fields_df,  field_feat_cols)
        data["crop"].x   = self._to_tensor(crops_df,   crop_feat_cols)
        data["time"].x   = self._to_tensor(time_df,    time_feat_cols)
        data["worker"].x = self._to_tensor(workers_df, worker_feat_cols)
        data["record"].x = self._to_tensor(records_df, record_feat_cols)

    def _to_tensor(self, df: pd.DataFrame, cols: List[str]) -> torch.Tensor:
        """DataFrame 列 → float32 张量，缺失值填 0。"""
        arr = df[cols].fillna(0.0).values.astype("float32")
        return torch.tensor(arr)

    def _add_structural_edges(self, data: HeteroData, edges_planted_df,
                              records_df, maturity_df) -> None:
        """构建种植、记录、成熟度等结构性边。"""
        # planted_on / has_crop（双向）
        src_c = [self.crop_id_map[r.crop_id]   for _, r in edges_planted_df.iterrows()
                 if r.crop_id in self.crop_id_map and r.field_id in self.field_id_map]
        dst_f = [self.field_id_map[r.field_id] for _, r in edges_planted_df.iterrows()
                 if r.crop_id in self.crop_id_map and r.field_id in self.field_id_map]
        if src_c:
            data["crop",  "planted_on", "field"].edge_index = torch.tensor([src_c, dst_f])
            data["field", "has_crop",   "crop" ].edge_index = torch.tensor([dst_f, src_c])

        # matures_at（crop → time，来自 maturity_df）
        src_c2, dst_t = [], []
        for _, row in maturity_df.iterrows():
            c = self.crop_id_map.get(row.get("crop_id"))
            t = self.time_id_map.get(str(row.get("date")))
            if c is not None and t is not None:
                src_c2.append(c); dst_t.append(t)
        if src_c2:
            data["crop", "matures_at", "time"].edge_index = torch.tensor([src_c2, dst_t])

        # next_day（time → time，按排序后的相邻索引）
        sorted_times = sorted(self.time_id_map.items(), key=lambda x: x[0])
        if len(sorted_times) > 1:
            src_t = [sorted_times[i][1]   for i in range(len(sorted_times) - 1)]
            dst_t2 = [sorted_times[i+1][1] for i in range(len(sorted_times) - 1)]
            data["time", "next_day", "time"].edge_index = torch.tensor([src_t, dst_t2])

        # recorded_at_f/c/t/w（record → field/crop/time/worker）
        for suffix, id_col, id_map in [
            ("f", "field_id",        self.field_id_map),
            ("c", "crop_id",         self.crop_id_map),
            ("t", "date",            self.time_id_map),
            ("w", "worker_group_id", self.worker_id_map),
        ]:
            src_r, dst_x = [], []
            for _, row in records_df.iterrows():
                r = self.record_id_map.get(row.get("record_id"))
                x = id_map.get(str(row.get(id_col)))
                if r is not None and x is not None:
                    src_r.append(r); dst_x.append(x)
            if src_r:
                data["record", f"recorded_at_{suffix}",
                     {"f":"field","c":"crop","t":"time","w":"worker"}[suffix]
                     ].edge_index = torch.tensor([src_r, dst_x])

    def _add_similarity_edges(self, data: HeteroData,
                              fields_df, crops_df) -> None:
        """
        基于余弦相似度计算相似地块/品类边。

        Loop Invariant:
          - 对于每对 (i, j)，若 cosine_sim(feat_i, feat_j) >= threshold，
            则在两个方向均添加边（无向）
        """
        field_feat = data["field"].x
        crop_feat  = data["crop"].x

        for feat, edge_type in [
            (field_feat, ("field", "similar_field", "field")),
            (crop_feat,  ("crop",  "similar_crop",  "crop")),
        ]:
            norm = feat / (feat.norm(dim=1, keepdim=True) + 1e-8)
            sim  = norm @ norm.T                                    # [N, N]
            mask = (sim >= self.similarity_threshold) & \
                   (~torch.eye(len(feat), dtype=torch.bool))
            src, dst = mask.nonzero(as_tuple=True)
            if len(src) > 0:
                data[edge_type].edge_index = torch.stack([src, dst])

    def _add_time_sequence_order(self, data: HeteroData,
                                 time_df: pd.DataFrame) -> None:
        """设置时间节点的排序索引，供 GRU 使用。"""
        sorted_indices = time_df["date"].argsort().values
        data["time_sequence_order"] = torch.tensor(sorted_indices, dtype=torch.long)

    def append_future_time_nodes(
        self, data: HeteroData, future_dates: List[str],
        weather_forecasts: pd.DataFrame
    ) -> HeteroData:
        """
        推理时追加未来时间节点（不重建整图）。

        Preconditions:
          - future_dates 中的日期不在现有 time_id_map 中
          - weather_forecasts 包含 future_dates 对应的天气预报特征

        Postconditions:
          - data["time"].x 追加了新时间节点的特征行
          - next_day 边已更新以连接新节点
          - time_id_map 已更新
        """
        ...  # 实现略，见 gnn_service.py 中的调用

    def save_cache(self) -> None:
        """序列化图结构和 ID 映射到 cache_path。"""
        if self.cache_path:
            with open(self.cache_path, "wb") as f:
                pickle.dump({
                    "field_id_map":  self.field_id_map,
                    "crop_id_map":   self.crop_id_map,
                    "time_id_map":   self.time_id_map,
                    "worker_id_map": self.worker_id_map,
                    "record_id_map": self.record_id_map,
                }, f)

    def load_cache(self) -> bool:
        """从 cache_path 反序列化 ID 映射，返回是否成功。"""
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
```

### 2.4 PhenologyModel（GDD 积温物候模型）接口

文件：`py/prediction_service/app/services/gnn/phenology_model.py`

```python
from dataclasses import dataclass
from typing import Dict, List, Optional
import pandas as pd


@dataclass
class CropPhenologyParams:
    """单个品类的物候参数。"""
    crop_id:        str
    base_temp_c:    float   # 基础温度（℃），低于此温度不积温
    gdd_to_maturity: float  # 达到成熟所需的 GDD 积温总量
    planting_date:  str     # 种植日期（YYYY-MM-DD）


class PhenologyModel:
    """
    基于 GDD（Growing Degree Days）积温公式的物候模型。

    GDD 公式：
        GDD_day = max(0, (T_max + T_min) / 2 - T_base)
        maturity_pct = min(1.0, cumulative_GDD / gdd_to_maturity)

    职责：
      - 从天气数据自动计算每日 GDD
      - 生成 daily_maturity.csv 格式的成熟度 DataFrame
      - 估算预期成熟日期

    Invariants:
      - maturity_pct ∈ [0.0, 1.0]
      - cumulative_GDD 单调不减
    """

    def compute_daily_gdd(
        self,
        weather_df: pd.DataFrame,
        base_temp_c: float,
    ) -> pd.Series:
        """
        计算每日 GDD 序列。

        Preconditions:
          - weather_df 包含列: date, temp_max_c, temp_min_c
          - base_temp_c >= 0

        Postconditions:
          - 返回 Series，索引为 date，值 >= 0
          - 长度等于 weather_df 行数

        Loop Invariant:
          - 对每一行，GDD_day = max(0, mean_temp - base_temp_c)
        """
        mean_temp = (weather_df["temp_max_c"] + weather_df["temp_min_c"]) / 2.0
        gdd = (mean_temp - base_temp_c).clip(lower=0.0)
        return gdd.set_axis(weather_df["date"])

    def compute_maturity_series(
        self,
        weather_df: pd.DataFrame,
        params: CropPhenologyParams,
        field_id: str,
    ) -> pd.DataFrame:
        """
        为单个地块-品类组合生成成熟度时间序列。

        Preconditions:
          - weather_df 按 date 升序排列
          - params.planting_date 在 weather_df 的日期范围内

        Postconditions:
          - 返回 DataFrame 包含列:
              date, field_id, crop_id, maturity_pct,
              estimated_ripe_weight_kg, cumulative_gdd
          - maturity_pct 在 [0, 1] 范围内
          - 一旦 maturity_pct == 1.0，后续行保持 1.0

        Loop Invariant:
          - cumulative_gdd[i] = sum(gdd[0..i])，单调不减
        """
        gdd_series = self.compute_daily_gdd(weather_df, params.base_temp_c)
        # 仅从种植日期开始积温
        mask = pd.to_datetime(weather_df["date"]) >= pd.to_datetime(params.planting_date)
        cumulative = gdd_series.where(mask, 0.0).cumsum()
        maturity_pct = (cumulative / params.gdd_to_maturity).clip(upper=1.0)

        return pd.DataFrame({
            "date":                  weather_df["date"].values,
            "field_id":              field_id,
            "crop_id":               params.crop_id,
            "maturity_pct":          maturity_pct.values,
            "cumulative_gdd":        cumulative.values,
            "estimated_ripe_weight_kg": 0.0,   # 由调用方结合产量参数填充
            "sample_validation":     False,
        })

    def generate_all_maturity(
        self,
        weather_df:    pd.DataFrame,
        edges_planted: pd.DataFrame,
        crops_df:      pd.DataFrame,
        base_temp_map: Optional[Dict[str, float]] = None,
    ) -> pd.DataFrame:
        """
        批量生成所有地块-品类组合的成熟度数据。

        Preconditions:
          - edges_planted 包含列: field_id, crop_id, planting_date
          - crops_df 包含列: crop_id, avg_maturity_days
          - base_temp_map 若为 None，默认所有品类 base_temp_c = 10.0

        Postconditions:
          - 返回 DataFrame 格式与 daily_maturity.csv 规范一致
          - 每个 (field_id, crop_id) 组合均有完整的日期序列
        """
        results = []
        for _, edge in edges_planted.iterrows():
            crop_row = crops_df[crops_df["crop_id"] == edge["crop_id"]]
            if crop_row.empty:
                continue
            base_temp = (base_temp_map or {}).get(edge["crop_id"], 10.0)
            gdd_needed = float(crop_row.iloc[0]["avg_maturity_days"]) * 8.0  # 近似
            params = CropPhenologyParams(
                crop_id=edge["crop_id"],
                base_temp_c=base_temp,
                gdd_to_maturity=gdd_needed,
                planting_date=str(edge.get("planting_date", weather_df["date"].min())),
            )
            field_weather = weather_df[weather_df["field_id"] == edge["field_id"]] \
                if "field_id" in weather_df.columns else weather_df
            df = self.compute_maturity_series(field_weather, params, edge["field_id"])
            results.append(df)
        return pd.concat(results, ignore_index=True) if results else pd.DataFrame()

    def estimate_maturity_date(
        self,
        weather_df: pd.DataFrame,
        params: CropPhenologyParams,
    ) -> Optional[str]:
        """
        估算品类达到 100% 成熟的日期。

        Postconditions:
          - 若在 weather_df 范围内达到成熟，返回 YYYY-MM-DD 字符串
          - 否则返回 None
        """
        gdd_series = self.compute_daily_gdd(weather_df, params.base_temp_c)
        cumulative = gdd_series.cumsum()
        mature_mask = cumulative >= params.gdd_to_maturity
        if mature_mask.any():
            return str(mature_mask[mature_mask].index[0])
        return None
```

### 2.5 训练流程与损失函数

文件：`py/prediction_service/app/services/gnn/gnn_service.py`（训练部分）

#### 损失函数定义

```
L_total = L_yield + λ * L_mask

L_yield = MSELoss(yield_pred[:, 0], actual_harvest_kg_normalized)
        + α * (p10_violation_penalty + p90_violation_penalty)

L_mask  = (1/|M|) * Σ_{v ∈ M} MSELoss(recon_feat_v, original_feat_v)

其中：
  λ = 0.3（掩码重建损失权重，超参数）
  α = 0.1（区间约束惩罚权重）
  M = 随机掩码的节点集合（约占总节点数的 20%）
  p10_violation_penalty = mean(relu(p10 - expected))
  p90_violation_penalty = mean(relu(expected - p90))
```

#### 训练算法（伪代码）

```pascal
ALGORITHM train_hetero_gnn(data_dir, epochs, lambda, mask_ratio)
INPUT:  data_dir: CSV 数据目录路径
        epochs: 训练轮数（默认 100）
        lambda: 掩码损失权重（默认 0.3）
        mask_ratio: 掩码比例（默认 0.2）
OUTPUT: 训练好的 HeteroGNNWithTime 模型

BEGIN
  // 阶段一：数据加载与图构建
  pipeline ← DataPipeline(data_dir)
  dfs ← pipeline.load_all()
  
  IF dfs.maturity_df IS EMPTY THEN
    phenology ← PhenologyModel()
    dfs.maturity_df ← phenology.generate_all_maturity(
        dfs.weather_df, dfs.edges_planted_df, dfs.crops_df)
  END IF
  
  builder ← GraphBuilder(cache_path)
  graph ← builder.build(dfs.fields_df, dfs.crops_df, dfs.time_df,
                         dfs.workers_df, dfs.records_df,
                         dfs.edges_planted_df, dfs.maturity_df)
  
  // 阶段二：掩码预训练（处理未知品类）
  model ← HeteroGNNWithTime(hidden_dim=128, num_heads=4)
  optimizer ← Adam(model.parameters(), lr=1e-3)
  
  FOR epoch IN 1..pretrain_epochs DO
    // 随机生成掩码（每个节点类型独立采样）
    mask_dict ← {}
    FOR node_type IN graph.node_types DO
      N ← graph[node_type].x.shape[0]
      mask ← random_bool_mask(N, ratio=mask_ratio)
      mask_dict[node_type] ← mask
    END FOR
    
    out ← model.forward(graph, mask_dict)
    
    // 掩码重建损失
    L_mask ← 0
    FOR node_type, recon IN out["mask_recon"].items() DO
      original ← graph[node_type].x
      masked_indices ← mask_dict[node_type].nonzero()
      L_mask += MSELoss(recon[masked_indices], original[masked_indices])
    END FOR
    L_mask /= len(mask_dict)
    
    optimizer.zero_grad()
    L_mask.backward()
    optimizer.step()
    
    ASSERT L_mask >= 0
  END FOR
  
  // 阶段三：产量预测微调
  FOR epoch IN 1..finetune_epochs DO
    out ← model.forward(graph, mask_dict=None)
    yield_pred ← out["yield_pred"]          // [N_field, 3]
    
    // 获取有真实产量标签的地块索引
    labeled_indices ← get_labeled_field_indices(graph)
    y_true ← graph["field"].y[labeled_indices]   // 归一化后的实际产量
    
    expected ← yield_pred[labeled_indices, 0]
    p10_off  ← yield_pred[labeled_indices, 1]
    p90_off  ← yield_pred[labeled_indices, 2]
    
    L_yield ← MSELoss(expected, y_true)
    
    // 区间约束惩罚
    p10 ← expected + p10_off
    p90 ← expected + p90_off
    L_interval ← mean(relu(p10 - expected)) + mean(relu(expected - p90))
    
    // 掩码重建（联合训练）
    out_masked ← model.forward(graph, mask_dict=random_mask(graph, mask_ratio))
    L_mask ← compute_mask_loss(out_masked["mask_recon"], graph)
    
    L_total ← L_yield + 0.1 * L_interval + lambda * L_mask
    
    optimizer.zero_grad()
    L_total.backward()
    clip_grad_norm_(model.parameters(), max_norm=1.0)
    optimizer.step()
    
    ASSERT L_total >= 0
    ASSERT L_yield >= 0
  END FOR
  
  // 保存模型
  torch.save(model.state_dict(), gnn_model_path)
  builder.save_cache()
  
  RETURN model
END
```

#### 训练循环不变量

- **掩码预训练阶段**：每个 epoch 中，被掩码节点的重建误差 `L_mask` 单调下降（期望）
- **微调阶段**：`labeled_indices` 在整个微调过程中保持不变（同一批有标签地块）
- **梯度裁剪**：每次反向传播后，所有参数梯度的 L2 范数 ≤ 1.0


---

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system—essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: 产量预测区间约束

*For any* valid HeteroData graph and any set of field indices, calling `HeteroGNNWithTime.predict_with_uncertainty` SHALL return values satisfying `p10 <= expected <= p90` for every predicted field.

**Validates: Requirements 1.2**

### Property 2: 产量预测非负性

*For any* valid HeteroData graph and any set of field indices, calling `HeteroGNNWithTime.predict_with_uncertainty` SHALL return `expected >= 0`, `p10 >= 0`, and `p90 >= 0`.

**Validates: Requirements 1.3**

### Property 3: 成熟度区间约束

*For any* valid weather DataFrame and any CropPhenologyParams with `base_temp_c >= 0` and `gdd_to_maturity > 0`, every value in the `maturity_pct` series returned by `PhenologyModel.compute_maturity_series` SHALL be in the range [0.0, 1.0].

**Validates: Requirements 4.1**

### Property 4: 累积 GDD 单调不减

*For any* valid weather DataFrame and any `base_temp_c >= 0`, the `cumulative_gdd` series returned by `PhenologyModel.compute_maturity_series` SHALL be monotonically non-decreasing (i.e., `cumulative_gdd[i] <= cumulative_gdd[i+1]` for all consecutive dates).

**Validates: Requirements 4.2**

### Property 5: 相似度边阈值约束

*For any* set of node feature vectors (field or crop), every edge `(i, j)` in the `similar_field` or `similar_crop` edge index produced by `GraphBuilder._add_similarity_edges` SHALL satisfy `cosine_similarity(feat_i, feat_j) >= similarity_threshold`.

**Validates: Requirements 3.3, 3.4**

### Property 6: 图缓存序列化往返

*For any* valid set of ID mappings built by `GraphBuilder.build`, calling `save_cache` followed by `load_cache` on a new `GraphBuilder` instance SHALL restore all five ID maps (`field_id_map`, `crop_id_map`, `time_id_map`, `worker_id_map`, `record_id_map`) to be equal to the originals.

**Validates: Requirements 3.5**

### Property 7: 掩码重建优于随机基线

*For any* trained `HeteroGNNWithTime` model (after sufficient training), the mean squared reconstruction error on masked nodes SHALL be strictly less than the mean squared error of predicting the feature mean (zero-mean baseline after normalization) for those same nodes.

**Validates: Requirements 5.3**
