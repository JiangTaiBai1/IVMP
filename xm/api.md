# 完整接口文档 - 十角色详细说明

---

## 一、厂长 (Director)

### 1.1 数据看板

| 接口 | 方法 | 功能 | 请求参数 | 返回字段 |
|------|------|------|----------|----------|
| `/xm/dashboard/kpi` | GET | 数据看板聚合 | - | orderCount, orderTotalAmount, taskCount, metrics, orderLogs, financialData, inventory, lossRate, employees |
| `/xm/dashboard/trend/echarts/day` | GET | 按日订单趋势 | - | date, orderCount, amount |
| `/xm/dashboard/trend/echarts/month` | GET | 按月订单趋势 | - | month, orderCount, amount |

### 1.2 任务分配管理

| 接口 | 方法 | 功能 | 请求参数 | 返回字段 |
|------|------|------|----------|----------|
| `/xm/task/allocation/list` | GET | 任务分配列表 | - | allocationId, taskName, landPlotId, assignedWorkers, allocationStatus |
| `/xm/task/allocation/add` | POST | 新增任务分配 | taskName, landPlotId, plannedQuantity, assignedWorkers | success/error |
| `/xm/task/allocation/edit` | PUT | 修改任务分配 | allocationId, taskName, plannedQuantity | success/error |
| `/xm/task/allocation/batch-allocate` | POST | 批量分配 | allocationIds[], workerIds[] | success/error |
| `/xm/task/allocation/batch-assign-workers` | POST | 批量分配人员 | allocationIds[], workerIds | success/error |
| `/xm/task/allocation/batch-assign-devices` | POST | 批量分配设备 | allocationIds[], deviceIds | success/error |
| `/xm/task/allocation/realtime-progress` | GET | 实时进度看板 | - | totalTasks, completedTasks, inProgressTasks, progressRate |
| `/xm/task/allocation/progress-by-area` | GET | 按地块进度 | - | areaName, totalTasks, completedTasks, progressRate |
| `/xm/task/allocation/progress-by-person` | GET | 按人员进度 | - | workerName, totalTasks, completedTasks, badFruitRate |
| `/xm/task/allocation/progress-by-device` | GET | 按设备进度 | - | deviceName, totalFlights, totalArea, flightHours |

### 1.3 审批处理

| 接口 | 方法 | 功能 | 请求参数 | 返回字段 |
|------|------|------|----------|----------|
| `/daily/report/pending-reports` | GET | 待处理上报 | - | reportId, reportType, reporterId, reportContent, reportStatus |
| `/daily/report/process` | POST | 审批处理 | reportId, processResult, status | success/error |
| `/salary/payroll/audit-role-salary` | GET | 审核工资 | salaryMonth | salaryId, userId, userName, roleKey, basicSalary, bonus, totalSalary, status |

---

## 二、采摘工 (Harvester)

### 2.1 任务管理

| 接口 | 方法 | 功能 | 请求参数 | 返回字段 |
|------|------|------|----------|----------|
| `/harvester/task/pending-tasks` | GET | 获取待接任务 | - | taskId, taskName, fruitType, plannedQuantity, deadlineTime |
| `/harvester/task/today-tasks` | GET | 获取今日任务 | - | taskId, taskName, taskStatus, harvestQuantity |
| `/harvester/task/my-tasks` | GET | 获取我的任务 | - | taskId, taskName, taskStatus, startTime |
| `/harvester/task/detail/{taskId}` | GET | 任务详情 | taskId | taskId, taskName, fruitType, plannedQuantity, actualQuantity, deadlineTime |
| `/harvester/task/start` | POST | 开始采摘 | taskId | success/error |
| `/harvester/task/report-progress` | POST | 上报进度 | taskId, harvestedWeight, badFruitWeight, badFruitRate | success/error |
| `/harvester/task/report-progress-with-photo` | POST | 照片上报进度 | taskId, harvestedWeight, badFruitWeight, badFruitRate, photo | success/error |
| `/harvester/task/complete` | POST | 完成任务 | taskId | success/error |
| `/harvester/task/report-exception` | POST | 异常上报 | taskId, exceptionType, exceptionDesc | success/error |
| `/harvester/task/report-exception-with-photo` | POST | 照片异常上报 | taskId, exceptionType, exceptionDesc, photo | success/error |
| `/harvester/task/scan-handover` | POST | 扫码交接 | taskId, qrCode | success/error |
| `/harvester/task/generate-qr/{taskId}` | GET | 生成交接二维码 | taskId | qrCode |

