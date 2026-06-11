// src/services/xm/financeApi.ts
import request from "@/utils/request";
import { createCrudApi } from "./crudFactory";

const ledgerCrud = createCrudApi({ prefix: "/finance/ledger" });
const salaryConfigCrud = createCrudApi({ prefix: "/config" });

// 财务接口封装
export const financeApi = {
  // ===== 财务台账 =====
  getLedgerList: ledgerCrud.getList,
  getLedgerDetail: ledgerCrud.getDetail,
  addLedger: ledgerCrud.add,
  updateLedger: ledgerCrud.update,
  deleteLedger: ledgerCrud.remove,
  exportLedger: ledgerCrud.export,
  getLedgerSummary: (params: any) => request.get("/finance/ledger/summary", { params }),
  exportLedgerSummary: (params: any) => request.post("/finance/ledger/summary/export", params),
  getFinanceReport: (params: any) => request.get("/finance/report", { params }),

  // ===== 薪资配置 =====
  getSalaryConfigList: salaryConfigCrud.getList,
  getSalaryConfigDetail: salaryConfigCrud.getDetail,
  addSalaryConfig: salaryConfigCrud.add,
  updateSalaryConfig: salaryConfigCrud.update,
  deleteSalaryConfig: salaryConfigCrud.remove,
  exportSalaryConfig: salaryConfigCrud.export,

  // ===== 合作方对账结算 =====
  getSettlementList: (params: any) => request.get("/partner/settlement/list", { params }),
  getSettlementDetail: (settlementId: string) => request.get(`/partner/settlement/${settlementId}`),
  generateSettlement: (params: any) => request.get("/partner/settlement/generate", { params }),
  confirmSettlement: (data: any) => request.post("/partner/settlement/confirm", data),
  paySettlement: (data: any) => request.post("/partner/settlement/pay", data),
  invoiceSettlement: (data: any) => request.post("/partner/settlement/invoice", data),

  // ===== 财务分析 =====
  getFinancialLedgerList: (params: any) => request.get("/finance/ledger/list", { params }),
  getFinancialTrend: (params: any) => request.get("/finance/analysis/trend", { params }),
  getDepartmentProfit: (params: any) => request.get("/finance/analysis/department-profit", { params }),
  getProductProfit: (params: any) => request.get("/finance/analysis/product-profit", { params }),
  getFinancialHealthScore: () => request.get("/finance/analysis/health-score"),
  getFinancialAlerts: () => request.get("/finance/analysis/alerts"),
  getFinancialHeatmap: () => request.get("/finance/analysis/heatmap"),
  getCashFlowWaterfall: () => request.get("/finance/analysis/cashflow-waterfall"),
  getFinancialForecast: (params: any) => request.get("/finance/analysis/forecast", { params }),
  getCashFlowCalendar: (params: any) => request.get("/finance/analysis/cashflow-calendar", { params }),
};

export default financeApi;
