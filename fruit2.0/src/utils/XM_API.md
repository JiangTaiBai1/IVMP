# 果蔬产销一体系统（XM）后端接口文档

> 生成时间：2026-03-03  
>
> 适用项目：RuoYi-Vue 3.9.0（本仓库定制 模块）  
>
> 后端默认端口：8080  

---

## 1. 概述

本文档描述本仓库果蔬产销一体系统** 的后端接口，覆盖：

- 通用调用约定（认证、分页、返回结构、错误码）
- 模块全量接口目录（CRUD + 导出 + 已落地的聚合/汇总/闭环接口）
- 关键增强接口的参数与返回字段说明

> 说明：本项目大量接口遵循统一 CRUD 规范；如接口未单独列出字段，默认以对应 `Xm*` 实体的字段作为查询条件或请求体字段。

---

## 2. 基础信息

- Base URL：`http://47.108.159.202：8080`
- Content-Type：
  - JSON 请求体：`application/json`
  - 列表查询：QueryString（`?a=1&b=2`）
- Token Header：`Authorization: Bearer <token>`

---

## 3. 认证与权限

### 3.1 登录与获取用户信息（通用）

- `POST /login`：登录，返回 token
- `GET /getInfo`：获取当前登录人信息
- `GET /getRouters`：获取动态路由/菜单

### 3.2 模块鉴权说明

- 控制器统一前缀：`/xm/*`
- 部分 接口已补齐 `@PreAuthorize` 权限点（例如 用户/角色/权限相关）。
- 若接口未标注 `@PreAuthorize`，通常仍会受到全局 Spring Security/JWT 认证拦截（需携带 token）。

---

## 4. 通用返回结构

### 4.1 AjaxResult（单对象/操作结果）

返回结构（`application/json`）：

```json
{
  "code": 200,
  "msg": "操作成功",
  "data": {}
}
```

字段：

- `code`：状态码（见 4.3）
- `msg`：提示信息
- `data`：业务数据（可为空）

### 4.2 TableDataInfo（分页列表）

返回结构：

```json
{
  "total": 123,
  "rows": [],
  "code": 200,
  "msg": "查询成功"
}
```

字段：

- `total`：总记录数
- `rows`：当前页数据列表
- `code` / `msg`：同上

### 4.3 状态码（项目常用）

- `200`：成功
- `400`：参数错误
- `401`：未授权（未登录/Token 无效）
- `403`：禁止访问（无权限/授权过期）
- `404`：资源不存在
- `500`：系统错误
- `601`：系统警告

---

## 5. 通用分页与排序参数（GET /list）

模块 `GET /list` 普遍调用了 `startPage()`，兼容 RuoYi 常用分页参数：

- `pageNum`：页码（从 1 开始）
- `pageSize`：每页条数
- `orderByColumn`：排序字段（可选）
- `isAsc`：排序方式（`asc`/`desc`，可选）

> 前端封装可能会以 `params` 自动附带上述参数；后面以实际请求为准。

---

## 6. 模块接口目录（全量）

> 约定：以下模块若未特别说明，均具备标准 CRUD + 导出接口：
>
>- `GET {base}/list`
>- `POST {base}/export`
>- `GET {base}/{id}`
>- `POST {base}`（JSON Body）
>- `PUT {base}`（JSON Body）
>- `DELETE {base}/{ids}`（`ids` 支持逗号分隔，如 `a,b,c`）

### 6.1 用户/角色/权限

- 用户（员工）管理：`/xm/user`
  - `GET /xm/user/list`
  - `GET /xm/user/listDetail`（增强：用户-角色-权限聚合 + keyword 模糊查询）
  - `GET /xm/user/listMyDetail`（增强：负责人范围员工列表）
  - `GET /xm/user/{userId}`
  - `GET /xm/user/detail/{userId}`（增强：详情聚合角色与权限）
  - `POST /xm/user`、`PUT /xm/user`、`DELETE /xm/user/{userIds}`
  - `POST /xm/user/export`

- 角色：`/xm/role`
- 权限：`/xm/permission`
- 角色-权限关系：`/xm/role_permission`

> 权限点（示例）：`xm:user:list`、`xm:role:list`、`xm:permission:list` 等。

### 6.2 任务流（主任务/采摘/打包/计划）

- 任务主：`/xm/task`
- 采摘任务：`/xm/harvesting`
- 打包任务：`/xm/packing`
- 打包箱单（箱码清单）：`/xm/packing/box`
  - `GET /xm/packing/box/manifest/{taskId}`（增强：按打包任务获取箱码清单，用于装箱/搬运/运输绑定）
- 采摘计划：`/xm/plan`
  - `GET /xm/plan/progress/{planId}`（增强：采摘规划进度汇总）
  - `GET /xm/plan/full/{planId}`（增强：采摘规划 Full 多表聚合：排班/班组/地块/进度记录/日报）