### 2.2 工资查询

| 接口 | 方法 | 功能 | 请求参数 | 返回字段 |
|------|------|------|----------|----------|
| `/harvester/task/calculate-salary` | GET | 工资计算 | userId, workDate | basicWage, bonus, totalSalary |
| `/harvester/task/my-salary-today` | GET | 今日工资 | - | workDate, harvestQuantity, unitPrice, totalAmount |
| `/harvester/task/schedule` | GET | 今日排班 | - | scheduleId, userId, workDate, shiftType |

---

## 三、无人机操作员 (Drone Operator)

### 3.1 任务管理

| 接口 | 方法 | 功能 | 请求参数 | 返回字段 |
|------|------|------|----------|----------|
| `/drone/task/pending-tasks` | GET | 获取待接任务 | - | taskId, taskName, flightArea, plannedDuration |
| `/drone/task/my-tasks` | GET | 获取我的任务 | - | taskId, taskName, taskStatus, startTime |
| `/drone/task/accept` | POST | 接单 | taskId | success/error |
| `/drone/task/reject` | POST | 拒单 | taskId, rejectReason | success/error |
| `/drone/task/preflight-check` | POST | 飞行前检查 | taskId, droneId, batteryLevel, firmwareVersion | success/error |
| `/drone/task/start-flight` | POST | 开始飞行 | taskId, droneId | success/error |
| `/drone/task/complete-flight` | POST | 完成飞行 | taskId, flightDuration, flightArea, pesticideUsed | success/error |
| `/drone/task/report-exception` | POST | 异常上报 | taskId, exceptionType, exceptionDesc | success/error |

### 3.2 飞行数据

| 接口 | 方法 | 功能 | 请求参数 | 返回字段 |
|------|------|------|----------|----------|
| `/drone/task/task-detail/{taskId}` | GET | 任务详情 | taskId | taskId, taskName, droneId, flightArea, status |
| `/drone/task/available-drones` | GET | 可用无人机 | - | droneId, droneName, batteryLevel, status |
| `/drone/task/flight-log/{taskId}` | GET | 飞行日志 | taskId | flightId, startTime, endTime, flightDuration |
| `/drone/task/checkpoint` | POST | 节点上报 | taskId, checkpointType, location | success/error |
| `/drone/task/trajectory` | POST | 轨迹上报 | taskId, coordinates[] | success/error |
| `/drone/task/flight-data` | POST | 飞行数据上报 | taskId, flightDuration, flightArea, altitude, speed | success/error |
| `/drone/task/exception-detail` | POST | 异常详情 | exceptionId, detailDesc, photos[] | success/error |
| `/drone/task/exception-handle` | POST | 异常处理 | exceptionId, handlingResult | success/error |

---

## 四、搬运工 (Porter)

### 4.1 任务管理

