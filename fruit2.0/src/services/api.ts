// src/services/api.ts（完整版本，补充所有缺失接口）
import request from "@/utils/request"; // 确保你的 request 封装存在

export const api = {
  order: {
    // 订单列表接口（解决 getOrderMainList 未定义）
    getOrderMainList: (params: any) =>
      request({
        url: "/order/main/list",
        method: "get",
        params,
      }),
    // 收货列表接口
    getOrderReceiveList: (params: any) =>
      request({
        url: "/order/receive/list",
        method: "get",
        params,
      }),
    // 确认收货接口
    confirmOrderReceive: (data: any) =>
      request({
        url: "/order/receive/confirm",
        method: "post",
        data,
      }),
    // 标记收货异常接口
    markReceiveError: (data: any) =>
      request({
        url: "/order/receive/markError",
        method: "post",
        data,
      }),
  },
};
