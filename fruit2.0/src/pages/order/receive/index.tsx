import React, { useState, useEffect, useRef } from "react";
import {
  Table, Button, Space, Input, message, Card, Spin, Select, Row, Col, Tag, Progress, Tooltip, Badge, Popconfirm, Modal, Descriptions, Form, Alert
} from "antd";
import {
  SearchOutlined,
  PlusOutlined,
  DeleteOutlined,
  EnvironmentOutlined,
  CalendarOutlined,
  UserOutlined
} from "@ant-design/icons";
import * as echarts from "echarts";
import { orderApi } from "@/services/xm/orderApi";
import dayjs from "dayjs";

const extractRegion = (address?: string) => {
  if (!address) return "-";
  const match = address.match(/^(.+?(?:省|市))(.+?(?:市|区|县))(.+?(?:区|县|镇|街道))/);
  if (!match) return "-";
  return [match[1], match[2], match[3]].filter(Boolean).join("/");
};

const extractProvinceFromAddress = (address?: string) => {
  if (!address) return "";
  const normalized = String(address).trim();

  const municipalityMatch = normalized.match(/^(北京市|上海市|天津市|重庆市)/);
  if (municipalityMatch) {
    return municipalityMatch[1];
  }

  const autonomousRegionMatch = normalized.match(/^(内蒙古自治区|广西壮族自治区|西藏自治区|宁夏回族自治区|新疆维吾尔自治区)/);
  if (autonomousRegionMatch) {
    return autonomousRegionMatch[1];
  }

  const provinceMatch = normalized.match(/^(.+?省)/);
  if (provinceMatch) {
    return provinceMatch[1];
  }

  const specialRegionMatch = normalized.match(/^(香港特别行政区|澳门特别行政区)/);
  if (specialRegionMatch) {
    return specialRegionMatch[1];
  }

  return "";
};

const extractDetailAddress = (address?: string) => {
  if (!address) return "-";
  const region = extractRegion(address);
  if (region === "-") return address;
  const regionText = region.split("/").join("");
  return address.replace(regionText, "") || address;
};

const formatReceiveStatus = (value?: string | number | null) => {
  if (value === 1 || value === "1" || value === "已收货") return { text: "已收货", color: "green", percent: 100 };
  if (value === 0 || value === "0" || value === "未收货") return { text: "未收货", color: "orange", percent: 0 };
  return { text: "待收货", color: "orange", percent: 20 };
};

const normalizeReceiveRow = (item: any) => ({
  ...item,
  receiveId: item.receiveId,
  orderId: item.orderId,
  receiverName: item.receiverName,
  receiverPhone: item.receiverPhone,
  receiverAddress: item.receiverAddress,
  senderName: item.senderName,
  senderPhone: item.senderPhone,
  senderAddress: item.senderAddress,
  receiveStatus: item.receiveStatus,
  createTime: item.createTime,
  addressRegion: item.addressRegion ?? extractRegion(item.receiverAddress),
  addressDetail: item.addressDetail ?? extractDetailAddress(item.receiverAddress),
});

const buildSevenDayActivity = (rows: any[]) => {
  const dates = Array.from({ length: 7 }, (_, i) => dayjs().subtract(6 - i, "day").format("MM-DD"));
  const counter = new Map(dates.map((date) => [date, 0]));

  rows.forEach((item) => {
    const rawTime = item?.orderTime ?? item?.createTime ?? item?.updateTime;
    if (!rawTime) {
      return;
    }
    const dayKey = dayjs(rawTime).format("MM-DD");
    if (counter.has(dayKey)) {
      counter.set(dayKey, (counter.get(dayKey) || 0) + 1);
    }
  });

  return {
    dates,
    data: dates.map((date) => counter.get(date) || 0),
  };
};

const extractProvince = (address?: string) => {
  return extractProvinceFromAddress(address);
};

const hasActiveFilters = (queryParams: any, province?: string) => Boolean(
  String(queryParams?.receiverName || "").trim()
  || String(queryParams?.receiverPhone || "").trim()
  || String(queryParams?.orderId || "").trim()
  || String(queryParams?.receiveStatus || "").trim()
  || String(queryParams?.timeRange || "").trim()
  || String(province || "").trim(),
);

const matchesTimeRange = (rawTime: string, timeRange?: string) => {
  if (!timeRange) {
    return true;
  }

  const targetTime = dayjs(rawTime);
  if (!targetTime.isValid()) {
    return false;
  }

  if (timeRange === "today") {
    return targetTime.isSame(dayjs(), "day");
  }
  if (timeRange === "week") {
    return targetTime.isSame(dayjs(), "week");
  }
  if (timeRange === "month") {
    return targetTime.isSame(dayjs(), "month");
  }

  return true;
};

const matchesReceiveStatus = (receiveStatus: string, queryStatus?: string) => {
  if (!queryStatus) {
    return true;
  }

  const statusText = String(receiveStatus || "");
  if (queryStatus === "1") {
    return statusText.includes("已收货") || statusText.includes("签收");
  }
  if (queryStatus === "0") {
    return !statusText.includes("已收货") && !statusText.includes("签收");
  }

  return true;
};

