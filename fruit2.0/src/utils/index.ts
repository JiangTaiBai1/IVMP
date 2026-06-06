/**
 * 分页参数格式化：适配后端pageNum/pageSize/orderByColumn/isAsc
 * 支持排序参数（兼容antd Table的sorter），同时兼容仅传分页参数的场景
 * @param page 当前页（antd Table默认从1开始，无需转换）
 * @param pageSize 每页条数
 * @param sorter 排序对象（antd Table sorter，可选）
 * @returns 后端所需分页参数
 */
export const formatPageParams = (
  page: number,
  pageSize: number,
  sorter?: any,
) => {
  const params = { pageNum: page, pageSize: pageSize };
  // 支持排序参数（订单列表有排序需求时使用）
  if (sorter && sorter.field && sorter.order) {
    params["orderByColumn"] = sorter.field;
    params["isAsc"] = sorter.order === "ascend" ? "asc" : "desc";
  }
  return params;
};

/**
 * 时间格式化：YYYY-MM-DD HH:mm:ss
 * 兼容时间戳、字符串、Date对象等多种入参类型
 * @param time 时间戳/字符串/Date对象
 * @returns 格式化后的时间，空值返回 "-"
 */
export const formatTime = (time: string | number | Date | null | undefined) => {
  if (!time) return "-";
  const date = new Date(time);
  // 处理无效时间（如传入非时间格式字符串）
  if (isNaN(date.getTime())) return "-";

  return `${date.getFullYear()}-${(date.getMonth() + 1).toString().padStart(2, "0")}-${date.getDate().toString().padStart(2, "0")} ${date.getHours().toString().padStart(2, "0")}:${date.getMinutes().toString().padStart(2, "0")}:${date.getSeconds().toString().padStart(2, "0")}`;
};

/**
 * 坏果率计算：复用后端逻辑（total>0时bad/total，否则0）
 * @param bad 坏果重量
 * @param total 总重量
 * @returns 坏果率（保留2位小数，百分比格式）
 */
export const calculateBadRate = (bad: number, total: number) => {
  // 兜底：避免非数字/负数导致计算错误
  const badNum = Number(bad) || 0;
  const totalNum = Number(total) || 0;

  if (totalNum <= 0) return "0.00%";
  return ((badNum / totalNum) * 100).toFixed(2) + "%";
};

/**
 * 订单状态格式化：后端返回状态码转中文（和后端状态码保持一致）
 * @param status 状态码（支持字符串/数字类型）
 * @returns 中文状态，未知状态返回 "未知状态"
 */
export const formatOrderStatus = (
  status: string | number | null | undefined,
) => {
  if (status === null || status === undefined) return "未知状态";

  const statusMap = {
    0: "待支付",
    1: "待发货",
    2: "运输中",
    3: "待收货",
    4: "已完成",
    5: "已取消",
  };
  // 统一转为字符串匹配（兼容数字/字符串状态码）
  return statusMap[String(status)] || "未知状态";
};

/**
 * 收货状态格式化：后端返回状态码转中文（收货管理页面专用）
 * @param status 收货状态码（0-待收货 1-部分收货 2-全部收货 3-收货异常）
 * @returns 中文收货状态
 */
export const formatReceiveStatus = (
  status: string | number | null | undefined,
) => {
  if (status === null || status === undefined) return "未知状态";

  const statusMap = {
    0: "待收货",
    1: "部分收货",
    2: "全部收货",
    3: "收货异常",
  };
  return statusMap[String(status)] || "未知状态";
};
