// src/services/xm/baseApi.ts
import service from "@/utils/request";
import { createCrudApi } from "./crudFactory";

// CRUD resources generated via factory
const userRelationCrud = createCrudApi({ prefix: "/user_relation" });
const roughCrud = createCrudApi({ prefix: "/rough" });
const fruitInventoryCrud = createCrudApi({ prefix: "/fruit_inventory" });
const lossRecordCrud = createCrudApi({ prefix: "/loss_record" });
const conInventoryCrud = createCrudApi({ prefix: "/con_inventory" });
const usageCrud = createCrudApi({ prefix: "/usage" });
const replenishCrud = createCrudApi({ prefix: "/replenish" });
const deviceCrud = createCrudApi({ prefix: "/device" });
const transportCrud = createCrudApi({ prefix: "/transport" });
const factoryCrud = createCrudApi({ prefix: "/factory" });
const plantCrud = createCrudApi({ prefix: "/plant" });

export const baseApi = {
  // ===== 人员-任务关系 =====
  getUserRelationList: userRelationCrud.getList,
  getUserRelationDetail: userRelationCrud.getDetail,
  addUserRelation: userRelationCrud.add,
  updateUserRelation: userRelationCrud.update,
  deleteUserRelation: userRelationCrud.remove,
  exportUserRelation: userRelationCrud.export,

  // ===== 分果粗分 =====
  getRoughList: roughCrud.getList,
  getRoughDetail: roughCrud.getDetail,
  getRoughSummary: (taskId: string) => service.get(`/rough/summary/${taskId}`),
  addRough: roughCrud.add,
  updateRough: roughCrud.update,
  deleteRough: roughCrud.remove,
  exportRough: roughCrud.export,

  // ===== 果品库存 =====
  getFruitInventoryList: fruitInventoryCrud.getList,
  getFruitInventoryDetail: fruitInventoryCrud.getDetail,
  addFruitInventory: fruitInventoryCrud.add,
  updateFruitInventory: fruitInventoryCrud.update,
  deleteFruitInventory: fruitInventoryCrud.remove,
  exportFruitInventory: fruitInventoryCrud.export,

  // ===== 损耗 =====
  getLossRecordList: lossRecordCrud.getList,
  getLossRecordDetail: lossRecordCrud.getDetail,
  addLossRecord: lossRecordCrud.add,
  updateLossRecord: lossRecordCrud.update,
  deleteLossRecord: lossRecordCrud.remove,
  exportLossRecord: lossRecordCrud.export,

  // ===== 耗材库存 =====
  getConInventoryList: conInventoryCrud.getList,
  getConInventoryDetail: conInventoryCrud.getDetail,
  addConInventory: conInventoryCrud.add,
  updateConInventory: conInventoryCrud.update,
  deleteConInventory: conInventoryCrud.remove,
  exportConInventory: conInventoryCrud.export,

  // ===== 耗材使用 =====
  getUsageList: usageCrud.getList,
  getUsageDetail: usageCrud.getDetail,
  reportUsageByInventory: (data: any) => service.post("/usage/reportByInventory", data),
  addUsage: usageCrud.add,
  updateUsage: usageCrud.update,
  deleteUsage: usageCrud.remove,
  exportUsage: usageCrud.export,

  // ===== 耗材补货申请 =====
  getReplenishList: replenishCrud.getList,
  getReplenishDetail: replenishCrud.getDetail,
  addReplenish: replenishCrud.add,
  updateReplenish: replenishCrud.update,
  deleteReplenish: replenishCrud.remove,
  exportReplenish: replenishCrud.export,

  // ===== 无人机设备 =====
  getDeviceList: deviceCrud.getList,
  getDeviceDetail: deviceCrud.getDetail,
  addDevice: deviceCrud.add,
  updateDevice: deviceCrud.update,
  deleteDevice: deviceCrud.remove,
  exportDevice: deviceCrud.export,

  // ===== 无人机运输任务 =====
  getTransportList: transportCrud.getList,
  getTransportDetail: transportCrud.getDetail,
  addTransport: transportCrud.add,
  updateTransport: transportCrud.update,
  deleteTransport: transportCrud.remove,
  exportTransport: transportCrud.export,

  // ===== 车辆（果园→工厂）=====
  getFactoryList: factoryCrud.getList,
  getFactoryDetail: factoryCrud.getDetail,
  addFactory: factoryCrud.add,
  updateFactory: factoryCrud.update,
  deleteFactory: factoryCrud.remove,
  exportFactory: factoryCrud.export,

  // ===== 车辆（工厂→种植地）=====
  getPlantList: plantCrud.getList,
  getPlantDetail: plantCrud.getDetail,
  addPlant: plantCrud.add,
  updatePlant: plantCrud.update,
  deletePlant: plantCrud.remove,
  exportPlant: plantCrud.export,

  // ===== 日志 =====
  getLogList: (params: any) => service.get("/log/list", { params }),
  getLogDetail: (logId: string) => service.get(`/log/${logId}`),
  addLog: (data: any) => service.post("/log", data),
  exportLog: (data: any) => service.post("/log/export", data, { responseType: 'blob' }),
};

export default baseApi;
