// src/services/xm/partnerApi.ts
import request from "@/utils/request";
import { createCrudApi } from "./crudFactory";

const partnerCrud = createCrudApi({ prefix: "/partner" });
const partnerTaskCrud = createCrudApi({ prefix: "/partner/task" });

export const partnerApi = {
  // ===== 合作方信息 =====
  getPartnerList: partnerCrud.getList,
  getPartnerDetail: partnerCrud.getDetail,
  addPartner: partnerCrud.add,
  updatePartner: partnerCrud.update,
  deletePartner: partnerCrud.remove,
  exportPartner: partnerCrud.export,

  // ===== 合作方-任务分配与跟踪 =====
  getPartnerTaskList: partnerTaskCrud.getList,
  getPartnerTaskDetail: partnerTaskCrud.getDetail,
  assignTaskToPartner: (data: any) => request.post("/partner/task/assign", data),
  updatePartnerTask: partnerTaskCrud.update,
  deletePartnerTask: partnerTaskCrud.remove,
  exportPartnerTask: partnerTaskCrud.export,

  // ===== 合作方对账结算 =====
  getSettlementList: (params: any) => request.get("/partner/settlement/list", { params }),
  getSettlementDetail: (settlementId: string) => request.get(`/partner/settlement/${settlementId}`),
  generateSettlement: (data: any) => request.post("/partner/settlement/generate", data),
  updateSettlement: (data: any) => request.put("/partner/settlement", data),
  deleteSettlement: (settlementIds: string | string[]) =>
    request.delete(`/partner/settlement/${Array.isArray(settlementIds) ? settlementIds.join(",") : settlementIds}`),
  confirmSettlement: (settlementId: string) => request.post("/partner/settlement/confirm", { settlementId }),
  paySettlement: (settlementId: string) => request.post("/partner/settlement/pay", { settlementId }),
  invoiceSettlement: (settlementId: string, invoiceNo: string) => request.post("/partner/settlement/invoice", { settlementId, invoiceNo }),
  exportSettlement: (data: any) => request.post("/partner/settlement/export", data),
};

export default partnerApi;
