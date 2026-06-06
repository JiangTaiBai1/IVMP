# Implementation Plan: hetero-gnn-prediction

## Overview

按照 design.md 的分层架构，从底层基础组件（DataPipeline、PhenologyModel）到核心模型（HeteroGNNWithTime）、图构建器（GraphBuilder）、业务服务（GNNPredictionService），最后到 API 层和集成注册，逐步构建完整的异构图神经网络预测模块。所有新增文件均位于 `py/prediction_service/` 下，唯一修改现有文件的操作是在 `main.py` 末尾追加一行路由注册。

## Tasks

- [x] 1. 创建目录结构、依赖声明与包初始化
  - 创建 `py/prediction_service/app/services/gnn/__init__.py`（空包标记）
  - 创建 `py/prediction_service/data/` 目录及示例 CSV 文件（fields.csv、crops.csv、daily_harvest.csv、daily_weather.csv、edges_planted.csv、daily_maturity.csv、feedback_predictions.csv），每个文件包含表头和至少 3 行示例数据
  - 创建 `py/prediction_service/models/gnn/` 目录（空，运行时写入）
  - 创建 `py/prediction_service/requirements_gnn.txt`，声明 torch、torch_geometric、torch_scatter、torch_sparse、pandas、numpy、hypothesis 等依赖及版本约束
  - _Requirements: 2.1, 2.2, 7.2, 7.4_

- [x] 2. 实现 DataPipeline（CSV 加载与 z-score 规范化）
  - [x] 2.1 实现 `py/prediction_service/app/services/gnn/data_pipeline.py`
    - 实现 `DataPipeline.__init__(data_dir: Path)` 和 `load_all() -> DataFrames` 方法
    - 对所有数值特征列执行 z-score 归一化（均值 0、方差 1），缺失值填 0.0 后再归一化
    - 当 `daily_maturity.csv` 缺失时，返回空 DataFrame 并设置 `maturity_missing=True` 标志
    - 对 edge 文件中无法识别的 `field_id` / `crop_id` 跳过并写 WARNING 日志
    - _Requirements: 6.1, 6.2, 6.3, 6.4_

  - [x]* 2.2 为 DataPipeline 编写单元测试
    - 测试 z-score 归一化后列均值接近 0、标准差接近 1
    - 测试缺失值填充行为
    - 测试 `daily_maturity.csv` 缺失时的信号返回
    - _Requirements: 6.1, 6.2, 6.3_

- [x] 3. 实现 PhenologyModel（GDD 积温物候模型）
  - [x] 3.1 实现 `py/prediction_service/app/services/gnn/phenology_model.py`
    - 实现 `CropPhenologyParams` dataclass
    - 实现 `compute_daily_gdd(weather_df, base_temp_c) -> pd.Series`：`max(0, (T_max + T_min) / 2 - T_base)`
    - 实现 `compute_maturity_series(weather_df, params, field_id) -> pd.DataFrame`：累积 GDD、maturity_pct clip 到 [0,1]
    - 实现 `generate_all_maturity(weather_df, edges_planted, crops_df, base_temp_map) -> pd.DataFrame`
    - 实现 `estimate_maturity_date(weather_df, params) -> Optional[str]`
    - _Requirements: 4.1, 4.2, 4.3, 4.4, 4.5_

  - [x]* 3.2 为 PhenologyModel 编写属性测试（hypothesis）
    - **Property 3: 成熟度区间约束** — 对任意合法天气 DataFrame 和 CropPhenologyParams，maturity_pct 每个值 ∈ [0.0, 1.0]
    - **Validates: Requirements 4.1**

  - [x]* 3.3 为 PhenologyModel 编写属性测试（hypothesis）
    - **Property 4: 累积 GDD 单调不减** — 对任意合法天气 DataFrame 和 base_temp_c >= 0，cumulative_gdd 序列单调不减
    - **Validates: Requirements 4.2**

  - [x]* 3.4 为 PhenologyModel 编写单元测试
    - 测试温度低于 base_temp_c 时 GDD 贡献为 0
    - 测试 maturity_pct 达到 1.0 后保持不变
    - _Requirements: 4.3, 4.4_

- [x] 4. 检查点 — 确保 DataPipeline 和 PhenologyModel 所有测试通过
  - 确保所有测试通过，如有问题请向用户说明。