| 接口 | 方法 | 功能 | 请求参数 | 返回字段 |
|------|------|------|----------|----------|
| `/porter/task/pending-tasks` | GET | 获取待接单搬运任务 | - | taskId, taskName, startLocation, endLocation, plannedWeight |
| `/porter/task/today-tasks` | GET | 获取今日任务 | - | taskId, taskName, taskStatus, startLocation |
| `/porter/task/my-tasks` | GET | 获取我的任务 | - | taskId, taskName, taskStatus, assignTime |
| `/porter/task/detail/{taskId}` | GET | 任务详情 | taskId | taskId, taskName, startLocation, endLocation, plannedWeight, actualWeight |
| `/porter/task/accept` | POST | 接单 | taskId | success/error |
| `/porter/task/scan-load` | POST | 扫码装货 | taskId, boxBarcode, boxCount | success/error |
| `/porter/task/scan-unload` | POST | 扫码卸货 | taskId, boxBarcode, boxCount | success/error |
| `/porter/task/complete` | POST | 完成任务 | taskId, actualWeight | success/error |
| `/porter/task/report-exception` | POST | 异常上报 | taskId, exceptionType, exceptionDesc | success/error |
| `/porter/task/scan-records` | GET | 扫码记录 | - | scanId, taskId, scanType, scanTime, boxCount |

---

## 五、司机 (Driver)

### 5.1 任务管理

| 接口 | 方法 | 功能 | 请求参数 | 返回字段 |
|------|------|------|----------|----------|
| `/driver/task/pending-tasks` | GET | 获取待接单运输任务 | - | taskId, taskName, pickupLocation, deliveryLocation, cargoWeight |
| `/driver/task/today-tasks` | GET | 获取今日任务 | - | taskId, taskName, taskStatus, pickupLocation |
| `/driver/task/my-tasks` | GET | 获取我的任务 | - | taskId, taskName, taskStatus, assignTime |
| `/driver/task/detail/{taskId}` | GET | 任务详情 | taskId | taskId, taskName, pickupLocation, deliveryLocation, cargoWeight, vehicleNo |
| `/driver/task/accept` | POST | 接单 | taskId | success/error |
| `/driver/task/arrival-pickup` | POST | 到达取货点 | taskId | success/error |
| `/driver/task/confirm-load` | POST | 确认装载 | taskId, actualWeight | success/error |
| `/driver/task/arrival-destination` | POST | 到达目的地 | taskId | success/error |
| `/driver/task/confirm-unload` | POST | 确认卸货 | taskId, actualWeight | success/error |
| `/driver/task/upload-pod` | POST | 上传回单 | taskId, podImages[] | success/error |
| `/driver/task/report-exception` | POST | 异常上报 | taskId, exceptionType, exceptionDesc | success/error |
| `/driver/task/node-report` | POST | 节点上报 | taskId, nodeType, location, remark | success/error |

---

## 六、采摘总负责人 (Harvest Director)

### 6.1 任务分配

| 接口 | 方法 | 功能 | 请求参数 | 返回字段 |
|------|------|------|----------|----------|
| `/xm/task/allocation/list` | GET | 采摘规划列表 | - | allocationId, taskName, landPlotId, plannedQuantity, assignedWorkers |
| `/xm/task/allocation/decompose/{planId}` | GET | 任务拆解 | planId | subTasks[], workerIds[], deviceIds[] |
| `/xm/task/allocation/task-assign` | POST | 任务分配 | allocationId, workerIds | success/error |
| `/xm/task/allocation/batch-assign` | POST | 批量分配 | allocationIds[], workerIds | success/error |

### 6.2 进度监控

| 接口 | 方法 | 功能 | 请求参数 | 返回字段 |
|------|------|------|----------|----------|
| `/xm/task/allocation/realtime-progress` | GET | 实时任务看板 | - | totalTasks, completedTasks, inProgressTasks, progressRate |
| `/xm/task/allocation/progress-by-area` | GET | 按地块进度 | - | areaName, totalTasks, completedTasks |
| `/xm/task/allocation/progress-by-person` | GET | 按人员进度 | - | workerName, totalTasks, completedTasks, badFruitRate |
| `/xm/task/allocation/progress-by-device` | GET | 按设备进度 | - | deviceName, totalFlights, totalArea |

### 6.3 排班管理

