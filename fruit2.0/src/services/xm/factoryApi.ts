// src/services/xm/factoryApi.ts
import request from "@/utils/request";
import { createCrudApi } from "./crudFactory";

const pickCrud = createCrudApi({ prefix: "/pick", exportConfig: { responseType: "blob" } });
const taskCrud = createCrudApi({ prefix: "/task" });

/**
 * 采摘规划 + 任务分配 核心接口封装
 */
export const factoryApi = {
  // ===== 1. 采摘规划模块 =====
  getPickPlanList: pickCrud.getList,
  getPickPlanDetail: pickCrud.getDetail,
  addPickPlan: pickCrud.add,
  updatePickPlan: pickCrud.update,
  deletePickPlan: pickCrud.remove,
  exportPickPlan: pickCrud.export,
  confirmPickPlan: (planId: string) => request.put(`/pick/confirm/${planId}`),

  // ===== 2. 任务分配模块 =====
  getTaskList: taskCrud.getList,
  getTaskDetail: taskCrud.getDetail,
  addTask: taskCrud.add,
  updateTask: taskCrud.update,
  deleteTask: taskCrud.remove,
  assignTask: (data: { taskId: string; userId: string; assignTime: string }) =>
    request.put("/task/assign", data),
  completeTask: (taskId: string) => request.put(`/task/complete/${taskId}`),
};
