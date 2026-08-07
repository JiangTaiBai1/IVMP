// src/services/xm/harvestingApi.ts
import request from "@/utils/request";
import { HarvestingTask } from "@/types/harvesting";

// ==================== 采摘任务CRUD ====================

/**
 * 获取采摘任务列表
 * GET /xm/harvesting/list
 */
export function getHarvestingList(params: any) {
  return request.get("/harvesting/list", { params });
}

/**
 * 获取采摘任务详情
 * GET /xm/harvesting/{taskId}
 */
export function getHarvestingDetail(taskId: string) {
  return request.get(`/harvesting/${taskId}`);
}

/**
 * 创建采摘任务
 * POST /xm/harvesting
 */
export function createHarvesting(data: HarvestingTask) {
  return request.post("/harvesting", data);
}

/**
 * 更新采摘任务
 * PUT /xm/harvesting
 */
export function updateHarvesting(data: Partial<HarvestingTask>) {
  return request.put("/harvesting", data);
}

/**
 * 删除采摘任务
 * DELETE /xm/harvesting/{taskIds}
 */
export function deleteHarvesting(taskIds: string) {
  return request.delete(`/harvesting/${taskIds}`);
}

/**
 * 导出采摘任务
 * POST /xm/harvesting/export
 */
export function exportHarvesting(data: any) {
  return request.post("/harvesting/export", data);
}

// ==================== 采摘计划相关 ====================

/**
 * 获取采摘计划列表
 * GET /xm/plan/list
 */
export function getPlanList(params: any) {
  return request.get("/plan/list", { params });
}

/**
 * 获取采摘计划详情
 * GET /xm/plan/{planId}
 */
export function getPlanDetail(planId: string) {
  return request.get(`/plan/${planId}`);
}

/**
 * 更新采摘计划
 * PUT /xm/plan
 */
export function updatePlan(data: any) {
  return request.put("/plan", data);
}

/**
 * 删除采摘计划
 * DELETE /xm/plan/{planIds}
 */
export function deletePlan(planIds: string) {
  return request.delete(`/plan/${planIds}`);
}

/**
 * 获取采摘计划进度
 * GET /xm/plan/progress/{planId}
 */
export function getPlanProgress(planId: string) {
  return request.get(`/plan/progress/${planId}`);
}

/**
 * 获取采摘计划完整信息（包含排班/班组/地块/进度记录/日报）
 * GET /xm/plan/full/{planId}
 */
export function getPlanFull(planId: string) {
  return request.get(`/plan/full/${planId}`);
}

// ==================== 班组和地块相关 ====================

/**
 * 获取地块列表
 * GET /xm/land_plot/list
 */
export function getLandPlotList(params?: any) {
  return request.get("/land_plot/list", { params });
}

/**
 * 获取地块详情
 * GET /xm/land_plot/{plotId}
 */
export function getLandPlotDetail(plotId: string) {
  return request.get(`/land_plot/${plotId}`);
}

// ==================== 规划排班相关 ====================

/**
 * 获取规划排班列表
 * GET /xm/plan_schedule/list
 */
export function getPlanScheduleList(params?: any) {
  return request.get("/plan_schedule/list", { params });
}

/**
 * 获取规划排班详情
 * GET /xm/plan_schedule/{scheduleId}
 */
export function getPlanScheduleDetail(scheduleId: string) {
  return request.get(`/plan_schedule/${scheduleId}`);
}

/**
 * 创建规划排班
 * POST /xm/plan_schedule
 */
export function createPlanSchedule(data: any) {
  return request.post("/plan_schedule", data);
}

/**
 * 更新规划排班
 * PUT /xm/plan_schedule
 */
export function updatePlanSchedule(data: any) {
  return request.put("/plan_schedule", data);
}

/**
 * 删除规划排班（DELETE方式）
 * DELETE /xm/plan_schedule/{scheduleIds}
 */
export function deletePlanSchedule(scheduleIds: string) {
  return request.delete(`/plan_schedule/${scheduleIds}`);
}

/**
 * 删除规划排班（POST方式，备选）
 * POST /xm/plan_schedule/delete
 */
export function deletePlanSchedulePost(scheduleIds: string) {
  return request.post("/plan_schedule/delete", { scheduleIds });
}

// ==================== 任务进度记录相关 ====================

/**
 * 获取任务进度记录列表
 * GET /xm/task_progress_record/list
 */