### 6.3 人员-任务关系

- 员工-任务关系：`/xm/user_relation`

### 6.4 分拣与库存

- 分果粗分：`/xm/rough`
  - `GET /xm/rough/summary/{taskId}`（增强：粗分汇总与坏果率）
- 分果（等级分拣）：`/xm/sorting`
  - `GET /xm/sorting/full/{taskId}`（增强：分果 Full 多表聚合：任务详情/等级配置/结果明细/等级汇总/质检复核/损耗率）
  - 分果等级配置：`/xm/sorting/grade`（标准 CRUD，用于维护 A/B/C 等等级规则）
  - 分果任务：`/xm/sorting/task`（标准 CRUD + 分配接口）
    - `PUT /xm/sorting/task/assign`（增强：任务分配/更新负责人）
  - 分果结果：`/xm/sorting/result`（标准 CRUD，用于结果上报；`recordUserId` 不传则默认当前登录账号映射的 XM 员工ID）
  - 分果质检复核：`/xm/sorting/review`（标准 CRUD，用于质检复核上报；`reviewerUserId` 不传则默认当前登录账号映射的 XM 员工ID）
- 果品库存：`/xm/fruit_inventory`

### 6.5 损耗

- 损耗记录：`/xm/loss_record`

### 6.6 订单与物流

- 订单主：`/xm/main`
  - `GET /xm/main/lifecycle/{orderId}`（增强：订单生命周期聚合与时间轴）
  - `GET /xm/main/lifecycleFull/{orderId}`（增强：生命周期升级版，追加 支付记录/售后/物流节点）
- 订单明细：`/xm/item`
- 收货：`/xm/receive`
- 物流：`/xm/logistics`

### 6.7 耗材闭环（库存/使用/补货）

- 耗材库存：`/xm/con_inventory`
- 耗材使用：`/xm/usage`
  - `POST /xm/usage/reportByInventory`（增强：按库存扣减 + 记录缺口 + 自动补货）
- 耗材补货申请：`/xm/replenish`

### 6.8 运输（无人机/车辆）

- 无人机设备：`/xm/device`
- 无人机运输任务：`/xm/transport`
- 扫码交接（箱单→运输任务绑定/交接记录）：`/xm/handover/scan`
  - `POST /xm/handover/scan/handover`（增强：扫码交接写入 + 联动更新箱单持有人/状态）
- 运输节点（运输过程时间轴）：`/xm/transport/node`
- 回单 POD（签收/回单信息）：`/xm/transport/pod`
  - `GET /xm/transport/pod/byTask/{transportTaskId}`（增强：按运输任务ID查询回单）
- 运输闭环聚合（箱单→交接→节点→回单）：`/xm/transport/chain`
  - `GET /xm/transport/chain/{transportTaskId}`（增强：一站式链路查询）
- 车辆（果园→工厂）：`/xm/factory`
- 车辆（工厂→种植地）：`/xm/plant`

### 6.9 薪资

- 薪资配置：`/xm/config`
- 薪资配置-任务关联：`/xm/salary_relation`
- 薪资记录：`/xm/salary_record`
- 工资核算（工资单生成/核对驳回/发放/员工端查询）：`/xm/salary/payroll`
  - `POST /xm/salary/payroll/generate?salaryMonth=YYYY-MM&overwrite=false|true`
  - `POST /xm/salary/payroll/check`（body：`salaryId`、`remark` 可选）
  - `POST /xm/salary/payroll/reject`（body：`salaryId`、`reason`）
  - `POST /xm/salary/payroll/pay`（body：`salaryId`、`remark` 可选）
  - `GET /xm/salary/payroll/slip/{salaryId}`（工资单详情）
    - 说明：工资单 `workStats` 中会包含 `出勤天数`（来自考勤打卡 `IN`，按日期去重统计）。
  - `GET /xm/salary/payroll/my/list?salaryMonth=YYYY-MM`（员工端：我的工资单；salaryMonth 可选）

### 6.9.1 财务管理

- 收支台账（收支录入 + 月度盈亏汇总）：`/xm/finance/ledger`
  - `GET /xm/finance/ledger/summary?startMonth=YYYY-MM&endMonth=YYYY-MM`（月度盈亏汇总；参数可选）
  - `POST /xm/finance/ledger/summary/export?startMonth=YYYY-MM&endMonth=YYYY-MM`（导出月度盈亏汇总）


### 6.10 日志

- 操作日志：`/xm/log`

### 6.11 天气（第三方接口转发）

