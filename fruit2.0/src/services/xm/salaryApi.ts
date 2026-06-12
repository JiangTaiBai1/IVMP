// src/services/xm/salaryApi.ts
import request from "@/utils/request";
import { createCrudApi } from "./crudFactory";

const configCrud = createCrudApi({ prefix: "/config" });
const salaryRelationCrud = createCrudApi({ prefix: "/salary_relation" });
const salaryRecordCrud = createCrudApi({ prefix: "/salary_record" });

// 薪资接口封装
export const salaryApi = {
  // ===== 薪资配置 =====
  getConfigList: configCrud.getList,
  getConfigDetail: configCrud.getDetail,
  addConfig: configCrud.add,
  updateConfig: configCrud.update,
  deleteConfig: configCrud.remove,
  exportConfig: configCrud.export,

  // ===== 薪资配置-任务关联 =====
  getSalaryRelationList: salaryRelationCrud.getList,
  getSalaryRelationDetail: salaryRelationCrud.getDetail,
  addSalaryRelation: salaryRelationCrud.add,
  updateSalaryRelation: salaryRelationCrud.update,
  deleteSalaryRelation: salaryRelationCrud.remove,
  exportSalaryRelation: salaryRelationCrud.export,

  // ===== 薪资记录 =====
  getSalaryRecordList: salaryRecordCrud.getList,
  getSalaryRecordDetail: salaryRecordCrud.getDetail,
  addSalaryRecord: salaryRecordCrud.add,
  updateSalaryRecord: salaryRecordCrud.update,
  deleteSalaryRecord: salaryRecordCrud.remove,
  exportSalaryRecord: salaryRecordCrud.export,

  // ===== 工资核算（工资单）=====
  generatePayroll: (data: any) => request.post("/salary/payroll/generate", { overwrite: data.overwrite, salaryIdPrefix: data.salaryIdPrefix }, { params: { salaryMonth: data.salaryMonth } }),
  checkPayroll: (data: any) => request.post("/salary/payroll/check", data),
  rejectPayroll: (data: any) => request.post("/salary/payroll/reject", data),
  payPayroll: (data: any) => request.post("/salary/payroll/pay", data),
  getPayrollDetail: (salaryId: string) => request.get(`/salary/payroll/slip/${salaryId}`),
  getMyPayrollList: (params: any) => request.get("/salary/payroll/my/list", { params }),
};

export default salaryApi;
