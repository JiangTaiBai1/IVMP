// src/services/xm/logApi.ts
import request from "@/utils/request";

// 生成唯一ID
const generateId = () => {
  return 'LOG' + Date.now() + Math.random().toString(36).substr(2, 9).toUpperCase();
};

// 操作日志接口封装
export const logApi = {
  // 新增操作日志
  addOperationLog: (data: any) => request.post("/log", {
    ...data,
    logId: data.logId || generateId()
  }),
  // 分页查询操作日志列表
  getOperationLogList: (params: any) => request.get("/log/list", { params }),
  // 获取操作日志详情
  getOperationLogDetail: (logId: string) => request.get(`/log/${logId}`),
};

export default logApi;