- 天气查询：`/xm/weather`
  - 请求方式：`GET` / `POST`
  - 请求参数：
    - `city`（string，必填）：要查询天气的城市（如：`重庆`）
  - 请求示例：
    - `GET /xm/weather?city=重庆`
  - 返回：`AjaxResult`，其中 `data` 为第三方接口返回 JSON

第三方数据源：`https://api.asilu.com/weather/?city=重庆`

返回示例：

```json
{
  "code": 200,
  "msg": "操作成功",
  "data": {
    "city": "济宁",
    "pm25": "117",
    "weather": [
      {
        "date": "周四 11月14日",
        "icon1": "day/qing",
        "icon2": "night/qing",
        "weather": "晴",
        "wind": "南风3-4级",
        "temp": "17 ~ 6℃"
      }
    ],
    "date": "2019-11-14",
    "id": "101120701",
    "t": 1573660800
  }
}
```

### 6.12 合作方管理（合作方信息/任务分配/对账结算）

- 合作方信息：`/xm/partner`
  - `GET /xm/partner/list`
  - `GET /xm/partner/{partnerId}`
  - `POST /xm/partner`（JSON Body：`XmPartnerInfo`）
  - `PUT /xm/partner`（JSON Body：`XmPartnerInfo`）
  - `DELETE /xm/partner/{partnerIds}`

- 合作方-任务分配与跟踪：`/xm/partner/task`
  - `GET /xm/partner/task/list`
  - `GET /xm/partner/task/{id}`
  - `POST /xm/partner/task/assign`（JSON Body：`XmPartnerTaskRelation`）
  - `PUT /xm/partner/task`（JSON Body：`XmPartnerTaskRelation`）
  - `DELETE /xm/partner/task/{ids}`

- 合作方对账结算（生成账单/在线确认/付款/开票）：`/xm/partner/settlement`
  - `GET /xm/partner/settlement/list`
  - `GET /xm/partner/settlement/{settlementId}`
  - `POST /xm/partner/settlement/generate?partnerId=...&month=YYYY-MM&overwrite=false|true`
  - `POST /xm/partner/settlement/confirm`（body：`{"settlementId":"..."}`）
  - `POST /xm/partner/settlement/pay`（body：`{"settlementId":"..."}`）
  - `POST /xm/partner/settlement/invoice`（body：`{"settlementId":"...","invoiceNo":"..."}`）

### 6.13 考勤管理（移动打卡/统计）

- 考勤：`/xm/attendance`
  - `GET /xm/attendance/list`（管理端：考勤记录分页列表）
  - `POST /xm/attendance/punch`（移动打卡，JSON Body，字段见下）
  - `GET /xm/attendance/my/stat?month=YYYY-MM`（员工端：我的考勤月统计，返回 `{attendanceDays, punches}`）
  - `DELETE /xm/attendance/{recordIds}`

`POST /xm/attendance/punch` JSON Body 示例：

```json
{
  "punchType": "IN",
  "latitude": 29.56301,
  "longitude": 106.55156,
  "address": "重庆市XX区XX路",
  "deviceInfo": "Android-13; Pixel",
  "source": "MOBILE"
}
```

  ### 6.14 数据看板（KPI 聚合）

  - 数据看板：`/xm/dashboard`
    - `GET /xm/dashboard/kpi`（增强：订单/任务/库存/损耗 的聚合统计）

  ### 6.15 模块 ID 参数命名表（详情/删除）

为避免前端联调时“Path 变量名/复数名”不一致导致的路由拼接错误，整理如下（控制器有注解）：

