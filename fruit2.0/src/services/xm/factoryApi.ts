// src/services/xm/factoryApi.ts
import request from "@/utils/request";

/**
 * 采摘规划 + 任务分配 核心接口封装
 * 基础路径：/pick(采摘规划)/task(任务分配)
 */
export const factoryApi = {
  // ===== 1. 采摘规划模块 =====
  // 分页查询采摘规划列表
  getPickPlanList: (params: any) => request.get("/pick/list", { params }),
  // 获取采摘规划详情
  getPickPlanDetail: (planId: string) => request.get(`/pick/${planId}`),
  // 新增采摘规划
  addPickPlan: (data: any) => request.post("/pick", data),
  // 修改采摘规划
  updatePickPlan: (data: any) => request.put("/pick", data),
  // 删除采摘规划（支持批量）
  deletePickPlan: (planIds: string | string[]) =>
    request.delete(
      `/pick/${Array.isArray(planIds) ? planIds.join(",") : planIds}`,
    ),
  // 导出采摘规划
  exportPickPlan: (params: any) =>
    request.post("/pick/export", params, { responseType: "blob" }),
  // 确认采摘规划（更改状态）
  confirmPickPlan: (planId: string) =>
    request.put(`/pick/confirm/${planId}`),

  // ===== 2. 任务分配模块 =====
  // 分页查询任务分配列表
  getTaskList: (params: any) => request.get("/task/list", { params }),
  // 获取任务分配详情
  getTaskDetail: (taskId: string) => request.get(`/task/${taskId}`),
  // 新增任务分配
  addTask: (data: any) => request.post("/task", data),
  // 修改任务分配
  updateTask: (data: any) => request.put("/task", data),
  // 删除任务分配（支持批量）
  deleteTask: (taskIds: string | string[]) =>
    request.delete(
      `/task/${Array.isArray(taskIds) ? taskIds.join(",") : taskIds}`,
    ),
  // 分配任务给员工
  assignTask: (data: { taskId: string; userId: string; assignTime: string }) =>
    request.put("/task/assign", data),
  // 完成任务
  completeTask: (taskId: string) => request.put(`/task/complete/${taskId}`),
};