export function getTaskProgressRecordList(params?: any) {
  return request.get("/task_progress_record/list", { params });
}

/**
 * 获取任务进度记录详情
 * GET /xm/task_progress_record/{recordId}
 */
export function getTaskProgressRecordDetail(recordId: string) {
  return request.get(`/task_progress_record/${recordId}`);
}

/**
 * 创建任务进度记录
 * POST /xm/task_progress_record
 */
export function createTaskProgressRecord(data: any) {
  return request.post("/task_progress_record", data);
}

/**
 * 更新任务进度记录
 * PUT /xm/task_progress_record
 */
export function updateTaskProgressRecord(data: any) {
  return request.put("/task_progress_record", data);
}

/**
 * 删除任务进度记录
 * DELETE /xm/task_progress_record/{recordIds}
 */
export function deleteTaskProgressRecord(recordIds: string) {
  return request.delete(`/task_progress_record/${recordIds}`);
}

// ==================== 日报相关 ====================

/**
 * 获取日报列表
 * GET /xm/report/list
 */
export function getDailyReportList(params?: any) {
  return request.get("/report/list", { params });
}

/**
 * 获取日报详情
 * GET /xm/report/{reportId}
 */
export function getDailyReportDetail(reportId: string) {
  return request.get(`/report/${reportId}`);
}

/**
 * 创建日报
 * POST /xm/report
 */
export function createDailyReport(data: any) {
  return request.post("/report", data);
}

/**
 * 更新日报
 * PUT /xm/report
 */
export function updateDailyReport(data: any) {
  return request.put("/report", data);
}

/**
 * 删除日报
 * DELETE /xm/report/{reportIds}
 */
export function deleteDailyReport(reportIds: string) {
  return request.delete(`/report/${reportIds}`);
}

/**
 * 导出日报
 * POST /xm/report/export
 */
export function reportDailyReport(data: any) {
  return request.post("/report/export", data, { responseType: 'blob' });
}

/**
 * 发送日报
 * POST /xm/report/send
 */
export function sendDailyReport(data: any) {
  return request.post("/report/send", data);
}

// ==================== 员工-任务关系相关 ====================

/**
 * 获取员工-任务关系列表
 * GET /xm/user_relation/list
 */
export function getUserRelationList(params?: any) {
  return request.get("/user_relation/list", { params });
}

/**
 * 获取员工-任务关系详情
 * GET /xm/user_relation/{id}
 */
export function getUserRelationDetail(id: string) {
  return request.get(`/user_relation/${id}`);
}

/**
 * 创建员工-任务关系（资源分配）
 * POST /xm/user_relation
 */
export function createUserRelation(data: any) {
  return request.post("/user_relation", data);
}

/**
 * 更新员工-任务关系
 * PUT /xm/user_relation
 */
export function updateUserRelation(data: any) {
  return request.put("/user_relation", data);
}

/**
 * 删除员工-任务关系
 * DELETE /xm/user_relation/{ids}
 */
export function deleteUserRelation(ids: string) {
  return request.delete(`/user_relation/${ids}`);
}

/**
 * 分配资源给任务（批量创建员工-任务关系）
 * POST /xm/user_relation/batch
 */
export function assignResourcesToTask(data: { 
  taskId?: string; 
  scheduleId?: string;
  planId?: string;
  userIds?: string[]; 
  personnelIds?: string[];
  droneIds?: string[];
  vehicleIds?: string[];
  resourceType?: string;
  remark?: string;
}) {
  return request.post("/user_relation/batch", data);
}

// ==================== 导出相关 ====================

/**
 * 创建采摘计划
 * POST /xm/plan
 */
export function createPlan(data: any) {
  return request.post("/plan", data);
}

/**
 * 导出采摘计划
 * POST /xm/plan/export
 */
export function exportPlan(data: any) {
  return request.post("/plan/export", data);
}

// ==================== 数据看板相关 ====================

/**
 * 获取数据看板KPI
 * GET /xm/dashboard/kpi
 * 返回：订单/任务/库存/损耗的聚合统计
 */
export function getDashboardKpi(params?: any) {
  return request.get("/dashboard/kpi", { params });
}

/**
 * 获取产销趋势
 * GET /xm/dashboard/trend
 * 按日/按月统计趋势数据
 */
export function getDashboardTrend(params?: any) {
  return request.get("/dashboard/trend", { params });
}

