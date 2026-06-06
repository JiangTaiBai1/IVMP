// src/services/xm/partnerApi.ts
// 合作方管理 API 封装
import request from "@/utils/request";

export const partnerApi = {
  // ===== 合作方信息 =====
  // 分页查询合作方列表
  getPartnerList: (params: any) => request.get("/partner/list", { params }),
  // 获取合作方详情
  getPartnerDetail: (partnerId: string) => request.get(`/partner/${partnerId}`),
  // 新增合作方
  addPartner: (data: any) => request.post("/partner", data),
  // 修改合作方
  updatePartner: (data: any) => request.put("/partner", data),
  // 删除合作方
  deletePartner: (partnerIds: string | string[]) =>
    request.delete(`/partner/${Array.isArray(partnerIds) ? partnerIds.join(",") : partnerIds}`),
  // 导出合作方
  exportPartner: (data: any) => request.post("/partner/export", data),

  // ===== 合作方-任务分配与跟踪 =====
  // 分页查询合作方任务列表
  getPartnerTaskList: (params: any) => request.get("/partner/task/list", { params }),
  // 获取合作方任务详情
  getPartnerTaskDetail: (id: string) => request.get(`/partner/task/${id}`),
  // 分配任务给合作方
  assignTaskToPartner: (data: any) => request.post("/partner/task/assign", data),
  // 修改合作方任务
  updatePartnerTask: (data: any) => request.put("/partner/task", data),
  // 删除合作方任务
  deletePartnerTask: (ids: string | string[]) =>
    request.delete(`/partner/task/${Array.isArray(ids) ? ids.join(",") : ids}`),
  // 导出合作方任务
  exportPartnerTask: (data: any) => request.post("/partner/task/export", data),

  // ===== 合作方对账结算 =====
  // 分页查询结算列表
  getSettlementList: (params: any) => request.get("/partner/settlement/list", { params }),
  // 获取结算详情
  getSettlementDetail: (settlementId: string) => request.get(`/partner/settlement/${settlementId}`),
  // 生成账单
  generateSettlement: (data: any) => request.post("/partner/settlement/generate", data),
  // 修改结算
  updateSettlement: (data: any) => request.put("/partner/settlement", data),
  // 删除结算
  deleteSettlement: (settlementIds: string | string[]) =>
    request.delete(`/partner/settlement/${Array.isArray(settlementIds) ? settlementIds.join(",") : settlementIds}`),
  // 确认结算
  confirmSettlement: (settlementId: string) => request.post("/partner/settlement/confirm", { settlementId }),
  // 付款
  paySettlement: (settlementId: string) => request.post("/partner/settlement/pay", { settlementId }),
  // 开票
  invoiceSettlement: (settlementId: string, invoiceNo: string) => request.post("/partner/settlement/invoice", { settlementId, invoiceNo }),
  // 导出结算
  exportSettlement: (data: any) => request.post("/partner/settlement/export", data),
};

export default partnerApi;