- [x] 5. 实现 GraphBuilder（异构图构建器）
  - [x] 5.1 实现 `py/prediction_service/app/services/gnn/graph_builder.py` 核心构建逻辑
    - 实现 `GraphBuilder.__init__`、`_build_node_maps`、`_add_node_features`、`_to_tensor`
    - 实现 `_add_structural_edges`：planted_on/has_crop（双向）、matures_at、next_day、responsible_for、recorded_at_f/c/t/w
    - 实现 `_add_time_sequence_order`：按日期升序排列的索引张量
    - 实现 `build(...)` 主方法，串联上述步骤，返回完整 HeteroData
    - _Requirements: 3.1, 3.2, 3.6_

  - [x] 5.2 实现 GraphBuilder 相似度边与缓存序列化
    - 实现 `_add_similarity_edges`：余弦相似度 >= similarity_threshold（默认 0.85）时建立 similar_field / similar_crop 边（无向双向）
    - 实现 `save_cache` / `load_cache`：用 pickle 序列化/反序列化五个 ID 映射字典
    - 实现 `append_future_time_nodes`：推理时追加未来时间节点并更新 next_day 边
    - _Requirements: 3.3, 3.4, 3.5_

  - [ ]* 5.3 为 GraphBuilder 编写属性测试（hypothesis）
    - **Property 5: 相似度边阈值约束** — 对任意节点特征矩阵，similar_field / similar_crop 中每条边 (i,j) 的余弦相似度 >= similarity_threshold
    - **Validates: Requirements 3.3, 3.4**

  - [ ]* 5.4 为 GraphBuilder 编写属性测试（hypothesis）
    - **Property 6: 图缓存序列化往返** — 对任意合法 ID 映射，save_cache 后在新实例上 load_cache，五个映射字典与原始完全相等
    - **Validates: Requirements 3.5**

  - [ ]* 5.5 为 GraphBuilder 编写单元测试
    - 测试 build 返回的 HeteroData 包含全部 5 种节点类型和所有边类型
    - 测试 time_sequence_order 按日期升序排列
    - _Requirements: 3.1, 3.2, 3.6_

- [x] 6. 实现 HeteroGNNWithTime 模型
  - [x] 6.1 实现 `py/prediction_service/app/services/gnn/model.py`
    - 定义 `NODE_FEAT_DIM` 常量字典和 `EDGE_TYPES` 列表
    - 实现 `HeteroGNNWithTime.__init__`：节点编码器（ModuleDict）、两层 HeteroConv（GATConv，hidden_dim=128，num_heads=4，dropout=0.1）、时序 GRU、产量预测头（Linear→ReLU→Dropout→Linear[3]）、置信度头、掩码重建头（ModuleDict）
    - 实现 `encode(data, mask_dict)`：特征编码 → 掩码置零 → 两层图卷积（含残差+LayerNorm）→ 时间 GRU
    - 实现 `forward(data, mask_dict)`：调用 encode，输出 yield_pred[N_field,3]、confidence[N_field,1]、mask_recon（可选）
    - _Requirements: 5.1, 5.2_

  - [x] 6.2 实现 `predict_with_uncertainty`
    - 实现 `predict_with_uncertainty(data, field_indices)`：eval 模式下推理，强制 p10 = min(p10, expected)，p90 = max(p90, expected)，所有输出经 relu 保证非负
    - _Requirements: 1.2, 1.3_

  - [ ]* 6.3 为 HeteroGNNWithTime 编写属性测试（hypothesis）
    - **Property 1: 产量预测区间约束** — 对任意合法 HeteroData 和 field_indices，predict_with_uncertainty 返回 p10 <= expected <= p90
    - **Validates: Requirements 1.2**

  - [ ]* 6.4 为 HeteroGNNWithTime 编写属性测试（hypothesis）
    - **Property 2: 产量预测非负性** — 对任意合法 HeteroData 和 field_indices，predict_with_uncertainty 返回 expected >= 0，p10 >= 0，p90 >= 0
    - **Validates: Requirements 1.3**

  - [ ]* 6.5 为 HeteroGNNWithTime 编写单元测试
    - 测试 forward 在 mask_dict 非 None 时返回 mask_recon 字典
    - 测试 forward 在 mask_dict 为 None 时不返回 mask_recon
    - 测试 field 节点缺失时 forward 抛出 ValueError
    - _Requirements: 5.1, 5.2_

