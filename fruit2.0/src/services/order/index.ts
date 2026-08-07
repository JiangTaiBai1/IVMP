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
 */
export function listOrder(params: any) {
  return getOrderMainList(params);
}

/**
 * 获取订单详情
 */
export function getOrder(orderId: string) {
  return getOrderMainById(orderId);
}

/**
 * 新增订单
 */
export function addOrder(data: any) {
  return addOrderMain(data);
}

/**
 * 修改订单
 */
export function updateOrder(data: any) {
  return editOrderMain(data);
}

/**
 * 删除订单
 */
export function deleteOrder(orderIds: string) {
  return deleteOrderMain(orderIds);
}

/**
 * 导出订单
 */
export function exportOrder(params: any) {
  return exportOrderMain(params);
}

/**
 * 获取订单生命周期
 */
export function getOrderLifecycleInfo(orderId: string) {
  return getOrderLifecycle(orderId);
}