| 模块 | Base Path | 详情接口 Path 变量 | 删除接口 Path 变量 |
| --- | --- | --- | --- |
| 用户（员工） | `/xm/user` | `{userId}` | `{userIds}` |
| 角色 | `/xm/role` | `{roleId}` | `{roleIds}` |
| 权限 | `/xm/permission` | `{permissionId}` | `{permissionIds}` |
| 角色-权限关系 | `/xm/role_permission` | `{id}` | `{ids}` |
| 员工-任务关系 | `/xm/user_relation` | `{id}` | `{ids}` |
| 任务主 | `/xm/task` | `{taskId}` | `{taskIds}` |
| 采摘任务 | `/xm/harvesting` | `{taskId}` | `{taskIds}` |
| 打包任务 | `/xm/packing` | `{detailId}` | `{detailIds}` |
| 打包箱单（箱码） | `/xm/packing/box` | `{boxId}` | `{boxIds}` |
| 采摘计划 | `/xm/plan` | `{planId}` | `{planIds}` |
| 无人机运输任务 | `/xm/transport` | `{taskId}` | `{taskIds}` |
| 扫码交接记录 | `/xm/handover/scan` | `{scanId}` | `{scanIds}` |
| 车辆（果园→工厂） | `/xm/factory` | `{taskId}` | `{taskIds}` |
| 车辆（工厂→种植地） | `/xm/plant` | `{taskId}` | `{taskIds}` |
| 无人机设备 | `/xm/device` | `{droneId}` | `{droneIds}` |
| 运输节点 | `/xm/transport/node` | `{nodeId}` | `{nodeIds}` |
| 回单 POD | `/xm/transport/pod` | `{podId}` | `{podIds}` |
| 果品库存 | `/xm/fruit_inventory` | `{inventoryId}` | `{inventoryIds}` |
| 分果粗分 | `/xm/rough` | `{roughId}` | `{roughIds}` |
| 损耗记录 | `/xm/loss_record` | `{lossId}` | `{lossIds}` |
| 订单主 | `/xm/main` | `{orderId}` | `{orderIds}` |
| 订单明细 | `/xm/item` | `{itemId}` | `{itemIds}` |
| 收货 | `/xm/receive` | `{receiveId}` | `{receiveIds}` |
| 物流 | `/xm/logistics` | `{logisticsId}` | `{logisticsIds}` |
| 薪资配置 | `/xm/config` | `{configId}` | `{configIds}` |
| 薪资配置-任务关联 | `/xm/salary_relation` | `{id}` | `{ids}` |
| 薪资记录 | `/xm/salary_record` | `{salaryId}` | `{salaryIds}` |
| 工资核算（工资单） | `/xm/salary/payroll` | `{salaryId}` | - |
| 财务台账 | `/xm/finance/ledger` | `{entryId}` | `{entryIds}` |
| 操作日志 | `/xm/log` | `{logId}` | `{logIds}` |
| 耗材库存 | `/xm/con_inventory` | `{icnventoryId}` | `{inventoryIds}` |
| 耗材使用 | `/xm/usage` | `{usageId}` | `{usageIds}` |
| 耗材补货申请 | `/xm/replenish` | `{applyId}` | `{applyIds}` |
| 合作方信息 | `/xm/partner` | `{partnerId}` | `{partnerIds}` |
| 合作方-任务分配 | `/xm/partner/task` | `{id}` | `{ids}` |
| 合作方对账结算 | `/xm/partner/settlement` | `{settlementId}` | - |
| 考勤 | `/xm/attendance` | - | `{recordIds}` |
| 数据看板 | `/xm/dashboard` | kpi | - |
| 产销趋势 | `/xm/dashboard/trend` | day & month | - |
| 快递api | POST 'http://poll.kuaidi100.com/poll/query.do' \
--header 'Content-Type: application/x-www-form-urlencoded' \
--data-urlencode 'param={"com":"yunda","num":"123456789","resultv2":"1"}' \
--data-urlencode 'customer=12333' \
--data-urlencode 'sign=B19DB55FF14E35488D780C172E19DF99'
| 智能体 | http://47.108.159.202:8081/api/deepseek/chatWithPrompt&chatWithMetric
---

### 6.16 数据库主键类型对照（重要）

主键多数是 `varchar(32)`（控制器中对应 `String`），但有少数表使用 `bigint` 自增主键（控制器中对应 `Long`）。联调时请按实际类型传参。

**规则**：

- 默认（大多数模块）：主键为 `varchar(32)`，接口 Path 变量使用字符串。
- 下表列出的模块：主键为 `bigint(20)` 自增，接口 Path 变量/删除 ids 必须按数字传（`Long`）。

| 模块 | Base Path | 主键列（DB） | Java 类型 |
| --- | --- | --- | --- |
| 角色-权限关系 | `/xm/role_permission` | `id` | `Long` |
| 员工-任务关系 | `/xm/user_relation` | `id` | `Long` |
| 薪资配置-任务关联 | `/xm/salary_relation` | `id` | `Long` |
| 订单明细 | `/xm/item` | `item_id` | `Long` |
| 收货信息 | `/xm/receive` | `receive_id` | `Long` |
| 合作方-任务分配 | `/xm/partner/task` | `id` | `Long` |

---

### 6.17 员工ID 与平台用户ID 区分（外键约束必读）

`xm_sys_user.user_id` 是 `varchar(32)`，并且大量业务表字段通过外键引用它（例如 `upload_user_id/update_user_id/applicant_id/record_user_id/report_user_id/operator_id/driver_id` 等）。

- **接口里出现的 `userId`（字符串）**：指 员工表 `xm_sys_user.user_id`。
- **RuoYi 平台 `sys_user.user_id`（数字）**：仅用于平台权限体系，不可直接写入业务表的外键字段。

因此：当接口参数允许不传 `uploadUserId/recordUserId/...` 时，服务端会按当前登录账号映射 `xm_sys_user.account` 得到对应 员工ID 再落库。

---

## 7. 关键增强接口（详细说明）

