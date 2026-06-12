// src/services/xm/taskApi.ts
import request from "@/utils/request";
import { createCrudApi } from "./crudFactory";

const taskCrud = createCrudApi({ prefix: "/task" });
const packingCrud = createCrudApi({ prefix: "/packing" });
const planCrud = createCrudApi({ prefix: "/plan" });

// 任务流接口封装
export const taskApi = {
  // ===== 任务主 =====
  getTaskList: taskCrud.getList,
  getTaskDetail: taskCrud.getDetail,
  addTask: taskCrud.add,
  updateTask: taskCrud.update,
  deleteTask: taskCrud.remove,
  exportTask: taskCrud.export,

  // ===== 打包任务 =====
  getPackingList: packingCrud.getList,
  getPackingDetail: packingCrud.getDetail,
  addPacking: packingCrud.add,
  updatePacking: packingCrud.update,
  deletePacking: packingCrud.remove,
  exportPacking: packingCrud.export,

  // ===== 采摘计划 =====
  getPlanList: planCrud.getList,
  getPlanDetail: planCrud.getDetail,
  getPlanProgress: (planId: string) => request.get(`/plan/progress/${planId}`),
  addPlan: planCrud.add,
  updatePlan: planCrud.update,
  deletePlan: planCrud.remove,
  exportPlan: planCrud.export,
};

export default taskApi;