const filterReceiveRows = (rows: any[], queryParams: any, province?: string) => {
  const receiverName = String(queryParams?.receiverName || "").trim().toLowerCase();
  const receiverPhone = String(queryParams?.receiverPhone || "").trim();
  const orderId = String(queryParams?.orderId || "").trim();
  const receiveStatus = String(queryParams?.receiveStatus || "").trim();
  const timeRange = String(queryParams?.timeRange || "").trim();
  const activeProvince = String(province || "").trim();

  return rows.filter((item) => {
    const itemReceiverName = String(item?.receiverName || "").toLowerCase();
    const itemReceiverPhone = String(item?.receiverPhone || "");
    const itemOrderId = String(item?.orderId || "");
    const itemTime = item?.orderTime || item?.createTime || "";
    const itemProvince = extractProvince(item?.receiverAddress);

    return (!receiverName || itemReceiverName.includes(receiverName))
      && (!receiverPhone || itemReceiverPhone.includes(receiverPhone))
      && (!orderId || itemOrderId.includes(orderId))
      && matchesReceiveStatus(String(item?.receiveStatus || ""), receiveStatus)
      && matchesTimeRange(String(itemTime || ""), timeRange)
      && (!activeProvince || itemProvince === activeProvince);
  });
};

const downloadTextFile = (content: string, fileName: string, mimeType: string) => {
  const blob = new Blob([content], { type: mimeType });
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  link.click();
  window.URL.revokeObjectURL(url);
};

const escapeCsvValue = (value: any) => {
  const text = String(value ?? "");
  return `"${text.replace(/"/g, '""')}"`;
};

const exportReceiveRowsToCsv = (rows: any[]) => {
  const headers = [
    "收货ID",
    "关联订单ID",
    "收货人姓名",
    "手机号",
    "省市区",
    "详细地址",
    "完整地址",
    "收货状态",
    "订单时间",
  ];

  const lines = rows.map((item) => [
    item.receiveId,
    item.orderId,
    item.receiverName,
    item.receiverPhone,
    item.addressRegion,
    item.addressDetail,
    item.receiverAddress,
    item.receiveStatus,
    item.orderTime || item.createTime,
  ].map(escapeCsvValue).join(","));

  const csv = [headers.map(escapeCsvValue).join(","), ...lines].join("\n");
  downloadTextFile(`\uFEFF${csv}`, `收货列表_${Date.now()}.csv`, "text/csv;charset=utf-8;");
};

const phoneRules = [
  { required: true, message: "请输入手机号" },
  { pattern: /^1\d{10}$/, message: "请输入正确的11位手机号" },
];

const deriveReceiveStatus = (row: any) => {
  const logisticsStatus = row?.logisticsStatus || row?.logistics?.logisticsStatus;
  const signTime = row?.signTime || row?.logistics?.signTime;
  const shipTime = row?.shipTime || row?.logistics?.shipTime;
  const orderStatus = row?.orderStatus || row?.order?.orderStatus;

  if (signTime || String(logisticsStatus || "").includes("签收") || orderStatus === "已完成") {
    return "已收货";
  }
  if (shipTime || logisticsStatus) {
    return logisticsStatus || "运输中";
  }
  return "未收货";
};

const enrichReceiveRows = async (
  rows: any[],
  orderCache: Map<string, any | null> = new Map(),
  logisticsCache: Map<string, any | null> = new Map(),
) => {
  const normalizedRows = rows.map(normalizeReceiveRow);
  const orderIds = Array.from(new Set(normalizedRows.map((item) => item.orderId).filter(Boolean)));
  const cacheKeys = orderIds.map((orderId) => String(orderId));
  const missingOrderIds = cacheKeys.filter((orderId) => !orderCache.has(orderId));
  const missingLogisticsIds = cacheKeys.filter((orderId) => !logisticsCache.has(orderId));

  const orderEntries = await Promise.all(
    missingOrderIds.map(async (orderId) => {
      try {
        const order = await orderApi.getOrderDetail(orderId);
        orderCache.set(orderId, order || null);
        return [orderId, order] as const;
      } catch (error) {
        console.error(`获取订单 ${orderId} 详情失败`, error);
        orderCache.set(orderId, null);
        return [orderId, null] as const;
      }
    }),
  );

  const logisticsEntries = await Promise.all(
    missingLogisticsIds.map(async (orderId) => {
      try {
        const res = await orderApi.getLogisticsList({ orderId, pageNum: 1, pageSize: 20 });
        const matched = (res?.list || []).find(
          (item: any) => String(item?.orderId || "") === String(orderId),
        );
        logisticsCache.set(orderId, matched || null);
        return [orderId, matched || null] as const;
      } catch (error) {
        console.error(`获取订单 ${orderId} 物流失败`, error);
        logisticsCache.set(orderId, null);
        return [orderId, null] as const;
      }
    }),
  );

  const orderMap = new Map([...Array.from(orderCache.entries()), ...orderEntries]);
  const logisticsMap = new Map([...Array.from(logisticsCache.entries()), ...logisticsEntries]);

  return normalizedRows.map((item) => {
    const cacheKey = String(item.orderId || "");
    const order = orderMap.get(cacheKey) || null;
    const logistics = logisticsMap.get(cacheKey) || null;
    const orderTime = order?.orderTime ?? null;
    const logisticsStatus = logistics?.logisticsStatus ?? null;
    const shipTime = logistics?.shipTime ?? null;
    const collectTime = logistics?.collectTime ?? null;
    const signTime = logistics?.signTime ?? null;
    const orderStatus = order?.orderStatus ?? null;

    return {
      ...item,
      order,
      logistics,
      orderTime,
      orderStatus,
      logisticsStatus,
      logisticsCompany: logistics?.logisticsCompany ?? logistics?.logistics_company ?? null,
      shipTime,
      collectTime,
      signTime,
      receiveStatus: deriveReceiveStatus({ orderStatus, logisticsStatus, shipTime, signTime }),
      createTime: orderTime,
    };
  });
};

