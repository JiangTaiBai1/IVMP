// 未实现的接口：使用Mock数据，返回格式和后端统一（AjaxResult/TableDataInfo）
import {
  mockGetOrderStatusList,
  mockUpdateOrderStatus,
  mockSyncPlatformOrder,
} from "@/mock/orderMock";

/**
 * Mock-获取订单状态列表（后端未实现）
 * @returns 状态列表（AjaxResult格式）
 */
export const getOrderStatusList = () => {
  return Promise.resolve(mockGetOrderStatusList());
};

/**
 * Mock-修改订单状态（后端未实现）
 * @param data {orderId: string, status: number}
 * @returns 操作结果（AjaxResult格式）
 */
export const updateOrderStatus = (data: any) => {
  return Promise.resolve(mockUpdateOrderStatus(data));
};

/**
 * Mock-多平台订单同步（如拼多多/淘宝/京东，后端未实现）
 * @param params {platform: string, startTime: string, endTime: string}
 * @returns 同步结果（TableDataInfo格式，分页）
 */
export const syncPlatformOrder = (params: any) => {
  return Promise.resolve(mockSyncPlatformOrder(params));
};

// 其他未实现的接口按上述格式补充...
