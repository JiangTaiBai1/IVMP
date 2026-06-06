import request from "@/utils/request";

export const sortingApi = {
  getGradeList: (params: any) => request.get("/sorting/grade/list", { params }),
  getGradeDetail: (gradeId: string) => request.get(`/sorting/grade/${gradeId}`),
  addGrade: (data: any) => request.post("/sorting/grade", data),
  updateGrade: (data: any) => request.put("/sorting/grade", data),
  deleteGrade: (gradeIds: string | string[]) =>
    request.delete(`/sorting/grade/${Array.isArray(gradeIds) ? gradeIds.join(",") : gradeIds}`),
  exportGrade: (data: any) => request.post("/sorting/grade/export", data),

  getTaskList: (params: any) => request.get("/sorting/task/list", { params }),
  getTaskDetail: (taskId: string) => request.get(`/sorting/task/${taskId}`),
  getFullDetail: (taskId: string) => request.get(`/sorting/full/${taskId}`),
  addTask: (data: any) => request.post("/sorting/task", data),
  updateTask: (data: any) => request.put("/sorting/task", data),
  deleteTask: (taskIds: string | string[]) =>
    request.delete(`/sorting/task/${Array.isArray(taskIds) ? taskIds.join(",") : taskIds}`),
  exportTask: (data: any) => request.post("/sorting/task/export", data, { responseType: 'blob' }),

  assignTask: (data: any) => request.put("/sorting/task/assign", data),

  getResultList: (params: any) => request.get("/sorting/result/list", { params }),
  getResultDetail: (resultId: string) => request.get(`/sorting/result/${resultId}`),
  addResult: (data: any) => request.post("/sorting/result", data),
  updateResult: (data: any) => request.put("/sorting/result", data),
  deleteResult: (resultIds: string | string[]) =>
    request.delete(`/sorting/result/${Array.isArray(resultIds) ? resultIds.join(",") : resultIds}`),
  exportResult: (data: any) => request.post("/sorting/result/export", data, { responseType: 'blob' }),

  getReviewList: (params: any) => request.get("/sorting/review/list", { params }),
  getReviewDetail: (reviewId: string) => request.get(`/sorting/review/${reviewId}`),
  addReview: (data: any) => request.post("/sorting/review", data),
  updateReview: (data: any) => request.put("/sorting/review", data),
  deleteReview: (reviewIds: string | string[]) =>
    request.delete(`/sorting/review/${Array.isArray(reviewIds) ? reviewIds.join(",") : reviewIds}`),
  exportReview: (data: any) => request.post("/sorting/review/export", data, { responseType: 'blob' }),

  getRoughList: (params: any) => request.get("/rough/list", { params }),
  getRoughDetail: (roughId: string) => request.get(`/rough/${roughId}`),
  getRoughSummary: (taskId: string) => request.get(`/rough/summary/${taskId}`),
  addRough: (data: any) => request.post("/rough", data),
  updateRough: (data: any) => request.put("/rough", data),
  deleteRough: (roughIds: string | string[]) =>
    request.delete(`/rough/${Array.isArray(roughIds) ? roughIds.join(",") : roughIds}`),
  exportRough: (data: any) => request.post("/rough/export", data, { responseType: 'blob' }),
};

export default sortingApi;