| 接口 | 方法 | 功能 | 请求参数 | 返回字段 |
|------|------|------|----------|----------|
| `/xm/work/schedule/list` | GET | 排班表 | - | scheduleId, userId, workDate, shiftType |
| `/xm/work/schedule/add` | POST | 创建排班 | userId, workDate, shiftType | success/error |
| `/xm/work/schedule/today-tomorrow` | GET | 今日明日排班 | - | todaySchedules[], tomorrowSchedules[] |
| `/xm/work/schedule/timeline` | GET | 时间线视图 | - | timeline[] |
| `/xm/work/schedule/progress-monitoring` | GET | 进度监控 | - | progressData[] |

### 6.4 日报提交

| 接口 | 方法 | 功能 | 请求参数 | 返回字段 |
|------|------|------|----------|----------|
| `/daily/report/director/submit` | POST | 提交日报 | totalWeight, badFruitWeight, workReview | success/error |
| `/daily/report/director/template` | GET | 日报模板 | - | totalWeight, badFruitWeight, autoStats |

---

## 七、操作员 (Operator - 设备操作)

### 7.1 无人机管理

| 接口 | 方法 | 功能 | 请求参数 | 返回字段 |
|------|------|------|----------|----------|
| `/drone/device/list` | GET | 无人机列表 | - | droneId, droneName, droneModel, status, batteryLevel |
| `/drone/device/add` | POST | 添加无人机 | droneName, droneModel, serialNumber | success/error |
| `/drone/device/edit` | PUT | 修改无人机 | droneId, droneName, droneModel | success/error |
| `/drone/device/delete` | DELETE | 删除无人机 | droneIds[] | success/error |

### 7.2 设备确认

| 接口 | 方法 | 功能 | 请求参数 | 返回字段 |
|------|------|------|----------|----------|
| `/equipment/confirm/list` | GET | 设备确认列表 | - | confirmId, deviceId, confirmStatus, confirmTime |
| `/equipment/confirm/add` | POST | 设备确认 | deviceId, confirmStatus, remark | success/error |
| `/equipment/confirm/edit` | PUT | 修改确认 | confirmId, confirmStatus, remark | success/error |

### 7.3 库存管理

| 接口 | 方法 | 功能 | 请求参数 | 返回字段 |
|------|------|------|----------|----------|
| `/drone/stock/list` | GET | 库存列表 | - | stockId, itemName, quantity, unit |
| `/drone/stock/add` | POST | 添加库存 | itemName, quantity, unit | success/error |
| `/drone/stock/edit` | PUT | 修改库存 | stockId, quantity | success/error |

---

## 八、分果员 (Fruit Sorter)

### 8.1 任务管理

| 接口 | 方法 | 功能 | 请求参数 | 返回字段 |
|------|------|------|----------|----------|
| `/sorting/task/pending-tasks` | GET | 获取待接任务 | - | taskId, taskName, fruitType, inputQuantity |
| `/sorting/task/my-tasks` | GET | 获取我的任务 | - | taskId, taskName, taskStatus, startTime |
| `/sorting/task/accept` | POST | 接单 | taskId | success/error |
| `/sorting/task/reject` | POST | 拒单 | taskId, rejectReason | success/error |
| `/sorting/task/start` | POST | 开始分果 | taskId | success/error |
| `/sorting/task/report-grade` | POST | 上报等级 | taskId, gradeCode, weight | success/error |
| `/sorting/task/validate-phase-weight` | GET | 验证阶段重量 | taskId | totalWeight, reportedWeight |

### 8.2 两阶段分果