// ==================== 设备资源相关 ====================

/**
 * 获取无人机设备列表
 * GET /xm/device/list
 */
export function getDeviceList(params?: any) {
  return request.get("/device/list", { params });
}

/**
 * 获取无人机设备详情
 * GET /xm/device/{droneId}
 */
export function getDeviceDetail(droneId: string) {
  return request.get(`/device/${droneId}`);
}

/**
 * 创建无人机设备
 * POST /xm/device
 */
export function createDevice(data: any) {
  return request.post("/device", data);
}

/**
 * 更新无人机设备
 * PUT /xm/device
 */
export function updateDevice(data: any) {
  return request.put("/device", data);
}

/**
 * 删除无人机设备
 * DELETE /xm/device/{droneIds}
 */
export function deleteDevice(droneIds: string) {
  return request.delete(`/device/${droneIds}`);
}

/**
 * 获取无人机机队统计
 * GET /xm/device/stats
 * 返回: {total, idle, working, maintenance, other, safeStock, belowSafe}
 */
export function getDroneStats() {
  return request.get("/device/stats");
}

// ==================== 车辆资源相关 ====================

/**
 * 获取车辆列表（果园→工厂）
 * GET /xm/factory/list
 */
export function getFactoryVehicleList(params?: any) {
  return request.get("/factory/list", { params });
}

/**
 * 获取车辆列表（工厂→种植地）
 * GET /xm/plant/list
 */
export function getPlantVehicleList(params?: any) {
  return request.get("/plant/list", { params });
}

/**
 * 获取车辆列表
 * GET /xm/vehicle/list
 */
export function getVehicleList(params?: any) {
  return request.get("/vehicle/list", { params });
}

/**
 * 导出车辆信息
 * POST /xm/vehicle/export
 */
export function exportVehicle(data: any) {
  return request.post("/vehicle/export", data);
}

/**
 * 获取车辆详情
 * GET /xm/vehicle/{vehicleId}
 */
export function getVehicleDetail(vehicleId: string) {
  return request.get(`/vehicle/${vehicleId}`);
}

/**
 * 创建车辆
 * POST /xm/vehicle
 */
export function createVehicle(data: any) {
  return request.post("/vehicle", data);
}

/**
 * 更新车辆
 * PUT /xm/vehicle
 */
export function updateVehicle(data: any) {
  return request.put("/vehicle", data);
}

/**
 * 删除车辆
 * DELETE /xm/vehicle/{vehicleId}
 */
export function deleteVehicle(vehicleId: string) {
  return request.delete(`/vehicle/${vehicleId}`);
}

// ==================== 员工管理相关 ====================

/**
 * 获取员工列表
 * GET /xm/user/list
 */
export function getUserList(params?: any) {
  return request.get("/user/list", { params });
}

/**
 * 获取员工详情
 * GET /xm/user/{userId}
 */
export function getUserDetail(userId: string) {
  return request.get(`/user/${userId}`);
}

/**
 * 获取员工列表（带角色权限信息）
 * GET /xm/user/listDetail
 */
export function getUserListDetail(params?: any) {
  return request.get("/user/listDetail", { params });
}

/**
 * 获取负责人范围员工列表
 * GET /xm/user/listMyDetail
 */
export function getMyUserListDetail(params?: any) {
  return request.get("/user/listMyDetail", { params });
}

// ==================== 异常管理相关 ====================

/**
 * 获取异常列表
 * GET /xm/exception/list
 */
export function getExceptionList(params?: any) {
  return request.get("/exception/list", { params });
}

/**
 * 导出异常记录
 * POST /xm/exception/export
 */
export function exportException(data: any) {
  return request.post("/exception/export", data);
}

/**
 * 获取异常详情
 * GET /xm/exception/{exceptionId}
 */
export function getExceptionDetail(exceptionId: string) {
  return request.get(`/exception/${exceptionId}`);
}

/**
 * 创建异常记录
 * POST /xm/exception
 */
export function createException(data: {
  exceptionId?: string;
  taskId: string;
  taskName: string;
  exceptionType: string;
  exceptionDetail: string;
  reporterName: string;
  reportTime?: string;
  status?: number | string;
  remark?: string;
}) {
  return request.post("/exception", data);
}

/**
 * 更新异常记录
 * PUT /xm/exception
 */
export function updateException(data: any) {
  return request.put("/exception", data);
}

