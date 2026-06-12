// src/services/xm/orderApi.ts
import request from "@/utils/request";
import { createCrudApi } from "./crudFactory";

export interface XmOrderItem {
  itemId?: number;
  orderId?: string;
  fruitGrade?: string;
  fruitQuantity?: number;
  unitPrice?: number;
  itemAmount?: number;
  productId?: string;
  packWeight?: number;
}

export interface XmOrderMain {
  orderId?: string;
  orderTime?: string;
  payStatus?: string;
  payMethod?: string;
  orderStatus?: string;
  totalAmount?: number;
  channel?: string;
  createUserId?: string;
}

const mainCrud = createCrudApi({ prefix: "/main" });
const itemCrud = createCrudApi({ prefix: "/item" });
const receiveCrud = createCrudApi({ prefix: "/receive" });
const logisticsCrud = createCrudApi({ prefix: "/logistics" });

// 订单与物流接口封装
export const orderApi = {
  // ===== 订单主 =====
  getMainList: mainCrud.getList,
  getOrderList: mainCrud.getList,
  getMainLifecycle: (orderId: string) => request.get(`/main/lifecycle/${orderId}`),
  getMainLifecycleFull: (orderId: string) => request.get(`/main/lifecycleFull/${orderId}`),
  getOrderLifecycle: (orderId: string) => request.get(`/main/lifecycle/${orderId}`),
  getOrderLifecycleFull: (orderId: string) => request.get(`/main/lifecycleFull/${orderId}`),
  getMainDetail: mainCrud.getDetail,
  getOrderDetail: mainCrud.getDetail,
  addMain: mainCrud.add,
  addOrder: mainCrud.add,
  updateMain: mainCrud.update,
  updateOrder: mainCrud.update,
  deleteMain: mainCrud.remove,
  deleteOrder: mainCrud.remove,
  exportMain: mainCrud.export,
  exportOrder: mainCrud.export,
  getOrderStatistics: (params?: any) => request.get("/main/statistics", { params }),

  // ===== 订单明细 =====
  getItemList: itemCrud.getList,
  getItemDetail: itemCrud.getDetail,
  addItem: itemCrud.add,
  updateItem: itemCrud.update,
  deleteItem: itemCrud.remove,
  exportItem: itemCrud.export,

  // ===== 收货 =====
  getReceiveList: receiveCrud.getList,
  getReceiveDetail: receiveCrud.getDetail,
  addReceive: receiveCrud.add,
  updateReceive: receiveCrud.update,
  deleteReceive: receiveCrud.remove,
  exportReceive: receiveCrud.export,

  // ===== 物流 =====
  getLogisticsList: logisticsCrud.getList,
  getLogisticsDetail: logisticsCrud.getDetail,
  addLogistics: logisticsCrud.add,
  updateLogistics: logisticsCrud.update,
  deleteLogistics: logisticsCrud.remove,
  exportLogistics: logisticsCrud.export,
  getLogisticsStatistics: (params?: any) => request.get("/logistics/statistics", { params }),

  // ===== 运输节点 =====
  getTransportNodeList: (params: any) => request.get("/transport/node/list", { params }),

  // ===== 订单同步 =====
  getSyncRecord: (params: any) => request.get("/sync/list", { params }),
  getSyncRecordDetail: (syncId: string) => request.get(`/sync/${syncId}`),
  syncPlatformOrder: (data: any) => request.post("/sync/platform", data),
  deleteSyncRecord: (syncIds: string | string[]) =>
    request.delete(`/sync/${Array.isArray(syncIds) ? syncIds.join(",") : syncIds}`),
  exportSyncRecord: (data: any) => request.post("/sync/export", data),
};

export default orderApi;