| 接口 | 方法 | 功能 | 请求参数 | 返回字段 |
|------|------|------|----------|----------|
| `/sorting/task/batch-report-phase1` | POST | 阶段一汇总(粗分) | taskId, sizeData[{size, weight}] | success/error |
| `/sorting/task/batch-report-phase2` | POST | 阶段二汇总(细分) | taskId, gradeData[{grade, weight}] | success/error |
| `/sorting/task/phase-summary` | GET | 阶段汇总 | taskId | phase1Summary, phase2Summary |
| `/sorting/task/all-phase-summary` | GET | 全阶段汇总 | taskId | totalInput, largeSize, mediumSize, smallSize, gradeA, gradeB, gradeC |
| `/sorting/task/complete` | POST | 完成任务 | taskId | success/error |
| `/sorting/task/report-exception` | POST | 异常上报 | taskId, exceptionType, exceptionDesc | success/error |
| `/sorting/task/escalate` | POST | 升级处理 | taskId, escalateReason | success/error |

---

## 九、分果厂合作方 (Partner)

### 9.1 合作方管理

| 接口 | 方法 | 功能 | 请求参数 | 返回字段 |
|------|------|------|----------|----------|
| `/partner/info/list` | GET | 合作方列表 | - | partnerId, partnerName, contact, phone, status |
| `/partner/info/add` | POST | 添加合作方 | partnerName, contact, phone, address | success/error |
| `/partner/info/edit` | PUT | 修改合作方 | partnerId, partnerName, contact, phone | success/error |
| `/partner/info/delete` | DELETE | 删除合作方 | partnerIds[] | success/error |

### 9.2 任务分配

| 接口 | 方法 | 功能 | 请求参数 | 返回字段 |
|------|------|------|----------|----------|
| `/partner/task/list` | GET | 合作方任务列表 | - | taskId, partnerId, taskName, quantity, status |
| `/partner/task/assign` | POST | 分配任务 | partnerId, taskId, quantity | success/error |

### 9.3 结算管理

| 接口 | 方法 | 功能 | 请求参数 | 返回字段 |
|------|------|------|----------|----------|
| `/partner/settlement/list` | GET | 结账列表 | - | settlementId, partnerId, amount, status, createTime |
| `/partner/settlement/generate` | POST | 生成结算单 | partnerId, settlementMonth | success/error |
| `/partner/settlement/confirm` | POST | 确认结算 | settlementId | success/error |
| `/partner/settlement/pay` | POST | 支付 | settlementId, payMethod | success/error |
| `/partner/settlement/invoice` | POST | 开票 | settlementId, invoiceNo, invoiceAmount | success/error |

---

## 十、打包工 (Packer)

### 10.1 任务管理

| 接口 | 方法 | 功能 | 请求参数 | 返回字段 |
|------|------|------|----------|----------|
| `/packer/task/pending-tasks` | GET | 获取待打包任务 | - | detailId, orderId, customerName, productInfo, deadlineTime |
| `/packer/task/today-tasks` | GET | 获取今日任务 | - | detailId, orderId, productInfo, packingStatus |
| `/packer/task/my-tasks` | GET | 获取我的任务 | - | detailId, orderId, productInfo, packingStatus |
| `/packer/task/{detailId}` | GET | 任务详情 | detailId | detailId, orderId, customerName, productInfo, deadlineTime, boxNo |
| `/packer/task/accept` | POST | 接单 | detailId | success/error |
| `/packer/task/start` | POST | 开始打包 | detailId | success/error |
| `/packer/task/complete` | POST | 打包完成 | detailId, boxCount, tapeCount, foamNetCount, labelCount, actualWeight | success/error |
| `/packer/task/handover` | POST | 交接给快递 | detailId, logisticsNo | success/error |
| `/packer/task/report-exception` | POST | 异常上报 | detailId, exceptionType, exceptionDesc | success/error |
| `/packer/task/workload` | GET | 今日工作量 | - | todayTasks, completedTasks, totalBoxes |

### 10.2 耗材管理

