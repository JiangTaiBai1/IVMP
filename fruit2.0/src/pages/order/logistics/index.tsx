import React, { useState, useEffect, useRef } from "react";
import {
  Table, Button, Space, Input, message, Card, Spin, Select, Row, Col, Tag, Progress, Badge, Modal, Form, Timeline, Empty, Descriptions, Popconfirm
} from "antd";
import {
  SearchOutlined,
  PlusOutlined,
  DeleteOutlined,
  ArrowUpOutlined,
  ArrowDownOutlined,
  WarningOutlined,
  BarChartOutlined,
  ClockCircleOutlined,
  CarOutlined,
  AlertOutlined
} from "@ant-design/icons";
import * as echarts from "echarts";
import { orderApi } from "@/services/xm/orderApi";
import dayjs from "dayjs";

const extractList = (payload) => {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.list)) return payload.list;
  if (Array.isArray(payload?.rows)) return payload.rows;
  if (Array.isArray(payload?.data?.list)) return payload.data.list;
  if (Array.isArray(payload?.data?.rows)) return payload.data.rows;
  return [];
};

const LogisticsManage = () => {
  const [list, setList] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [selectedRowKeys, setSelectedRowKeys] = useState([]);
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [editingRecord, setEditingRecord] = useState(null);
  const [editForm] = Form.useForm();
  const [detailModalVisible, setDetailModalVisible] = useState(false);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailRecord, setDetailRecord] = useState(null);
  const [nodeModalVisible, setNodeModalVisible] = useState(false);
  const [nodeList, setNodeList] = useState([]);
  const [nodeLoading, setNodeLoading] = useState(false);
  const [nodeTarget, setNodeTarget] = useState(null);
  const [addressModalVisible, setAddressModalVisible] = useState(false);
  const [addressLoading, setAddressLoading] = useState(false);
  const [addressRecord, setAddressRecord] = useState(null);
  const [addressForm] = Form.useForm();
  const [batchCompanyVisible, setBatchCompanyVisible] = useState(false);
  const [batchSubmitting, setBatchSubmitting] = useState(false);
  const [batchCompanyForm] = Form.useForm();
  const [params, setParams] = useState({
    pageNum: 1,
    pageSize: 10,
    logisticsId: "", // 物流ID/运单号
    orderId: "", // 关联订单ID
    logisticsCompany: "", // 物流公司
    logisticsStatus: "", // 物流状态
  });

  // 图表引用
  const trendLineRef = useRef(null);

  // 统计数据
  const [statistics, setStatistics] = useState({
    in_transit: 156,
    today_shipments: 89,
    today_shipments_trend: 0,
    avg_delivery_time: 28.5,
    avg_delivery_time_trend: -2,
    abnormal_packages: 8,
    company_data: [
      { name: "顺丰", value: 35 },
      { name: "中通", value: 28 },
      { name: "圆通", value: 22 },
      { name: "韵达", value: 10 },
      { name: "其他", value: 5 },
    ],
  });
  const [trendSeries, setTrendSeries] = useState({
    dates: [],
    avgDeliveryHours: [],
    abnormalRates: [],
  });

  // 获取物流列表
  const normalizeLogistics = (item) => ({
    ...item,
    logisticsId: item.logisticsId,
    orderId: item.orderId,
    logisticsCompany: item.logisticsCompany,
    logisticsStatus: item.logisticsStatus,
    shipTime: item.shipTime,
    collectTime: item.collectTime,
    signTime: item.signTime,
    createTime: item.createTime,
    updateTime: item.updateTime,
    transportTaskId: item.transportTaskId,
    currentLocation: item.currentLocation || item.location,
    estimatedTime: item.estimatedTime,
    urgeCount: item.urgeCount,
    urgeTime: item.urgeTime,
  });

  const normalizeOrder = (item) => ({
    ...item,
    orderId: item.orderId,
    orderTime: item.orderTime,
    terrace: item.terrace,
    payStatus: item.payStatus,
    payMethod: item.payMethod,
    orderStatus: item.orderStatus,
    totalAmount: item.totalAmount,
  });

  const normalizeItem = (item) => ({
    ...item,
    itemId: item.itemId,
    orderId: item.orderId,
    fruitGrade: item.fruitGrade,
    fruitQuantity: item.fruitQuantity,
    unitPrice: item.unitPrice,
    itemAmount: item.itemAmount,
  });

  const normalizePayment = (item) => ({
    ...item,
    recordId: item.recordId,
    orderId: item.orderId,
    payNo: item.payNo,
    channelTradeNo: item.channelTradeNo,
    payMethod: item.payMethod,
    payAmount: item.payAmount,
    payStatus: item.payStatus,
    payTime: item.payTime,
    remark: item.remark,
  });

  const normalizeReceive = (item) => ({
    ...item,
    receiveId: item.receiveId,
    orderId: item.orderId,
    receiverName: item.receiverName,
    receiverPhone: item.receiverPhone,
    receiverAddress: item.receiverAddress,
  });

  const buildLogisticsPayload = (record, overrides = {}) => {
    const normalized = normalizeLogistics(record || {});
    const merged = { ...normalized, ...overrides };
    return {
      ...record,
      ...merged,
      logisticsId: merged.logisticsId,
      orderId: merged.orderId,
      logisticsCompany: merged.logisticsCompany,
      logisticsStatus: merged.logisticsStatus,
      shipTime: merged.shipTime,
      collectTime: merged.collectTime,
      signTime: merged.signTime,
      currentLocation: merged.currentLocation,
      estimatedTime: merged.estimatedTime,
      transportTaskId: merged.transportTaskId,
      urgeCount: merged.urgeCount,
      urgeTime: merged.urgeTime,
    };
  };

  const getEstimatedArrivalText = (record) => {
    const logistics = normalizeLogistics(record || {});
    if (logistics.signTime) {
      return '已送达';
    }
    if (logistics.estimatedTime) {
      return logistics.estimatedTime;
    }
    if (logistics.shipTime) {
      return dayjs(logistics.shipTime).add(24, 'hour').format('MM-DD HH:mm');
    }
    return '--';
  };

  const copyTrackingNo = async (trackingNo) => {
    if (!trackingNo) {
      message.warning('暂无可复制的物流单号');
      return;
    }
    try {
      await navigator.clipboard.writeText(trackingNo);
      message.success(`物流单号 ${trackingNo} 已复制`);
    } catch (error) {
      message.error('复制失败，请检查浏览器权限');
    }
  };

  const buildQueryParams = (override) => {
    const merged = { ...params, ...(override || {}) };
    return Object.fromEntries(
      Object.entries({
        pageNum: merged.pageNum,
        pageSize: merged.pageSize,
        logisticsId: merged.logisticsId,
        orderId: merged.orderId,
        logisticsCompany: merged.logisticsCompany,
        logisticsStatus: merged.logisticsStatus,
      }).filter(([, value]) => value !== undefined && value !== null && value !== "")
    );
  };

  const fetchLogisticsList = async (overrideParams) => {
    setLoading(true);
    try {
      const res = await orderApi.getLogisticsList(buildQueryParams(overrideParams));
      const data = (res.list || []).map(normalizeLogistics);
      setList(data);
      setTotal(res.total || data.length);
    } catch (error) {
      message.error("获取物流信息失败！");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  // 获取统计数据
  const fetchStatistics = async () => {
    try {
      const res = await orderApi.getLogisticsStatistics?.();
      const data = res?.data || res || {};

      if (data.totalCount != null) {
        setStatistics({
          in_transit: data.inTransitCount || 0,
          today_shipments: data.todayShipments || 0,
          today_shipments_trend: 0,
          avg_delivery_time: data.avgDeliveryDays ? data.avgDeliveryDays * 24 : 0,
          avg_delivery_time_trend: 0,
          abnormal_packages: data.abnormalCount || 0,
          company_data: [],
        });
        return;
      }

      const listRes = await orderApi.getLogisticsList({ pageNum: 1, pageSize: 1000 });
      const listData = (listRes.list || []).map(normalizeLogistics);
      const inTransit = listData.filter((item) => ['运输中', '派送中'].includes(item.logisticsStatus)).length;
      const todayShipments = listData.filter((item) => item.shipTime && dayjs(item.shipTime).isSame(dayjs(), 'day')).length;
      const yesterdayShipments = listData.filter((item) => item.shipTime && dayjs(item.shipTime).isSame(dayjs().subtract(1, 'day'), 'day')).length;
      const deliveryDurations = listData
        .filter((item) => item.shipTime && item.signTime)
        .map((item) => dayjs(item.signTime).diff(dayjs(item.shipTime), 'hour', true));
      const avgDeliveryTime = deliveryDurations.length
        ? Number((deliveryDurations.reduce((a, b) => a + b, 0) / deliveryDurations.length).toFixed(1))
        : 0;
      const abnormalPackages = listData.filter((item) => item.logisticsStatus === '异常').length;
      const companyMap = listData.reduce((acc, item) => {
        const name = item.logisticsCompany || '未知';
        acc[name] = (acc[name] || 0) + 1;
        return acc;
      }, {});
      const companyData = Object.entries(companyMap).map(([name, value]) => ({ name, value }));

      const last7Days = Array.from({ length: 7 }, (_, i) => dayjs().subtract(6 - i, 'day'));
      const trendBuckets = last7Days.reduce((acc, date) => {
        acc[date.format('YYYY-MM-DD')] = {
          label: date.format('MM-DD'),
          totalCount: 0,
          abnormalCount: 0,
          durationSum: 0,
          durationCount: 0,
        };
        return acc;
      }, {} as Record<string, { label: string; totalCount: number; abnormalCount: number; durationSum: number; durationCount: number }>);

      listData.forEach((item) => {
        const bucketSourceTime = item.shipTime || item.collectTime || item.createTime || item.updateTime;
        if (bucketSourceTime) {
          const key = dayjs(bucketSourceTime).format('YYYY-MM-DD');
          if (trendBuckets[key]) {
            trendBuckets[key].totalCount += 1;
            if (item.logisticsStatus === '异常') {
              trendBuckets[key].abnormalCount += 1;
            }
          }
        }

        if (item.shipTime && item.signTime) {
          const durationKey = dayjs(item.signTime).format('YYYY-MM-DD');
          if (trendBuckets[durationKey]) {
            trendBuckets[durationKey].durationSum += dayjs(item.signTime).diff(dayjs(item.shipTime), 'hour', true);
            trendBuckets[durationKey].durationCount += 1;
          }
        }
      });

      const orderedTrend = last7Days.map((date) => trendBuckets[date.format('YYYY-MM-DD')]);
      const latestAvg = orderedTrend[orderedTrend.length - 1]?.durationCount
        ? Number((orderedTrend[orderedTrend.length - 1].durationSum / orderedTrend[orderedTrend.length - 1].durationCount).toFixed(1))
        : avgDeliveryTime;
      const previousAvg = orderedTrend[orderedTrend.length - 2]?.durationCount
        ? Number((orderedTrend[orderedTrend.length - 2].durationSum / orderedTrend[orderedTrend.length - 2].durationCount).toFixed(1))
        : latestAvg;
      const avgTrend = Number((latestAvg - previousAvg).toFixed(1));
      const shipmentTrend = yesterdayShipments > 0
        ? Number((((todayShipments - yesterdayShipments) / yesterdayShipments) * 100).toFixed(1))
        : todayShipments > 0 ? 100 : 0;
      setTrendSeries({
        dates: orderedTrend.map((item) => item.label),
        avgDeliveryHours: orderedTrend.map((item) =>
          item.durationCount ? Number((item.durationSum / item.durationCount).toFixed(1)) : 0
        ),
        abnormalRates: orderedTrend.map((item) =>
          item.totalCount ? Number(((item.abnormalCount / item.totalCount) * 100).toFixed(1)) : 0
        ),
      });

      setStatistics({
        in_transit: inTransit,
        today_shipments: todayShipments,
        today_shipments_trend: shipmentTrend,
        avg_delivery_time: avgDeliveryTime,
        avg_delivery_time_trend: avgTrend,
        abnormal_packages: abnormalPackages,
        company_data: companyData.length ? companyData : [{ name: "未知", value: 0 }],
      });
    } catch (error) {
      console.error("获取统计数据失败", error);
    }
  };

  // 初始化物流时效趋势折线图
  const initTrendLineChart = () => {
    if (!trendLineRef.current) return;
    const chart = echarts.init(trendLineRef.current);
    const dates = trendSeries.dates.length
      ? trendSeries.dates
      : Array.from({ length: 7 }, (_, i) => dayjs().subtract(6 - i, "day").format("MM-DD"));
    const option = {
      tooltip: {
        trigger: "axis",
        backgroundColor: "rgba(0, 0, 0, 0.7)",
        textStyle: { color: "#fff" },
        padding: 12,
        borderRadius: 8
      },
      legend: {
        data: ['平均时效(小时)', '异常率(%)'],
        top: 10,
        textStyle: { fontSize: 14, color: "#666" }
      },
      grid: {
        left: "3%",
        right: "4%",
        bottom: "3%",
        top: "15%",
        containLabel: true
      },
      xAxis: {
        type: "category",
        data: dates,
        axisLabel: { fontSize: 12, color: "#666" },
        axisLine: { lineStyle: { color: "#e8e8e8" } },
        axisTick: { show: false }
      },
      yAxis: [
        {
          type: "value",
          name: "小时",
          nameTextStyle: { fontSize: 12, color: "#666" },
          axisLabel: { fontSize: 12, color: "#666" },
          axisLine: { lineStyle: { color: "#e8e8e8" } },
          splitLine: { lineStyle: { color: "#f5f5f5" } }
        },
        {
          type: "value",
          name: "%",
          nameTextStyle: { fontSize: 12, color: "#666" },
          min: 0,
          max: 20,
          axisLabel: { fontSize: 12, color: "#666" },
          axisLine: { lineStyle: { color: "#e8e8e8" } },
          splitLine: { show: false }
        }
      ],
      series: [
        {
          name: '平均时效(小时)',
          type: 'line',
          smooth: true,
          lineStyle: { width: 3, color: "#1890ff" },
          areaStyle: {
            opacity: 0.3,
            color: "rgba(24, 144, 255, 0.3)"
          },
          itemStyle: { color: "#1890ff", borderWidth: 2, borderColor: "#fff" },
          emphasis: { itemStyle: { borderWidth: 4, borderColor: "#1890ff" } },
          data: trendSeries.avgDeliveryHours.length ? trendSeries.avgDeliveryHours : [0, 0, 0, 0, 0, 0, 0],
          animationDuration: 1500,
          animationEasing: "cubicOut"
        },
        {
          name: '异常率(%)',
          type: 'line',
          smooth: true,
          yAxisIndex: 1,
          lineStyle: { width: 3, color: "#ff4d4f" },
          areaStyle: {
            opacity: 0.3,
            color: "rgba(255, 77, 79, 0.3)"
          },
          itemStyle: { color: "#ff4d4f", borderWidth: 2, borderColor: "#fff" },
          emphasis: { itemStyle: { borderWidth: 4, borderColor: "#ff4d4f" } },
          data: trendSeries.abnormalRates.length ? trendSeries.abnormalRates : [0, 0, 0, 0, 0, 0, 0],
          animationDuration: 1500,
          animationEasing: "cubicOut"
        }
      ]
    };
    chart.setOption(option);
  };

  // 搜索/重置
  const handleSearch = () => {
    const nextParams = { ...params, pageNum: 1 };
    setParams(nextParams);
    fetchLogisticsList(nextParams);
  };
  const handleReset = () => {
    const nextParams = {
      pageNum: 1,
      pageSize: 10,
      logisticsId: "",
      orderId: "",
      logisticsCompany: "",
      logisticsStatus: "",
    };
    setParams(nextParams);
    fetchLogisticsList(nextParams);
  };

  // 分页切换
  const handleTableChange = (pagination) => {
    const nextParams = {
      ...params,
      pageNum: pagination.current,
      pageSize: pagination.pageSize,
    };
    setParams(nextParams);
    fetchLogisticsList(nextParams);
  };

  // 新增物流信息
  const handleAdd = () => {
    setEditingRecord(null);
    editForm.resetFields();
    setEditModalVisible(true);
  };

  const handleEdit = (record) => {
    setEditingRecord(record);
    editForm.setFieldsValue({
      logisticsId: record.logisticsId,
      orderId: record.orderId,
      logisticsCompany: record.logisticsCompany,
      logisticsStatus: record.logisticsStatus,
      shipTime: record.shipTime,
      collectTime: record.collectTime,
      signTime: record.signTime,
    });
    setEditModalVisible(true);
  };

  const handleEditSubmit = async () => {
    const values = await editForm.validateFields();
    const payload = {
      logisticsId: values.logisticsId,
      orderId: values.orderId,
      logisticsCompany: values.logisticsCompany,
      logisticsStatus: values.logisticsStatus,
      shipTime: values.shipTime,
      collectTime: values.collectTime,
      signTime: values.signTime,
    };

    try {
      if (editingRecord) {
        await orderApi.updateLogistics(payload);
        message.success('物流信息已更新');
      } else {
        await orderApi.addLogistics(payload);
        message.success('物流信息已新增');
      }
      setEditModalVisible(false);
      fetchLogisticsList();
      fetchStatistics();
    } catch (error) {
      message.error(editingRecord ? '更新失败' : '新增失败');
    }
  };

  const openDetail = async (record) => {
    setDetailRecord(null);
    setDetailModalVisible(true);
    setDetailLoading(true);
    try {
      const orderId = record.orderId;
      let lifecycleFull = null;
      try {
        lifecycleFull = orderId ? await orderApi.getMainLifecycleFull(orderId) : null;
      } catch (error) {
        lifecycleFull = null;
      }

      const lifecycleData = lifecycleFull || {};
      const lifecycleOrder = normalizeOrder(lifecycleData.order || {});
      const lifecycleReceive = normalizeReceive(
        lifecycleData.receive || extractList(lifecycleData.receiveList)[0] || extractList(lifecycleData.receives)[0] || {}
      );
      const lifecycleItems = extractList(lifecycleData.items).map(normalizeItem);
      const lifecycleLogisticsList = extractList(lifecycleData.logisticsList).map(normalizeLogistics);
      const lifecyclePayments = extractList(
        lifecycleData.paymentRecords || lifecycleData.payments || lifecycleData.paymentList || lifecycleData.paymentRecordList
      ).map(normalizePayment);

      let logistics = lifecycleLogisticsList.find((item) => item.logisticsId === record.logisticsId);
      let receive = lifecycleReceive;
      let order = lifecycleOrder;
      let items = lifecycleItems;
      let payments = lifecyclePayments;

      if (!logistics) {
        const [detailRes, receiveRes, orderRes, itemsRes] = await Promise.all([
          orderApi.getLogisticsDetail(record.logisticsId),
          orderApi.getReceiveList({
            pageNum: 1,
            pageSize: 10,
            orderId,
          }),
          orderId ? orderApi.getMainDetail(orderId) : Promise.resolve(null),
          orderId ? orderApi.getItemList({ pageNum: 1, pageSize: 100, orderId }) : Promise.resolve([]),
        ]);
        logistics = normalizeLogistics(detailRes?.data || detailRes || record);
        receive = normalizeReceive(extractList(receiveRes)[0] || {});
        order = normalizeOrder(orderRes?.data || orderRes || {});
        items = extractList(itemsRes).map(normalizeItem);
      }

      setDetailRecord({
        order,
        items,
        receive,
        payments,
        logistics: logistics || normalizeLogistics(record),
      });
    } catch (error) {
      message.error('获取物流详情失败');
      setDetailModalVisible(false);
    } finally {
      setDetailLoading(false);
    }
  };

  const openChangeAddress = async (record) => {
    setAddressModalVisible(true);
    setAddressRecord(null);
    setAddressLoading(true);
    try {
      const res = await orderApi.getReceiveList({
        pageNum: 1,
        pageSize: 10,
        orderId: record.orderId,
      });
      const receive = normalizeReceive((res.list || [])[0] || {});
      if (!receive.receiveId) {
        message.warning('未查询到收货信息，无法改址');
        setAddressModalVisible(false);
        return;
      }
      setAddressRecord(receive);
      addressForm.setFieldsValue({
        receiverName: receive.receiverName,
        receiverPhone: receive.receiverPhone,
        receiverAddress: receive.receiverAddress,
      });
    } catch (error) {
      message.error('获取收货地址失败');
      setAddressModalVisible(false);
    } finally {
      setAddressLoading(false);
    }
  };

  const handleAddressSubmit = async () => {
    const values = await addressForm.validateFields();
    if (!addressRecord?.receiveId) {
      message.error('缺少收货记录，无法改址');
      return;
    }
    setAddressLoading(true);
    try {
      await orderApi.updateReceive({
        ...addressRecord,
        receiveId: addressRecord.receiveId,
        orderId: addressRecord.orderId,
        receiverName: values.receiverName,
        receiverPhone: values.receiverPhone,
        receiverAddress: values.receiverAddress,
      });
      message.success('收货地址已更新');
      setAddressModalVisible(false);
      fetchLogisticsList();
    } catch (error) {
      message.error('改址失败');
    } finally {
      setAddressLoading(false);
    }
  };

  const handleIntercept = async (records) => {
    const targets = (records || []).map((item) => normalizeLogistics(item)).filter((item) => item.logisticsId);
    if (targets.length === 0) {
      message.warning('请选择需要拦截的物流记录');
      return;
    }
    setBatchSubmitting(true);
    try {
      await Promise.all(
        targets.map((item) =>
          orderApi.updateLogistics(
            buildLogisticsPayload(item, {
              logisticsStatus: '异常',
              currentLocation: item.currentLocation || '物流拦截中',
              updateTime: dayjs().format('YYYY-MM-DD HH:mm:ss'),
            })
          )
        )
      );
      message.success(`已拦截 ${targets.length} 条物流记录`);
      setSelectedRowKeys([]);
      fetchLogisticsList();
      fetchStatistics();
    } catch (error) {
      message.error('拦截失败');
    } finally {
      setBatchSubmitting(false);
    }
  };

  const openBatchCompanyModal = () => {
    if (selectedRowKeys.length === 0) {
      message.warning('请先选择物流记录');
      return;
    }
    batchCompanyForm.resetFields();
    setBatchCompanyVisible(true);
  };

  const handleBatchCompanySubmit = async () => {
    const values = await batchCompanyForm.validateFields();
    const selectedLogistics = list.filter((item) => selectedRowKeys.includes(item.logisticsId));
    if (selectedLogistics.length === 0) {
      message.warning('未找到选中的物流记录');
      return;
    }
    setBatchSubmitting(true);
    try {
      await Promise.all(
        selectedLogistics.map((item) =>
          orderApi.updateLogistics(
            buildLogisticsPayload(item, {
              logisticsCompany: values.logisticsCompany,
            })
          )
        )
      );
      message.success(`已更新 ${selectedLogistics.length} 条物流记录的物流公司`);
      setBatchCompanyVisible(false);
      setSelectedRowKeys([]);
      fetchLogisticsList();
      fetchStatistics();
    } catch (error) {
      message.error('批量修改物流公司失败');
    } finally {
      setBatchSubmitting(false);
    }
  };

  const handleBatchDelete = async () => {
    if (selectedRowKeys.length === 0) {
      message.warning('请先选择需要删除的记录');
      return;
    }
    setBatchSubmitting(true);
    try {
      await orderApi.deleteLogistics(selectedRowKeys);
      message.success(`已删除 ${selectedRowKeys.length} 条物流记录`);
      setSelectedRowKeys([]);
      fetchLogisticsList();
      fetchStatistics();
    } catch (error) {
      message.error('批量删除失败');
    } finally {
      setBatchSubmitting(false);
    }
  };

  const normalizeNode = (item) => ({
    ...item,
    nodeId: item.nodeId,
    orderId: item.orderId,
    logisticsId: item.logisticsId,
    nodeTime: item.nodeTime,
    nodeStatus: item.nodeStatus,
    nodeDesc: item.nodeDesc,
    location: item.location,
  });

  const sortNodesByTime = (items) =>
    [...items].sort((a, b) => {
      const at = a.nodeTime ? new Date(a.nodeTime).getTime() : 0;
      const bt = b.nodeTime ? new Date(b.nodeTime).getTime() : 0;
      return at - bt;
    });

  const buildTimelineFromLogistics = (record) => {
    const logistics = normalizeLogistics(record || {});
    const fallbackTime =
      logistics.updateTime || logistics.signTime || logistics.shipTime || logistics.collectTime || logistics.createTime;
    const nodes = [
      logistics.createTime
        ? {
            nodeId: `${logistics.logisticsId || logistics.orderId || 'logistics'}-created`,
            logisticsId: logistics.logisticsId,
            orderId: logistics.orderId,
            nodeTime: logistics.createTime,
            nodeStatus: '物流创建',
            nodeDesc: logistics.logisticsCompany ? `物流公司：${logistics.logisticsCompany}` : '已生成物流记录',
            location: logistics.currentLocation,
          }
        : null,
      logistics.collectTime
        ? {
            nodeId: `${logistics.logisticsId || logistics.orderId || 'logistics'}-collect`,
            logisticsId: logistics.logisticsId,
            orderId: logistics.orderId,
            nodeTime: logistics.collectTime,
            nodeStatus: '已揽收',
            nodeDesc: logistics.logisticsCompany ? `${logistics.logisticsCompany} 已揽收包裹` : '包裹已揽收',
            location: logistics.currentLocation,
          }
        : null,
      logistics.shipTime
        ? {
            nodeId: `${logistics.logisticsId || logistics.orderId || 'logistics'}-ship`,
            logisticsId: logistics.logisticsId,
            orderId: logistics.orderId,
            nodeTime: logistics.shipTime,
            nodeStatus: '运输中',
            nodeDesc: logistics.orderId ? `订单 ${logistics.orderId} 已发出` : '包裹运输中',
            location: logistics.currentLocation,
          }
        : null,
      logistics.logisticsStatus === '派送中' && fallbackTime
        ? {
            nodeId: `${logistics.logisticsId || logistics.orderId || 'logistics'}-dispatch`,
            logisticsId: logistics.logisticsId,
            orderId: logistics.orderId,
            nodeTime: fallbackTime,
            nodeStatus: '派送中',
            nodeDesc: '包裹正在派送',
            location: logistics.currentLocation,
          }
        : null,
      logistics.signTime
        ? {
            nodeId: `${logistics.logisticsId || logistics.orderId || 'logistics'}-sign`,
            logisticsId: logistics.logisticsId,
            orderId: logistics.orderId,
            nodeTime: logistics.signTime,
            nodeStatus: '已签收',
            nodeDesc: '包裹已完成签收',
            location: logistics.currentLocation,
          }
        : null,
      logistics.logisticsStatus === '异常' && fallbackTime
        ? {
            nodeId: `${logistics.logisticsId || logistics.orderId || 'logistics'}-exception`,
            logisticsId: logistics.logisticsId,
            orderId: logistics.orderId,
            nodeTime: fallbackTime,
            nodeStatus: '异常',
            nodeDesc: '物流状态异常，请及时处理',
            location: logistics.currentLocation,
          }
        : null,
    ].filter(Boolean);

    if (nodes.length > 0) {
      return sortNodesByTime(nodes);
    }

    if (!fallbackTime && !logistics.logisticsStatus) {
      return [];
    }

    return [
      {
        nodeId: `${logistics.logisticsId || logistics.orderId || 'logistics'}-status`,
        logisticsId: logistics.logisticsId,
        orderId: logistics.orderId,
        nodeTime: fallbackTime,
        nodeStatus: logistics.logisticsStatus || '物流处理中',
        nodeDesc: logistics.logisticsCompany ? `物流公司：${logistics.logisticsCompany}` : '物流记录已更新',
        location: logistics.currentLocation,
      },
    ];
  };

  const openTimeline = async (record) => {
    setNodeTarget(record);
    setNodeModalVisible(true);
    setNodeLoading(true);
    try {
      const orderId = record.orderId;
      if (orderId) {
        try {
          const lifecycleFull = await orderApi.getMainLifecycleFull(orderId);
          const nodeSource = extractList(
            lifecycleFull?.logisticsNodes || lifecycleFull?.nodes || lifecycleFull?.nodeList || lifecycleFull?.logisticsNodeList
          );
          if (nodeSource.length > 0) {
            const data = nodeSource
              .map(normalizeNode)
              .filter((item) => {
                const targetLogisticsId = record.logisticsId;
                return !targetLogisticsId || !item.logisticsId || item.logisticsId === targetLogisticsId;
              });
            if (data.length > 0) {
              setNodeList(sortNodesByTime(data));
              return;
            }
          }

          const timelineSource = extractList(lifecycleFull?.timeline);
          if (timelineSource.length > 0) {
            const timelineNodes = timelineSource
              .filter((item) => !item?.type || String(item.type).includes('logistics'))
              .map((item, index) => ({
                nodeId: item.id || item.nodeId || `timeline-${index}`,
                logisticsId: record.logisticsId,
                orderId,
                nodeTime: item.time || item.nodeTime || item.createTime,
                nodeStatus: item.title || item.nodeStatus || '物流事件',
                nodeDesc: item.detail || item.nodeDesc,
                location: item.location,
              }));
            if (timelineNodes.length > 0) {
              setNodeList(sortNodesByTime(timelineNodes));
              return;
            }
          }
        } catch (error) {
          // lifecycleFull 不可用时回退到原有逻辑
        }
      }

      const res = await orderApi.getLogisticsList({
        logisticsId: record.logisticsId,
        orderId: record.orderId,
        pageNum: 1,
        pageSize: 1,
      });
      const logisticsRecord = normalizeLogistics((res.list || [])[0] || record);
      let mergedNodes = buildTimelineFromLogistics(logisticsRecord);
      const transportTaskId = logisticsRecord.transportTaskId;

      if (transportTaskId) {
        try {
          const res = await orderApi.getTransportNodeList({
            transportTaskId,
            pageNum: 1,
            pageSize: 200,
          });
          const data = (res.list || []).map((item) => ({
            ...normalizeNode(item),
            logisticsId: item.logisticsId || logisticsRecord.logisticsId,
            orderId: item.orderId || logisticsRecord.orderId,
            nodeStatus: item.nodeType || item.nodeStatus,
            nodeDesc: item.remark || item.nodeDesc,
            location: item.location || logisticsRecord.currentLocation,
          }));
          if (data.length > 0) {
            mergedNodes = sortNodesByTime([...mergedNodes, ...data]);
          }
        } catch (transportError) {
          console.warn('运输节点补充加载失败，已回退为物流记录时间轴', transportError);
        }
      }
      setNodeList(mergedNodes);
    } catch (error) {
      message.error('获取物流节点失败');
      setNodeList([]);
    } finally {
      setNodeLoading(false);
    }
  };

  // 删除物流信息
  const handleDelete = (logisticsId) => {
    orderApi
      .deleteLogistics(logisticsId)
      .then(() => {
        message.success("删除成功！");
        fetchLogisticsList();
      })
      .catch(() => {
        message.error("删除失败！");
      });
  };

  useEffect(() => {
    fetchLogisticsList();
    fetchStatistics();
  }, []);

  useEffect(() => {
    // 初始化所有图表
    setTimeout(() => {
      initTrendLineChart();
    }, 100);

    return () => {
      // 销毁所有图表实例
      const chartRefs = [trendLineRef];
      chartRefs.forEach(ref => {
        if (ref.current) {
          const chart = echarts.getInstanceByDom(ref.current);
          if (chart) chart.dispose();
        }
      });
    };
  }, [statistics, trendSeries]);

  return (
    <div style={{ padding: 20, background: "#f5f5f5", minHeight: "100vh" }}>
      {/* 顶部物流全景数据看板 */}
      <Row gutter={16} style={{ marginBottom: 16 }}>
        <Col span={6}>
          <Card hoverable style={{ borderRadius: 8 }} bodyStyle={{ padding: "20px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div>
                <div style={{ color: "#999", fontSize: 14, marginBottom: 8 }}>在途包裹总数</div>
                <div style={{ fontSize: 28, fontWeight: "bold", color: "#1890ff" }}>
                  {statistics.in_transit}
                </div>
                <div style={{ color: "#52c41a", fontSize: 12, marginTop: 4 }}>
                  点击查看详情
                </div>
              </div>
              <div style={{ fontSize: 40, color: "#e6f7ff" }}>
                <CarOutlined />
              </div>
            </div>
          </Card>
        </Col>
        <Col span={6}>
          <Card hoverable style={{ borderRadius: 8 }} bodyStyle={{ padding: "20px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div>
                <div style={{ color: "#999", fontSize: 14, marginBottom: 8 }}>今日发货量</div>
                <div style={{ fontSize: 28, fontWeight: "bold", color: "#52c41a" }}>
                  {statistics.today_shipments}
                </div>
                <div style={{ color: "#52c41a", fontSize: 12, marginTop: 4 }}>
                  {statistics.today_shipments_trend >= 0 ? <ArrowUpOutlined /> : <ArrowDownOutlined />} 环比 {statistics.today_shipments_trend}%
                </div>
              </div>
              <div style={{ fontSize: 40, color: "#f6ffed" }}>
                <BarChartOutlined />
              </div>
            </div>
          </Card>
        </Col>
        <Col span={6}>
          <Card hoverable style={{ borderRadius: 8 }} bodyStyle={{ padding: "20px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div>
                <div style={{ color: "#999", fontSize: 14, marginBottom: 8 }}>平均配送时效</div>
                <div style={{ fontSize: 28, fontWeight: "bold", color: "#1890ff" }}>
                  {statistics.avg_delivery_time}小时
                </div>
                <div style={{ color: "#52c41a", fontSize: 12, marginTop: 4 }}>
                  {statistics.avg_delivery_time_trend <= 0 ? <ArrowDownOutlined /> : <ArrowUpOutlined />} 较昨日 {Math.abs(statistics.avg_delivery_time_trend)}h
                </div>
              </div>
              <div style={{ fontSize: 40, color: "#e6f7ff" }}>
                <ClockCircleOutlined />
              </div>
            </div>
          </Card>
        </Col>
        <Col span={6}>
          <Card hoverable style={{ borderRadius: 8 }} bodyStyle={{ padding: "20px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div>
                <div style={{ color: "#999", fontSize: 14, marginBottom: 8 }}>异常包裹数</div>
                <div style={{ fontSize: 28, fontWeight: "bold", color: "#ff4d4f" }}>
                  {statistics.abnormal_packages}
                  <Badge count={statistics.abnormal_packages} style={{ marginLeft: 8, backgroundColor: "#ff4d4f" }} />
                </div>
                <div style={{ color: "#ff4d4f", fontSize: 12, marginTop: 4 }}>
                  <WarningOutlined /> 需要紧急处理
                </div>
              </div>
              <div style={{ fontSize: 40, color: "#fff1f0" }}>
                <AlertOutlined />
              </div>
            </div>
          </Card>
        </Col>
      </Row>

      {/* 物流时效趋势折线图 */}
      <Card title="物流时效趋势折线图" style={{ marginBottom: 16, borderRadius: 8 }}>
        <div ref={trendLineRef} style={{ height: 300 }} />
      </Card>

      {/* 智能筛选与批量操作区 */}
      <Card style={{ marginBottom: 16, borderRadius: 8 }}>
        <Space direction="vertical" style={{ width: "100%" }}>
          <Space wrap>
            <Input
              placeholder="物流ID/运单号"
              value={params.logisticsId}
              onChange={(e) => setParams({ ...params, logisticsId: e.target.value })}
              style={{ width: 200 }}
            />
            <Input
              placeholder="关联订单ID"
              value={params.orderId}
              onChange={(e) => setParams({ ...params, orderId: e.target.value })}
              style={{ width: 180 }}
            />
            <Select
              placeholder="物流公司"
              value={params.logisticsCompany}
              onChange={(v) => setParams({ ...params, logisticsCompany: v })}
              style={{ width: 180 }}
              options={[
                { label: "顺丰", value: "顺丰" },
                { label: "圆通", value: "圆通" },
                { label: "中通", value: "中通" },
                { label: "韵达", value: "韵达" },
                { label: "京东物流", value: "京东物流" },
              ]}
            />
            <Select
              placeholder="物流状态"
              value={params.logisticsStatus}
              onChange={(v) => setParams({ ...params, logisticsStatus: v })}
              style={{ width: 120 }}
              options={[
                { label: "全部", value: "" },
                { label: "待揽收", value: "待揽收" },
                { label: "运输中", value: "运输中" },
                { label: "派送中", value: "派送中" },
                { label: "已签收", value: "已签收" },
                { label: "异常", value: "异常" },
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
              新增物流信息
            </Button>
          </Space>

          {/* 批量操作栏 */}
          {selectedRowKeys.length > 0 && (
            <div style={{ padding: "12px 0", borderTop: "1px solid #f0f0f0", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <Space>
                <span style={{ fontWeight: "bold" }}>已选择 {selectedRowKeys.length} 项</span>
                <Button size="small" onClick={openBatchCompanyModal}>批量修改物流公司</Button>
                <Button size="small" onClick={() => handleIntercept(list.filter((item) => selectedRowKeys.includes(item.logisticsId)))} loading={batchSubmitting}>批量拦截</Button>
                <Popconfirm title="确认删除所选物流记录吗？" onConfirm={handleBatchDelete}>
                  <Button size="small" danger icon={<DeleteOutlined />} loading={batchSubmitting}>
                  批量删除
                  </Button>
                </Popconfirm>
              </Space>
            </div>
          )}
        </Space>
      </Card>

      {/* 底部智能物流列表 */}
      <Row>
        <Col span={24}>
          <Card
            title="物流列表"
            extra={(
              <Space wrap size={[8, 8]}>
                <Tag color="blue">共 {total} 条</Tag>
                <Tag color="orange">在途 {statistics.in_transit}</Tag>
                <Button size="small" onClick={() => handleIntercept(list.filter((item) => selectedRowKeys.includes(item.logisticsId)))} disabled={selectedRowKeys.length === 0} loading={batchSubmitting}>
                  批量拦截
                </Button>
                <Button size="small" onClick={openBatchCompanyModal} disabled={selectedRowKeys.length === 0}>
                  批量修改物流公司
                </Button>
              </Space>
            )}
            style={{ borderRadius: 8, height: "100%" }}
          >
            <div style={{ overflowX: 'auto' }}>
              <Spin spinning={loading}>
                <Table
                  scroll={{ x: 'max-content' }}
                  columns={[
                  {
                    title: "物流ID",
                    dataIndex: "logisticsId",
                    key: "logisticsId",
                  },
                  {
                    title: "物流单号",
                    dataIndex: "logisticsId",
                    key: "logisticsIdAlias",
                    render: (v) => (
                      <div>
                        <div>{v ? v.slice(-6) : '-'}</div>
                        <div style={{ fontSize: 12, color: "#1890ff", cursor: "pointer" }} onClick={() => copyTrackingNo(v)}>复制</div>
                      </div>
                    ),
                  },
                  {
                    title: "关联订单ID",
                    dataIndex: "orderId",
                    key: "orderId",
                  },
                  {
                    title: "物流公司",
                    dataIndex: "logisticsCompany",
                    key: "logisticsCompany",
                    render: (v) => {
                      const map = {
                        顺丰: "顺丰",
                        圆通: "圆通",
                        中通: "中通",
                        韵达: "韵达",
                        京东物流: "京东物流",
                      };
                      return (
                        <div style={{ display: "flex", alignItems: "center" }}>
                          <Tag color="blue">{map[v] || v || '-'}</Tag>
                        </div>
                      );
                    },
                  },
                  {
                    title: "物流状态",
                    dataIndex: "logisticsStatus",
                    key: "logisticsStatus",
                    render: (v) => {
                      const map = {
                        "待揽收": { text: "待揽收", color: "orange", percent: 0 },
                        "运输中": { text: "运输中", color: "blue", percent: 50 },
                        "派送中": { text: "派送中", color: "purple", percent: 80 },
                        "已签收": { text: "已签收", color: "green", percent: 100 },
                        "异常": { text: "异常", color: "red", percent: 0 },
                      };
                      const status = map[v] || { text: "未知", color: "default", percent: 0 };
                      return (
                        <div>
                          <Tag color={status.color}>
                            {status.text}
                          </Tag>
                          <Progress
                            percent={status.percent}
                            size="small"
                            strokeColor={status.color}
                            showInfo={false}
                            style={{ width: 80, marginTop: 8 }}
                          />
                        </div>
                      );
                    },
                  },
                  {
                    title: "发货时间",
                    dataIndex: "shipTime",
                    key: "shipTime",
                    render: (v) => v || '--',
                  },
                  {
                    title: "签收时间",
                    dataIndex: "signTime",
                    key: "signTime",
                    render: (v) => v || '--',
                  },
                  {
                    title: "当前位置",
                    dataIndex: "currentLocation",
                    key: "currentLocation",
                    render: (v) => (
                      <div>
                        <div>{v || '--'}</div>
                        <div style={{ fontSize: 12, color: "#999" }}>{v ? '最近位置' : '--'}</div>
                      </div>
                    ),
                  },
                  {
                    title: "预计送达",
                    dataIndex: "estimatedTime",
                    key: "estimatedTime",
                    render: (_, record) => <div style={{ color: "#999" }}>{getEstimatedArrivalText(record)}</div>,
                  },
                  {
                    title: "操作",
                    key: "action",
                    render: (_, record) => (
                      <Space size="small">
                        <Button type="link" onClick={() => handleEdit(record)}>编辑</Button>
                        <Button type="link" onClick={() => openTimeline(record)}>轨迹追踪</Button>
                        <Button type="link" onClick={() => openDetail(record)}>物流详情</Button>
                        <Button type="link" onClick={() => openChangeAddress(record)}>改址</Button>
                        <Button type="link" onClick={() => handleIntercept([record])}>拦截</Button>
                        <Popconfirm title="确认删除该物流记录吗？" onConfirm={() => handleDelete(record.logisticsId || record.logistics_id)}>
                          <Button type="link" danger icon={<DeleteOutlined />}>
                            删除
                          </Button>
                        </Popconfirm>
                      </Space>
                    ),
                  },
                ]}
                dataSource={list}
                rowKey="logisticsId"
                rowSelection={{
                  selectedRowKeys,
                  onChange: (keys) => {
                    setSelectedRowKeys(keys);
                  },
                }}
                pagination={{
                  current: params.pageNum,
                  pageSize: params.pageSize,
                  total: total,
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
        title={`物流详情${detailRecord?.logistics?.logisticsId ? ` - ${detailRecord.logistics.logisticsId}` : ''}`}
        open={detailModalVisible}
        onCancel={() => setDetailModalVisible(false)}
        footer={null}
        width={760}
      >
        <Spin spinning={detailLoading}>
          {detailRecord?.logistics ? (
            <Space direction="vertical" size={16} style={{ width: '100%' }}>
              <Descriptions title="订单信息" bordered column={2} size="small">
                <Descriptions.Item label="订单ID">{detailRecord.order?.orderId || detailRecord.logistics.orderId || '-'}</Descriptions.Item>
                <Descriptions.Item label="下单时间">{detailRecord.order?.orderTime || '-'}</Descriptions.Item>
                <Descriptions.Item label="下单平台">{detailRecord.order?.terrace || '-'}</Descriptions.Item>
                <Descriptions.Item label="订单状态">{detailRecord.order?.orderStatus || '-'}</Descriptions.Item>
                <Descriptions.Item label="支付状态">{detailRecord.order?.payStatus || '-'}</Descriptions.Item>
                <Descriptions.Item label="支付方式">{detailRecord.order?.payMethod || '-'}</Descriptions.Item>
                <Descriptions.Item label="订单总额" span={2}>{detailRecord.order?.totalAmount ?? '-'}</Descriptions.Item>
              </Descriptions>
              <Descriptions title="物流信息" bordered column={2} size="small">
                <Descriptions.Item label="物流ID">{detailRecord.logistics.logisticsId || '-'}</Descriptions.Item>
                <Descriptions.Item label="关联订单">{detailRecord.logistics.orderId || '-'}</Descriptions.Item>
                <Descriptions.Item label="物流公司">{detailRecord.logistics.logisticsCompany || '-'}</Descriptions.Item>
                <Descriptions.Item label="物流状态">{detailRecord.logistics.logisticsStatus || '-'}</Descriptions.Item>
                <Descriptions.Item label="发货时间">{detailRecord.logistics.shipTime || '-'}</Descriptions.Item>
                <Descriptions.Item label="揽收时间">{detailRecord.logistics.collectTime || '-'}</Descriptions.Item>
                <Descriptions.Item label="签收时间">{detailRecord.logistics.signTime || '-'}</Descriptions.Item>
                <Descriptions.Item label="预计送达">{getEstimatedArrivalText(detailRecord.logistics)}</Descriptions.Item>
                <Descriptions.Item label="当前位置" span={2}>{detailRecord.logistics.currentLocation || '-'}</Descriptions.Item>
              </Descriptions>
              <Descriptions title="收货信息" bordered column={2} size="small">
                <Descriptions.Item label="收货人">{detailRecord.receive?.receiverName || '-'}</Descriptions.Item>
                <Descriptions.Item label="联系电话">{detailRecord.receive?.receiverPhone || '-'}</Descriptions.Item>
                <Descriptions.Item label="收货地址" span={2}>{detailRecord.receive?.receiverAddress || '-'}</Descriptions.Item>
              </Descriptions>
              <Descriptions title="订单明细" bordered column={2} size="small">
                <Descriptions.Item label="明细条数">{detailRecord.items?.length || 0}</Descriptions.Item>
                <Descriptions.Item label="总件数">
                  {(detailRecord.items || []).reduce((sum, item) => sum + Number(item.fruitQuantity || 0), 0)}
                </Descriptions.Item>
                <Descriptions.Item label="等级/数量" span={2}>
                  {(detailRecord.items || []).length
                    ? detailRecord.items.map((item) => `${item.fruitGrade || '-'} x ${item.fruitQuantity || 0}`).join('，')
                    : '-'}
                </Descriptions.Item>
              </Descriptions>
              <Descriptions title="支付记录" bordered column={2} size="small">
                <Descriptions.Item label="支付笔数">{detailRecord.payments?.length || 0}</Descriptions.Item>
                <Descriptions.Item label="最近支付状态">{detailRecord.payments?.[0]?.payStatus || detailRecord.order?.payStatus || '-'}</Descriptions.Item>
                <Descriptions.Item label="最近支付时间">{detailRecord.payments?.[0]?.payTime || '-'}</Descriptions.Item>
                <Descriptions.Item label="支付金额">{detailRecord.payments?.[0]?.payAmount || '-'}</Descriptions.Item>
              </Descriptions>
            </Space>
          ) : (
            <Empty description="暂无物流详情" />
          )}
        </Spin>
      </Modal>

      <Modal
        title={editingRecord ? "编辑物流" : "新增物流"}
        open={editModalVisible}
        onCancel={() => setEditModalVisible(false)}
        onOk={handleEditSubmit}
        destroyOnClose
      >
        <Form form={editForm} layout="vertical">
          <Form.Item
            label="物流ID"
            name="logisticsId"
            rules={[{ required: true, message: '请输入物流ID' }]}
          >
            <Input placeholder="如：LGX0001" disabled={!!editingRecord} />
          </Form.Item>
          <Form.Item
            label="订单ID"
            name="orderId"
            rules={[{ required: true, message: '请输入订单ID' }]}
          >
            <Input placeholder="如：ORD0001" />
          </Form.Item>
          <Form.Item label="物流公司" name="logisticsCompany">
            <Select
              options={[
                { label: "顺丰", value: "顺丰" },
                { label: "圆通", value: "圆通" },
                { label: "中通", value: "中通" },
                { label: "韵达", value: "韵达" },
                { label: "京东物流", value: "京东物流" },
              ]}
              allowClear
            />
          </Form.Item>
          <Form.Item label="物流状态" name="logisticsStatus">
            <Select
              options={[
                { label: "待揽收", value: "待揽收" },
                { label: "运输中", value: "运输中" },
                { label: "派送中", value: "派送中" },
                { label: "已签收", value: "已签收" },
                { label: "异常", value: "异常" },
              ]}
            />
          </Form.Item>
          <Form.Item label="发货时间" name="shipTime">
            <Input placeholder="YYYY-MM-DD HH:mm:ss" />
          </Form.Item>
          <Form.Item label="揽收时间" name="collectTime">
            <Input placeholder="YYYY-MM-DD HH:mm:ss" />
          </Form.Item>
          <Form.Item label="签收时间" name="signTime">
            <Input placeholder="YYYY-MM-DD HH:mm:ss" />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title={`修改收货地址${addressRecord?.orderId ? ` - ${addressRecord.orderId}` : ''}`}
        open={addressModalVisible}
        onCancel={() => setAddressModalVisible(false)}
        onOk={handleAddressSubmit}
        confirmLoading={addressLoading}
        destroyOnClose
      >
        <Spin spinning={addressLoading}>
          <Form form={addressForm} layout="vertical">
            <Form.Item label="收货人" name="receiverName" rules={[{ required: true, message: '请输入收货人' }]}>
              <Input placeholder="请输入收货人姓名" />
            </Form.Item>
            <Form.Item label="联系电话" name="receiverPhone" rules={[{ required: true, message: '请输入联系电话' }]}>
              <Input placeholder="请输入联系电话" />
            </Form.Item>
            <Form.Item label="收货地址" name="receiverAddress" rules={[{ required: true, message: '请输入收货地址' }]}>
              <Input.TextArea rows={3} placeholder="请输入详细收货地址" />
            </Form.Item>
          </Form>
        </Spin>
      </Modal>

      <Modal
        title={`批量修改物流公司${selectedRowKeys.length ? ` (${selectedRowKeys.length} 条)` : ''}`}
        open={batchCompanyVisible}
        onCancel={() => setBatchCompanyVisible(false)}
        onOk={handleBatchCompanySubmit}
        confirmLoading={batchSubmitting}
        destroyOnClose
      >
        <Form form={batchCompanyForm} layout="vertical">
          <Form.Item label="物流公司" name="logisticsCompany" rules={[{ required: true, message: '请选择物流公司' }]}>
            <Select
              options={[
                { label: '顺丰', value: '顺丰' },
                { label: '圆通', value: '圆通' },
                { label: '中通', value: '中通' },
                { label: '韵达', value: '韵达' },
                { label: '京东物流', value: '京东物流' },
              ]}
            />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title={`物流节点时间轴${nodeTarget?.logisticsId ? ` - ${nodeTarget.logisticsId}` : ''}`}
        open={nodeModalVisible}
        onCancel={() => setNodeModalVisible(false)}
        footer={null}
        width={720}
      >
        <Spin spinning={nodeLoading}>
          {nodeList.length === 0 ? (
            <Empty description="暂无物流节点" />
          ) : (
            <Timeline
              mode="left"
              items={nodeList.map((node) => ({
                label: node.nodeTime || '-',
                color: node.nodeStatus === '已签收' ? 'green' : node.nodeStatus === '异常' ? 'red' : 'blue',
                children: (
                  <div>
                    <div style={{ fontWeight: 600 }}>{node.nodeStatus || '物流节点'}</div>
                    {node.location && <div style={{ color: '#666' }}>{node.location}</div>}
                    {node.nodeDesc && <div style={{ color: '#999' }}>{node.nodeDesc}</div>}
                  </div>
                ),
              }))}
            />
          )}
        </Spin>
      </Modal>
    </div>
  );
};

export default LogisticsManage;