- [x] 7. 检查点 — 确保 GraphBuilder 和 HeteroGNNWithTime 所有测试通过
  - 确保所有测试通过，如有问题请向用户说明。

- [x] 8. 实现 GNNPredictionService（训练与推理业务逻辑）
  - [x] 8.1 实现 `py/prediction_service/app/services/gnn/gnn_service.py` 训练流程
    - 实现 `GNNPredictionService.__init__`：初始化模型路径、加载已有模型（若存在）
    - 实现 `train_raw(fields_df, crops_df, ...) -> dict`：接受内存 DataFrame，执行掩码预训练（pretrain_epochs）+ 产量预测微调（finetune_epochs）
    - 损失函数：`L_total = L_yield + 0.1 * L_interval + 0.3 * L_mask`，掩码比例 20%，每 epoch 随机重新采样
    - 梯度裁剪 max_norm=1.0，Adam lr=1e-3
    - 训练完成后保存 `gnn_model.pt`、`graph_cache.pkl`、`training_meta.json`（含 version_code、trained_at、train_loss、epochs、node_counts）
    - 训练完成后以 INFO 级别记录 train_loss、mask_loss、yield_loss、epochs_completed
    - _Requirements: 2.2, 2.3, 10.1, 10.3_

  - [x] 8.2 实现 GNNPredictionService 推理流程
    - 实现 `predict_raw(field_id, crop_id, target_date, weather_forecast_df) -> dict`：加载图缓存，追加未来时间节点，调用 predict_with_uncertainty，返回 {expected, p10, p90, confidence, unknown_crop_inference, uncertainty_source, suggestions}
    - 当 field_id 不在图中时抛出 KeyError；当模型未加载时抛出 RuntimeError
    - 所有异常以 ERROR 级别记录堆栈后再向上抛出
    - _Requirements: 1.1, 1.4, 1.5, 1.6, 10.2_

  - [x] 8.3 实现掩码重建基线对比（Property 7 支撑）
    - 实现 `evaluate_mask_reconstruction(graph, mask_dict) -> dict`：计算模型重建 MSE 与零均值基线 MSE，返回两者及是否满足 Property 7
    - _Requirements: 5.3, 5.4_

  - [ ]* 8.4 为 GNNPredictionService 编写属性测试（hypothesis）
    - **Property 7: 掩码重建优于随机基线** — 对充分训练后的模型，masked node 重建 MSE < 零均值基线 MSE
    - **Validates: Requirements 5.3**

  - [ ]* 8.5 为 GNNPredictionService 编写单元测试
    - 使用 predict_raw / train_raw 接口（内存 DataFrame，无需磁盘 CSV）
    - 测试训练数据少于 3 条时抛出 ValueError
    - 测试模型未加载时 predict_raw 抛出 RuntimeError
    - 测试 training_meta.json 包含必要字段
    - _Requirements: 2.6, 10.1_

- [x] 9. 实现 Pydantic 请求/响应模型
  - 创建 `py/prediction_service/app/models/gnn_schemas.py`
  - 定义 `GNNPredictRequest`（field_id, crop_id, target_date, weather_forecast 可选）
  - 定义 `GNNPredictResponse`（code, message, data: {expected, p10, p90, confidence, unknown_crop_inference, uncertainty_source, suggestions}）
  - 定义 `GNNTrainRequest`（data_dir, epochs 可选，lambda_ 可选，mask_ratio 可选）
  - 定义 `GNNTrainResponse`（code, message, data: {version_code, status, train_loss, epochs, node_counts}）
  - 定义 `GNNStatusResponse`（model_loaded, last_trained_at, version_code）
  - _Requirements: 1.1, 1.6, 2.1, 2.3, 8.1_

- [x] 10. 实现 GNN FastAPI 路由
  - 创建 `py/prediction_service/app/api/gnn_api.py`
  - 实现 `POST /predict`：调用 GNNPredictionService.predict_raw，field_id 不存在返回 404，模型未加载返回 503
  - 实现 `POST /train`：校验 data_dir 下必要 CSV 文件存在（缺失返回 400 并列出文件名），调用 GNNPredictionService.train_raw（通过 DataPipeline 加载），训练数据不足返回 400
  - 实现 `GET /status`：读取 training_meta.json，返回 model_loaded、last_trained_at、version_code；模型文件不存在时返回 model_loaded=false
  - GNN 模块任何异常不影响现有 `/api/prediction/*` 端点
  - _Requirements: 1.1, 1.4, 1.5, 2.1, 2.4, 2.5, 2.6, 7.1, 7.3, 8.1, 8.2, 8.3_

