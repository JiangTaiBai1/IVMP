# API接口设计

<cite>
**本文档引用的文件**
- [main.py](file://py/main.py)
- [prediction_api.py](file://py/app/api/prediction_api.py)
- [gnn_api.py](file://py/app/api/gnn_api.py)
- [schemas.py](file://py/app/models/schemas.py)
- [gnn_schemas.py](file://py/app/models/gnn_schemas.py)
- [repository.py](file://py/app/database/repository.py)
- [config.py](file://py/config.py)
- [sql.txt](file://sql/sql.txt)
- [README.md](file://README.md)
- [ARCHITECTURE.md](file://ARCHITECTURE.md)
- [INTEGRATION_GUIDE.md](file://INTEGRATION_GUIDE.md)
</cite>

## 目录
1. [简介](#简介)
2. [项目结构](#项目结构)
3. [核心组件](#核心组件)
4. [架构概览](#架构概览)
5. [详细组件分析](#详细组件分析)
6. [依赖分析](#依赖分析)
7. [性能考虑](#性能考虑)
8. [故障排除指南](#故障排除指南)
9. [结论](#结论)
10. [附录](#附录)

## 简介
本文件为采摘预测系统的API接口设计文档，详细说明RESTful API的设计规范，包括HTTP方法、URL模式、请求/响应模式和认证方法。文档化所有API端点，包括预测创建、预测预览、预测列表、预测详情、预测更新、任务下发、模型训练、模型激活、反馈记录等。详细说明每个端点的参数验证、响应格式、错误处理和状态码。包含请求示例、响应示例和错误处理策略。解释API版本控制、速率限制和安全考虑。提供客户端集成指南和最佳实践。

## 项目结构
系统采用分层架构，主要分为以下层次：
- 表现层：FastAPI路由定义
- 业务逻辑层：预测算法和服务
- 数据访问层：MySQL数据库操作
- 数据模型层：Pydantic数据结构定义

```mermaid
graph TB
subgraph "表现层"
API[FastAPI路由]
GNNAPI[GNN路由]
end
subgraph "业务逻辑层"
Algorithm[预测算法]
GNNService[GNN服务]
Repo[仓库层]
end
subgraph "数据层"
MySQL[(MySQL数据库)]
end
API --> Algorithm
API --> Repo
GNNAPI --> GNNService
GNNAPI --> Repo
Repo --> MySQL
Algorithm --> Repo
```

**图表来源**
- [main.py:17-31](file://py/main.py#L17-L31)
- [prediction_api.py:21-23](file://py/app/api/prediction_api.py#L21-L23)
- [gnn_api.py:32-45](file://py/app/api/gnn_api.py#L32-L45)

**章节来源**
- [main.py:17-31](file://py/main.py#L17-L31)
- [README.md:1-85](file://README.md#L1-L85)

## 核心组件
系统的核心组件包括：

### API路由器
- 主API路由器：`/api/prediction` 前缀
- GNN API路由器：`/api/gnn` 前缀（可选）

### 数据模型
- Pydantic模型用于请求和响应验证
- 包含预测请求、更新请求、反馈请求等

### 数据库仓库
- PredictionRepository负责所有数据库操作
- 支持预测记录、模型版本、历史数据管理

**章节来源**
- [prediction_api.py:21-23](file://py/app/api/prediction_api.py#L21-L23)
- [gnn_api.py:32-45](file://py/app/api/gnn_api.py#L32-L45)
- [schemas.py:12-139](file://py/app/models/schemas.py#L12-L139)
- [repository.py:11-23](file://py/app/database/repository.py#L11-L23)

## 架构概览
系统采用分层架构，API层通过路由处理HTTP请求，业务逻辑层调用预测算法，数据访问层通过仓库模式操作数据库。

```mermaid
sequenceDiagram
participant Client as 客户端
participant API as API层
participant Service as 业务逻辑层
participant Repo as 仓库层
participant DB as MySQL数据库
Client->>API : HTTP请求
API->>Service : 调用业务逻辑
Service->>Repo : 数据库操作
Repo->>DB : SQL查询/更新
DB-->>Repo : 查询结果
Repo-->>Service : 处理结果
Service-->>API : 业务结果
API-->>Client : HTTP响应
```

**图表来源**
- [main.py:28-31](file://py/main.py#L28-L31)
- [prediction_api.py:26-51](file://py/app/api/prediction_api.py#L26-L51)
- [repository.py:99-159](file://py/app/database/repository.py#L99-L159)

## 详细组件分析

### 预测API端点

#### 预测创建 (/api/prediction/predict)
- HTTP方法：POST
- 请求体：PredictionRequest
- 响应体：PredictionResponse
- 功能：创建新的预测任务并保存到数据库

```mermaid
sequenceDiagram
participant Client as 客户端
participant API as 预测API
participant Algorithm as 预测算法
participant Repo as 仓库层
Client->>API : POST /api/prediction/predict
API->>Algorithm : predict()
Algorithm-->>API : 预测结果
API->>Repo : create_prediction()
Repo-->>API : prediction_id
API-->>Client : PredictionResponse
```

**图表来源**
- [prediction_api.py:26-51](file://py/app/api/prediction_api.py#L26-L51)
- [schemas.py:12-42](file://py/app/models/schemas.py#L12-L42)

#### 预测预览 (/api/prediction/preview)
- HTTP方法：POST
- 请求体：PredictionRequest
- 响应体：预览数据字典
- 功能：预览预测结果但不保存到数据库

**章节来源**
- [prediction_api.py:54-86](file://py/app/api/prediction_api.py#L54-L86)

#### 预测列表 (/api/prediction/list)
- HTTP方法：GET
- 查询参数：
  - page: int (默认1)
  - page_size: int (默认10)
  - status: str (可选)
  - fruit_type: str (可选)
- 响应体：PredictionListResponse
- 功能：获取预测记录列表

**章节来源**
- [prediction_api.py:89-112](file://py/app/api/prediction_api.py#L89-L112)

#### 预测详情 (/api/prediction/detail/{prediction_id})
- HTTP方法：GET
- 路径参数：prediction_id (字符串)
- 响应体：PredictionDetailResponse
- 功能：获取特定预测的详细信息

**章节来源**
- [prediction_api.py:115-125](file://py/app/api/prediction_api.py#L115-L125)

#### 预测更新 (/api/prediction/update/{prediction_id})
- HTTP方法：PUT
- 路径参数：prediction_id (字符串)
- 请求体：PredictionUpdateRequest
- 响应体：PredictionResponse
- 功能：更新现有预测任务

**章节来源**
- [prediction_api.py:128-161](file://py/app/api/prediction_api.py#L128-L161)

#### 任务下发 (/api/prediction/issue/{prediction_id})
- HTTP方法：POST
- 路径参数：prediction_id (字符串)
- 请求体：PredictionIssueRequest
- 响应体：PredictionResponse
- 功能：将预测任务下发给相关人员

**章节来源**
- [prediction_api.py:164-175](file://py/app/api/prediction_api.py#L164-L175)

### 模型管理端点

#### 模型训练 (/api/prediction/train)
- HTTP方法：POST
- 请求体：ModelTrainRequest
- 响应体：ModelTrainResponse
- 功能：训练新的预测模型

**章节来源**
- [prediction_api.py:178-198](file://py/app/api/prediction_api.py#L178-L198)

#### 模型列表 (/api/prediction/models)
- HTTP方法：GET
- 响应体：通用字典格式
- 功能：获取所有模型版本列表

**章节来源**
- [prediction_api.py:201-207](file://py/app/api/prediction_api.py#L201-L207)

#### 模型激活 (/api/prediction/models/activate/{version_id})
- HTTP方法：POST
- 路径参数：version_id (字符串)
- 响应体：通用字典格式
- 功能：激活指定的模型版本

**章节来源**
- [prediction_api.py:210-216](file://py/app/api/prediction_api.py#L210-L216)

### 反馈和监控端点

#### 反馈记录 (/api/prediction/feedback/{prediction_id})
- HTTP方法：POST
- 路径参数：prediction_id (字符串)
- 请求体：PredictionFeedbackRequest
- 响应体：PredictionFeedbackResponse
- 功能：记录预测反馈并进行自动重训练

**章节来源**
- [prediction_api.py:341-486](file://py/app/api/prediction_api.py#L341-L486)

#### 反馈复盘 (/api/prediction/review)
- HTTP方法：GET
- 查询参数：
  - page: int (默认1)
  - page_size: int (默认20)
- 响应体：通用字典格式（包含汇总统计）
- 功能：返回已完成预测的误差统计

**章节来源**
- [prediction_api.py:219-305](file://py/app/api/prediction_api.py#L219-L305)

#### 模型趋势 (/api/prediction/model-trend)
- HTTP方法：GET
- 响应体：通用字典格式
- 功能：返回模型R²分数的时间序列趋势

**章节来源**
- [prediction_api.py:308-338](file://py/app/api/prediction_api.py#L308-L338)

### GNN预测API端点

#### GNN预测 (/api/gnn/predict)
- HTTP方法：POST
- 请求体：GNNPredictRequest
- 响应体：GNNPredictResponse
- 功能：使用GNN模型进行预测

**章节来源**
- [gnn_api.py:56-80](file://py/app/api/gnn_api.py#L56-L80)

#### GNN训练 (/api/gnn/train)
- HTTP方法：POST
- 请求体：GNNTrainRequest
- 响应体：GNNTrainResponse
- 功能：训练GNN模型

**章节来源**
- [gnn_api.py:85-131](file://py/app/api/gnn_api.py#L85-L131)

#### GNN状态查询 (/api/gnn/status)
- HTTP方法：GET
- 响应体：GNNStatusResponse
- 功能：查询GNN模型状态

**章节来源**
- [gnn_api.py:136-151](file://py/app/api/gnn_api.py#L136-L151)

#### GNN验证 (/api/gnn/evaluate)
- HTTP方法：GET
- 查询参数：
  - data_dir: str (数据目录)
  - val_ratio: float (默认0.2)
- 响应体：GNNEvaluateResponse
- 功能：在验证集上评估模型性能

**章节来源**
- [gnn_api.py:156-184](file://py/app/api/gnn_api.py#L156-L184)

#### GNN反馈同步 (/api/gnn/feedback/sync)
- HTTP方法：POST
- 请求体：GNNFeedbackSyncRequest
- 响应体：通用字典格式
- 功能：从数据库同步反馈并可选重训

**章节来源**
- [gnn_api.py:189-258](file://py/app/api/gnn_api.py#L189-L258)

## 依赖分析

### 数据模型依赖关系

```mermaid
classDiagram
class PredictionRequest {
+string prediction_name
+string prediction_mode
+float target_weight
+float budget
+FruitDemand[] size_demands
+string fruit_type
+string season
+string terrain_type
+string worker_skill_level
+string urgency
+string weather_condition
+validate_mode_fields()
}
class FruitDemand {
+string fruit_type
+float weight
}
class PredictionResponse {
+int code
+string message
+PredictionData data
}
class PredictionData {
+string prediction_id
+string prediction_no
+string prediction_name
+string prediction_mode
+float target_weight
+float budget
+FruitDemand[] size_demands
+string fruit_type
+float predicted_harvest_weight
+int predicted_workers
+float predicted_work_days
+float total_cost
+string prediction_status
+datetime create_time
}
PredictionRequest --> FruitDemand : "包含"
PredictionResponse --> PredictionData : "包含"
```

**图表来源**
- [schemas.py:7-139](file://py/app/models/schemas.py#L7-L139)

### API路由依赖关系

```mermaid
graph LR
subgraph "主应用"
Main[main.py]
end
subgraph "预测API"
PredAPI[prediction_api.py]
Schemas[schemas.py]
Repo[repository.py]
end
subgraph "GNN API"
GNNAPI[gnn_api.py]
GNNSchemas[gnn_schemas.py]
end
Main --> PredAPI
Main --> GNNAPI
PredAPI --> Schemas
PredAPI --> Repo
GNNAPI --> GNNSchemas
```

**图表来源**
- [main.py:28-31](file://py/main.py#L28-L31)
- [prediction_api.py:5-18](file://py/app/api/prediction_api.py#L5-L18)
- [gnn_api.py:19-29](file://py/app/api/gnn_api.py#L19-L29)

**章节来源**
- [schemas.py:12-139](file://py/app/models/schemas.py#L12-L139)
- [gnn_schemas.py:6-68](file://py/app/models/gnn_schemas.py#L6-L68)

## 性能考虑
系统在设计时充分考虑了性能优化：

### 数据库性能
- 使用索引优化查询性能
- 支持分页查询避免大数据量加载
- JSON字段存储复杂数据结构

### 算法性能
- 集成学习算法支持并行计算
- 缓存机制减少重复计算
- 概念漂移检测优化

### 网络性能
- CORS跨域支持
- 健康检查端点
- API文档自动生成

**章节来源**
- [repository.py:173-200](file://py/app/database/repository.py#L173-L200)
- [ARCHITECTURE.md:334-363](file://ARCHITECTURE.md#L334-L363)

## 故障排除指南

### 常见错误处理
系统使用HTTP状态码进行错误处理：
- 200：成功
- 400：请求参数错误
- 404：资源不存在
- 500：服务器内部错误
- 503：服务不可用

### 数据库连接问题
- 检查数据库配置
- 验证网络连接
- 确认表结构存在

### API调用问题
- 验证请求格式
- 检查必填字段
- 确认权限设置

**章节来源**
- [prediction_api.py:50-51](file://py/app/api/prediction_api.py#L50-L51)
- [repository.py:69-79](file://py/app/database/repository.py#L69-L79)

## 结论
采摘预测系统提供了完整的RESTful API接口，支持预测创建、更新、查询、下发等功能。系统采用分层架构设计，具有良好的可扩展性和维护性。通过集成学习算法和概念漂移检测，系统能够持续改进预测准确性。建议在生产环境中配置适当的监控和日志记录，确保系统的稳定运行。

## 附录

### API版本控制
系统使用FastAPI的版本属性进行版本控制：
- 应用版本：2026.04.22-mysql-fixed
- API版本：1.1.0

### 速率限制
系统未实现内置的速率限制机制，建议在网关层或反向代理中配置。

### 安全考虑
- CORS配置允许跨域访问
- 建议在生产环境启用HTTPS
- 数据库凭据通过环境变量配置

### 客户端集成指南
1. 配置基础URL：`http://localhost:8000`
2. 查看API文档：`http://localhost:8000/docs`
3. 遵循请求/响应格式
4. 处理HTTP状态码
5. 实现重试机制

**章节来源**
- [main.py:17-18](file://py/main.py#L17-L18)
- [README.md:41-44](file://README.md#L41-L44)