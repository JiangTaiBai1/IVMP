import request from "@/utils/request";

export interface BoxHandoverScanRequest {
  boxCode: string;
  transportTaskId?: string;
  fromUserId?: string;
  toUserId?: string;
  scanType?: string;
  scanTime?: string;
  location?: string;
  scanUserId?: string;
}

export interface HandoverConfirmRequest {
  handoverId: string;
  receiverId: string;
  receiverName: string;
  version: number;
}

export interface HandoverExceptionRequest {
  handoverId: string;
  remark: string;
  version: number;
}

export const handoverApi = {
  // 查询交接列表
  getHandoverList: (params: any) => request.get("/scan/handover/list", { params }),

  // 获取交接详情
  getHandoverDetail: (handoverId: string) => request.get(`/scan/handover/${handoverId}`),

  // 扫码交接
  scanHandover: (data: BoxHandoverScanRequest) =>
    request.post("/xm/handover/scan/handover", { data }),

  // 确认接收（带版本号）
  confirmReceipt: (data: HandoverConfirmRequest) =>
    request.post("/scan/handover/confirm", { data }),

  // 标记异常（带版本号）
  markException: (data: HandoverExceptionRequest) =>
    request.post("/scan/handover/exception", { data }),

  // 按任务分配ID查询
  getHandoverByAllocation: (allocationId: string) =>
    request.get(`/scan/handover/task/${allocationId}`),

  // 按扫码码值查询
  getHandoverByScanCode: (scanCode: string) =>
    request.get(`/scan/handover/scanCode/${scanCode}`),

  // 统计数据
  getStatistics: (startDate: string, endDate: string) =>
    request.get("/scan/handover/statistics", { params: { startDate, endDate } }),
};

export default handoverApi;
