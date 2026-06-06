// src/services/xm/taskApi.ts
import request from "@/utils/request";

// 任务流接口封装
export const taskApi = {
  // ===== 任务主 =====
  // 分页查询任务列表
  getTaskList: (params: any) => request.get("/task/list", { params }),
  // 获取任务详情
  getTaskDetail: (taskId: string) => request.get(`/task/${taskId}`),
  // 新增任务
  addTask: (data: any) => request.post("/task", data),
  // 修改任务
  updateTask: (data: any) => request.put("/task", data),
  // 删除任务
  deleteTask: (taskIds: string | string[]) =>
    request.delete(`/task/${Array.isArray(taskIds) ? taskIds.join(",") : taskIds}`),
  // 导出任务
  exportTask: (data: any) => request.post("/task/export", data),

  // ===== 打包任务 =====
  // 分页查询打包任务列表
  getPackingList: (params: any) => request.get("/packing/list", { params }),
  // 获取打包任务详情
  getPackingDetail: (packingId: string) => request.get(`/packing/${packingId}`),
  // 新增打包任务
  addPacking: (data: any) => request.post("/packing", data),
  // 修改打包任务
  updatePacking: (data: any) => request.put("/packing", data),
  // 删除打包任务
  deletePacking: (packingIds: string | string[]) =>
    request.delete(`/packing/${Array.isArray(packingIds) ? packingIds.join(",") : packingIds}`),
  // 导出打包任务
  exportPacking: (data: any) => request.post("/packing/export", data),

  // ===== 采摘计划 =====
  // 分页查询采摘计划列表
  getPlanList: (params: any) => request.get("/plan/list", { params }),
  // 获取采摘计划详情
  getPlanDetail: (planId: string) => request.get(`/plan/${planId}`),
  // 获取采摘计划进度
  getPlanProgress: (planId: string) => request.get(`/plan/progress/${planId}`),
  // 新增采摘计划
  addPlan: (data: any) => request.post("/plan", data),
  // 修改采摘计划
  updatePlan: (data: any) => request.put("/plan", data),
  // 删除采摘计划
  deletePlan: (planIds: string | string[]) =>
    request.delete(`/plan/${Array.isArray(planIds) ? planIds.join(",") : planIds}`),
  // 导出采摘计划
  exportPlan: (data: any) => request.post("/plan/export", data),
};

export default taskApi;