本节对“与业务闭环/聚合统计”相关的增强接口给出更细的字段与示例。

### 7.1 员工列表聚合查询：GET /xm/user/listDetail

**用途**：用于员工管理页面的“多条件 + 模糊 keyword 搜索”，并返回角色/权限聚合信息。

**请求方式**：`GET`

**路径**：`/xm/user/listDetail`

**Query 参数**（除 `XmSysUser` 本身字段外，额外支持）：

- `keyword`：模糊匹配 `userName/account/phone/roleName`
- `roleName`：角色名称（精确/模糊取决于 Mapper 实现）
- `permissionId`：筛选“包含某权限”的用户（存在性筛选）

**分页参数**：支持 `pageNum/pageSize`。

**响应**：`TableDataInfo`，其中 `rows` 为 `XmSysUserVo`。

`XmSysUserVo` 额外返回字段：

- `roleName`、`roleIntro`
- `permissionIds`（逗号分隔）
- `permissionNames`（逗号分隔）

---

### 7.2 负责人范围员工列表：GET /xm/user/listMyDetail

**用途**：采摘总负责人只查看自己负责的员工。

**请求方式**：`GET`

**路径**：`/xm/user/listMyDetail`

**Query 参数**：同 `listDetail`（支持 `keyword` 等）。

**关键规则**：

- 后端自动用当前登录账号（`SecurityUtils.getUsername()`）匹配 `xm_sys_user.account`，得到负责人在 员工表的 `userId`。
- 后端强制注入 `principalId` 进行数据范围过滤，并默认 `excludeSelf=true`，防止前端越权传参。

**响应**：同 `listDetail`。

---

### 7.3 订单生命周期聚合：GET /xm/main/lifecycle/{orderId}

**用途**：给前端提供“订单全景详情页/时间轴”。

**请求方式**：`GET`

**路径**：`/xm/main/lifecycle/{orderId}`

**Path 参数**：

- `orderId`：订单ID

**响应**：`AjaxResult`，`data` 为 `XmOrderLifecycleVo`：

- `order`：`XmOrderMain`
- `items`：`List<XmOrderItem>`
- `receive`：`XmOrderReceive`（如多条收货，服务层取第一条）
- `logisticsList`：`List<XmLogistics>`
- `timeline`：`List<XmOrderTimelineEventVo>`
  - `type`：事件类型（如 `order/pay/status/logistics`）
  - `title`：标题
  - `detail`：详情
  - `time`：事件时间（可能为空）

---

### 7.4 采摘规划进度汇总：GET /xm/plan/progress/{planId}

**用途**：采摘计划的进度视图：规划 + 任务列表 + 汇总指标。

**请求方式**：`GET`

**路径**：`/xm/plan/progress/{planId}`

**Path 参数**：

- `planId`：规划ID

**响应**：`AjaxResult`，`data` 为 `XmTaskPlanProgressVo`：

- `plan`：`XmTaskPlan`
- `harvestingTasks`：`List<XmTaskHarvesting>`
- `taskCount`：任务数
- `reportedCount`：已上报数（以 reportTime 或 reportUserId 存在为判定）
- `completedCount`：已完成数（以 endTime 存在为判定）
- `totalLaborFee`：人工费汇总
- `earliestStartTime` / `latestEndTime`：任务最早开始/最晚结束

---

### 7.5 粗分汇总与坏果率：GET /xm/rough/summary/{taskId}

**用途**：粗分结果按任务维度汇总，计算坏果率。

**请求方式**：`GET`

**路径**：`/xm/rough/summary/{taskId}`

**Path 参数**：

- `taskId`：任务ID

**响应**：`AjaxResult`，`data` 为 `XmFruitSortingRoughSummaryVo`：

- `taskId`
- `bigWeight` / `mediumWeight` / `smallWeight` / `badWeight`
- `totalWeight`：合计重量
- `badRate`：坏果率，计算公式：

计算逻辑（伪代码）：

```text
if totalWeight > 0:
  badRate = badWeight / totalWeight
else:
  badRate = 0
```

---

### 7.6 分果 Full 聚合：GET /xm/sorting/full/{taskId}

**用途**：分果（等级分拣）按任务维度提供完整视图：任务详情、等级配置、分果结果明细、按等级汇总、质检复核，并计算整体损耗率（坏果率）。

**请求方式**：`GET`

**路径**：`/xm/sorting/full/{taskId}`

**Path 参数**：

- `taskId`：任务ID（同 `xm_task.task_id`）

**响应**：`AjaxResult`，`data` 为 `XmFruitSortingFullVo`：

- `task`：`XmFruitSortingTaskDetailVo`
  - `taskId` / `taskName` / `taskStatus`
  - `fruitType` / `batchNo` / `sortStatus`
  - `assignUserId` / `assignUserName`
  - `startTime` / `endTime`
