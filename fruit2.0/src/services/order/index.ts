import {
  addOrderMain,
  deleteOrderMain,
  editOrderMain,
  exportOrderMain,
  getOrderLifecycle,
  getOrderMainById,
  getOrderMainList,
} from "./orderApi";

/**
 * 查询订单列表
 * @param params
 * @returns
 */
export function listOrder(params: any) {
  return getOrderMainList(params);
}

/**
 * 获取订单详情
 * @param orderId
 * @returns
 */
export function getOrder(orderId: string) {
  return getOrderMainById(orderId);
}

/**
 * 新增订单
 * @param data
 * @returns
 */
export function addOrder(data: any) {
  return addOrderMain(data);
}

/**
 * 修改订单
 * @param data
 * @returns
 */
export function updateOrder(data: any) {
  return editOrderMain(data);
}

/**
 * 删除订单
 * @param orderIds
 * @returns
 */
export function deleteOrder(orderIds: string) {
  return deleteOrderMain(orderIds);
}

/**
 * 导出订单
 * @param params
 * @returns
 */
export function exportOrder(params: any) {
  return exportOrderMain(params);
}

/**
 * 获取订单生命周期
 * @param orderId
 * @returns
 */
export function getOrderLifecycleInfo(orderId: string) {
  return getOrderLifecycle(orderId);
}

export const services = {
  OrderController,
  ...orderApi,
  ...orderMockApi,
};

export default services;