| 接口 | 方法 | 功能 | 请求参数 | 返回字段 |
|------|------|------|----------|----------|
| `/packer/task/consumable-stock` | GET | 查看耗材库存 | - | consumableId, consumableName, quantity, minStock |
| `/packer/task/replenish-request` | POST | 补货申请 | consumableType, requestQuantity, reason | success/error |
| `/consumable/inventory/list` | GET | 耗材库存列表 | - | consumableId, consumableName, quantity, unit |
| `/consumable/usage/report` | POST | 耗材使用上报 | taskId, consumableType, usedQuantity | success/error |

---

## 十一、财务人员 (Finance)

### 11.1 工资管理

| 接口 | 方法 | 功能 | 请求参数 | 返回字段 |
|------|------|------|----------|----------|
| `/salary/payroll/generate` | POST | 生成工资单 | salaryMonth, overwrite | affected count |
| `/salary/payroll/check` | POST | 核对通过 | salaryId, remark | success/error |
| `/salary/payroll/reject` | POST | 驳回 | salaryId, remark | success/error |
| `/salary/payroll/pay` | POST | 发放工资 | salaryIds[], payMethod | success/error |
| `/salary/payroll/slip/{salaryId}` | GET | 工资条 | salaryId | userId, basicSalary, bonus, totalSalary |
| `/salary/payroll/my/list` | GET | 我的工资列表 | - | salaryId, salaryMonth, basicSalary, bonus, totalSalary |
| `/salary/payroll/collect-work-summary` | GET | 汇总工作量 | salaryMonth | workSummary[] |
| `/salary/payroll/calculate-employee-salary` | GET | 计算员工工资 | userId, salaryMonth | basicSalary, bonus, totalSalary |
| `/salary/payroll/audit-role-salary` | GET | 审核角色工资 | salaryMonth | salaryList[] |
| `/salary/payroll/auto-generate` | POST | 自动生成工资 | salaryMonth | count |
| `/salary/payroll/submit-approval` | POST | 提交审批 | salaryMonth | count |
| `/salary/payroll/export` | GET | 导出工资表 | salaryMonth | file |

### 11.2 财务管理

| 接口 | 方法 | 功能 | 请求参数 | 返回字段 |
|------|------|------|----------|----------|
| `/finance/ledger/list` | GET | 账本列表 | - | entryId, entryType, amount, createTime |
| `/finance/ledger/add` | POST | 添加账目 | entryType, amount, remark | success/error |
| `/finance/ledger/summary` | GET | 财务汇总 | - | totalIncome, totalExpense, profit |
| `/finance/ledger/export` | GET | 导出账目 | - | file |

### 11.3 考勤管理

| 接口 | 方法 | 功能 | 请求参数 | 返回字段 |
|------|------|------|----------|----------|
| `/attendance/list` | GET | 考勤列表 | - | recordId, userId, checkInTime, checkOutTime, status |
| `/attendance/punch` | POST | 打卡签到 | attendanceType | success/error |
| `/attendance/my/stat` | GET | 我的考勤统计 | - | totalDays, presentDays, absentDays, lateDays |

---

## 通用接口

| 接口 | 方法 | 功能 | 请求参数 | 返回字段 |
|------|------|------|----------|----------|
| `/exception/report/list` | GET | 异常列表 | - | exceptionId, exceptionType, reporterId, status |
| `/exception/report/add` | POST | 上报异常 | exceptionType, exceptionDesc, relatedTaskId | success/error |
| `/daily/report/my-reports` | GET | 我的上报记录 | - | reportId, reportType, reportContent, reportStatus |
| `/daily/report/harvester/submit` | POST | 采摘工上报 | harvestQuantity, badFruitQuantity, photoUrls | success/error |
| `/daily/report/drone/submit` | POST | 无人机上报 | flightLog, deviceException, exceptionLevel | success/error |
| `/daily/report/sorter/submit` | POST | 分果员上报 | gradeAWeight, gradeBWeight, gradeCWeight, secondFruitWeight | success/error |
| `/daily/report/finance/weekly-submit` | POST | 财务周报 | totalIncome, totalExpense, costAnalysis, weekRange | success/error |

---