- `gradeConfigs`：`List<XmFruitGradeConfig>`（默认取 `enableFlag=1` 的等级配置）
- `results`：`List<XmFruitSortingResultDetailVo>`（结果明细，含 `gradeName`、`recordUserName`）
- `gradeSummary`：`List<XmFruitSortingGradeSummaryVo>`（按等级汇总，含每级 `badRate`）
- `qualityReviews`：`List<XmFruitQualityReviewDetailVo>`（质检复核明细，含 `gradeName`、`reviewerUserName`）
- `totalWeight`：合计重量（汇总 `results.weight`）
- `totalBadWeight`：合计坏果/损耗重量（汇总 `results.badWeight`）
- `badRate`：整体坏果率，计算公式：

计算逻辑（伪代码）：

```text
if totalWeight > 0:
  badRate = totalBadWeight / totalWeight
else:
  badRate = 0
```

---

### 7.7 分果任务分配：PUT /xm/sorting/task/assign

**用途**：为分果任务设置负责人（写入 `xm_fruit_sorting_task.assign_user_id`），并同步更新任务主表 `xm_task.principal_id`，确保“任务负责人”一致。

**请求方式**：`PUT`

**路径**：`/xm/sorting/task/assign`

**请求体**：`XmFruitSortingTask`（JSON），仅需提供：

- `taskId`：任务ID（必填）
- `assignUserId`：负责人（XM 员工ID，对应 `xm_sys_user.user_id`）（必填）

**响应**：`AjaxResult`（`data` 为影响行数）

---

### 7.8 分果等级配置维护（CRUD）：/xm/sorting/grade

**用途**：维护分果等级（如 A/B/C）与阈值（重量/直径区间）、排序、启用状态，为分果结果与聚合展示提供等级字典。

**基础路由**：`/xm/sorting/grade`

- `GET /xm/sorting/grade/list`
- `POST /xm/sorting/grade/export`
- `GET /xm/sorting/grade/{gradeId}`
- `POST /xm/sorting/grade`
- `PUT /xm/sorting/grade`
- `DELETE /xm/sorting/grade/{gradeIds}`

---

### 7.9 分果结果上报/维护（CRUD）：/xm/sorting/result

**用途**：分果结果上报（按任务+等级记录数量/重量/坏果重量），用于聚合统计与损耗率计算。

**基础路由**：`/xm/sorting/result`

- `GET /xm/sorting/result/list`
- `POST /xm/sorting/result/export`
- `GET /xm/sorting/result/{resultId}`
- `POST /xm/sorting/result`
- `PUT /xm/sorting/result`
- `DELETE /xm/sorting/result/{resultIds}`

**上报人填充规则**：

- 若 `POST /xm/sorting/result` 未传 `recordUserId`：服务端将用当前登录账号映射 `xm_sys_user.account` → `xm_sys_user.user_id` 自动填充；若映射不到则返回业务错误（避免写入不贯通用户ID）。

---

### 7.10 分果质检复核上报/维护（CRUD）：/xm/sorting/review

**用途**：质检人员对分果结果按任务/等级进行复核，记录 PASS/REJECT 等结论及问题描述。

**基础路由**：`/xm/sorting/review`

- `GET /xm/sorting/review/list`
- `POST /xm/sorting/review/export`
- `GET /xm/sorting/review/{reviewId}`
- `POST /xm/sorting/review`
- `PUT /xm/sorting/review`
- `DELETE /xm/sorting/review/{reviewIds}`

**质检员填充规则**：

- 若 `POST /xm/sorting/review` 未传 `reviewerUserId`：服务端将用当前登录账号映射 `xm_sys_user.account` → `xm_sys_user.user_id` 自动填充；若映射不到则返回业务错误。

---

### 7.11 耗材使用上报（按库存扣减）：POST /xm/usage/reportByInventory

**用途**：耗材闭环入口：按 `inventoryId` 扣减库存，写入使用记录；库存不足时允许扣到 0 并自动生成补货申请。

**请求方式**：`POST`

**路径**：`/xm/usage/reportByInventory`

**请求体**：`XmConsumableUsage`（JSON）

必填字段（服务层校验）：

- `inventoryId`：库存ID
- `taskId`：关联任务ID
- `consumableQuantity`：本次请求使用数量（必须 > 0）

可选字段：

- `uploadUserId`：操作人（员工）ID（不传则用当前登录账号映射 `xm_sys_user.account` 得到对应 `xm_sys_user.user_id`）
- 其他字段：会在服务层被规范化（例如 `consumableType` 会被库存记录覆盖）

**处理规则**：

