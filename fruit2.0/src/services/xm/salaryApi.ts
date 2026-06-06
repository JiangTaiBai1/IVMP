// src/services/xm/salaryApi.ts
import request from "@/utils/request";

// 薪资接口封装
export const salaryApi = {
  // ===== 薪资配置 =====
  // 分页查询薪资配置列表
  getConfigList: (params: any) => request.get("/config/list", { params }),
  // 获取薪资配置详情
  getConfigDetail: (configId: string) => request.get(`/config/${configId}`),
  // 新增薪资配置
  addConfig: (data: any) => request.post("/config", data),
  // 修改薪资配置
  updateConfig: (data: any) => request.put("/config", data),
  // 删除薪资配置
  deleteConfig: (configIds: string | string[]) =>
    request.delete(`/config/${Array.isArray(configIds) ? configIds.join(",") : configIds}`),
  // 导出薪资配置
  exportConfig: (data: any) => request.post("/config/export", data),

  // ===== 薪资配置-任务关联 =====
  // 分页查询薪资配置-任务关联列表
  getSalaryRelationList: (params: any) => request.get("/salary_relation/list", { params }),
  // 获取薪资配置-任务关联详情
  getSalaryRelationDetail: (id: string) => request.get(`/salary_relation/${id}`),
  // 新增薪资配置-任务关联
  addSalaryRelation: (data: any) => request.post("/salary_relation", data),
  // 修改薪资配置-任务关联
  updateSalaryRelation: (data: any) => request.put("/salary_relation", data),
  // 删除薪资配置-任务关联
  deleteSalaryRelation: (ids: string | string[]) =>
    request.delete(`/salary_relation/${Array.isArray(ids) ? ids.join(",") : ids}`),
  // 导出薪资配置-任务关联
  exportSalaryRelation: (data: any) => request.post("/salary_relation/export", data),

  // ===== 薪资记录 =====
  // 分页查询薪资记录列表
  getSalaryRecordList: (params: any) => request.get("/salary_record/list", { params }),
  // 获取薪资记录详情
  getSalaryRecordDetail: (salaryId: string) => request.get(`/salary_record/${salaryId}`),
  // 新增薪资记录
  addSalaryRecord: (data: any) => request.post("/salary_record", data),
  // 修改薪资记录
  updateSalaryRecord: (data: any) => request.put("/salary_record", data),
  // 删除薪资记录
  deleteSalaryRecord: (salaryIds: string | string[]) =>
    request.delete(`/salary_record/${Array.isArray(salaryIds) ? salaryIds.join(",") : salaryIds}`),
  // 导出薪资记录
  exportSalaryRecord: (data: any) => request.post("/salary_record/export", data),

  // ===== 工资核算（工资单）=====
  // 生成工资单
  generatePayroll: (data: any) => request.post("/salary/payroll/generate", { overwrite: data.overwrite, salaryIdPrefix: data.salaryIdPrefix }, { params: { salaryMonth: data.salaryMonth } }),
  // 核对工资单
  checkPayroll: (data: any) => request.post("/salary/payroll/check", data),
  // 驳回工资单
  rejectPayroll: (data: any) => request.post("/salary/payroll/reject", data),
  // 发放工资
  payPayroll: (data: any) => request.post("/salary/payroll/pay", data),
  // 查询工资单详情
  getPayrollDetail: (salaryId: string) => request.get(`/salary/payroll/slip/${salaryId}`),
  // 员工端查询工资单列表
  getMyPayrollList: (params: any) => request.get("/salary/payroll/my/list", { params }),
};

export default salaryApi;
