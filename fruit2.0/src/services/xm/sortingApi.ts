import request from "@/utils/request";
import { createCrudApi } from "./crudFactory";

const blobConfig = { responseType: 'blob' as const };

const gradeCrud = createCrudApi({ prefix: "/sorting/grade" });
const sortingTaskCrud = createCrudApi({ prefix: "/sorting/task", exportConfig: blobConfig });
const resultCrud = createCrudApi({ prefix: "/sorting/result", exportConfig: blobConfig });
const reviewCrud = createCrudApi({ prefix: "/sorting/review", exportConfig: blobConfig });
const roughCrud = createCrudApi({ prefix: "/rough", exportConfig: blobConfig });

export const sortingApi = {
  // ===== 等级配置 =====
  getGradeList: gradeCrud.getList,
  getGradeDetail: gradeCrud.getDetail,
  addGrade: gradeCrud.add,
  updateGrade: gradeCrud.update,
  deleteGrade: gradeCrud.remove,
  exportGrade: gradeCrud.export,

  // ===== 分果任务 =====
  getTaskList: sortingTaskCrud.getList,
  getTaskDetail: sortingTaskCrud.getDetail,
  getFullDetail: (taskId: string) => request.get(`/sorting/full/${taskId}`),
  addTask: sortingTaskCrud.add,
  updateTask: sortingTaskCrud.update,
  deleteTask: sortingTaskCrud.remove,
  exportTask: sortingTaskCrud.export,
  assignTask: (data: any) => request.put("/sorting/task/assign", data),

  // ===== 分果结果 =====
  getResultList: resultCrud.getList,
  getResultDetail: resultCrud.getDetail,
  addResult: resultCrud.add,
  updateResult: resultCrud.update,
  deleteResult: resultCrud.remove,
  exportResult: resultCrud.export,

  // ===== 质检复核 =====
  getReviewList: reviewCrud.getList,
  getReviewDetail: reviewCrud.getDetail,
  addReview: reviewCrud.add,
  updateReview: reviewCrud.update,
  deleteReview: reviewCrud.remove,
  exportReview: reviewCrud.export,

  // ===== 粗分 =====
  getRoughList: roughCrud.getList,
  getRoughDetail: roughCrud.getDetail,
  getRoughSummary: (taskId: string) => request.get(`/rough/summary/${taskId}`),
  addRough: roughCrud.add,
  updateRough: roughCrud.update,
  deleteRough: roughCrud.remove,
  exportRough: roughCrud.export,
};

export default sortingApi;