- 事务内对库存行 `SELECT ... FOR UPDATE` 加锁读取
- 若未传 `uploadUserId`：服务端会用当前登录账号映射 `xm_sys_user.account` 获取 员工ID；若映射不到将返回业务错误（避免写入违反外键约束的数据）
- `requested = consumableQuantity`
- `deducted = min(beforeQuantity, requested)`
- `shortage = requested - deducted`
- 库存更新为 `beforeQuantity - deducted`（允许扣到 0）
- 若 `shortage > 0`：自动创建补货申请（状态 `待处理`）
- 使用记录落库：
  - `requestQuantity=requested`
  - `consumableQuantity=deducted`
  - `shortageQuantity=shortage`

**响应**：`AjaxResult`，`data` 为 `XmConsumableUsageReportResultVo`：

- `inventoryId`
- `usageId`
- `requestQuantity`：请求量
- `deductedQuantity`：实际扣减量
- `shortageQuantity`：缺口量
- `beforeQuantity` / `afterQuantity`：扣减前/后库存
- `replenishCreated`：是否生成补货申请
- `replenishApplyId`：补货申请ID（如生成）

**请求示例**：

```http
POST /xm/usage/reportByInventory HTTP/1.1
Host: 47.108.159.202/prod-api
Content-Type: application/json
Authorization: Bearer <token>

{
  "inventoryId": "inv-001",
  "taskId": "task-123",
  "consumableQuantity": 15
}
```

**响应示例**：

```json
{
  "code": 200,
  "msg": "操作成功",
  "data": {
    "inventoryId": "inv-001",
    "usageId": "b0d7d7f5...",
    "requestQuantity": 15,
    "deductedQuantity": 10,
    "shortageQuantity": 5,
    "beforeQuantity": 10,
    "afterQuantity": 0,
    "replenishCreated": true,
    "replenishApplyId": "3a8d2e1c..."
  }
}
```

---

### 7.12 打包箱单清单（按打包任务）：GET /xm/packing/box/manifest/{taskId}

**用途**：按打包任务维度获取箱码清单（箱单），用于后续“扫码交接/运输绑定/回溯”。

**请求方式**：`GET`

**路径**：`/xm/packing/box/manifest/{taskId}`

**Path 参数**：

- `taskId`：打包任务对应的任务ID

**响应**：`AjaxResult`，`data` 为 `List<XmPackingBox>`。

---

### 7.13 扫码交接写入（联动更新箱单）：POST /xm/handover/scan/handover

**用途**：扫码交接闭环入口：写入一条交接扫描记录，并同步更新箱单当前持有人/状态，形成“箱单→运输任务”的可追溯链路。

**请求方式**：`POST`

**路径**：`/xm/handover/scan/handover`

**请求体**：`XmBoxHandoverScan`（JSON）

建议字段：

- `boxCode`：箱码（必填，必须已在箱单表建档）
- `transportTaskId`：运输任务ID（可选，不同运输环节可绑定同一个运输任务）
- `fromUserId` / `toUserId`：交接双方员工ID（可选）
- `scanType`：扫码类型（可选，用于驱动箱单状态的最小映射）
- `scanTime`：扫码时间（可选，不传则取当前时间）
- `location`：地点（可选）

**扫码人填充规则**：

- 若未传 `scanUserId`：服务端将用当前登录账号映射 `xm_sys_user.account` → `xm_sys_user.user_id` 自动填充；若映射不到则返回业务错误。

**联动规则**：

- 若箱码未建档：返回业务错误（要求先创建箱单）。
- 写入交接记录后，会同步更新箱单 `currentHolderUserId`（优先取 `toUserId`）以及 `boxStatus`（按 `scanType` 做最小映射）。

**响应**：`AjaxResult`（`data` 为影响行数或新增记录ID，取决于实现）。

---

### 7.14 运输闭环聚合：GET /xm/transport/chain/{transportTaskId}

**用途**：按运输任务维度一次性返回“箱单 + 扫码交接 + 运输节点 + 回单 POD”，用于前端链路回溯与时间轴展示。

**请求方式**：`GET`

**路径**：`/xm/transport/chain/{transportTaskId}`

**Path 参数**：

- `transportTaskId`：运输任务ID（无人机或车辆运输任务）

**响应**：`AjaxResult`，`data` 为 `XmTransportChainVo`：

- `transportTaskId`
- `boxes`：`List<XmPackingBoxDetailVo>`（含 `currentHolderUserName`）
- `handovers`：`List<XmBoxHandoverScanDetailVo>`（含 `fromUserName/toUserName/scanUserName`）
- `nodes`：`List<XmTransportNodeDetailVo>`（含 `operatorUserName`）
- `pod`：`XmTransportPodDetailVo`（可为空，含 `submitUserName`）

---

## 8. 导出接口说明（POST {base}/export）

