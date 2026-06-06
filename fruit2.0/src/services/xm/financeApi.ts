// src/services/xm/financeApi.ts
import request from "@/utils/request";

// 财务接口封装
export const financeApi = {
  // ===== 财务台账 =====
  // 分页查询财务台账列表
  getLedgerList: (params: any) => request.get("/finance/ledger/list", { params }),
  // 获取财务台账详情
  getLedgerDetail: (entryId: string) => request.get(`/finance/ledger/${entryId}`),
  // 新增财务台账
  addLedger: (data: any) => request.post("/finance/ledger", data),
  // 修改财务台账
  updateLedger: (data: any) => request.put("/finance/ledger", data),
  // 删除财务台账
  deleteLedger: (entryIds: string | string[]) =>
    request.delete(`/finance/ledger/${Array.isArray(entryIds) ? entryIds.join(",") : entryIds}`),
  // 导出财务台账
  exportLedger: (data: any) => request.post("/finance/ledger/export", data),
  // 获取月度盈亏汇总
  getLedgerSummary: (params: any) => request.get("/finance/ledger/summary", { params }),
  // 导出月度盈亏汇总
  exportLedgerSummary: (params: any) => request.post("/finance/ledger/summary/export", params),
  // 获取财务报表
  // 前端字段映射: 
  //   revenue -> 收入总额 (SUM(CASE WHEN entry_type='INCOME' THEN amount ELSE 0 END))
  //   costOfSales -> 销售成本 (SUM(CASE WHEN category='销售成本' THEN amount ELSE 0 END))
  //   grossProfit -> 毛利润 (revenue - costOfSales)
  //   operatingExpenses -> 运营费用 (SUM(CASE WHEN entry_type='EXPENSE' AND category!='销售成本' THEN amount ELSE 0 END))
  //   netProfit -> 净利润 (grossProfit - operatingExpenses)
  //   incomeDetails/expenseDetails -> 收支明细 (biz_date->date, remark->description)
  getFinanceReport: (params: any) => request.get("/finance/report", { params }),

  // ===== 薪资配置 =====
  // 分页查询薪资配置列表
  getSalaryConfigList: (params: any) => request.get("/config/list", { params }),
  // 获取薪资配置详情
  getSalaryConfigDetail: (configId: string) => request.get(`/config/${configId}`),
  // 新增薪资配置
  addSalaryConfig: (data: any) => request.post("/config", data),
  // 修改薪资配置
  updateSalaryConfig: (data: any) => request.put("/config", data),
  // 删除薪资配置
  deleteSalaryConfig: (configIds: string | string[]) =>
    request.delete(`/config/${Array.isArray(configIds) ? configIds.join(",") : configIds}`),
  // 导出薪资配置
  exportSalaryConfig: (data: any) => request.post("/config/export", data),

  // ===== 合作方对账结算 =====
  // 获取结算记录列表
  getSettlementList: (params: any) => request.get("/partner/settlement/list", { params }),
  // 获取结算详情
  getSettlementDetail: (settlementId: string) => request.get(`/partner/settlement/${settlementId}`),
  // 生成对账单
  generateSettlement: (params: any) => request.get("/partner/settlement/generate", { params }),
  // 确认对账单
  confirmSettlement: (data: any) => request.post("/partner/settlement/confirm", data),
  // 支付对账单
  paySettlement: (data: any) => request.post("/partner/settlement/pay", data),
  // 开具发票
  invoiceSettlement: (data: any) => request.post("/partner/settlement/invoice", data),

  // ===== 财务分析 =====
  // 获取财务台账列表（按类型）
  getFinancialLedgerList: (params: any) => request.get("/finance/ledger/list", { params }),
  // 获取财务趋势数据
  // 前端字段映射: biz_date -> date, total_income -> income, total_expense -> expense
  getFinancialTrend: (params: any) => request.get("/finance/analysis/trend", { params }),
  // 获取部门盈亏数据
  // 前端字段映射: department_name -> department, total_income -> income, total_expense -> expense
  getDepartmentProfit: (params: any) => request.get("/finance/analysis/department-profit", { params }),
  // 获取产品盈利数据
  // 前端字段映射: product_name -> product, total_income -> income, total_cost -> cost
  getProductProfit: (params: any) => request.get("/finance/analysis/product-profit", { params }),
  // 获取财务健康评分
  // 返回: score, level, indicators(profitability, liquidity, solvency, efficiency)
  getFinancialHealthScore: () => request.get("/finance/analysis/health-score"),
  // 获取财务预警
  // 前端字段映射: alert_type -> type, alert_level -> level, alert_message -> message, alert_date -> date
  getFinancialAlerts: () => request.get("/finance/analysis/alerts"),
  // 获取财务热力图数据
  getFinancialHeatmap: () => request.get("/finance/analysis/heatmap"),
  // 获取现金流瀑布图数据
  getCashFlowWaterfall: () => request.get("/finance/analysis/cashflow-waterfall"),
  // 获取财务预测数据
  // 前端字段映射: forecast_date -> date, predicted_income -> predictedIncome, predicted_expense -> predictedExpense
  getFinancialForecast: (params: any) => request.get("/finance/analysis/forecast", { params }),
  // 获取现金流日历数据
  getCashFlowCalendar: (params: any) => request.get("/finance/analysis/cashflow-calendar", { params }),
};

export default financeApi;
