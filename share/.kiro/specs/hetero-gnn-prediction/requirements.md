# Requirements Document

## Introduction

本文档定义 SCIW 系统中 **hetero-gnn-prediction** 功能模块的需求。该模块在现有 EnsembleClassifier 预测引擎之上，以**并行引擎**方式新增一个注意力驱动的异构图神经网络（HeteroGNN）预测服务。系统将地块、品类、时间、人力、历史记录五类实体建模为异构图节点，通过图注意力网络（GATConv）和时序 GRU 捕捉跨实体关联，输出带置信区间的产量预测（expected、p10、p90）及未知品类推断结果。新模块通过新增 `/api/gnn/predict` 和 `/api/gnn/train` 端点对外暴露，不修改任何现有 API、数据库表结构或前端页面。

---

## Glossary

- **GNN_API**: 新增的 FastAPI 路由模块，挂载于 `/api/gnn` 前缀，处理 GNN 预测与训练请求
- **GNNPredictionService**: 业务逻辑层，协调 GraphBuilder、HeteroGNNWithTime、DataPipeline 完成训练与推理
- **HeteroGNNWithTime**: 注意力驱动的异构图神经网络模型，含 GATConv 层和时序 GRU
- **GraphBuilder**: 将规范化 DataFrame 构建为 PyG HeteroData 图对象的组件
- **PhenologyModel**: 基于 GDD（Growing Degree Days）积温公式的物候模型，计算品类成熟度
- **DataPipeline**: CSV 数据加载与特征规范化组件
- **HeteroData**: PyTorch Geometric 异构图数据结构，包含 5 种节点类型和 7 种边类型
- **Field**: 地块节点，特征维度 7（面积、土壤 pH、有机质、海拔、坡度、灌溉评分、近三年平均产量）
- **Crop**: 品类节点，特征维度 5（成熟天数、单株产量、亩株数、采摘效率、单价）
- **Time**: 时间节点，特征维度 6（年积日、距上次采摘天数、最高温、降雨量、湿度、日照时长）
- **Worker**: 人力节点，特征维度 4（人数、技能等级编码、可用率、日均工时）
- **Record**: 历史记录节点，特征维度 3（实际采摘量、劳动工时、天气条件编码）
- **GDD**: Growing Degree Days，积温，计算公式为 `max(0, (T_max + T_min) / 2 - T_base)`
- **maturity_pct**: 品类成熟度百分比，取值范围 [0.0, 1.0]
- **similarity_threshold**: 相似度边构建阈值，默认 0.85（余弦相似度）
- **p10 / p90**: 产量预测的第 10 / 第 90 百分位置信区间边界
- **expected**: 产量预测的期望值（中位估计）
- **EnsembleClassifier**: 现有预测引擎，不受本模块影响

---

## Requirements

### Requirement 1: GNN 产量预测端点

**User Story:** 作为农业管理员，我希望通过 `/api/gnn/predict` 端点获取带置信区间的产量预测，以便在制定采摘计划时了解预测的不确定性范围。

#### Acceptance Criteria

1. WHEN a client sends a valid POST `/api/gnn/predict` request with `field_id`, `crop_id`, and `target_date`, THE GNN_API SHALL return a JSON response containing `expected`, `p10`, and `p90` yield values in kilograms
2. WHEN the GNN model returns a yield prediction, THE HeteroGNNWithTime SHALL guarantee `p10 <= expected <= p90` for every predicted field
3. WHEN the GNN model returns a yield prediction, THE HeteroGNNWithTime SHALL guarantee `expected >= 0`, `p10 >= 0`, and `p90 >= 0`
4. WHEN the requested `field_id` does not exist in the graph, THE GNN_API SHALL return HTTP 404 with a descriptive error message
5. WHEN the GNN model has not been trained yet, THE GNN_API SHALL return HTTP 503 with a message indicating the model is not available
6. WHEN a valid prediction is returned, THE GNN_API SHALL include a `confidence` score in the range [0.0, 1.0] alongside the yield interval

### Requirement 2: GNN 模型训练端点

**User Story:** 作为数据科学家，我希望通过 `/api/gnn/train` 端点触发 HeteroGNN 模型训练，以便使用最新的农业数据更新预测模型。

#### Acceptance Criteria

