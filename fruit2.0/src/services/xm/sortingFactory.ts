import request from "@/utils/request";
import { createCrudApi } from "./crudFactory";

const sortingTaskCrud = createCrudApi({ prefix: "/sorting/task" });
const sortingResultCrud = createCrudApi({ prefix: "/sorting/result" });
const roughCrud = createCrudApi({ prefix: "/rough" });

/**
 * 分果厂管理模块API服务
 * 包含分果任务管理、合作方任务分配、分果结果上报、粗分任务、质检复核、合作方对账结算等功能
 */
export const sortingFactoryApi = {
  // ============ 分果任务管理 ============
  getSortingTaskList: sortingTaskCrud.getList,
  createSortingTask: sortingTaskCrud.add,
  assignSortingTask: (data: any) => request.put("/sorting/task/assign", data),
  updateSortingTask: sortingTaskCrud.update,
  deleteSortingTask: (taskIds: string) => request.delete(`/sorting/task/${taskIds}`),

  // ============ 合作方任务分配 ============
  getPartnerTaskList: (params: any) => request.get("/partner/task/list", { params }),
  assignPartnerTask: (data: any) => request.post("/partner/task/assign", data),
  updatePartnerTask: (data: any) => request.put("/partner/task", data),
  cancelPartnerTask: (ids: string) => request.delete(`/partner/task/${ids}`),

  // ============ 分果结果上报 ============
  getSortingResultList: sortingResultCrud.getList,
  createSortingResult: sortingResultCrud.add,
  updateSortingResult: sortingResultCrud.update,
  deleteSortingResult: (ids: string) => request.delete(`/sorting/result/${ids}`),

  // ============ 粗分任务 (机器操作员) ============
  getRoughList: roughCrud.getList,
  createRough: roughCrud.add,
  getRoughSummary: (taskId: string) => request.get(`/rough/summary/${taskId}`),

  // ============ 质检复核 ============
  getReviewList: (params: any) => request.get("/sorting/review/list", { params }),
  createReview: (data: any) => request.post("/sorting/review", data),
  updateReview: (data: any) => request.put("/sorting/review", data),

  // ============ 合作方对账结算 ============
  getSettlementList: (params: any) => request.get("/partner/settlement/list", { params }),
  generateSettlement: (data: any) => request.post("/partner/settlement/generate", data),
  confirmSettlement: (data: any) => request.post("/partner/settlement/confirm", data),
  paySettlement: (data: any) => request.post("/partner/settlement/pay", data),

  // ============ 其他 ============
  confirmSortingTask: (data: any) => request.post("/sorting/task/confirm-complete", data),
  getSortingFullView: (taskId: string) => request.get(`/sorting/full/${taskId}`),
};
