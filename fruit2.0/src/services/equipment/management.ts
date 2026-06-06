import { request } from "@/services/request";

// 设备管理相关接口前缀（根据若依后端实际路径调整）
const API_PREFIX = "/system/equipment";

/**
 * 设备信息类型定义
 */
export interface Equipment {
  id: number; // 设备ID
  equipCode: string; // 设备编码
  equipName: string; // 设备名称
  equipType: string; // 设备类型
  status: number; // 状态（0-离线，1-在线，2-故障，3-维护）
  purchaseTime: string; // 采购时间
  useDept: string; // 使用部门
  usePerson: string; // 使用人
  remark: string; // 备注
  createTime: string; // 创建时间
}

/**
 * 查询设备列表（分页+条件）
 * @param params 查询参数
 * @returns 分页结果
 */
export const getEquipmentList = (params: any) => {
  return request.get(`${API_PREFIX}/list`, params);
};

/**
 * 根据ID查询设备详情
 * @param id 设备ID
 * @returns 设备详情
 */
export const getEquipmentById = (id: number) => {
  return request.get(`${API_PREFIX}/${id}`);
};

/**
 * 新增设备
 * @param data 设备信息
 * @returns 操作结果
 */
export const addEquipment = (data: Equipment) => {
  return request.post(`${API_PREFIX}`, data);
};

/**
 * 修改设备信息
 * @param data 设备信息（含ID）
 * @returns 操作结果
 */
export const updateEquipment = (data: Equipment) => {
  return request.put(`${API_PREFIX}`, data);
};

/**
 * 删除设备（支持批量）
 * @param ids 设备ID集合
 * @returns 操作结果
 */
export const deleteEquipment = (ids: string | number[]) => {
  return request.delete(`${API_PREFIX}/${ids}`);
};

/**
 * 变更设备状态
 * @param id 设备ID
 * @param status 目标状态
 * @returns 操作结果
 */
export const changeEquipmentStatus = (id: number, status: number) => {
  return request.put(`${API_PREFIX}/changeStatus/${id}/${status}`);
};

/**
 * 查询设备操作日志
 * @param equipId 设备ID
 * @returns 日志列表
 */
export const getEquipmentLog = (equipId: number) => {
  return request.get(`${API_PREFIX}/log/${equipId}`);
};

/**
 * 导出设备列表
 * @param params 查询参数
 * @returns 导出文件流
 */
export const exportEquipmentList = (params: any) => {
  return request.get(`${API_PREFIX}/export`, {
    params,
    responseType: "blob", // 二进制流（文件导出）
  });
};