1. WHEN a client sends a valid POST `/api/gnn/train` request with a `data_dir` path, THE GNN_API SHALL initiate model training and return a training job response with `version_code` and `status`
2. WHEN training completes successfully, THE GNNPredictionService SHALL save `gnn_model.pt` and `graph_cache.pkl` to the `models/gnn/` directory
3. WHEN training completes successfully, THE GNNPredictionService SHALL save `training_meta.json` containing `version_code`, `trained_at`, `train_loss`, `epochs`, and `node_counts`
4. WHEN the `data_dir` is missing required CSV files (`fields.csv`, `crops.csv`, `daily_harvest.csv`, `daily_weather.csv`, `edges_planted.csv`), THE GNN_API SHALL return HTTP 400 with a message listing the missing files
5. WHEN `daily_maturity.csv` is absent from `data_dir`, THE DataPipeline SHALL invoke PhenologyModel to auto-generate maturity data before graph construction
6. WHEN training data contains fewer than 3 records, THE GNNPredictionService SHALL return HTTP 400 with a message indicating insufficient training data

### Requirement 3: 异构图构建

**User Story:** 作为系统开发者，我希望 GraphBuilder 能将 CSV 数据正确构建为包含所有节点类型和边类型的异构图，以便 HeteroGNN 模型能够捕捉跨实体关联。

#### Acceptance Criteria

1. WHEN GraphBuilder.build is called with valid DataFrames, THE GraphBuilder SHALL produce a HeteroData object containing all 5 node types: `field`, `crop`, `time`, `worker`, `record`
2. WHEN GraphBuilder.build is called with valid DataFrames, THE GraphBuilder SHALL produce a HeteroData object containing `planted_on`, `has_crop`, `matures_at`, `next_day`, `responsible_for`, `similar_field`, `similar_crop`, and `recorded_at_*` edge types
3. WHEN GraphBuilder._add_similarity_edges is called, THE GraphBuilder SHALL only create `similar_field` edges between field node pairs whose cosine similarity is greater than or equal to `similarity_threshold`
4. WHEN GraphBuilder._add_similarity_edges is called, THE GraphBuilder SHALL only create `similar_crop` edges between crop node pairs whose cosine similarity is greater than or equal to `similarity_threshold`
5. WHEN GraphBuilder.save_cache is called followed by GraphBuilder.load_cache, THE GraphBuilder SHALL restore `field_id_map`, `crop_id_map`, `time_id_map`, `worker_id_map`, and `record_id_map` to their original state
6. WHEN time nodes are added to the graph, THE GraphBuilder SHALL set `time_sequence_order` as a tensor of indices sorted by ascending date

### Requirement 4: 物候模型（GDD 积温）

**User Story:** 作为农业分析师，我希望 PhenologyModel 能基于 GDD 积温公式自动计算品类成熟度，以便在缺少实测成熟度数据时仍能构建完整的图结构。

#### Acceptance Criteria

1. WHEN PhenologyModel.compute_maturity_series is called with valid weather data and crop params, THE PhenologyModel SHALL return a `maturity_pct` series where every value is in the range [0.0, 1.0]
2. WHEN PhenologyModel.compute_maturity_series is called with valid weather data, THE PhenologyModel SHALL return a `cumulative_gdd` series that is monotonically non-decreasing across all dates
3. WHEN daily mean temperature is below `base_temp_c`, THE PhenologyModel SHALL contribute 0.0 GDD for that day
4. WHEN `maturity_pct` reaches 1.0 for a given (field_id, crop_id) pair, THE PhenologyModel SHALL maintain `maturity_pct` at 1.0 for all subsequent dates
5. WHEN PhenologyModel.generate_all_maturity is called, THE PhenologyModel SHALL produce a DataFrame containing a complete date sequence for every (field_id, crop_id) combination present in `edges_planted`

### Requirement 5: 掩码预训练（未知品类处理）

**User Story:** 作为机器学习工程师，我希望 HeteroGNN 通过掩码预训练学习从邻居节点重建被遮蔽节点的特征，以便在遇到训练集中未出现的新品类时仍能给出合理预测。

#### Acceptance Criteria

