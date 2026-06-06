// src/services/xm/orderApi.ts
import request from "@/utils/request";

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

// 订单与物流接口封装
export const orderApi = {
  // ===== 订单主 =====
  // 分页查询订单列表
  getMainList: (params: any) => request.get("/main/list", { params }),
  // 分页查询订单列表（别名，用于兼容页面调用）
  getOrderList: (params: any) => request.get("/main/list", { params }),

  // 获取订单生命周期
  getMainLifecycle: (orderId: string) => request.get(`/main/lifecycle/${orderId}`),
  // 获取订单生命周期升级版（含支付记录/物流节点）
  getMainLifecycleFull: (orderId: string) => request.get(`/main/lifecycleFull/${orderId}`),
  // 获取订单生命周期（别名，用于兼容页面调用）
  getOrderLifecycle: (orderId: string) => request.get(`/main/lifecycle/${orderId}`),
  // 获取订单生命周期升级版（别名，用于兼容页面调用）
  getOrderLifecycleFull: (orderId: string) => request.get(`/main/lifecycleFull/${orderId}`),
  // 获取订单详情
  getMainDetail: (orderId: string) => request.get(`/main/${orderId}`),
  // 获取订单详情（别名，用于兼容页面调用）
  getOrderDetail: (orderId: string) => request.get(`/main/${orderId}`),
  // 新增订单
  addMain: (data: any) => request.post("/main", data),
  // 新增订单（别名，用于兼容页面调用）
  addOrder: (data: any) => request.post("/main", data),
  // 修改订单
  updateMain: (data: any) => request.put("/main", data),
  // 修改订单（别名，用于兼容页面调用）
  updateOrder: (data: any) => request.put("/main", data),
  // 删除订单
  deleteMain: (orderIds: string | string[]) =>
    request.delete(`/main/${Array.isArray(orderIds) ? orderIds.join(",") : orderIds}`),
  // 删除订单（别名，用于兼容页面调用）
  deleteOrder: (orderIds: string | string[]) =>
    request.delete(`/main/${Array.isArray(orderIds) ? orderIds.join(",") : orderIds}`),
  // 导出订单
  exportMain: (data: any) => request.post("/main/export", data),
  // 导出订单（别名，用于兼容页面调用）
  exportOrder: (data: any) => request.post("/main/export", data),
  getOrderStatistics: (params?: any) => request.get("/main/statistics", { params }),

  // ===== 订单明细 =====
  // 分页查询订单明细列表
  getItemList: (params: any) => request.get("/item/list", { params }),
  // 获取订单明细详情
  getItemDetail: (itemId: string) => request.get(`/item/${itemId}`),
  // 新增订单明细
  addItem: (data: any) => request.post("/item", data),
  // 修改订单明细
  updateItem: (data: any) => request.put("/item", data),
  // 删除订单明细
  deleteItem: (itemIds: string | string[]) =>
    request.delete(`/item/${Array.isArray(itemIds) ? itemIds.join(",") : itemIds}`),
  // 导出订单明细
  exportItem: (data: any) => request.post("/item/export", data),

  // ===== 收货 =====
  // 分页查询收货列表
  getReceiveList: (params: any) => request.get("/receive/list", { params }),
  // 获取收货详情
  getReceiveDetail: (receiveId: string) => request.get(`/receive/${receiveId}`),
  // 新增收货
  addReceive: (data: any) => request.post("/receive", data),
  // 修改收货
  updateReceive: (data: any) => request.put("/receive", data),
  // 删除收货
  deleteReceive: (receiveIds: string | string[]) =>
    request.delete(`/receive/${Array.isArray(receiveIds) ? receiveIds.join(",") : receiveIds}`),
  // 导出收货
  exportReceive: (data: any) => request.post("/receive/export", data),

  // ===== 物流 =====
  // 分页查询物流列表
  getLogisticsList: (params: any) => request.get("/logistics/list", { params }),
  // 获取物流详情
  getLogisticsDetail: (logisticsId: string) => request.get(`/logistics/${logisticsId}`),
  // 新增物流
  addLogistics: (data: any) => request.post("/logistics", data),
  // 修改物流
  updateLogistics: (data: any) => request.put("/logistics", data),
  // 删除物流
  deleteLogistics: (logisticsIds: string | string[]) =>
    request.delete(`/logistics/${Array.isArray(logisticsIds) ? logisticsIds.join(",") : logisticsIds}`),
  // 导出物流
  exportLogistics: (data: any) => request.post("/logistics/export", data),
  getLogisticsStatistics: (params?: any) => request.get("/logistics/statistics", { params }),

  // ===== 运输节点（按运输任务） =====
  getTransportNodeList: (params: any) => request.get("/transport/node/list", { params }),

  // ===== 订单同步 =====
  // 分页查询同步记录列表
  getSyncRecord: (params: any) => request.get("/sync/list", { params }),
  // 获取同步记录详情
  getSyncRecordDetail: (syncId: string) => request.get(`/sync/${syncId}`),
  // 同步多平台订单
  syncPlatformOrder: (data: any) => request.post("/sync/platform", data),
  // 删除同步记录
  deleteSyncRecord: (syncIds: string | string[]) =>
    request.delete(`/sync/${Array.isArray(syncIds) ? syncIds.join(",") : syncIds}`),
  // 导出同步记录
  exportSyncRecord: (data: any) => request.post("/sync/export", data),
};

export default orderApi;
