// src/services/xm/harvestingApi.ts
import request from "@/utils/request";
import { HarvestingTask } from "@/types/harvesting";
import { createCrudApi } from "./crudFactory";

// ==================== CRUD via factory ====================

const harvestingCrud = createCrudApi({ prefix: "/harvesting" });
const planCrud = createCrudApi({ prefix: "/plan" });
const landPlotCrud = createCrudApi({ prefix: "/land_plot" });
const planScheduleCrud = createCrudApi({ prefix: "/plan_schedule" });
const taskProgressRecordCrud = createCrudApi({ prefix: "/task_progress_record" });
const reportCrud = createCrudApi({ prefix: "/report" });
const userRelationCrud = createCrudApi({ prefix: "/user_relation" });
const deviceCrud = createCrudApi({ prefix: "/device" });
const vehicleCrud = createCrudApi({ prefix: "/vehicle" });
const exceptionCrud = createCrudApi({ prefix: "/exception" });
const resourceCrud = createCrudApi({ prefix: "/resource" });

// ==================== 采摘任务CRUD ====================

export const getHarvestingList = harvestingCrud.getList;
export const getHarvestingDetail = harvestingCrud.getDetail;

export function createHarvesting(data: HarvestingTask) {
  return request.post("/harvesting", data);
}

export function updateHarvesting(data: Partial<HarvestingTask>) {
  return request.put("/harvesting", data);
}

export const deleteHarvesting = (taskIds: string) =>
  request.delete(`/harvesting/${taskIds}`);

export const exportHarvesting = harvestingCrud.export;

// ==================== 采摘计划相关 ====================

export const getPlanList = planCrud.getList;
export const getPlanDetail = planCrud.getDetail;
export const updatePlan = planCrud.update;
export const deletePlan = (planIds: string) => request.delete(`/plan/${planIds}`);

export function getPlanProgress(planId: string) {
  return request.get(`/plan/progress/${planId}`);
}

export function getPlanFull(planId: string) {
  return request.get(`/plan/full/${planId}`);
}

export const createPlan = planCrud.add;
export const exportPlan = planCrud.export;

// ==================== 班组和地块相关 ====================

export const getLandPlotList = landPlotCrud.getList;
export const getLandPlotDetail = landPlotCrud.getDetail;

// ==================== 规划排班相关 ====================

export const getPlanScheduleList = planScheduleCrud.getList;
export const getPlanScheduleDetail = planScheduleCrud.getDetail;
export const createPlanSchedule = planScheduleCrud.add;
export const updatePlanSchedule = planScheduleCrud.update;

export function deletePlanSchedule(scheduleIds: string) {
  return request.delete(`/plan_schedule/${scheduleIds}`);
}

export function deletePlanSchedulePost(scheduleIds: string) {
  return request.post("/plan_schedule/delete", { scheduleIds });
}

// ==================== 任务进度记录相关 ====================

export const getTaskProgressRecordList = taskProgressRecordCrud.getList;
export const getTaskProgressRecordDetail = taskProgressRecordCrud.getDetail;
export const createTaskProgressRecord = taskProgressRecordCrud.add;
export const updateTaskProgressRecord = taskProgressRecordCrud.update;

export function deleteTaskProgressRecord(recordIds: string) {
  return request.delete(`/task_progress_record/${recordIds}`);
}

// ==================== 日报相关 ====================

export const getDailyReportList = reportCrud.getList;
export const getDailyReportDetail = reportCrud.getDetail;
export const createDailyReport = reportCrud.add;
export const updateDailyReport = reportCrud.update;

export function deleteDailyReport(reportIds: string) {
  return request.delete(`/report/${reportIds}`);
}

export function reportDailyReport(data: any) {
  return request.post("/report/export", data, { responseType: 'blob' });
}

export function sendDailyReport(data: any) {
  return request.post("/report/send", data);
}

// ==================== 员工-任务关系相关 ====================

export const getUserRelationList = userRelationCrud.getList;
export const getUserRelationDetail = userRelationCrud.getDetail;
export const createUserRelation = userRelationCrud.add;
export const updateUserRelation = userRelationCrud.update;

export function deleteUserRelation(ids: string) {
  return request.delete(`/user_relation/${ids}`);
}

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

// ==================== 数据看板相关 ====================

export function getDashboardKpi(params?: any) {
  return request.get("/dashboard/kpi", { params });
}

export function getDashboardTrend(params?: any) {
  return request.get("/dashboard/trend", { params });
}

// ==================== 设备资源相关 ====================

export const getDeviceList = deviceCrud.getList;
export const getDeviceDetail = deviceCrud.getDetail;
export const createDevice = deviceCrud.add;
export const updateDevice = deviceCrud.update;

export function deleteDevice(droneIds: string) {
  return request.delete(`/device/${droneIds}`);
}

// ==================== 车辆资源相关 ====================

export function getFactoryVehicleList(params?: any) {
  return request.get("/factory/list", { params });
}

export function getPlantVehicleList(params?: any) {
  return request.get("/plant/list", { params });
}

export const getVehicleList = vehicleCrud.getList;
export const exportVehicle = vehicleCrud.export;
export const getVehicleDetail = vehicleCrud.getDetail;
export const createVehicle = vehicleCrud.add;
export const updateVehicle = vehicleCrud.update;

export function deleteVehicle(vehicleId: string) {
  return request.delete(`/vehicle/${vehicleId}`);
}

// ==================== 员工管理相关 ====================

export function getUserList(params?: any) {
  return request.get("/user/list", { params });
}

export function getUserDetail(userId: string) {
  return request.get(`/user/${userId}`);
}

export function getUserListDetail(params?: any) {
  return request.get("/user/listDetail", { params });
}

export function getMyUserListDetail(params?: any) {
  return request.get("/user/listMyDetail", { params });
}

// ==================== 异常管理相关 ====================

export const getExceptionList = exceptionCrud.getList;
export const exportException = exceptionCrud.export;
export const getExceptionDetail = exceptionCrud.getDetail;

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

export const updateException = exceptionCrud.update;

export function deleteException(exceptionId: string) {
  return request.delete(`/exception/${exceptionId}`);
}

export function handleException(data: {
  exceptionId: string;
  status: number;
  handleRemark?: string;
}) {
  return request.put("/exception/handle", data);
}

// ==================== 资源管理相关 ====================

export const getResourceList = resourceCrud.getList;
export const getResourceDetail = resourceCrud.getDetail;
export const createResource = resourceCrud.add;
export const updateResource = resourceCrud.update;

export function deleteResource(resourceIds: string) {
  return request.delete(`/resource/${resourceIds}`);
}

export function getResourceAllocationList(params?: any) {
  return request.get("/resource/allocation/list", { params });
}

export function createResourceAllocation(data: any) {
  return request.post("/resource/allocation", data);
}

export function updateResourceAllocation(data: any) {
  return request.put("/resource/allocation", data);
}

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
