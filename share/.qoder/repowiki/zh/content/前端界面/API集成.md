# API集成

<cite>
**本文引用的文件**
- [prediction-frontend/src/utils/request.ts](file://prediction-frontend/src/utils/request.ts)
- [prediction-frontend/src/pages/prediction.tsx](file://prediction-frontend/src/pages/prediction.tsx)
- [py/app/api/prediction_api.py](file://py/app/api/prediction_api.py)
- [py/app/api/gnn_api.py](file://py/app/api/gnn_api.py)
- [py/app/services/unified_prediction_service.py](file://py/app/services/unified_prediction_service.py)
- [py/app/services/services/gnn/gnn_service.py](file://py/app/services/services/gnn/gnn_service.py)
- [py/app/models/schemas.py](file://py/app/models/schemas.py)
- [py/app/models/gnn_schemas.py](file://py/app/models/gnn_schemas.py)
- [py/app/database/repository.py](file://py/app/database/repository.py)
- [py/config.py](file://py/config.py)
- [ARCHITECTURE.md](file://ARCHITECTURE.md)
- [AMAP_WEATHER_INTEGRATION.md](file://AMAP_WEATHER_INTEGRATION.md)
- [simple_server.py](file://simple_server.py)
</cite>

## 目录
1. [简介](#简介)
2. [项目结构](#项目结构)
3. [核心组件](#核心组件)
4. [架构总览](#架构总览)
5. [详细组件分析](#详细组件分析)
6. [依赖分析](#依赖分析)
7. [性能考量](#性能考量)
8. [故障排查指南](#故障排查指南)
9. [结论](#结论)
10. [附录](#附录)

## 简介
本文件面向“采摘预测系统”的API集成功能，系统采用前后端分离架构：前端使用React + Ant Design，通过Axios封装的HTTP客户端发起请求；后端采用FastAPI提供RESTful接口，内部通过统一预测服务协调SGD+集成学习与GNN两种预测模型，并与MySQL数据库交互。文档聚焦以下主题：
- 请求处理机制：HTTP请求封装、错误处理、状态管理
- 与后端服务通信协议：RESTful API调用、数据格式转换、认证机制
- API工具类实现原理与使用方法
- 错误处理策略：网络异常、服务器错误、数据验证错误
- API调用最佳实践与性能优化建议
- 文档状态管理与数据缓存机制

## 项目结构
系统分为三层：
- 前端层（React + Ant Design）：负责用户交互与API调用封装
- API层（FastAPI）：提供REST接口，路由到业务服务
- 业务层（Services）：统一预测服务协调SGD与GNN，执行反馈闭环
- 数据层（Repository + MySQL）：持久化预测记录与模型版本

```mermaid
graph TB
FE["前端页面<br/>prediction.tsx"] --> AX["HTTP客户端封装<br/>request.ts"]
AX --> API["FastAPI路由<br/>prediction_api.py / gnn_api.py"]
API --> SVC["统一预测服务<br/>unified_prediction_service.py"]
SVC --> SGD["SGD+集成学习<br/>PredictionAlgorithm"]
SVC --> GNN["GNN模型服务<br/>gnn_service.py"]
API --> DB["数据访问层<br/>repository.py"]
DB --> MYSQL["MySQL数据库"]
```

图表来源
- [prediction-frontend/src/pages/prediction.tsx:135-142](file://prediction-frontend/src/pages/prediction.tsx#L135-L142)
- [prediction-frontend/src/utils/request.ts:1-9](file://prediction-frontend/src/utils/request.ts#L1-L9)
- [py/app/api/prediction_api.py:26-51](file://py/app/api/prediction_api.py#L26-L51)
- [py/app/api/gnn_api.py:56-81](file://py/app/api/gnn_api.py#L56-L81)
- [py/app/services/unified_prediction_service.py:55-114](file://py/app/services/unified_prediction_service.py#L55-L114)
- [py/app/services/services/gnn/gnn_service.py:372-438](file://py/app/services/services/gnn/gnn_service.py#L372-L438)
- [py/app/database/repository.py:99-159](file://py/app/database/repository.py#L99-L159)

章节来源
- [ARCHITECTURE.md:1-112](file://ARCHITECTURE.md#L1-L112)

## 核心组件
- HTTP客户端封装（Axios）
  - 基础URL与超时配置，统一拦截器与错误处理
- FastAPI路由
  - 预测相关：创建、预览、列表、详情、更新、下发、反馈
  - GNN相关：预测、训练、状态、评估、反馈同步
- 统一预测服务
  - 智能选择SGD/GNN/集成模型，生成解释与性能指标
- 数据访问层
  - 预测记录、模型版本、反馈历史的CRUD与聚合查询
- 数据模型
  - Pydantic模型定义请求/响应结构，含校验与序列化

章节来源
- [prediction-frontend/src/utils/request.ts:1-9](file://prediction-frontend/src/utils/request.ts#L1-L9)
- [py/app/api/prediction_api.py:26-207](file://py/app/api/prediction_api.py#L26-L207)
- [py/app/api/gnn_api.py:56-184](file://py/app/api/gnn_api.py#L56-L184)
- [py/app/services/unified_prediction_service.py:55-114](file://py/app/services/unified_prediction_service.py#L55-L114)
- [py/app/database/repository.py:99-159](file://py/app/database/repository.py#L99-L159)
- [py/app/models/schemas.py:12-139](file://py/app/models/schemas.py#L12-L139)
- [py/app/models/gnn_schemas.py:6-68](file://py/app/models/gnn_schemas.py#L6-L68)

## 架构总览
系统采用“前端-后端-数据库”三层协作：
- 前端通过HTTP客户端封装统一调用后端API
- 后端路由将请求分派至统一预测服务或GNN服务
- 服务层调用数据访问层持久化或查询数据
- 数据模型保证请求/响应的结构与类型安全

```mermaid
sequenceDiagram
participant U as "用户"
participant F as "前端页面<br/>prediction.tsx"
participant C as "HTTP客户端<br/>request.ts"
participant A as "FastAPI路由<br/>prediction_api.py"
participant S as "统一预测服务<br/>unified_prediction_service.py"
participant R as "数据访问层<br/>repository.py"
participant M as "MySQL"
U->>F : 选择参数并提交
F->>C : POST /api/prediction/predict
C->>A : Axios封装请求
A->>S : 调用预测算法
S->>R : 写入预测记录
R->>M : INSERT xm_prediction_record
M-->>R : OK
R-->>S : 返回预测ID
S-->>A : 预测结果
A-->>C : JSON响应
C-->>F : 渲染结果
```

图表来源
- [prediction-frontend/src/pages/prediction.tsx:254-271](file://prediction-frontend/src/pages/prediction.tsx#L254-L271)
- [prediction-frontend/src/utils/request.ts:1-9](file://prediction-frontend/src/utils/request.ts#L1-L9)
- [py/app/api/prediction_api.py:26-49](file://py/app/api/prediction_api.py#L26-L49)
- [py/app/services/unified_prediction_service.py:55-114](file://py/app/services/unified_prediction_service.py#L55-L114)
- [py/app/database/repository.py:99-159](file://py/app/database/repository.py#L99-L159)

## 详细组件分析

### HTTP请求封装与错误处理
- 基础配置
  - 基础URL指向后端服务地址，统一超时时间
- 请求拦截
  - 可扩展：统一注入鉴权头、请求签名、重试策略
- 响应拦截
  - 统一解析响应结构，区分业务错误与网络错误
- 错误处理策略
  - 网络异常：提示重试或离线状态
  - 业务错误：读取后端返回的错误码与消息
  - 404/500：统一提示并记录日志

章节来源
- [prediction-frontend/src/utils/request.ts:1-9](file://prediction-frontend/src/utils/request.ts#L1-L9)
- [prediction-frontend/src/pages/prediction.tsx:267-270](file://prediction-frontend/src/pages/prediction.tsx#L267-L270)

### RESTful API调用与数据格式
- 预测相关端点
  - POST /api/prediction/predict：创建预测（含模式校验与算法调用）
  - POST /api/prediction/preview：预览预测（不入库）
  - GET /api/prediction/list：分页查询预测列表
  - GET /api/prediction/detail/{id}：查询预测详情
  - PUT /api/prediction/update/{id}：更新预测
  - POST /api/prediction/issue/{id}：下发任务
  - POST /api/prediction/feedback/{id}：记录反馈并触发自学习
  - GET /api/prediction/review：反馈复盘（误差统计）
  - GET /api/prediction/model-trend：模型提升趋势
  - GET /api/prediction/weather/forecast：天气预报（高德API）
- GNN相关端点
  - POST /api/gnn/predict：GNN预测
  - POST /api/gnn/train：GNN训练
  - GET /api/gnn/status：模型状态
  - GET /api/gnn/evaluate：验证集评估
  - POST /api/gnn/feedback/sync：反馈同步与可选重训
- 数据格式
  - 请求/响应均采用统一包装对象（code/message/data），便于前端一致处理
  - Pydantic模型严格校验字段类型与必填项

章节来源
- [py/app/api/prediction_api.py:26-207](file://py/app/api/prediction_api.py#L26-L207)
- [py/app/api/gnn_api.py:56-184](file://py/app/api/gnn_api.py#L56-L184)
- [py/app/models/schemas.py:12-139](file://py/app/models/schemas.py#L12-L139)
- [py/app/models/gnn_schemas.py:6-68](file://py/app/models/gnn_schemas.py#L6-L68)

### 统一预测服务与模型选择
- 智能选择策略
  - 紧急度优先：紧急场景优先SGD
  - 数据量与复杂度：反馈数据不足用GNN，复杂场景用集成
  - 历史性能：基于SGD与GNN的历史表现选择
- 执行流程
  - SGD预测、GNN预测或集成预测
  - 生成解释与性能指标
  - 记录性能统计与回退策略
- 反馈闭环
  - 将反馈数据同步至GNN训练数据，触发增量重训
  - SGD侧更新分类器权重，ADWIN检测概念漂移

```mermaid
flowchart TD
Start(["开始"]) --> CheckUrgency["检查紧急度"]
CheckUrgency --> Urgent{"紧急?"}
Urgent --> |是| SGD["SGD预测"]
Urgent --> |否| CheckData["检查反馈数据量"]
CheckData --> Enough{"数据充足?"}
Enough --> |是| Complex{"复杂场景?"}
Enough --> |否| UseGNN["优先GNN"]
Complex --> |是| Ensemble["集成预测"]
Complex --> |否| UseGNN
SGD --> Explain["生成解释与指标"]
UseGNN --> Explain
Ensemble --> Explain
Explain --> End(["结束"])
```

图表来源
- [py/app/services/unified_prediction_service.py:116-154](file://py/app/services/unified_prediction_service.py#L116-L154)
- [py/app/services/unified_prediction_service.py:156-221](file://py/app/services/unified_prediction_service.py#L156-L221)

章节来源
- [py/app/services/unified_prediction_service.py:55-114](file://py/app/services/unified_prediction_service.py#L55-L114)

### 数据访问层与状态管理
- 预测记录
  - 创建、查询、更新、下发、反馈记录
  - JSON字段解码与兼容（向后兼容旧字段）
- 模型版本
  - 创建版本、查询列表、激活模型
- 状态流转
  - draft → issued → completed（结合业务流程）
- 数据一致性
  - 事务控制与异常回滚（在Repository层体现）

章节来源
- [py/app/database/repository.py:99-159](file://py/app/database/repository.py#L99-L159)
- [py/app/database/repository.py:161-207](file://py/app/database/repository.py#L161-L207)
- [py/app/database/repository.py:263-280](file://py/app/database/repository.py#L263-L280)
- [py/app/database/repository.py:426-461](file://py/app/database/repository.py#L426-L461)

### 天气API集成与降级策略
- 高德天气API
  - 未来3天预报，按城市与日期查询
  - 天气描述映射到系统5种条件（sunny/cloudy/rainy/foggy/stormy）
- 降级策略
  - API失败、超时、超过3天或无Key时，使用模拟数据
- 前端集成
  - 日期范围联动获取天气，自动填充“天气情况”

章节来源
- [py/app/api/prediction_api.py:489-622](file://py/app/api/prediction_api.py#L489-L622)
- [AMAP_WEATHER_INTEGRATION.md:1-399](file://AMAP_WEATHER_INTEGRATION.md#L1-L399)
- [prediction-frontend/src/pages/prediction.tsx:157-237](file://prediction-frontend/src/pages/prediction.tsx#L157-L237)

### GNN服务与反馈同步
- 训练与评估
  - 两阶段训练（掩码预训练 + 产量预测微调）
  - 验证集评估（R²/RMSE/MAE）
- 推理与不确定性
  - 输出期望值与置信区间，给出建议
- 反馈同步
  - 从数据库拉取反馈，合并到records_df，可选触发重训

章节来源
- [py/app/services/services/gnn/gnn_service.py:79-241](file://py/app/services/services/gnn/gnn_service.py#L79-L241)
- [py/app/services/services/gnn/gnn_service.py:299-368](file://py/app/services/services/gnn/gnn_service.py#L299-L368)
- [py/app/services/services/gnn/gnn_service.py:372-438](file://py/app/services/services/gnn/gnn_service.py#L372-L438)
- [py/app/api/gnn_api.py:189-258](file://py/app/api/gnn_api.py#L189-L258)

## 依赖分析
- 前端依赖
  - Axios：HTTP客户端封装
  - Ant Design：UI组件与表单校验
- 后端依赖
  - FastAPI：路由与响应模型
  - Pydantic：请求/响应模型与校验
  - MySQL Connector：数据库访问
  - Pandas/Torch（GNN）：数据处理与深度学习
- 配置
  - 环境变量：数据库、服务主机端口、模型目录、日志级别

```mermaid
graph LR
AX["Axios"] --> FE["前端页面"]
FE --> API["FastAPI路由"]
API --> SVC["统一预测服务"]
SVC --> SGD["SGD+集成学习"]
SVC --> GNN["GNN服务"]
API --> DB["Repository"]
DB --> MYSQL["MySQL"]
CFG["环境配置<br/>config.py"] --> API
CFG --> DB
```

图表来源
- [prediction-frontend/src/utils/request.ts:1-9](file://prediction-frontend/src/utils/request.ts#L1-L9)
- [py/app/api/prediction_api.py:26-51](file://py/app/api/prediction_api.py#L26-L51)
- [py/app/services/unified_prediction_service.py:28-36](file://py/app/services/unified_prediction_service.py#L28-L36)
- [py/app/database/repository.py:14-23](file://py/app/database/repository.py#L14-L23)
- [py/config.py:25-42](file://py/config.py#L25-L42)

章节来源
- [py/config.py:25-42](file://py/config.py#L25-L42)

## 性能考量
- 前端
  - 表单校验前置，减少无效请求
  - 批量获取天气时避免重复请求同一城市+日期
  - 列表分页与虚拟滚动，降低渲染压力
- 后端
  - 统一预测服务按紧急度与数据量选择模型，降低延迟
  - GNN训练采用两阶段与缓存图结构，减少重复计算
  - 数据库查询使用索引与分页，避免全表扫描
- 缓存与降级
  - 天气API失败自动降级为模拟数据，保障用户体验
  - GNN图缓存与模型元数据缓存，加速推理

章节来源
- [py/app/services/unified_prediction_service.py:116-154](file://py/app/services/unified_prediction_service.py#L116-L154)
- [py/app/services/services/gnn/gnn_service.py:60-76](file://py/app/services/services/gnn/gnn_service.py#L60-L76)
- [AMAP_WEATHER_INTEGRATION.md:355-358](file://AMAP_WEATHER_INTEGRATION.md#L355-L358)

## 故障排查指南
- 网络异常
  - 前端：捕获Axios错误，提示重试或检查网络
  - 后端：超时与连接异常需记录日志并返回明确错误码
- 服务器错误
  - 5xx错误：统一返回结构包含错误码与消息，前端提示“服务暂时不可用”
- 数据验证错误
  - Pydantic校验失败：返回字段级错误，前端聚焦修复
- 数据库问题
  - 连接失败：检查DB配置与网络连通性
  - 事务异常：回滚并重试，记录失败原因
- 天气API问题
  - API Key缺失或超时：自动降级为模拟数据
  - 日期超出3天：提示用户调整日期范围

章节来源
- [prediction-frontend/src/pages/prediction.tsx:267-270](file://prediction-frontend/src/pages/prediction.tsx#L267-L270)
- [py/app/api/prediction_api.py:50-51](file://py/app/api/prediction_api.py#L50-L51)
- [py/app/database/repository.py:69-79](file://py/app/database/repository.py#L69-L79)
- [AMAP_WEATHER_INTEGRATION.md:301-321](file://AMAP_WEATHER_INTEGRATION.md#L301-L321)

## 结论
本系统通过清晰的前后端分层与统一的API封装，实现了稳定的预测服务与良好的用户体验。统一预测服务在SGD与GNN之间智能切换，并通过反馈闭环持续优化模型性能。前端通过Axios统一处理请求与错误，后端以Pydantic保障数据一致性，配合数据库与GNN服务形成完整的预测与学习闭环。

## 附录
- 最佳实践
  - 前端：表单校验前置、批量请求合并、错误提示友好化
  - 后端：统一响应结构、异常捕获与日志记录、限流与熔断
  - 数据：字段命名规范、版本迁移与向后兼容
- 性能优化建议
  - 前端：缓存天气与预测结果、懒加载与分页
  - 后端：模型与图缓存、异步任务与队列、数据库索引优化
- 状态管理与缓存
  - 前端：本地状态与持久化存储结合，避免重复请求
  - 后端：模型与图缓存、元数据缓存、Redis（可选）缓存热点数据