- [x] 11. 注册 GNN 路由到 main.py
  - 在 `py/prediction_service/main.py` 现有 `include_router` 调用之后追加：
    ```python
    from app.api.gnn_api import router as gnn_router
    app.include_router(gnn_router, prefix="/api/gnn", tags=["gnn"])
    ```
  - 不修改任何现有代码行
  - _Requirements: 7.4_

- [x] 12. 最终检查点 — 确保所有测试通过
  - 确保所有测试通过，如有问题请向用户说明。

## Notes

- 标有 `*` 的子任务为可选测试任务，可跳过以加快 MVP 交付
- 所有 PBT 测试使用 `hypothesis` 库，单元测试使用 `pytest`
- `predict_raw` / `train_raw` 接口接受内存 DataFrame，便于在无磁盘 CSV 的环境中测试
- 属性测试（Property 1–7）与对应实现任务紧邻排列，以便尽早发现错误
- 任务 1–4 为纯 Python 组件，不依赖 torch_geometric，可在 CPU 环境快速验证
- 任务 5–8 依赖 torch_geometric，建议在有 GPU 或 MPS 的环境中运行训练

## Enhancement Tasks (v2)

- [x] E1. 数据扩充
  - fields.csv: 5→15 条，crops.csv: 5→8 条（新增葡萄/猕猴桃/桃子，补充 base_temp_c/gdd_to_maturity）
  - edges_planted.csv: 10→30 条
  - daily_weather.csv: 9→2265 条（15地块×151天，含季节性温度曲线）
  - daily_harvest.csv: 8→2552 条（含季节性产量曲线，约70%采摘率）
  - daily_maturity.csv: 9→3702 条（基于真实GDD积温计算）
  - 新增 workers.csv（5条，含真实技能等级/人数/工时）

- [x] E2. 算法提升 — 时间节点地块级化
  - time_df 改为 (field_id, date) 复合键，保留地块天气差异
  - time 节点特征维度 6→9（新增 temp_min_c, wind_speed_ms, maturity_pct_avg）
  - next_day 边只连接同一地块的相邻天
  - GraphBuilder 支持 "field_id|date" 格式的 time_id

- [x] E3. 算法提升 — maturity_pct 动态特征注入
  - record 节点特征维度 3→4（新增 maturity_pct）
  - time 节点新增 maturity_pct_avg（该地块当天所有品类平均成熟度）
  - DataPipeline._build_records_df 自动 join maturity_df

- [x] E4. 算法提升 — 相似度边 top-K
  - 相似度阈值从 0.85 降至 0.70
  - 改为 top-K（默认 K=5），保证每节点至少有 K 条相似边
  - 解决数据量小时图连通性差的问题

- [x] E5. 算法提升 — GRU 增强
  - GRU 从 1 层改为 2 层，新增层间 dropout=0.1
  - 图卷积从 2 层增加到 3 层，加深感受野

- [x] E6. 算法提升 — 训练目标改进
  - 目标变量改为滑动窗口均值（最近 window_days=30 天），减少历史噪声
  - 损失函数从 MSE 改为 HuberLoss（delta=1.0），对异常值更鲁棒
  - 新增区间宽度正则项，鼓励有意义的不确定性估计
  - 优化器从 Adam 改为 AdamW（weight_decay=1e-4），更好的正则化
  - 默认 finetune_epochs 从 20 增加到 50

- [x] E7. 反馈闭环
  - GNNPredictionService.sync_feedback_to_records()：从数据库反馈追加到训练数据
  - POST /api/gnn/feedback/sync 端点：拉取 DB 反馈，可选触发重训

- [x] E8. 模型评估端点
  - GNNPredictionService.evaluate()：验证集 R²/RMSE/MAE（按时间切分）
  - GET /api/gnn/evaluate 端点
  - GNNStatusResponse 新增 best_r2 字段

- [x] E9. PhenologyModel 改进
  - generate_all_maturity() 优先读取 crops.csv 中的精确 base_temp_c/gdd_to_maturity
  - 回退到 avg_maturity_days * 8 估算