- 用途：导出 Excel
- 请求：与 `GET /list` 类似，支持以实体字段作为筛选条件
- 响应：`application/vnd.ms-excel`（或浏览器下载文件流）

---

## 9. 已实现功能与如何使用（验收指引）

本节用“能跑起来、能串闭环、能验收”为目标，给出最短使用路径。

### 9.1 初始化与启动

1) 准备环境

- JDK：1.8（项目 `pom.xml` 指定 `java.version=1.8`）
- Maven：3.8+（用于构建）
- MySQL：5.7+（建议 InnoDB/utf8mb4）
- Redis：需要可用（按 `application.yml`/`application-druid.yml` 配置）

2) 初始化数据库

- 全量初始化（推荐新库）：
  - 导入 `sql/ry_20250522.sql`（含 RuoYi 基础表 + 业务表）
  - 导入 `sql/quartz.sql`（定时任务表）
- 仅初始化 XM 业务表（已有 RuoYi 库时）：导入 `sql/xm_schema_merged_full_20260302.sql`

3) 配置连接

- MySQL：`ruoyi-admin/src/main/resources/application-druid.yml`
- Redis / Token 等：`ruoyi-admin/src/main/resources/application.yml`

4) 启动后端

- 构建：`mvn -DskipTests package`
- 启动（Jar）：`java -jar ruoyi-admin/target/ruoyi-admin.jar`

### 9.2 关键前置规则（避免联调“看似接口坏了”）

- XM 业务接口大量使用“平台账号 → XM 员工表”的映射：后端会用 `SecurityUtils.getUsername()` 去匹配 `xm_sys_user.account`。
- 若当前登录账号未在 `xm_sys_user` 中登记，部分接口会直接抛出业务异常（例如薪资、考勤、合作方结算等需要操作者的接口）。

### 9.3 典型业务闭环（按验收顺序）

1) 认证链路（所有 `/xm/**` 接口前置）

- `POST /login` → 拿到 token
- 后续请求统一带：`Authorization: Bearer <token>`

2) 任务与进度

- 建任务：`POST /xm/task`、`POST /xm/harvesting`、`POST /xm/packing`
- 进度视图：`GET /xm/plan/progress/{planId}`、`GET /xm/plan/full/{planId}`

3) 分果与损耗

- 粗分上报/查询：`/xm/rough` + `GET /xm/rough/summary/{taskId}`
- 分果闭环：`PUT /xm/sorting/task/assign` → `POST /xm/sorting/result` → `POST /xm/sorting/review` → `GET /xm/sorting/full/{taskId}`

4) 打包、扫码交接、运输链路回溯

- 生成箱单清单：`GET /xm/packing/box/manifest/{taskId}`
- 扫码交接写入：`POST /xm/handover/scan/handover`
- 运输节点/回单：`/xm/transport/node`、`GET /xm/transport/pod/byTask/{transportTaskId}`
- 一键链路聚合：`GET /xm/transport/chain/{transportTaskId}`

5) 耗材闭环

- 维护库存：`/xm/con_inventory`
- 上报使用（扣库存+补货）：`POST /xm/usage/reportByInventory`

6) 考勤与工资

- 打卡：`POST /xm/attendance/punch` → 统计：`GET /xm/attendance/my/stat?month=YYYY-MM`
- 工资：`POST /xm/salary/payroll/generate` → `POST /check|/reject` → `POST /pay` → `GET /slip/{salaryId}` / `GET /my/list`

7) 财务与合作方

- 台账：`POST /xm/finance/ledger` → 汇总：`GET /xm/finance/ledger/summary`
- 合作方：`POST /xm/partner` → 分配：`POST /xm/partner/task/assign` → 对账：`POST /xm/partner/settlement/generate` → `POST /confirm|/pay|/invoice`

8) 看板与外部数据

- KPI：`GET /xm/dashboard/kpi`
- 天气：`GET|POST /xm/weather?city=...`

### 9.4 “接口没问题”的最低证据（可编译）

已在本工作区使用 JDK 1.8 + Maven 3.9.12 执行 `mvn -DskipTests package`，并成功构建生成 `ruoyi-admin/target/ruoyi-admin.jar`（构建时间：2026-03-03）。

### 9.5 历史版本
作者：向彩月   v1.0 2024-06-01 创建
完成接口设计与文档编写与后端功能实现（详见README.md）。后续版本迭代会在此记录主要变更内容。
修改记录：
  1、端口地址已经替换为服务器的实际地址；（服务器后端端口通过配置文件指定，前端端口通过nginx转发）
  2、新增数据看板kpi；
  3、新增产销趋势接口；
  4、新增快递物流相关api；
  5、新增智能体检相关api；
  6、前端端口不可为80、8080、8081、3306等服务器已存在端口；
  