/**
 * 删除异常记录
 * DELETE /xm/exception/{exceptionId}
 */
export function deleteException(exceptionId: string) {
  return request.delete(`/exception/${exceptionId}`);
}

/**
 * 处理异常（更新状态）
 * PUT /xm/exception/handle
 */
export function handleException(data: {
  exceptionId: string;
  status: number;
  handleRemark?: string;
}) {
  return request.put("/exception/handle", data);
}

// ==================== 资源管理相关 ====================

/**
 * 获取资源列表（人员/设备/车辆）
 * GET /xm/resource/list
 */
export function getResourceList(params?: any) {
  return request.get("/resource/list", { params });
}

/**
 * 获取资源详情
 * GET /xm/resource/{resourceId}
 */
export function getResourceDetail(resourceId: string) {
  return request.get(`/resource/${resourceId}`);
}

/**
 * 创建资源
 * POST /xm/resource
 */
export function createResource(data: any) {
  return request.post("/resource", data);
}

/**
 * 更新资源
 * PUT /xm/resource
 */
export function updateResource(data: any) {
  return request.put("/resource", data);
}

/**
 * 删除资源
 * DELETE /xm/resource/{resourceIds}
 */
export function deleteResource(resourceIds: string) {
  return request.delete(`/resource/${resourceIds}`);
}

/**
 * 获取资源分配记录列表
 * GET /xm/resource/allocation/list
 */
export function getResourceAllocationList(params?: any) {
  return request.get("/resource/allocation/list", { params });
}

/**
 * 创建资源分配记录
 * POST /xm/resource/allocation
 */
export function createResourceAllocation(data: any) {
  return request.post("/resource/allocation", data);
}

/**
 * 更新资源分配记录
 * PUT /xm/resource/allocation
 */
export function updateResourceAllocation(data: any) {
  return request.put("/resource/allocation", data);
}

/**
 * 删除资源分配记录
 * DELETE /xm/resource/allocation/{allocationIds}
 */
export function deleteResourceAllocation(allocationIds: string) {
  return request.delete(`/resource/allocation/${allocationIds}`);
}

// 默认导出对象
export default {
  // 采摘任务CRUD
  getHarvestingList,
  getHarvestingDetail,
  createHarvesting,
  updateHarvesting,
  deleteHarvesting,
  exportHarvesting,
  // 采摘计划
  getPlanList,
  getPlanDetail,
  createPlan,
  updatePlan,
  deletePlan,
  getPlanProgress,
  getPlanFull,
  exportPlan,
  // 班组和地块
  getLandPlotList,
  getLandPlotDetail,
  // 规划排班
  getPlanScheduleList,
  getPlanScheduleDetail,
  createPlanSchedule,
  updatePlanSchedule,
  deletePlanSchedule,
  deletePlanSchedulePost,
  // 任务进度记录
  getTaskProgressRecordList,
  getTaskProgressRecordDetail,
  createTaskProgressRecord,
  updateTaskProgressRecord,
  deleteTaskProgressRecord,
  // 日报
  getDailyReportList,
  getDailyReportDetail,
  createDailyReport,
  updateDailyReport,
  deleteDailyReport,
  reportDailyReport,
  sendDailyReport,
  // 员工-任务关系（资源分配）
  getUserRelationList,
  getUserRelationDetail,
  createUserRelation,
  updateUserRelation,
  deleteUserRelation,
  assignResourcesToTask,
  // 数据看板
  getDashboardKpi,
  getDashboardTrend,
  // 设备资源（无人机）
  getDeviceList,
  getDeviceDetail,
  createDevice,
  updateDevice,
  deleteDevice,
  getDroneStats,
  // 车辆资源
  getFactoryVehicleList,
  getPlantVehicleList,
  getVehicleList,
  exportVehicle,
  getVehicleDetail,
  createVehicle,
  updateVehicle,
  deleteVehicle,
  // 员工管理
  getUserList,
  getUserDetail,
  getUserListDetail,
  getMyUserListDetail,
  // 异常管理
  getExceptionList,
  exportException,
  getExceptionDetail,
  createException,
  updateException,
  deleteException,
  handleException,
  // 资源管理
  getResourceList,
  getResourceDetail,
  createResource,
  updateResource,
  deleteResource,
  getResourceAllocationList,
  createResourceAllocation,
  updateResourceAllocation,
  deleteResourceAllocation,
};
