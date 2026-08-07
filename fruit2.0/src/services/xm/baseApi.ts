// src/services/xm/baseApi.ts
import service from "@/utils/request";

// 基础模块接口封装
export const baseApi = {
  // ===== 人员-任务关系 =====
  // 分页查询员工-任务关系列表
  getUserRelationList: (params: any) => service.get("/user_relation/list", { params }),
  // 获取员工-任务关系详情
  getUserRelationDetail: (id: string) => service.get(`/user_relation/${id}`),
  // 新增员工-任务关系
  addUserRelation: (data: any) => service.post("/user_relation", data),
  // 修改员工-任务关系
  updateUserRelation: (data: any) => service.put("/user_relation", data),
  // 删除员工-任务关系
  deleteUserRelation: (ids: string | string[]) =>
    service.delete(`/user_relation/${Array.isArray(ids) ? ids.join(",") : ids}`),
  // 导出员工-任务关系
  exportUserRelation: (data: any) => service.post("/user_relation/export", data),

  // ===== 分拣与库存 =====
  // 分果粗分
  // 分页查询分果粗分列表
  getRoughList: (params: any) => service.get("/rough/list", { params }),
  // 获取分果粗分详情
  getRoughDetail: (roughId: string) => service.get(`/rough/${roughId}`),
  // 获取分果粗分汇总与坏果率
  getRoughSummary: (taskId: string) => service.get(`/rough/summary/${taskId}`),
  // 新增分果粗分
  addRough: (data: any) => service.post("/rough", data),
  // 修改分果粗分
  updateRough: (data: any) => service.put("/rough", data),
  // 删除分果粗分
  deleteRough: (roughIds: string | string[]) =>
    service.delete(`/rough/${Array.isArray(roughIds) ? roughIds.join(",") : roughIds}`),
  // 导出分果粗分
  exportRough: (data: any) => service.post("/rough/export", data),

  // 果品库存
  // 分页查询果品库存列表
  getFruitInventoryList: (params: any) => service.get("/fruit_inventory/list", { params }),
  // 获取果品库存详情
  getFruitInventoryDetail: (inventoryId: string) => service.get(`/fruit_inventory/${inventoryId}`),
  // 新增果品库存
  addFruitInventory: (data: any) => service.post("/fruit_inventory", data),
  // 修改果品库存
  updateFruitInventory: (data: any) => service.put("/fruit_inventory", data),
  // 删除果品库存
  deleteFruitInventory: (inventoryIds: string | string[]) =>
    service.delete(`/fruit_inventory/${Array.isArray(inventoryIds) ? inventoryIds.join(",") : inventoryIds}`),
  // 导出果品库存
  exportFruitInventory: (data: any) => service.post("/fruit_inventory/export", data),
  // 安全库存预警
  getFruitInventoryWarning: () => service.get("/fruit_inventory/warning"),

  // 成品库存（finished_product_inventory表）
  // 分页查询成品库存列表
  getFinishedInventoryList: (params: any) => service.get("/finished_inventory/list", { params }),
  // 获取成品库存汇总
  getFinishedInventorySummary: () => service.get("/finished_inventory/summary"),
  // 新增成品库存
  addFinishedInventory: (data: any) => service.post("/finished_inventory", data),
  // 修改成品库存
  updateFinishedInventory: (data: any) => service.put("/finished_inventory", data),
  // 删除成品库存
  deleteFinishedInventory: (ids: string | string[]) =>
    service.delete(`/finished_inventory/${Array.isArray(ids) ? ids.join(",") : ids}`),
  // 导出成品库存
  exportFinishedInventory: (data: any) => service.post("/finished_inventory/export", data),

  // ===== 损耗 =====
  // 分页查询损耗记录列表
  getLossRecordList: (params: any) => service.get("/loss_record/list", { params }),
  // 获取损耗记录详情
  getLossRecordDetail: (lossId: string) => service.get(`/loss_record/${lossId}`),
  // 新增损耗记录
  addLossRecord: (data: any) => service.post("/loss_record", data),
  // 修改损耗记录
  updateLossRecord: (data: any) => service.put("/loss_record", data),
  // 删除损耗记录
  deleteLossRecord: (lossIds: string | string[]) =>
    service.delete(`/loss_record/${Array.isArray(lossIds) ? lossIds.join(",") : lossIds}`),
  // 导出损耗记录
  exportLossRecord: (data: any) => service.post("/loss_record/export", data),

  // ===== 耗材闭环 =====
  // 耗材库存
  // 分页查询耗材库存列表
  getConInventoryList: (params: any) => service.get("/con_inventory/list", { params }),
  // 获取耗材库存详情
  getConInventoryDetail: (inventoryId: string) => service.get(`/con_inventory/${inventoryId}`),
  // 新增耗材库存
  addConInventory: (data: any) => service.post("/con_inventory", data),
  // 修改耗材库存
  updateConInventory: (data: any) => service.put("/con_inventory", data),
  // 删除耗材库存
  deleteConInventory: (inventoryIds: string | string[]) =>
    service.delete(`/con_inventory/${Array.isArray(inventoryIds) ? inventoryIds.join(",") : inventoryIds}`),
  // 导出耗材库存
  exportConInventory: (data: any) => service.post("/con_inventory/export", data),

  // 耗材使用
  // 分页查询耗材使用列表
  getUsageList: (params: any) => service.get("/usage/list", { params }),
  // 获取耗材使用详情
  getUsageDetail: (usageId: string) => service.get(`/usage/${usageId}`),
  // 按库存扣减+记录缺口+自动补货
  reportUsageByInventory: (data: any) => service.post("/usage/reportByInventory", data),
  // 新增耗材使用
  addUsage: (data: any) => service.post("/usage", data),
  // 修改耗材使用
  updateUsage: (data: any) => service.put("/usage", data),
  // 删除耗材使用
  deleteUsage: (usageIds: string | string[]) =>
    service.delete(`/usage/${Array.isArray(usageIds) ? usageIds.join(",") : usageIds}`),
  // 导出耗材使用
  exportUsage: (data: any) => service.post("/usage/export", data),

  // 耗材补货申请
  // 分页查询耗材补货申请列表
  getReplenishList: (params: any) => service.get("/replenish/list", { params }),
  // 获取耗材补货申请详情
  getReplenishDetail: (applyId: string) => service.get(`/replenish/${applyId}`),
  // 新增耗材补货申请
  addReplenish: (data: any) => service.post("/replenish", data),
  // 修改耗材补货申请
  updateReplenish: (data: any) => service.put("/replenish", data),
  // 删除耗材补货申请
  deleteReplenish: (applyIds: string | string[]) =>
    service.delete(`/replenish/${Array.isArray(applyIds) ? applyIds.join(",") : applyIds}`),
  // 导出耗材补货申请
  exportReplenish: (data: any) => service.post("/replenish/export", data),

  // ===== 运输 =====
  // 无人机设备
  // 分页查询无人机设备列表
  getDeviceList: (params: any) => service.get("/device/list", { params }),
  // 获取无人机设备详情
  getDeviceDetail: (deviceId: string) => service.get(`/device/${deviceId}`),
  // 新增无人机设备
  addDevice: (data: any) => service.post("/device", data),
  // 修改无人机设备
  updateDevice: (data: any) => service.put("/device", data),
  // 删除无人机设备
  deleteDevice: (deviceIds: string | string[]) =>
    service.delete(`/device/${Array.isArray(deviceIds) ? deviceIds.join(",") : deviceIds}`),
  // 导出无人机设备
  exportDevice: (data: any) => service.post("/device/export", data),

  // 无人机运输任务
  // 分页查询无人机运输任务列表
  getTransportList: (params: any) => service.get("/transport/list", { params }),
  // 获取无人机运输任务详情
  getTransportDetail: (taskId: string) => service.get(`/transport/${taskId}`),
  // 新增无人机运输任务
  addTransport: (data: any) => service.post("/transport", data),
  // 修改无人机运输任务
  updateTransport: (data: any) => service.put("/transport", data),
  // 删除无人机运输任务
  deleteTransport: (taskIds: string | string[]) =>
    service.delete(`/transport/${Array.isArray(taskIds) ? taskIds.join(",") : taskIds}`),
  // 导出无人机运输任务
  exportTransport: (data: any) => service.post("/transport/export", data),

  // 车辆（果园→工厂）
  // 分页查询车辆列表
  getFactoryList: (params: any) => service.get("/factory/list", { params }),
  // 获取车辆详情
  getFactoryDetail: (taskId: string) => service.get(`/factory/${taskId}`),
  // 新增车辆
  addFactory: (data: any) => service.post("/factory", data),
  // 修改车辆
  updateFactory: (data: any) => service.put("/factory", data),
  // 删除车辆
  deleteFactory: (taskIds: string | string[]) =>
    service.delete(`/factory/${Array.isArray(taskIds) ? taskIds.join(",") : taskIds}`),
  // 导出车辆
  exportFactory: (data: any) => service.post("/factory/export", data),

  // 车辆（工厂→种植地）
  // 分页查询车辆列表
  getPlantList: (params: any) => service.get("/plant/list", { params }),
  // 获取车辆详情
  getPlantDetail: (taskId: string) => service.get(`/plant/${taskId}`),
  // 新增车辆
  addPlant: (data: any) => service.post("/plant", data),
  // 修改车辆
  updatePlant: (data: any) => service.put("/plant", data),
  // 删除车辆
  deletePlant: (taskIds: string | string[]) =>
    service.delete(`/plant/${Array.isArray(taskIds) ? taskIds.join(",") : taskIds}`),
  // 导出车辆
  exportPlant: (data: any) => service.post("/plant/export", data),

  // ===== 日志 =====
  // 操作日志
  // 分页查询操作日志列表
  getLogList: (params: any) => service.get("/log/list", { params }),
  // 获取操作日志详情
  getLogDetail: (logId: string) => service.get(`/log/${logId}`),
  // 新增操作日志
  addLog: (data: any) => service.post("/log", data),
  // 导出操作日志
  exportLog: (data: any) => service.post("/log/export", data, { responseType: 'blob' }),
};

export default baseApi;
