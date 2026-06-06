import xmRequest from "@/utils/request";

// 订单主表BaseURL
const ORDER_MAIN_BASE = "/main";
// 订单明细BaseURL
const ORDER_ITEM_BASE = "/item";
// 收货管理BaseURL
const ORDER_RECEIVE_BASE = "/receive";
// 物流管理BaseURL
const ORDER_LOGISTICS_BASE = "/logistics";

/**
 * 订单主表-分页列表（后端GET /list，TableDataInfo）
 * @param params 查询参数+分页参数（pageNum/pageSize/orderByColumn/isAsc + 订单字段）
 * @returns 分页订单列表
 */
export const getOrderMainList = (params: any) => {
  return xmRequest.get(`${ORDER_MAIN_BASE}/list`, { params });
};

/**
 * 订单主表-导出Excel（后端POST /export）
 * @param params 筛选参数（和list一致）
 * @returns 文件流
 */
export const exportOrderMain = (params: any) => {
  return xmRequest.post(`${ORDER_MAIN_BASE}/export`, {
    params,
    responseType: "blob", // 导出文件需指定blob
  });
};

/**
 * 订单主表-根据ID查询详情（后端GET /{orderId}）
 * @param orderId 订单ID（varchar(32)，字符串）
 * @returns 订单主表单条数据
 */
export const getOrderMainById = (orderId: string) => {
  return xmRequest.get(`${ORDER_MAIN_BASE}/${orderId}`);
};

/**
 * 订单主表-新增（后端POST /xm/main，JSON Body）
 * @param data 订单主表数据
 * @returns 操作结果
 */
export const addOrderMain = (data: any) => {
  return xmRequest.post(ORDER_MAIN_BASE, data);
};

/**
 * 订单主表-编辑（后端PUT /xm/main，JSON Body）
 * @param data 订单主表数据（含orderId）
 * @returns 操作结果
 */
export const editOrderMain = (data: any) => {
  return xmRequest.put(ORDER_MAIN_BASE, data);
};

/**
 * 订单主表-批量删除（后端DELETE /{orderIds}，逗号分隔）
 * @param orderIds 订单ID集合（如：'order1,order2,order3'）
 * @returns 操作结果
 */
export const deleteOrderMain = (orderIds: string) => {
  return xmRequest.delete(`${ORDER_MAIN_BASE}/${orderIds}`);
};

/**
 * 订单核心增强接口-生命周期聚合（后端GET /lifecycle/{orderId}）
 * @param orderId 订单ID
 * @returns 订单全景数据（主表+明细+收货+物流+时间轴）
 */
export const getOrderLifecycle = (orderId: string) => {
  return xmRequest.get(`${ORDER_MAIN_BASE}/lifecycle/${orderId}`);
};

/**
 * 订单明细-分页列表（后端GET /list）
 * @param params 查询参数+分页参数（含orderId，关联订单主表）
 * @returns 分页订单明细
 */
export const getOrderItemList = (params: any) => {
  return xmRequest.get(`${ORDER_ITEM_BASE}/list`, { params });
};

export const getOrderItemById = (itemId: number | string) => {
  return xmRequest.get(`${ORDER_ITEM_BASE}/${itemId}`);
};

export const addOrderItem = (data: any) => {
  return xmRequest.post(ORDER_ITEM_BASE, data);
};

export const editOrderItem = (data: any) => {
  return xmRequest.put(ORDER_ITEM_BASE, data);
};

export const deleteOrderItem = (itemIds: string) => {
  return xmRequest.delete(`${ORDER_ITEM_BASE}/${itemIds}`);
};

/**
 * 物流管理-分页列表（后端GET /list）
 * @param params 查询参数+分页参数（含orderId，关联订单主表）
 * @returns 分页物流信息
 */
export const getOrderLogisticsList = (params: any) => {
  return xmRequest.get(`${ORDER_LOGISTICS_BASE}/list`, { params });
};

export const getOrderLogisticsById = (logisticsId: string) => {
  return xmRequest.get(`${ORDER_LOGISTICS_BASE}/${logisticsId}`);
};

export const addOrderLogistics = (data: any) => {
  return xmRequest.post(ORDER_LOGISTICS_BASE, data);
};

export const editOrderLogistics = (data: any) => {
  return xmRequest.put(ORDER_LOGISTICS_BASE, data);
};

export const deleteOrderLogistics = (logisticsIds: string) => {
  return xmRequest.delete(`${ORDER_LOGISTICS_BASE}/${logisticsIds}`);
};

/**
 * 收货管理-分页列表（后端GET /list）
 * @param params 查询参数+分页参数（含orderId，关联订单主表）
 * @returns 分页收货信息
 */
export const getOrderReceiveList = (params: any) => {
  return xmRequest.get(`${ORDER_RECEIVE_BASE}/list`, { params });
};

export const getOrderReceiveById = (receiveId: number | string) => {
  return xmRequest.get(`${ORDER_RECEIVE_BASE}/${receiveId}`);
};

export const addOrderReceive = (data: any) => {
  return xmRequest.post(ORDER_RECEIVE_BASE, data);
};

export const editOrderReceive = (data: any) => {
  return xmRequest.put(ORDER_RECEIVE_BASE, data);
};

export const deleteOrderReceive = (receiveIds: string) => {
  return xmRequest.delete(`${ORDER_RECEIVE_BASE}/${receiveIds}`);
};

// 其他已实现的CRUD接口可按上述格式补充...