1. WHEN HeteroGNNWithTime.forward is called with a non-None `mask_dict`, THE HeteroGNNWithTime SHALL return a `mask_recon` dict containing reconstructed feature tensors for each masked node type
2. WHEN a node is masked during forward pass, THE HeteroGNNWithTime SHALL set that node's encoded feature vector to zero before graph convolution
3. WHEN the mask reconstruction loss is computed after sufficient training epochs, THE GNNPredictionService SHALL achieve a per-node reconstruction MSE lower than the mean-prediction baseline (predicting the feature mean for all masked nodes)
4. WHEN training with mask_ratio=0.2, THE GNNPredictionService SHALL randomly mask approximately 20% of nodes per node type in each training epoch

### Requirement 6: 数据管道与特征规范化

**User Story:** 作为数据工程师，我希望 DataPipeline 能加载并规范化 CSV 数据，以便为图构建提供一致的特征表示。

#### Acceptance Criteria

1. WHEN DataPipeline loads CSV files, THE DataPipeline SHALL normalize all numeric feature columns to zero mean and unit variance (z-score normalization) per column
2. WHEN a numeric feature value is missing (NaN) in a CSV file, THE DataPipeline SHALL fill the missing value with 0.0 before normalization
3. WHEN DataPipeline.load_all is called and `daily_maturity.csv` is absent, THE DataPipeline SHALL return an empty maturity DataFrame and signal the caller to invoke PhenologyModel
4. WHEN CSV files contain rows with unrecognized `field_id` or `crop_id` values in edge files, THE DataPipeline SHALL skip those rows and log a warning

### Requirement 7: 向后兼容性与系统隔离

**User Story:** 作为系统架构师，我希望新增的 GNN 模块完全不影响现有预测功能，以便在不中断生产服务的情况下安全部署新功能。

#### Acceptance Criteria

1. WHEN POST `/api/gnn/predict` or POST `/api/gnn/train` is called, THE GNN_API SHALL not modify any rows in existing database tables (`xm_prediction_record`, `xm_prediction_feedback_history`, `xm_classifier_weight_history`)
2. WHEN POST `/api/gnn/train` is called, THE GNNPredictionService SHALL only write files under the `models/gnn/` directory and SHALL NOT modify any files in `models/` root (e.g., `active_model.json`)
3. WHEN the GNN module fails to load or raises an exception, THE existing `/api/prediction/*` endpoints SHALL continue to respond normally
4. THE GNN_API SHALL be registered in `main.py` with prefix `/api/gnn` without modifying any existing `include_router` calls

### Requirement 8: GNN 状态查询端点

**User Story:** 作为运维人员，我希望通过 `/api/gnn/status` 端点查询 GNN 模型的加载状态和最近训练信息，以便监控模型健康状况。

#### Acceptance Criteria

1. WHEN a client sends GET `/api/gnn/status`, THE GNN_API SHALL return a JSON response containing `model_loaded` (boolean), `last_trained_at` (ISO 8601 timestamp or null), and `version_code` (string or null)
2. WHEN the GNN model file `gnn_model.pt` does not exist, THE GNN_API SHALL return `model_loaded: false` and `last_trained_at: null`
3. WHEN the GNN model is loaded successfully, THE GNN_API SHALL return `model_loaded: true` and the `version_code` from `training_meta.json`

### Requirement 9: 非功能需求——性能

**User Story:** 作为系统用户，我希望 GNN 预测响应足够快，以便在实际业务场景中可用。

#### Acceptance Criteria

1. WHEN the GNN model is loaded into memory, THE GNN_API SHALL respond to POST `/api/gnn/predict` within 2000 milliseconds for a single field prediction request
2. WHEN POST `/api/gnn/train` is called with a dataset of up to 1000 records, THE GNNPredictionService SHALL complete training within 300 seconds
3. WHILE the GNN model is training, THE GNN_API SHALL continue to serve GET `/api/gnn/status` requests without blocking

### Requirement 10: 非功能需求——可测试性与可观测性

**User Story:** 作为质量工程师，我希望 GNN 模块提供足够的可测试接口和日志，以便验证模型行为和排查问题。

#### Acceptance Criteria

1. THE GNNPredictionService SHALL expose `predict_raw` and `train_raw` methods that accept in-memory DataFrames directly, without requiring CSV files on disk, to support unit testing
2. WHEN any exception occurs during graph construction or model inference, THE GNNPredictionService SHALL log the exception with stack trace at ERROR level before returning an error response
3. WHEN training completes, THE GNNPredictionService SHALL log final `train_loss`, `mask_loss`, `yield_loss`, and `epochs_completed` at INFO level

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
