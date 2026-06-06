// 订单模块Mock数据：严格遵循后端AjaxResult/TableDataInfo格式
import { formatTime } from "@/utils";

// Mock-获取订单状态列表（AjaxResult格式）
export const mockGetOrderStatusList = () => {
  return {
    code: 200,
    msg: "操作成功",
    data: [
      { value: 0, label: "待支付" },
      { value: 1, label: "待发货" },
      { value: 2, label: "运输中" },
      { value: 3, label: "待收货" },
      { value: 4, label: "已完成" },
      { value: 5, label: "已取消" },
    ],
  };
};

// Mock-修改订单状态（AjaxResult格式）
export const mockUpdateOrderStatus = (data: {
  orderId: string;
  status: number;
}) => {
  const { orderId, status } = data;
  if (!orderId || status === undefined) {
    return { code: 400, msg: "参数错误", data: null };
  }
  return { code: 200, msg: "订单状态修改成功", data: { orderId, status } };
};

// Mock-多平台订单同步（TableDataInfo格式，分页）
export const mockSyncPlatformOrder = (params: any) => {
  const { platform, pageNum = 1, pageSize = 10 } = params;
  // 模拟多平台数据
  const platformMap = {
    pdd: "拼多多",
    taobao: "淘宝",
    jd: "京东",
  };
  // 模拟100条数据
  const total = 100;
  const rows = Array.from({ length: pageSize }).map((_, index) => {
    const id = pageNum * pageSize + index;
    return {
      orderId: `platform_${id}`,
      platformName: platformMap[platform] || "未知平台",
      orderNo: `P${Math.random().toString(36).substring(2, 10)}`,
      amount: (Math.random() * 1000 + 100).toFixed(2),
      buyerName: `买家${id}`,
      buyerPhone: `13${Math.floor(Math.random() * 900000000) + 100000000}`,
      status: Math.floor(Math.random() * 6),
      createTime: formatTime(
        new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000),
      ),
    };
  });
  return {
    total,
    rows,
    code: 200,
    msg: "查询成功",
  };
};

// 其他未实现接口的Mock数据按上述格式补充...