const ReceiveManage = () => {
  const activityChartRef = useRef(null);
  const orderCacheRef = useRef(new Map<string, any | null>());
  const logisticsCacheRef = useRef(new Map<string, any | null>());
  const [list, setList] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [selectedRowKeys, setSelectedRowKeys] = useState([]);
  const [selectedRows, setSelectedRows] = useState([]);
  const [params, setParams] = useState({
    pageNum: 1,
    pageSize: 10,
    receiverName: "", // 收货人姓名
    receiverPhone: "", // 手机号
    orderId: "", // 关联订单ID
    receiveStatus: "", // 收货状态
    timeRange: "", // 时间范围
  });

  const [metrics, setMetrics] = useState({
    todayNewAddresses: null as number | null,
    pendingReceiveOrders: null as number | null,
    coveredProvinces: 0,
    hasCreateTime: false,
    hasReceiveStatus: false,
  });
  const [hotProvinces, setHotProvinces] = useState<string[]>([]);
  const [activeProvince, setActiveProvince] = useState<string>("");
  const [activityTrend, setActivityTrend] = useState<{ dates: string[]; data: number[] }>({
    dates: Array.from({ length: 7 }, (_, i) => dayjs().subtract(6 - i, "day").format("MM-DD")),
    data: Array(7).fill(0),
  });
  const [activityAvailable, setActivityAvailable] = useState(false);
  const [addVisible, setAddVisible] = useState(false);
  const [detailVisible, setDetailVisible] = useState(false);
  const [editVisible, setEditVisible] = useState(false);
  const [currentRecord, setCurrentRecord] = useState<any>(null);
  const [addOrderPreview, setAddOrderPreview] = useState<any>(null);
  const [addOrderChecking, setAddOrderChecking] = useState(false);
  const [saving, setSaving] = useState(false);
  const [addSaving, setAddSaving] = useState(false);
  const [addForm] = Form.useForm();
  const [editForm] = Form.useForm();
  const [availableOrders, setAvailableOrders] = useState<any[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [orderDropdownVisible, setOrderDropdownVisible] = useState(false);

  // 获取收货列表
  const fetchReceiveList = async (queryParams = params, province = activeProvince) => {
    setLoading(true);
    try {
      const useClientFilter = hasActiveFilters(queryParams, province);
      const requestParams = useClientFilter ? { pageNum: 1, pageSize: 1000 } : queryParams;
      const res = await orderApi.getReceiveList(requestParams);
      const enrichedRows = await enrichReceiveRows(
        res.list || [],
        orderCacheRef.current,
        logisticsCacheRef.current,
      );
      const filteredRows = filterReceiveRows(enrichedRows, queryParams, province);
      const startIndex = (Number(queryParams.pageNum) - 1) * Number(queryParams.pageSize);
      const endIndex = startIndex + Number(queryParams.pageSize);

      setList(useClientFilter ? filteredRows.slice(startIndex, endIndex) : filteredRows);
      setTotal(useClientFilter ? filteredRows.length : res.total || filteredRows.length);
    } catch (error) {
      message.error("获取收货信息失败！");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const fetchReceiveMetrics = async () => {
    try {
      const res = await orderApi.getReceiveList({
        pageNum: 1,
        pageSize: 1000,
      });
      const normalizedRows = await enrichReceiveRows(
        res.list || [],
        orderCacheRef.current,
        logisticsCacheRef.current,
      );

      const hasCreateTime = normalizedRows.some((item) => item.orderTime || item.createTime);
      const hasReceiveStatus = normalizedRows.length > 0;

      const todayNewAddresses = hasCreateTime
        ? new Set(
          normalizedRows
            .filter((item) => {
              const time = item.orderTime || item.createTime;
              return time && dayjs(time).isSame(dayjs(), "day");
            })
            .map((item) => item.receiverAddress)
            .filter(Boolean),
        ).size
        : null;

      const pendingReceiveOrders = hasReceiveStatus
        ? normalizedRows.filter((item) => !String(item.receiveStatus || "").includes("已收货") && !String(item.receiveStatus || "").includes("签收")).length
        : null;

      const coveredProvinces = new Set(
        normalizedRows.map((item) => extractProvince(item.receiverAddress)).filter(Boolean),
      ).size;

      const provinceCounter = normalizedRows.reduce((acc: Record<string, number>, item: any) => {
        const province = extractProvince(item.receiverAddress);
        if (province) {
          acc[province] = (acc[province] || 0) + 1;
        }
        return acc;
      }, {});

      const topProvinces = Object.entries(provinceCounter)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 4)
        .map(([province]) => province);

      setMetrics({
        todayNewAddresses,
        pendingReceiveOrders,
        coveredProvinces,
        hasCreateTime,
        hasReceiveStatus,
      });
      setHotProvinces(topProvinces);

      setActivityTrend(hasCreateTime ? buildSevenDayActivity(normalizedRows) : buildSevenDayActivity([]));
      setActivityAvailable(hasCreateTime);
    } catch (error) {
      console.error("获取收货统计数据失败", error);
      setMetrics({
        todayNewAddresses: null,
        pendingReceiveOrders: null,
        coveredProvinces: 0,
        hasCreateTime: false,
        hasReceiveStatus: false,
      });
      setHotProvinces([]);
      setActivityTrend(buildSevenDayActivity([]));
      setActivityAvailable(false);
    }
  };

  // 初始化活跃度图表
  const initActivityChart = () => {
    if (!activityChartRef.current) return;
    const chart = echarts.getInstanceByDom(activityChartRef.current) || echarts.init(activityChartRef.current);

    const option = {
      tooltip: {
        trigger: "axis",
        backgroundColor: "rgba(0, 0, 0, 0.7)",
        textStyle: { color: "#fff" }
      },
      grid: { left: "3%", right: "4%", bottom: "3%", top: "10%", containLabel: true },
      xAxis: {
        type: "category",
        boundaryGap: false,
        data: activityTrend.dates,
        axisLabel: { fontSize: 10, color: "#666" },
        axisLine: { lineStyle: { color: "#e8e8e8" } }
      },
      yAxis: {
        type: "value",
        axisLabel: { fontSize: 10, color: "#666" },
        axisLine: { lineStyle: { color: "#e8e8e8" } },
        splitLine: { lineStyle: { color: "#f5f5f5" } }
      },
      series: [
        {
          name: "收货量",
          type: "line",
          smooth: true,
          lineStyle: { width: 3, color: "#1890ff" },
          areaStyle: {
            opacity: 0.3,
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: "rgba(24, 144, 255, 0.5)" },
              { offset: 1, color: "rgba(24, 144, 255, 0.1)" }
            ])
          },
          itemStyle: { color: "#1890ff", borderWidth: 2, borderColor: "#fff" },
          emphasis: { itemStyle: { borderWidth: 4, borderColor: "#1890ff" } },
          data: activityTrend.data,
          animationDuration: 1500,
          animationEasing: "cubicOut"
        },
      ],
    };
    chart.setOption(option);
  };

  // 搜索/重置
  const handleSearch = () => {
    const nextParams = { ...params, pageNum: 1 };
    setParams(nextParams);
    fetchReceiveList(nextParams, activeProvince);
  };
  const handleReset = () => {
    const nextParams = {
      pageNum: 1,
      pageSize: 10,
      receiverName: "",
      receiverPhone: "",
      orderId: "",
      receiveStatus: "",
      timeRange: "",
    };
    setParams(nextParams);
    setActiveProvince("");
    fetchReceiveList(nextParams, "");
  };

  // 分页切换
  const handleTableChange = (pagination) => {
    const nextParams = {
      ...params,
      pageNum: pagination.current,
      pageSize: pagination.pageSize,
    };
    setParams(nextParams);
    fetchReceiveList(nextParams, activeProvince);
  };

  // 获取未绑定收货信息的订单列表
  const fetchAvailableOrders = async () => {
    setLoadingOrders(true);
    try {
      // 获取所有订单
      const orderRes = await orderApi.getOrderList({ pageNum: 1, pageSize: 1000 });
      const allOrders = orderRes.list || [];

      // 获取所有已绑定收货信息的订单ID
      const receiveRes = await orderApi.getReceiveList({ pageNum: 1, pageSize: 1000 });
      const boundOrderIds = new Set((receiveRes.list || []).map((item: any) => item.orderId));

      // 筛选出未绑定收货信息的订单
      const available = allOrders.filter((order: any) => {
        const orderId = order.orderId;
        return orderId && !boundOrderIds.has(orderId);
      });

      setAvailableOrders(available);
    } catch (error) {
      console.error("获取可用订单失败", error);
      message.error("获取可用订单失败");
      setAvailableOrders([]);
    } finally {
      setLoadingOrders(false);
    }
  };

  // 新增收货信息
  const handleAdd = () => {
    addForm.resetFields();
    setAddOrderPreview(null);
    fetchAvailableOrders(); // 打开弹窗时获取可用订单
    setAddVisible(true);
  };

  const buildReceiveRecordForEdit = async (receiveRow: any) => {
    const [enrichedRow] = await enrichReceiveRows(
      [receiveRow],
      orderCacheRef.current,
      logisticsCacheRef.current,
    );
    return enrichedRow;
  };

  const openExistingReceiveForEdit = async (receiveRow: any) => {
    const record = await buildReceiveRecordForEdit(receiveRow);
    setAddVisible(false);
    setAddOrderPreview(null);
    handleEdit(record);
  };

  const inspectOrderForAdd = async (rawOrderId?: string) => {
    const orderId = String(rawOrderId || addForm.getFieldValue("orderId") || "").trim();

    if (!orderId) {
      setAddOrderPreview(null);
      return { order: null, existingReceive: null };
    }

    setAddOrderChecking(true);
    try {
      const [order, receiveRes] = await Promise.all([
        orderApi.getOrderDetail(orderId),
        orderApi.getReceiveList({ orderId, pageNum: 1, pageSize: 10 }),
      ]);

      const existingReceive = (receiveRes?.list || [])[0] || null;
      setAddOrderPreview({
        orderId,
        orderTime: order?.orderTime ?? "-",
        terrace: order?.terrace ?? "-",
        orderStatus: order?.orderStatus ?? "-",
        totalAmount: order?.totalAmount ?? "-",
        hasReceive: Boolean(existingReceive),
      });

      return { order, existingReceive };
    } catch (error) {
      setAddOrderPreview(null);
      throw error;
    } finally {
      setAddOrderChecking(false);
    }
  };

  const handleSaveAdd = async () => {
    try {
      const values = await addForm.validateFields();
      setAddSaving(true);

      let existingReceive = null;
      try {
        const inspectResult = await inspectOrderForAdd(values.orderId);
        existingReceive = inspectResult.existingReceive;
      } catch (error) {
        message.error("关联订单ID不存在，无法新增收货信息");
        return;
      }

      if (existingReceive) {
        message.info("该订单已存在收货信息，已为你切换到编辑窗口");
        await openExistingReceiveForEdit(existingReceive);
        return;
      }

      await orderApi.addReceive({
        orderId: values.orderId,
        receiverName: values.receiverName,
        receiverPhone: values.receiverPhone,
        receiverAddress: values.receiverAddress,
        senderName: values.senderName,
        senderPhone: values.senderPhone,
        senderAddress: values.senderAddress,
      });

      message.success("收货信息新增成功，已写入数据库");
      setAddVisible(false);
      setAddOrderPreview(null);
      addForm.resetFields();
      fetchReceiveList(params, activeProvince);
      fetchReceiveMetrics();
    } catch (error) {
      if ((error as any)?.errorFields) {
        return;
      }
      message.error("收货信息新增失败！");
      console.error(error);
    } finally {
      setAddSaving(false);
    }
  };

  const handleView = (record: any) => {
    setCurrentRecord(record);
    setDetailVisible(true);
  };

  const handleEdit = (record: any) => {
    setCurrentRecord(record);
    editForm.setFieldsValue({
      receiverName: record.receiverName,
      receiverPhone: record.receiverPhone,
      receiverAddress: record.receiverAddress,
      senderName: record.senderName,
      senderPhone: record.senderPhone,
      senderAddress: record.senderAddress,
    });
    setEditVisible(true);
  };

  const handleSaveEdit = async () => {
    if (!currentRecord) {
      return;
    }

    try {
      const values = await editForm.validateFields();
      setSaving(true);
      await orderApi.updateReceive({
        receiveId: currentRecord.receiveId,
        orderId: currentRecord.orderId,
        ...values,
      });
      message.success("收货信息修改成功！");
      setEditVisible(false);
      fetchReceiveList(params, activeProvince);
      fetchReceiveMetrics();
    } catch (error) {
      if ((error as any)?.errorFields) {
        return;
      }
      message.error("收货信息修改失败！");
      console.error(error);
    } finally {
      setSaving(false);
    }
  };

  // 删除收货信息（Long类型主键）
  const handleDelete = (receiveId) => {
    orderApi
      .deleteReceive(receiveId)
      .then(() => {
        message.success("删除成功！");
        fetchReceiveList(params, activeProvince);
        fetchReceiveMetrics();
      })
      .catch(() => {
        message.error("删除失败！");
      });
  };

  const handleBatchDelete = async () => {
    if (!selectedRowKeys.length) {
      return;
    }

    try {
      await orderApi.deleteReceive(selectedRowKeys as any);
      message.success(`已删除 ${selectedRowKeys.length} 个收货记录`);
      setSelectedRowKeys([]);
      setSelectedRows([]);
      fetchReceiveList(params, activeProvince);
      fetchReceiveMetrics();
    } catch (error) {
      message.error("批量删除失败！");
      console.error(error);
    }
  };

  const handleBatchMarkReceived = () => {
    message.warning("当前收货状态由物流表 signTime / logisticsStatus 推导，xm_order_receive 不存在 receive_status 字段，请到对应物流记录录入签收信息");
  };

  const handleBatchExport = () => {
    if (!selectedRows.length) {
      message.warning("请先选择要导出的收货记录");
      return;
    }

    try {
      exportReceiveRowsToCsv(selectedRows);
      message.success(`已导出 ${selectedRows.length} 条收货记录`);
    } catch (error) {
      message.error("批量导出失败！");
      console.error(error);
    }
  };

  const handleCopyOrderId = async (orderId: string) => {
    if (!orderId) {
      message.warning("当前记录没有可复制的订单ID");
      return;
    }

    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(String(orderId));
      } else {
        const textArea = document.createElement("textarea");
        textArea.value = String(orderId);
        textArea.style.position = "fixed";
        textArea.style.opacity = "0";
        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();
        document.execCommand("copy");
        document.body.removeChild(textArea);
      }
      message.success(`订单ID ${orderId} 已复制`);
    } catch (error) {
      message.error("复制失败，请手动复制订单ID");
      console.error(error);
    }
  };

  useEffect(() => {
    fetchReceiveList();
    fetchReceiveMetrics();
  }, []);

  useEffect(() => {
    // 初始化所有图表
    const timer = setTimeout(() => {
      initActivityChart();
    }, 500);

    // 窗口大小变化时重新调整图表
    const handleResize = () => {
      const chartRefs = [activityChartRef];
      chartRefs.forEach(ref => {
        if (ref.current) {
          const chart = echarts.getInstanceByDom(ref.current);
          if (chart) chart.resize();
        }
      });
    };
    window.addEventListener('resize', handleResize);

    return () => {
      clearTimeout(timer);
      window.removeEventListener('resize', handleResize);
      // 销毁所有图表实例
      const chartRefs = [activityChartRef];
      chartRefs.forEach(ref => {
        if (ref.current) {
          const chart = echarts.getInstanceByDom(ref.current);
          if (chart) chart.dispose();
        }
      });
    };
  }, []);

  useEffect(() => {
    initActivityChart();
  }, [activityTrend]);

  return (
    <div style={{ padding: 20, background: "#f5f5f5", minHeight: "100vh" }}>
      {/* 第一屏：数据总览区 */}
      <Row gutter={16} style={{ marginBottom: 16 }}>
        {/* 4个KPI卡片 */}
        <Col span={6}>
          <Card hoverable style={{ borderRadius: 8, height: 150 }} bodyStyle={{ padding: "20px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", height: "100%" }}>
              <div>
                <div style={{ color: "#999", fontSize: 14, marginBottom: 8 }}>今日新增收货地址</div>
                <div style={{ fontSize: 28, fontWeight: "bold", color: "#1890ff" }}>
                  {metrics.todayNewAddresses ?? "--"}
                </div>
                <div style={{ color: metrics.hasCreateTime ? "#52c41a" : "#999", fontSize: 12, marginTop: 4 }}>
                  {metrics.hasCreateTime ? "基于订单表 orderTime 统计" : "后端未提供订单时间字段"}
                </div>
              </div>
              <div style={{ fontSize: 40, color: "#e6f7ff" }}>
                <EnvironmentOutlined />
              </div>
            </div>
          </Card>
        </Col>
        <Col span={6}>
          <Card hoverable style={{ borderRadius: 8, height: 150 }} bodyStyle={{ padding: "20px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", height: "100%" }}>
              <div>
                <div style={{ color: "#999", fontSize: 14, marginBottom: 8 }}>待确认收货订单</div>
                <div style={{ fontSize: 28, fontWeight: "bold", color: "#fa8c16" }}>
                  {metrics.pendingReceiveOrders ?? "--"}
                  {metrics.pendingReceiveOrders !== null && (
                    <Badge count={metrics.pendingReceiveOrders} style={{ marginLeft: 8, backgroundColor: "#ff4d4f" }} />
                  )}
                </div>
                <div style={{ color: metrics.hasReceiveStatus ? "#ff4d4f" : "#999", fontSize: 12, marginTop: 4 }}>
                  {metrics.hasReceiveStatus ? "基于订单表 + 物流表关联统计" : "后端未提供订单/物流关联数据"}
                </div>
              </div>
              <div style={{ fontSize: 40, color: "#fff7e6" }}>
                <CalendarOutlined />
              </div>
            </div>
          </Card>
        </Col>
        <Col span={6}>
          <Card hoverable style={{ borderRadius: 8, height: 150 }} bodyStyle={{ padding: "20px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", height: "100%" }}>
              <div>
                <div style={{ color: "#999", fontSize: 14, marginBottom: 8 }}>全国覆盖省份数</div>
                <div style={{ fontSize: 28, fontWeight: "bold", color: "#52c41a" }}>
                  {metrics.coveredProvinces}/34
                </div>
                <div style={{ color: "#52c41a", fontSize: 12, marginTop: 4 }}>
                  覆盖率 {((metrics.coveredProvinces / 34) * 100).toFixed(1)}%
                </div>
              </div>
              <div style={{ fontSize: 40, color: "#f6ffed" }}>
                <EnvironmentOutlined />
              </div>
            </div>
          </Card>
        </Col>
        <Col span={6}>
          <Card hoverable style={{ borderRadius: 8, height: 150 }} bodyStyle={{ padding: "20px" }}>
            <div style={{ height: "100%" }}>
              <div style={{ color: "#999", fontSize: 14, marginBottom: 8 }}>最近7天收货活跃度</div>
              {activityAvailable ? (
                <div ref={activityChartRef} style={{ height: 90 }} />
              ) : (
                <div style={{ color: "#999", fontSize: 12, lineHeight: "90px", textAlign: "center" }}>
                  后端未提供订单时间字段 orderTime，无法统计趋势
                </div>
              )}
            </div>
          </Card>
        </Col>
      </Row>

      {/* 智能筛选与批量操作区 */}
      <Card style={{ marginBottom: 16, borderRadius: 8 }}>
        <Space direction="vertical" style={{ width: "100%" }}>
          <Space wrap>
            <Input
              placeholder="收货人姓名"
              value={params.receiverName}
              onChange={(e) => setParams({ ...params, receiverName: e.target.value })}
              style={{ width: 180 }}
            />
            <Input
              placeholder="手机号"
              value={params.receiverPhone}
              onChange={(e) => setParams({ ...params, receiverPhone: e.target.value })}
              style={{ width: 180 }}
            />
            <Input
              placeholder="关联订单ID"
              value={params.orderId}
              onChange={(e) => setParams({ ...params, orderId: e.target.value })}
              style={{ width: 180 }}
            />
            <Select
              placeholder="收货状态"
              value={params.receiveStatus}
              onChange={(v) => setParams({ ...params, receiveStatus: v })}
              style={{ width: 120 }}
              options={[
                { label: "全部", value: "" },
                { label: "已收货", value: "1" },
                { label: "未收货", value: "0" },
              ]}
              allowClear
            />
            <Select
              placeholder="时间范围"
              value={params.timeRange}
              onChange={(v) => setParams({ ...params, timeRange: v })}
              style={{ width: 120 }}
              options={[
                { label: "全部", value: "" },
                { label: "今日", value: "today" },
                { label: "本周", value: "week" },
                { label: "本月", value: "month" },
              ]}
              allowClear
            />
            <Button type="primary" icon={<SearchOutlined />} onClick={handleSearch}>
              查询
            </Button>
            <Button onClick={handleReset}>
              重置
            </Button>
            <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>
              新增收货信息
            </Button>
          </Space>

          {/* 地址标签云 */}
          <div style={{ padding: "16px 0", borderTop: "1px solid #f0f0f0" }}>
            <div style={{ marginBottom: 8, fontSize: 14, fontWeight: "bold" }}>热门收货省份</div>
            <Space wrap>
              {hotProvinces.map((province, index) => (
                <Tag
                  key={index}
                  color={activeProvince === province ? "processing" : "blue"}
                  style={{ fontSize: 14, cursor: "pointer" }}
                  onClick={() => {
                    const nextProvince = activeProvince === province ? "" : province;
                    const nextParams = { ...params, pageNum: 1 };
                    setActiveProvince(nextProvince);
                    setParams(nextParams);
                    fetchReceiveList(nextParams, nextProvince);
                  }}
                >
                  {province}
                </Tag>
              ))}
              {hotProvinces.length === 0 && <span style={{ color: "#999" }}>暂无可统计的省份数据</span>}
            </Space>
            {activeProvince && (
              <div style={{ marginTop: 8, color: "#666", fontSize: 12 }}>
                当前按省份筛选：{activeProvince}
              </div>
            )}
          </div>

          {/* 批量操作栏 */}
          {selectedRowKeys.length > 0 && (
            <div style={{ padding: "12px 0", borderTop: "1px solid #f0f0f0", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <Space>
                <span style={{ fontWeight: "bold" }}>已选择 {selectedRowKeys.length} 项</span>
                <Button size="small" onClick={handleBatchMarkReceived}>批量标记已收货</Button>
                <Button size="small" onClick={handleBatchExport}>批量导出</Button>
                <Button size="small" onClick={() => message.info('批量打印收货单')}>批量打印收货单</Button>
                <Popconfirm
                  title="确认批量删除"
                  description={`确定删除已选中的 ${selectedRowKeys.length} 条收货记录吗？`}
                  okText="确认删除"
                  cancelText="取消"
                  onConfirm={handleBatchDelete}
                >
                  <Button size="small" danger icon={<DeleteOutlined />}>
                    批量删除
                  </Button>
                </Popconfirm>
              </Space>
            </div>
          )}
        </Space>
      </Card>

      {/* 第三屏：表格联动区 */}
      <Row gutter={16}>
        <Col span={24}>
          <Card title="收货列表" style={{ borderRadius: 8, height: "100%" }}>
            <div style={{ overflowX: 'auto' }}>
              <Spin spinning={loading}>
                <Table
                  scroll={{ x: 'max-content' }}
                  columns={[
                    {
                      title: "收货ID",
                      dataIndex: "receiveId",
                      key: "receiveId",
                    },
                    {
                      title: "关联订单ID",
                      dataIndex: "orderId",
                      key: "orderId",
                      render: (v) => (
                        <div>
                          <div>{v}</div>
                          <div
                            style={{ fontSize: 12, color: "#1890ff", cursor: "pointer" }}
                            onClick={() => handleCopyOrderId(v)}
                          >
                            复制
                          </div>
                        </div>
                      ),
                    },
                    {
                      title: "收货人姓名",
                      dataIndex: "receiverName",
                      key: "receiverName",
                      render: (v) => (
                        <div style={{ display: "flex", alignItems: "center" }}>
                          <UserOutlined style={{ marginRight: 8, color: "#1890ff" }} />
                          <span>{v}</span>
                        </div>
                      ),
                    },
                    {
                      title: "手机号",
                      dataIndex: "receiverPhone",
                      key: "receiverPhone",
                      render: (v) => (
                        <Tooltip title={v}>
                          <span>{v ? v.replace(/(\d{3})\d{4}(\d{4})/, '$1****$2') : '-'}</span>
                        </Tooltip>
                      ),
                    },
                    {
                      title: "省市区",
                      dataIndex: "addressRegion",
                      key: "addressRegion",
                      render: (v) => (
                        <div>
                          {v ? v.split('/').map((item, index) => (
                            <Tag key={index} size="small" style={{ marginRight: 4, marginBottom: 4 }}>
                              {item}
                            </Tag>
                          )) : '-'}
                        </div>
                      ),
                    },
                    {
                      title: "详细地址",
                      dataIndex: "addressDetail",
                      key: "addressDetail",
                      render: (v) => (
                        <Tooltip title={v}>
                          <span style={{ maxWidth: 200, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                            {v || '-'}
                          </span>
                        </Tooltip>
                      ),
                    },
                    {
                      title: "收货状态",
                      dataIndex: "receiveStatus",
                      key: "receiveStatus",
                      render: (v) => {
                        const status = formatReceiveStatus(v);
                        return (
                          <div>
                            <Tag color={status.color}>
                              {status.text}
                            </Tag>
                            <Progress
                              percent={status.percent}
                              size="small"
                              strokeColor={status.color === "green" ? "#52c41a" : "#fa8c16"}
                              showInfo={false}
                              style={{ width: 80, marginTop: 8 }}
                            />
                          </div>
                        )
                      },
                    },
                    {
                      title: "订单时间",
                      dataIndex: "createTime",
                      key: "createTime",
                      render: (v) => v || '-',
                    },
                    {
                      title: "操作",
                      key: "action",
                      render: (_, record) => (
                        <Space size="small">
                          <Button
                            type="link"
                            onClick={() => handleView(record)}
                          >
                            查看
                          </Button>
                          <Button type="link" onClick={() => handleEdit(record)}>
                            编辑
                          </Button>
                          <Popconfirm
                            title="确认删除"
                            description={`确定删除收货记录 ${record.receiveId} 吗？`}
                            okText="确认删除"
                            cancelText="取消"
                            onConfirm={() => handleDelete(record.receiveId)}
                          >
                            <Button
                              type="link"
                              danger
                              icon={<DeleteOutlined />}
                            >
                              删除
                            </Button>
                          </Popconfirm>
                        </Space>
                      ),
                    },
                  ]}
                  dataSource={list}
                  rowKey="receiveId"
                  rowSelection={{
                    selectedRowKeys,
                    onChange: (keys, rows) => {
                      setSelectedRowKeys(keys);
                      setSelectedRows(rows);
                    },
                  }}
                  pagination={{
                    current: params.pageNum,
                    pageSize: params.pageSize,
                    total,
                    showTotal: (total) => `共 ${total} 条记录`,
                    showSizeChanger: true,
                  }}
                  onChange={handleTableChange}
                />
              </Spin>
            </div>
          </Card>
        </Col>
      </Row>

      <Modal
        title="新增收货信息"
        open={addVisible}
        onCancel={() => {
          setAddVisible(false);
          setAddOrderPreview(null);
        }}
        onOk={handleSaveAdd}
        confirmLoading={addSaving}
        okText="保存"
        cancelText="取消"
        width={760}
      >
        <Form form={addForm} layout="vertical">
          <Form.Item label="关联订单ID" name="orderId" rules={[{ required: true, message: "请选择关联订单ID" }]}>
            <Select
              placeholder="请选择未绑定收货信息的订单"
              loading={loadingOrders}
              disabled={!loadingOrders && availableOrders.length === 0}
              onDropdownVisibleChange={(visible) => {
                setOrderDropdownVisible(visible);
                if (visible) {
                  fetchAvailableOrders(); // 下拉列表显示时重新获取可用订单
                }
              }}
              onSelect={(orderId) => {
                inspectOrderForAdd(orderId).catch(() => {
                  message.warning("未查询到该订单，请检查订单ID后再新增收货信息");
                });
              }}
              filterOption={(input, option) => {
                if (!option) return false;
                const orderId = option.value;
                return orderId.toLowerCase().includes(input.toLowerCase());
              }}
              notFoundContent={loadingOrders ? <Spin size="small" /> : "暂无未绑定收货信息的订单"}
              style={{ width: '100%' }}
            >
              {availableOrders.map((order) => {
                const orderId = order.orderId;
                const orderTime = order.orderTime || "-";
                const terrace = order.terrace || "-";
                const totalAmount = order.totalAmount || "-";
                return (
                  <Select.Option key={orderId} value={orderId}>
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <div style={{ fontWeight: 'bold' }}>{orderId}</div>
                      <div style={{ fontSize: '12px', color: '#666' }}>
                        平台: {terrace} | 时间: {orderTime} | 金额: {totalAmount}
                      </div>
                    </div>
                  </Select.Option>
                );
              })}
            </Select>
          </Form.Item>
          {addOrderChecking && <Alert type="info" showIcon message="正在校验订单并加载订单信息..." style={{ marginBottom: 16 }} />}
          {addOrderPreview && (
            <Alert
              type={addOrderPreview.hasReceive ? "warning" : "success"}
              showIcon
              style={{ marginBottom: 16 }}
              message={addOrderPreview.hasReceive ? "该订单已存在收货信息，提交时会自动切换到编辑" : "订单校验通过，可直接新增收货信息"}
              description={`订单ID：${addOrderPreview.orderId} | 平台：${addOrderPreview.terrace} | 订单状态：${addOrderPreview.orderStatus} | 下单时间：${addOrderPreview.orderTime} | 总金额：${addOrderPreview.totalAmount}`}
            />
          )}
          <Form.Item label="收货人姓名" name="receiverName" rules={[{ required: true, message: "请输入收货人姓名" }]}>
            <Input placeholder="请输入收货人姓名" />
          </Form.Item>
          <Form.Item label="手机号" name="receiverPhone" rules={phoneRules}>
            <Input placeholder="请输入手机号" maxLength={11} />
          </Form.Item>
          <Form.Item label="收货地址" name="receiverAddress" rules={[{ required: true, message: "请输入收货地址" }]}>
            <Input.TextArea rows={3} placeholder="请输入完整收货地址" />
          </Form.Item>
          <Form.Item label="寄件人姓名" name="senderName" rules={[{ required: true, message: "请输入寄件人姓名" }]}>
            <Input placeholder="请输入寄件人姓名" />
          </Form.Item>
          <Form.Item label="寄件人电话" name="senderPhone" rules={phoneRules}>
            <Input placeholder="请输入寄件人电话" maxLength={11} />
          </Form.Item>
          <Form.Item label="寄件地址" name="senderAddress" rules={[{ required: true, message: "请输入寄件地址" }]}>
            <Input.TextArea rows={3} placeholder="请输入寄件地址" />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title="查看收货信息"
        open={detailVisible}
        footer={null}
        onCancel={() => setDetailVisible(false)}
        width={760}
      >
        <Descriptions bordered column={2} size="small">
          <Descriptions.Item label="收货ID">{currentRecord?.receiveId || "-"}</Descriptions.Item>
          <Descriptions.Item label="关联订单ID">{currentRecord?.orderId || "-"}</Descriptions.Item>
          <Descriptions.Item label="收货人姓名">{currentRecord?.receiverName || "-"}</Descriptions.Item>
          <Descriptions.Item label="手机号">{currentRecord?.receiverPhone || "-"}</Descriptions.Item>
          <Descriptions.Item label="省市区">{currentRecord?.addressRegion || "-"}</Descriptions.Item>
          <Descriptions.Item label="收货状态">{currentRecord?.receiveStatus || "-"}</Descriptions.Item>
          <Descriptions.Item label="订单时间">{currentRecord?.createTime || "-"}</Descriptions.Item>
          <Descriptions.Item label="寄件人姓名">{currentRecord?.senderName || "-"}</Descriptions.Item>
          <Descriptions.Item label="寄件人电话">{currentRecord?.senderPhone || "-"}</Descriptions.Item>
          <Descriptions.Item label="详细地址" span={2}>{currentRecord?.receiverAddress || "-"}</Descriptions.Item>
          <Descriptions.Item label="寄件地址" span={2}>{currentRecord?.senderAddress || "-"}</Descriptions.Item>
        </Descriptions>
      </Modal>

      <Modal
        title="编辑收货信息"
        open={editVisible}
        onCancel={() => setEditVisible(false)}
        onOk={handleSaveEdit}
        confirmLoading={saving}
        okText="保存"
        cancelText="取消"
        width={760}
      >
        <Form form={editForm} layout="vertical">
          <Form.Item label="收货人姓名" name="receiverName" rules={[{ required: true, message: "请输入收货人姓名" }]}>
            <Input placeholder="请输入收货人姓名" />
          </Form.Item>
          <Form.Item label="手机号" name="receiverPhone" rules={phoneRules}>
            <Input placeholder="请输入手机号" />
          </Form.Item>
          <Form.Item label="收货地址" name="receiverAddress" rules={[{ required: true, message: "请输入收货地址" }]}>
            <Input.TextArea rows={3} placeholder="请输入收货地址" />
          </Form.Item>
          <Form.Item label="寄件人姓名" name="senderName" rules={[{ required: true, message: "请输入寄件人姓名" }]}>
            <Input placeholder="请输入寄件人姓名" />
          </Form.Item>
          <Form.Item label="寄件人电话" name="senderPhone" rules={phoneRules}>
            <Input placeholder="请输入寄件人电话" />
          </Form.Item>
          <Form.Item label="寄件地址" name="senderAddress" rules={[{ required: true, message: "请输入寄件地址" }]}>
            <Input.TextArea rows={3} placeholder="请输入寄件地址" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default ReceiveManage;
