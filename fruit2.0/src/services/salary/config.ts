import { request } from "@/services/request";

// 薪资配置相关接口前缀（根据若依后端实际路径调整）
const API_PREFIX = "/system/salary/config";

/**
 * 薪资配置类型定义
 */
export interface SalaryConfig {
  id: number; // 主键ID
  templateName: string; // 模板名称
  baseSalary: number; // 基本工资
  bonusRatio: number; // 奖金比例
  deductionRule: string; // 扣款规则
  status: number; // 状态（0-禁用，1-启用）
  createTime: string; // 创建时间
  updateTime: string; // 更新时间
}

/**
 * 查询薪资配置列表
 * @param params 查询参数（分页+条件）
 * @returns 分页结果
 */
export const getSalaryConfigList = (params: any) => {
  return request.get(`${API_PREFIX}/list`, params);
};

/**
 * 根据ID查询薪资配置详情
 * @param id 配置ID
 * @returns 配置详情
 */
export const getSalaryConfigById = (id: number) => {
  return request.get(`${API_PREFIX}/${id}`);
};

/**
 * 新增薪资配置
 * @param data 薪资配置数据
 * @returns 操作结果
 */
export const addSalaryConfig = (data: SalaryConfig) => {
  return request.post(`${API_PREFIX}`, data);
};

/**
 * 修改薪资配置
 * @param data 薪资配置数据（含ID）
 * @returns 操作结果
 */
export const updateSalaryConfig = (data: SalaryConfig) => {
  return request.put(`${API_PREFIX}`, data);
};

/**
 * 删除薪资配置（支持批量）
 * @param ids 配置ID集合（逗号分隔或数组）
 * @returns 操作结果
 */
export const deleteSalaryConfig = (ids: string | number[]) => {
  return request.delete(`${API_PREFIX}/${ids}`);
};

/**
 * 启用/禁用薪资配置
 * @param id 配置ID
 * @param status 状态（0-禁用，1-启用）
 * @returns 操作结果
 */
export const changeSalaryConfigStatus = (id: number, status: number) => {
  return request.put(`${API_PREFIX}/changeStatus/${id}/${status}`);
};

/**
 * 计算薪资（根据模板和员工信息）
 * @param params 计算参数（员工ID、模板ID、月份等）
 * @returns 计算结果
 */
export const calculateSalary = (params: any) => {
  return request.post(`${API_PREFIX}/calculate`, params);
};
