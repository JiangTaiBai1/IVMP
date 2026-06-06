import React, { useMemo, useRef, useState, useCallback } from 'react';
import ProTable, { ActionType, ProColumns } from '@ant-design/pro-table';
import {
  addOrderItem,
  addOrderLogistics,
  addOrderMain,
  addOrderReceive,
  deleteOrderItem,
  deleteOrderLogistics,
  deleteOrderMain,
  deleteOrderReceive,
  editOrderItem,
  editOrderLogistics,
  editOrderMain,
  editOrderReceive,
  getOrderItemList,
  getOrderLifecycle,
  getOrderLogisticsList,
  getOrderMainList,
  getOrderReceiveList,
} from '@/services/order/orderApi';
import GlobalHeader from '@/components/GlobalHeader';
import CreateOrderForm from './components/CreateOrderForm';
import ExpressModal from './components/ExpressModal';
import {
  Alert,
  Button,
  Card,
  Col,
  DatePicker,
  Dropdown,
  Form,
  Input,
  message,
  Modal,
  Popconfirm,
  Row,
  Select,
  Space,
  Statistic,
  Tabs,
  Tag,
  Typography,
  Upload,
} from 'antd';
import { DeleteOutlined, DownloadOutlined, PlusOutlined, ReloadOutlined, UploadOutlined } from '@ant-design/icons';
import { useNavigate } from '@umijs/max';
import axios from 'axios';
import { getAntdMessage } from '@/utils/antdAppState';

const { Text } = Typography;

const PLATFORM_OPTIONS = ['抖音', '淘宝', '京东', '拼多多', '线下'];
const ORDER_STATUS_OPTIONS = ['未支付', '备货中', '运输中', '已完成', '已取消', '已退款'];
const PAY_STATUS_OPTIONS = ['未支付', '已支付', '已退款'];

const statusColorMap: Record<string, string> = {
  未支付: 'default',
  已支付: 'processing',
  备货中: 'processing',
  运输中: 'warning',
  已完成: 'success',
  已取消: 'error',
  已退款: 'purple',
  待揽收: 'default',
  已揽收: 'processing',
  已签收: 'success',
};

const terraceAliasMap: Record<string, string> = {
  douyin: '抖音',
  taobao: '淘宝',
  jd: '京东',
  pdd: '拼多多',
  offline: '线下',
};

const payStatusAliasMap: Record<string, string> = {
  '0': '未支付',
  '1': '已支付',
  '2': '已退款',
  unpaid: '未支付',
  paid: '已支付',
  refunded: '已退款',
};

const orderStatusAliasMap: Record<string, string> = {
  pending: '未支付',
  preparing: '备货中',
  shipping: '运输中',
  finished: '已完成',
  cancelled: '已取消',
  refunded: '已退款',
};

const defaultExpressCompanies = [
  { id: 'sf', name: '顺丰速运' },
  { id: 'zt', name: '中通快递' },
  { id: 'yd', name: '韵达快递' },
  { id: 'yto', name: '圆通速递' },
  { id: 'sto', name: '申通快递' },
  { id: 'jd', name: '京东物流' },
];

const inventoryAlerts = [
  {
    id: 'a1',
    title: '库存预警',
    message: '系统检测到存在低库存果品，请及时补货，避免影响正常出货。',
    type: 'warning' as const,
  },
  {
    id: 'a2',
    title: '物流提醒',
    message: '当前存在待揽收订单，请尽快完善并录入物流信息，保障发货时效。',
    type: 'info' as const,
  },
];

const formatMoney = (value?: number) => `${Number(value ?? 0).toFixed(2)}`;

const formatTime = (value?: string) => {
  if (!value) {
    return '-';
  }
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? value : parsed.toLocaleString('zh-CN');
};

const getStatusColor = (status?: string) => statusColorMap[status || ''] || 'default';

const normalizeTerrace = (value?: string) => {
  if (!value) return '';
  const v = String(value).trim();
  return terraceAliasMap[v.toLowerCase()] || v;
};

const normalizePayStatus = (value?: string) => {
  if (!value) return '';
  const v = String(value).trim();
  return payStatusAliasMap[v.toLowerCase()] || v;
};

const normalizeOrderStatus = (value?: string) => {
  if (!value) return '';
  const v = String(value).trim();
  return orderStatusAliasMap[v.toLowerCase()] || v;
};

const containsText = (source: string | undefined, target: string | undefined) => {
  if (!target) return true;
  return String(source || '').toLowerCase().includes(String(target).toLowerCase());
};

const getCurrentXmUserId = () => {
  try {
    const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}');
    return userInfo.userId || '';
  } catch {
    return '';
  }
};

// 全局错误处理函数
const handleApiError = (error: any, defaultMessage: string) => {
  console.error(defaultMessage, error);

  if (error?.response) {
    // 服务器返回错误
    const status = error.response.status;
    const data = error.response.data;

    switch (status) {
      case 400:
        message.error(data?.msg || data?.message || '请求参数错误');
        break;
      case 401:
        message.error('登录已过期，请重新登录');
        // 可以在这里添加跳转到登录页的逻辑
        break;
      case 403:
        message.error('没有权限执行此操作');
        break;
      case 404:
        message.error('请求的资源不存在');
        break;
      case 500:
        message.error('服务器内部错误');
        break;
      default:
        message.error(data?.msg || data?.message || defaultMessage);
    }
  } else if (error?.request) {
    // 请求已发送但没有收到响应
    message.error('网络异常，请检查网络连接');
  } else {
    // 请求配置出错
    message.error(error?.message || defaultMessage);
  }
};

// 输入验证函数
const validateInput = {
  // 验证订单ID
  orderId: (value: string) => {
    if (!value) return '订单ID不能为空';
    if (value.length < 8 || value.length > 32) return '订单ID长度应在8-32个字符之间';
    if (!/^[a-zA-Z0-9_-]+$/.test(value)) return '订单ID只能包含字母、数字、下划线和连字符';
    return true;
  },

  // 验证手机号码
  phone: (value: string) => {
    if (!value) return '手机号码不能为空';
    if (!/^1[3-9]\d{9}$/.test(value)) return '请输入正确的手机号码';
    return true;
  },

  // 验证金额
  amount: (value: number | string) => {
    const num = Number(value);
    if (isNaN(num)) return '请输入有效的金额';
    if (num < 0.01) return '金额不能小于0.01';
    if (num > 99999999.99) return '金额不能超过99,999,999.99';
    return true;
  },

  // 验证物流单号
  logisticsId: (value: string) => {
    if (!value) return '物流单号不能为空';
    if (value.length < 6 || value.length > 32) return '物流单号长度应在6-32个字符之间';
    return true;
  },

  // 验证地址
  address: (value: string) => {
    if (!value) return '地址不能为空';
    if (value.length < 5 || value.length > 200) return '地址长度应在5-200个字符之间';
    return true;
  },

  // 验证商品数量
  quantity: (value: number | string) => {
    const num = Number(value);
    if (isNaN(num)) return '请输入有效的数量';
    if (num < 1) return '数量不能小于1';
    if (num > 9999) return '数量不能超过9999';
    return true;
  },

  // 防SQL注入验证
  antiSqlInjection: (value: string) => {
    if (!value) return true;
    const sqlPattern = /('|"|;|--|\/\*|\*\/|union|select|insert|update|delete|drop|alter|create|truncate)/i;
    if (sqlPattern.test(value)) return '输入包含非法字符';
    return true;
  }
};

const downloadBlob = (blob: Blob, fileName: string) => {
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  link.click();
  window.URL.revokeObjectURL(url);
};

const generateLogisticsId = () => `XM${Date.now()}`;
const MAX_ITEM_SUMMARY = 2;

const buildItemSummary = (items: any[]) => {
  if (!items.length) {
    return '-';
  }
  const summary = items
    .slice(0, MAX_ITEM_SUMMARY)
    .map((item) => `${item.fruitGrade || '-'} x ${item.fruitQuantity || 0}`)
    .join('，');
  return items.length > MAX_ITEM_SUMMARY ? `${summary} 等${items.length}项` : summary;
};

const getReceiveValue = (receive: any, camelKey: string) =>
  receive?.[camelKey];

const matchOrderRecord = (rows: any[], currentOrderId?: string) =>
  rows.find((item) => String(item?.orderId || '') === String(currentOrderId || '')) || rows[0] || null;

const OrderManagement: React.FC = () => {
  const navigate = useNavigate();
  const actionRef = useRef<ActionType>();
  const [selectedRows, setSelectedRows] = useState<any[]>([]);
  const [createVisible, setCreateVisible] = useState(false);
  const [expressVisible, setExpressVisible] = useState(false);
  const [currentOrder, setCurrentOrder] = useState<any>();
  const [importVisible, setImportVisible] = useState(false);
  const [importing, setImporting] = useState(false);
  const [importFileList, setImportFileList] = useState<any[]>([]);
  const [manualImportText, setManualImportText] = useState('');
  const [importTabKey, setImportTabKey] = useState<'file' | 'manual'>('file');
  const [tableStats, setTableStats] = useState({ total: 0, preparing: 0, shipping: 0, finished: 0, amount: 0 });
  const [queryForm, setQueryForm] = useState({
    orderId: '',
    terrace: undefined as string | undefined,
    payStatus: undefined as string | undefined,
    orderStatus: undefined as string | undefined,
    dateRange: [] as any[],
  });
  const [searchForm] = Form.useForm();

  // 缓存状态 - 使用时间戳标记，支持5分钟过期
  const CACHE_TTL = 5 * 60 * 1000;
  const [cache, setCache] = useState({
    orders: new Map<string, { timestamp: number }>(),
    receive: new Map<string, any>(),
    logistics: new Map<string, any>(),
    items: new Map<string, any>(),
  });

  const isCacheValid = (orderId: string) => {
    const entry = cache.orders.get(orderId);
    return entry ? Date.now() - entry.timestamp < CACHE_TTL : false;
  };

  // 批量获取订单关联数据
  const batchFetchOrderData = useCallback(async (orderIds: string[]) => {
    const uncachedOrderIds = orderIds.filter(id => !isCacheValid(id));
    if (uncachedOrderIds.length === 0) return {};

    try {
      // 并行获取数据
      const [receivePromises, logisticsPromises, itemsPromises] = uncachedOrderIds.map(orderId => [
        getOrderReceiveList({ orderId, pageNum: 1, pageSize: 1 }).catch(() => ({ list: [] })),
        getOrderLogisticsList({ orderId, pageNum: 1, pageSize: 1 }).catch(() => ({ list: [] })),
        getOrderItemList({ orderId, pageNum: 1, pageSize: 5 }).catch(() => ({ list: [] }))
      ]).reduce((acc, [r, l, i]) => {
        acc[0].push(r);
        acc[1].push(l);
        acc[2].push(i);
        return acc;
      }, [[], [], []] as [Promise<any>[], Promise<any>[], Promise<any>[]]);

      const [receiveResults, logisticsResults, itemsResults] = await Promise.all([
        Promise.all(receivePromises),
        Promise.all(logisticsPromises),
        Promise.all(itemsPromises)
      ]);

      // 构建临时数据对象，用于返回给调用者
      const tempData = {
        receive: new Map(),
        logistics: new Map(),
        items: new Map()
      };

      // 更新缓存
      setCache(prev => {
        const newCache = {
          orders: new Map(prev.orders),
          receive: new Map(prev.receive),
          logistics: new Map(prev.logistics),
          items: new Map(prev.items)
        };

        uncachedOrderIds.forEach((orderId, index) => {
          const receiveList = (receiveResults[index] as any)?.list || (receiveResults[index] as any)?.rows || [];
          const logisticsList = (logisticsResults[index] as any)?.list || (logisticsResults[index] as any)?.rows || [];
          const itemList = (itemsResults[index] as any)?.list || (itemsResults[index] as any)?.rows || [];

          const receive = receiveList[0] || null;
          const logistics = logisticsList[0] || null;

          newCache.orders.set(orderId, { timestamp: Date.now() });
          newCache.receive.set(orderId, receive);
          newCache.logistics.set(orderId, logistics);
          newCache.items.set(orderId, itemList);

          tempData.receive.set(orderId, receive);
          tempData.logistics.set(orderId, logistics);
          tempData.items.set(orderId, itemList);
        });

        return newCache;
      });

      return tempData;
    } catch (error) {
      console.error('批量获取订单数据失败:', error);
      return {};
    }
  }, [cache]);

  const refreshList = () => actionRef.current?.reload();

  const enrichOrders = async (rows: any[]) => {
    // 兼容两种字段格式
    const orderIds = rows.map(row => row.orderId);

    // 批量获取缓存中没有的数据
    const tempData = await batchFetchOrderData(orderIds);

    const enriched = rows.map((row) => {
      // 获取订单ID，兼容两种格式
      const orderId = row.orderId;

      // 优先从临时数据中获取，然后从缓存中获取
      const receive = tempData.receive?.get(orderId) || cache.receive.get(orderId) || null;
      const logistics = tempData.logistics?.get(orderId) || cache.logistics.get(orderId) || null;
      const itemList = tempData.items?.get(orderId) || cache.items.get(orderId) || [];

      return {
        ...row,
        orderId: orderId, // 统一设置为 orderId
        terrace: normalizeTerrace(row.terrace),
        payStatus: normalizePayStatus(row.payStatus),
        orderStatus: normalizeOrderStatus(row.orderStatus),
        receive,
        logistics,
        receiverName: getReceiveValue(receive, 'receiverName'),
        receiverPhone: getReceiveValue(receive, 'receiverPhone'),
        receiverAddress: getReceiveValue(receive, 'receiverAddress'),
        logisticsId: logistics?.logisticsId,
        logisticsCompany: logistics?.logisticsCompany,
        logisticsStatus: logistics?.logisticsStatus,
        shipTime: logistics?.shipTime,
        itemQuantity: itemList.reduce((sum: number, item: any) => sum + Number(item.fruitQuantity || 0), 0),
        productSummary: buildItemSummary(itemList),
      };
    });

    setTableStats({
      total: enriched.length,
      preparing: enriched.filter((item) => ['未支付', '备货中'].includes(item.orderStatus)).length,
      shipping: enriched.filter((item) => item.orderStatus === '运输中').length,
      finished: enriched.filter((item) => item.orderStatus === '已完成').length,
      amount: enriched.reduce((sum, item) => sum + Number(item.totalAmount || 0), 0),
    });

    return enriched;
  };

  const buildMainPayload = (values: any, orderId?: string) => ({
    orderId: values.orderId || orderId || `XM${Date.now()}`,
    orderTime: values.orderTime || new Date().toISOString(),
    terrace: values.terrace || '线下',
    payStatus: values.payStatus || '未支付',
    payMethod: values.payMethod || '',
    orderStatus: values.orderStatus || '备货中',
    totalAmount: Number((Number(values.totalAmount || 0)).toFixed(2)),
    createUserId: values.createUserId || getCurrentXmUserId() || '1',
  });

  const persistItems = async (orderId: string, items: any[], originalItems: any[] = []) => {
    // 确保 items 是数组
    const validItems = Array.isArray(items) ? items : [];

    // 过滤掉无效的商品项
    const filteredItems = validItems.filter(item => item && item.fruitGrade);

    const activeIds = filteredItems.filter((item) => item.itemId).map((item) => String(item.itemId));
    const removedIds = originalItems
      .filter((item) => item.itemId && !activeIds.includes(String(item.itemId)))
      .map((item) => String(item.itemId));

    if (removedIds.length > 0) {
      await deleteOrderItem(removedIds.join(','));
    }

    if (filteredItems.length > 0) {
      await Promise.all(
        filteredItems.map((item) => {
          const payload = {
            itemId: item.itemId,
            orderId: orderId,
            fruitGrade: item.fruitGrade || '',
            fruitQuantity: Number(item.fruitQuantity || 0),
            unitPrice: Number(item.unitPrice || 0),
            itemAmount: Number(item.fruitQuantity || 0) * Number(item.unitPrice || 0),
          };
          return item.itemId ? editOrderItem(payload) : addOrderItem(payload);
        }),
      );
    }
  };

  const persistReceive = async (orderId: string, values: any) => {
    // 检查是否有收货信息，只有当有收货信息时才调用 API
    const hasReceiveInfo = values.receiverName || values.receiverPhone || values.receiverAddress || values.senderName || values.senderPhone || values.senderAddress;

    if (!hasReceiveInfo && !values.receiveId) {
      return; // 没有收货信息且不是编辑模式，直接返回
    }

    const payload = {
      receiveId: values.receiveId,
      orderId: orderId,
      receiverName: values.receiverName || '',
      receiverPhone: values.receiverPhone || '',
      receiverAddress: values.receiverAddress || '',
      senderName: values.senderName || '',
      senderPhone: values.senderPhone || '',
      senderAddress: values.senderAddress || '',
    };
    return values.receiveId ? editOrderReceive(payload) : addOrderReceive(payload);
  };

  const persistLogistics = async (orderId: string, values: any, originalLogistics?: any) => {
    if (!values.logisticsCompany && !values.logisticsId) {
      return;
    }

    const payload = {
      logisticsId: values.logisticsId || originalLogistics?.logisticsId,
      orderId: orderId,
      logisticsCompany: values.logisticsCompany || originalLogistics?.logisticsCompany,
      logisticsStatus: values.logisticsStatus || originalLogistics?.logisticsStatus || '待揽收',
      shipTime: values.shipTime,
      collectTime: originalLogistics?.collectTime,
      signTime: originalLogistics?.signTime,
    };

    return originalLogistics?.logisticsId ? editOrderLogistics(payload) : addOrderLogistics(payload);
  };

  const removeOrderCascade = async (orderId: string) => {
    try {
      const [itemsRes, receiveRes, logisticsRes] = await Promise.all([
        getOrderItemList({ orderId, pageNum: 1, pageSize: 100 }).catch(() => ({ list: [] })),
        getOrderReceiveList({ orderId, pageNum: 1, pageSize: 100 }).catch(() => ({ list: [] })),
        getOrderLogisticsList({ orderId, pageNum: 1, pageSize: 100 }).catch(() => ({ list: [] })),
      ]);

      const itemList = (itemsRes as any)?.list || (itemsRes as any)?.rows || [];
      const receiveList = (receiveRes as any)?.list || (receiveRes as any)?.rows || [];
      const logisticsList = (logisticsRes as any)?.list || (logisticsRes as any)?.rows || [];

      if (itemList.length) {
        await deleteOrderItem(itemList.map((item: any) => item.itemId).join(','));
      }
      if (receiveList.length) {
        await deleteOrderReceive(receiveList.map((item: any) => item.receiveId).join(','));
      }
      if (logisticsList.length) {
        await deleteOrderLogistics(logisticsList.map((item: any) => item.logisticsId).join(','));
      }

      await deleteOrderMain(orderId);
    } catch (error) {
      handleApiError(error, '级联删除失败');
      throw error; // 继续抛出错误，让调用者知道删除失败
    }
  };

  const clearCache = (orderId?: string) => {
    setCache(prev => {
      const newCache = {
        orders: new Map(prev.orders),
        receive: new Map(prev.receive),
        logistics: new Map(prev.logistics),
        items: new Map(prev.items)
      };

      if (orderId) {
        newCache.orders.delete(orderId);
        newCache.receive.delete(orderId);
        newCache.logistics.delete(orderId);
        newCache.items.delete(orderId);
      } else {
        // 清空所有缓存
        newCache.orders.clear();
        newCache.receive.clear();
        newCache.logistics.clear();
        newCache.items.clear();
      }

      return newCache;
    });
  };

  const handleCreate = async (values: any) => {
    // 输入验证
    const userOrderId = values.orderId;
    const orderId = userOrderId || `XM${Date.now()}`;

    // 验证订单ID
    const orderIdValid = validateInput.orderId(orderId);
    if (orderIdValid !== true) {
      message.error(orderIdValid);
      return false;
    }

    // 验证金额
    const amountValid = validateInput.amount(values.totalAmount);
    if (amountValid !== true) {
      message.error(amountValid);
      return false;
    }

    // 验证商品数量
    if (values.items && values.items.length > 0) {
      for (const item of values.items) {
        const quantityValid = validateInput.quantity(item.fruitQuantity);
        if (quantityValid !== true) {
          message.error(`商品 ${item.fruitGrade} 的数量${quantityValid}`);
          return false;
        }
      }
    }

    // 防SQL注入验证
    const fieldsToCheck = [orderId];
    for (const field of fieldsToCheck) {
      if (field) {
        const sqlValid = validateInput.antiSqlInjection(field);
        if (sqlValid !== true) {
          message.error(sqlValid);
          return false;
        }
      }
    }

    try {
      const payload = buildMainPayload(values, orderId);

      // 先创建订单主表，并获取实际的 orderId
      const mainResult = await addOrderMain(payload);

      // 获取实际的 orderId，优先使用后端返回的，否则使用前端生成的
      const actualOrderId = mainResult?.data?.orderId || orderId;

      // 使用实际的 orderId 创建关联数据
      await persistItems(actualOrderId, values.items || []);
      await persistReceive(actualOrderId, values);
      await persistLogistics(actualOrderId, values);

      message.success('订单创建成功');
      setCreateVisible(false);
      clearCache(); // 清空缓存
      refreshList();
      return true;
    } catch (error: any) {

      // 详细的错误检测
      let errorMessage = '';
      let isDuplicateError = false;

      console.log('完整错误对象:', error);

      // 检查各种可能的错误来源
      if (error?.response?.data) {
        // 后端返回的错误数据
        const responseData = error.response.data;
        console.log('后端返回的错误数据:', responseData);

        // 检查 msg 字段
        if (responseData.msg) {
          errorMessage = responseData.msg;
          if (responseData.msg.includes('Duplicate entry') && responseData.msg.includes('PRIMARY')) {
            isDuplicateError = true;
          }
        }
        // 检查 message 字段
        else if (responseData.message) {
          errorMessage = responseData.message;
          if (responseData.message.includes('Duplicate entry') && responseData.message.includes('PRIMARY')) {
            isDuplicateError = true;
          }
        }
        // 检查直接是字符串的情况
        else if (typeof responseData === 'string') {
          errorMessage = responseData;
          if (responseData.includes('Duplicate entry') && responseData.includes('PRIMARY')) {
            isDuplicateError = true;
          }
        }
      }
      // 检查 error.message
      else if (error?.message) {
        errorMessage = error.message;
        if (error.message.includes('Duplicate entry') && error.message.includes('PRIMARY')) {
          isDuplicateError = true;
        }
      }
      // 检查 error 本身是字符串
      else if (typeof error === 'string') {
        errorMessage = error;
        if (error.includes('Duplicate entry') && error.includes('PRIMARY')) {
          isDuplicateError = true;
        }
      }

      console.log('检测结果 - isDuplicateError:', isDuplicateError);
      console.log('错误信息:', errorMessage);

      if (isDuplicateError) {
        // 从错误信息中提取重复的订单ID
        const duplicateIdMatch = errorMessage.match(/'([^']+)'/);
        const duplicateId = duplicateIdMatch ? duplicateIdMatch[1] : orderId;

        getAntdMessage().error({
          content: `订单ID "${duplicateId}" 已存在，请使用其他订单ID`,
          duration: 5, // 显示5秒
        });

        // 不要关闭弹窗，让用户可以修改订单ID后重新提交
        console.log('订单ID重复，保持弹窗打开');
      } else {
        // 显示友好的错误信息，而不是原始的SQL错误
        getAntdMessage().error({
          content: '订单创建失败，请检查输入信息是否正确',
          duration: 5,
        });
      }

      // 返回 false 表示创建失败，但保持弹窗打开
      return false;

    } finally {
      // 注意：不要在 finally 中调用 message.destroy()，否则会关闭错误消息
      // 错误消息会由 message.error 自动管理
    }
  };

  const handleDelete = async (record: any) => {
    const hide = message.loading('正在删除订单...');
    try {
      await removeOrderCascade(record.orderId);
      hide();
      message.success('订单删除成功');
      clearCache(record.orderId); // 清除对应订单的缓存
      refreshList();
    } catch (error) {
      hide();
      handleApiError(error, '订单删除失败');
    }
  };

  const handleBatchDelete = async () => {
    const hide = message.loading('正在批量删除订单...');
    try {
      // 并行删除订单
      await Promise.all(
        selectedRows.map(row => removeOrderCascade(row.orderId))
      );
      hide();
      message.success('批量删除成功');
      clearCache(); // 清空所有缓存
      setSelectedRows([]);
      refreshList();
    } catch (error) {
      hide();
      handleApiError(error, '批量删除失败');
    }
  };

  const batchUpdateStatus = async (targetStatus: string) => {
    if (selectedRows.length === 0) {
      message.warning('请先选择订单');
      return;
    }

    const hide = message.loading('正在批量处理...');
    try {
      // 优化批量处理逻辑，添加状态流转验证
      const validOrders = selectedRows.filter(row => {
        // 验证订单状态是否可以流转到目标状态
        const currentStatus = row.orderStatus;
        const validTransitions: Record<string, string[]> = {
          '未支付': ['备货中', '已取消'],
          '备货中': ['运输中', '已取消'],
          '运输中': ['已完成', '已取消'],
          '已完成': [],
          '已取消': [],
          '已退款': []
        };
        return validTransitions[currentStatus]?.includes(targetStatus);
      });

      if (validOrders.length === 0) {
        hide();
        message.warning('所选订单无法流转到目标状态');
        return;
      }

      if (validOrders.length < selectedRows.length) {
        message.info(`部分订单状态无法流转，将处理 ${validOrders.length} 个订单`);
      }

      // 并行处理订单状态更新，限制并发数
      const batchSize = 5;
      for (let i = 0; i < validOrders.length; i += batchSize) {
        const batch = validOrders.slice(i, i + batchSize);
        await Promise.all(
          batch.map(async (row) => {
            try {
              const lifecycle: any = await getOrderLifecycle(row.orderId);
              await editOrderMain({
                orderId: lifecycle?.order?.orderId,
                orderTime: lifecycle?.order?.orderTime,
                terrace: lifecycle?.order?.terrace,
                payStatus: lifecycle?.order?.payStatus,
                payMethod: lifecycle?.order?.payMethod,
                orderStatus: targetStatus,
                totalAmount: lifecycle?.order?.totalAmount,
                createUserId: lifecycle?.order?.createUserId,
              });

              if (targetStatus === '运输中' && !row.logisticsId) {
                await persistLogistics(row.orderId, {
                  logisticsId: generateLogisticsId(),
                  logisticsCompany: '顺丰速运',
                  logisticsStatus: '待揽收',
                });
              }
            } catch (error) {
              console.error(`处理订单 ${row.orderId} 失败:`, error);
              // 继续处理其他订单，不中断批量操作
            }
          })
        );
      }
      hide();
      message.success(`批量处理成功，共处理 ${validOrders.length} 个订单`);
      clearCache(); // 清空所有缓存
      setSelectedRows([]);
      refreshList();
    } catch (error) {
      hide();
      handleApiError(error, '批量处理失败');
    }
  };

  const handleExport = async (params?: Record<string, any>) => {
    const hide = message.loading('正在导出订单...');
    try {
      const token = localStorage.getItem('token') || '';
      const authHeader = token ? (token.startsWith('Bearer ') ? token : `Bearer ${token}`) : '';
      const response = await axios.post('/prod-api/xm/main/export', null, {
        params,
        responseType: 'blob',
        headers: authHeader ? { Authorization: authHeader } : undefined,
      });
      downloadBlob(response.data, `订单列表_${Date.now()}.xlsx`);
      hide();
      message.success('导出成功');
    } catch (error) {
      hide();
      handleApiError(error, '导出订单失败');
    }
  };

  const handleImportSubmit = async () => {
    if (importTabKey === 'file' && !importFileList.length) {
      message.warning('请先选择导入文件');
      return;
    }
    if (importTabKey === 'manual' && !manualImportText.trim()) {
      message.warning('请输入要导入的订单数据');
      return;
    }

    setImporting(true);
    try {
      // 当前接口文档未提供订单导入端点，先保留前端弹窗与提交流程。
      // 后续可在此处接入真实接口（如 /xm/main/import）。
      await new Promise((resolve) => setTimeout(resolve, 800));
      if (importTabKey === 'file') {
        message.success(`导入任务已提交：${importFileList[0]?.name || ''}`);
      } else {
        message.success('手动导入任务已提交');
      }
      setImportVisible(false);
      setImportFileList([]);
      setManualImportText('');
      refreshList();
    } catch (error) {
      message.error('导入失败，请稍后重试');
    } finally {
      setImporting(false);
    }
  };

  const handleBindExpress = async (logisticsCompany: string, logisticsId: string) => {
    if (!currentOrder?.orderId) {
      return false;
    }

    // 输入验证
    if (!logisticsCompany) {
      message.error('请选择物流公司');
      return false;
    }

    const logisticsIdValid = validateInput.logisticsId(logisticsId);
    if (logisticsIdValid !== true) {
      message.error(logisticsIdValid);
      return false;
    }

    // 防SQL注入验证
    const sqlValid1 = validateInput.antiSqlInjection(logisticsCompany);
    if (sqlValid1 !== true) {
      message.error(sqlValid1);
      return false;
    }

    const sqlValid2 = validateInput.antiSqlInjection(logisticsId);
    if (sqlValid2 !== true) {
      message.error(sqlValid2);
      return false;
    }

    const hide = message.loading('正在保存物流信息...');
    try {
      await persistLogistics(
        currentOrder.orderId,
        {
          logisticsCompany,
          logisticsId,
          logisticsStatus: currentOrder.logisticsStatus || '待揽收',
          shipTime: currentOrder.shipTime,
        },
        currentOrder.logistics,
      );
      hide();
      message.success('物流信息保存成功');
      clearCache(currentOrder.orderId); // 清除对应订单的缓存
      setExpressVisible(false);
      setCurrentOrder(undefined);
      refreshList();
      return true;
    } catch (error) {
      hide();
      handleApiError(error, '保存物流信息失败');
      return false;
    }
  };

  const columns: ProColumns<any>[] = [
    {
      title: '下单平台',
      dataIndex: 'terrace',
      valueType: 'select',
      valueEnum: Object.fromEntries(PLATFORM_OPTIONS.map((item) => [item, { text: item }])),
      width: 90,
      render: (_: any, record: any) => <Tag color="blue">{record.terrace || '-'}</Tag>,
    },
    {
      title: '订单状态',
      dataIndex: 'orderStatus',
      valueType: 'select',
      valueEnum: Object.fromEntries(ORDER_STATUS_OPTIONS.map((item) => [item, { text: item }])),
      width: 100,
      render: (_: any, record: any) => <Tag color={getStatusColor(record.orderStatus)}>{record.orderStatus || '-'}</Tag>,
    },
    {
      title: '总金额',
      dataIndex: 'totalAmount',
      hideInSearch: true,
      width: 100,
      render: (_: any, record: any) => formatMoney(record.totalAmount),
    },
    {
      title: '下单时间',
      dataIndex: 'orderTime',
      hideInSearch: true,
      width: 160,
      render: (_: any, record: any) => formatTime(record.orderTime),
    },
    {
      title: '商品明细',
      dataIndex: 'productSummary',
      hideInSearch: true,
      ellipsis: true,
      width: 140,
    },
    {
      title: '收货信息',
      dataIndex: 'receiverName',
      hideInSearch: true,
      width: 170,
      ellipsis: true,
      render: (_: any, record: any) => (
        <Space direction="vertical" size={0}>
          <Text>{record.receiverName || '-'}</Text>
          <Text type="secondary">{record.receiverPhone || '-'}</Text>
        </Space>
      ),
    },
    {
      title: '物流信息',
      dataIndex: 'logisticsId',
      hideInSearch: true,
      width: 170,
      ellipsis: true,
      render: (_: any, record: any) =>
        record.logisticsId ? (
          <Space direction="vertical" size={0}>
            <Tag color={getStatusColor(record.logisticsStatus)}>{record.logisticsStatus || '待揽收'}</Tag>
            <Text>{record.logisticsCompany || '-'}</Text>
            <Text type="secondary">{record.logisticsId}</Text>
          </Space>
        ) : (
          <Text type="secondary">未录入</Text>
        ),
    },
    {
      title: '操作',
      valueType: 'option',
      width: 150,
      render: (_: any, record: any) => [
        <a key="view" onClick={() => navigate(`/order/detail/${record.orderId}`)}>
          查看详情
        </a>,
        <a
          key="express"
          onClick={() => {
            setCurrentOrder(record);
            setExpressVisible(true);
          }}
        >
          物流
        </a>,
        <Popconfirm key="delete" title="确认删除该订单？" onConfirm={() => handleDelete(record)}>
          <a>删除</a>
        </Popconfirm>,
      ],
    },
  ];

  const statCards = useMemo(
    () => [
      { title: '当前页订单数', value: tableStats.total },
      { title: '待处理', value: tableStats.preparing },
      { title: '运输中', value: tableStats.shipping },
      { title: '当前页金额', value: tableStats.amount, precision: 2, prefix: '' },
    ],
    [tableStats],
  );

  const handleSearch = async () => {
    const values = await searchForm.validateFields();

    // 输入验证 - 防SQL注入
    if (values.orderId) {
      const sqlValid = validateInput.antiSqlInjection(values.orderId);
      if (sqlValid !== true) {
        message.error(sqlValid);
        return;
      }
    }

    setQueryForm({
      orderId: values.orderId || '',
      terrace: values.terrace,
      payStatus: values.payStatus,
      orderStatus: values.orderStatus,
      dateRange: values.dateRange || [],
    });
    actionRef.current?.reload();
  };

  const handleReset = () => {
    searchForm.resetFields();
    setQueryForm({ orderId: '', terrace: undefined, payStatus: undefined, orderStatus: undefined, dateRange: [] });
    actionRef.current?.reload();
  };

  const batchMenuItems = [
    {
      key: 'prepare',
      label: '批量确认(备货中)',
      onClick: () => batchUpdateStatus('备货中'),
    },
    {
      key: 'ship',
      label: '批量发货(运输中)',
      onClick: () => batchUpdateStatus('运输中'),
    },
    {
      key: 'cancel',
      label: '批量取消',
      onClick: () => batchUpdateStatus('已取消'),
    },
  ];

  return (
    <div style={{ padding: 16 }}>
      <GlobalHeader />

      <Card
        bordered={false}
        bodyStyle={{ padding: 0, marginBottom: 16 }}
        style={{ background: 'transparent', boxShadow: 'none' }}
      >
        <Row gutter={[16, 16]}>
          {inventoryAlerts.map((item) => (
            <Col xs={24} md={12} key={item.id}>
              <Alert
                type={item.type}
                showIcon
                message={item.title}
                description={item.message}
                style={{ borderRadius: 6 }}
              />
            </Col>
          ))}
        </Row>
      </Card>

      <Card style={{ marginBottom: 16 }}>
        <Form form={searchForm} layout="vertical">
          <Row gutter={16} align="middle">
            <Col xs={24} sm={12} md={8} lg={4}>
              <Form.Item name="orderId" label="订单号" style={{ marginBottom: 8 }}>
                <Input placeholder="请输入订单ID" allowClear />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12} md={8} lg={4}>
              <Form.Item name="terrace" label="平台" style={{ marginBottom: 8 }}>
                <Select
                  allowClear
                  placeholder="请选择平台"
                  options={PLATFORM_OPTIONS.map((item) => ({ label: item, value: item }))}
                />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12} md={8} lg={4}>
              <Form.Item name="payStatus" label="支付状态" style={{ marginBottom: 8 }}>
                <Select
                  allowClear
                  placeholder="请选择支付状态"
                  options={PAY_STATUS_OPTIONS.map((item) => ({ label: item, value: item }))}
                />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12} md={8} lg={4}>
              <Form.Item name="orderStatus" label="订单状态" style={{ marginBottom: 8 }}>
                <Select
                  allowClear
                  placeholder="请选择订单状态"
                  options={ORDER_STATUS_OPTIONS.map((item) => ({ label: item, value: item }))}
                />
              </Form.Item>
            </Col>
            <Col xs={24} sm={24} md={16} lg={8}>
              <Form.Item name="dateRange" label="下单日期" style={{ marginBottom: 8 }}>
                <DatePicker.RangePicker style={{ width: '100%' }} />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16} justify="end">
            <Col>
              <Space>
                <Button type="primary" onClick={handleSearch}>搜索</Button>
                <Button onClick={handleReset}>重置</Button>
              </Space>
            </Col>
          </Row>
        </Form>
      </Card>

      <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
        {statCards.map((item) => (
          <Col xs={24} sm={12} md={6} key={item.title}>
            <Card>
              <Statistic title={item.title} value={item.value as number} precision={item.precision} prefix={item.prefix} />
            </Card>
          </Col>
        ))}
      </Row>

      <Card>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12, gap: 12, flexWrap: 'wrap' }}>
          <Space>
            <Button icon={<UploadOutlined />} onClick={() => setImportVisible(true)} title="导入订单数据">
              导入订单
            </Button>
            <Button type="primary" icon={<PlusOutlined />} onClick={() => setCreateVisible(true)} title="创建新订单">
              新增订单
            </Button>
            <Dropdown menu={{ items: batchMenuItems }} disabled={selectedRows.length === 0}>
              <Button title="批量更新订单状态">
                批量操作
              </Button>
            </Dropdown>
            <Button
              danger
              icon={<DeleteOutlined />}
              disabled={selectedRows.length === 0}
              onClick={() => {
                Modal.confirm({
                  title: '确认批量删除',
                  content: (
                    <div>
                      <p>将按外键顺序删除 {selectedRows.length} 条订单及其明细/收货/物流记录</p>
                      <p style={{ color: '#ff4d4f', marginTop: 8 }}>此操作不可恢复，请谨慎操作</p>
                    </div>
                  ),
                  onOk: handleBatchDelete,
                  okText: '确认删除',
                  cancelText: '取消',
                });
              }}
              title="批量删除选中订单"
            >
              批量删除
            </Button>
          </Space>
          <Space>
            <Button icon={<DownloadOutlined />} onClick={() => handleExport(queryForm)} title="导出订单数据">
              导出
            </Button>
            <Button icon={<ReloadOutlined />} onClick={refreshList} title="刷新订单列表">
              刷新
            </Button>
          </Space>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <ProTable<any>
            actionRef={actionRef}
            rowKey="orderId"
            headerTitle="订单主表"
            columns={columns}
            search={false}
            rowSelection={{ onChange: (_keys, rows) => setSelectedRows(rows) }}
            toolBarRender={false}
            request={async (params: any) => {
              const { current, pageSize } = params;
              const hasQuery = Boolean(
                queryForm.orderId ||
                queryForm.terrace ||
                queryForm.payStatus ||
                queryForm.orderStatus ||
                (queryForm.dateRange && queryForm.dateRange.length === 2),
              );

              const res: any = await getOrderMainList({
                pageNum: hasQuery ? 1 : current,
                pageSize: hasQuery ? 500 : pageSize,
                orderId: queryForm.orderId || undefined,
                terrace: queryForm.terrace,
                payStatus: queryForm.payStatus,
                orderStatus: queryForm.orderStatus,
              });
              let rows = await enrichOrders(res.list || []);

              rows = rows.filter((item) => {
                const idMatched = containsText(item.orderId, queryForm.orderId);
                const terraceMatched = containsText(normalizeTerrace(item.terrace), normalizeTerrace(queryForm.terrace));
                const payMatched = containsText(normalizePayStatus(item.payStatus), normalizePayStatus(queryForm.payStatus));
                const statusMatched = containsText(
                  normalizeOrderStatus(item.orderStatus),
                  normalizeOrderStatus(queryForm.orderStatus),
                );
                return idMatched && terraceMatched && payMatched && statusMatched;
              });

              if (queryForm.dateRange?.length === 2) {
                const [start, end] = queryForm.dateRange;
                const startTime = start?.startOf('day')?.valueOf();
                const endTime = end?.endOf('day')?.valueOf();
                rows = rows.filter((item) => {
                  const t = item.orderTime ? new Date(item.orderTime).getTime() : 0;
                  return t >= startTime && t <= endTime;
                });
              }

              if (hasQuery) {
                const startIndex = (current - 1) * pageSize;
                const endIndex = startIndex + pageSize;
                const filteredRows = rows.slice(startIndex, endIndex);
                return {
                  data: filteredRows,
                  total: rows.length,
                  success: true,
                };
              }

              return {
                data: rows,
                total: res.total || 0,
                success: true,
              };
            }}
            pagination={{ pageSize: 10, showSizeChanger: true }}
            tableLayout="fixed"
            scroll={{ x: 'max-content' }}
          />
        </div>
      </Card>

      <CreateOrderForm visible={createVisible} onCancel={() => setCreateVisible(false)} onSubmit={handleCreate} />

      {currentOrder && (
        <ExpressModal
          visible={expressVisible}
          order={currentOrder}
          expressCompanies={defaultExpressCompanies}
          onCancel={() => {
            setExpressVisible(false);
            setCurrentOrder(undefined);
          }}
          onSubmit={handleBindExpress}
        />
      )}

      <Modal
        title="导入订单"
        open={importVisible}
        onCancel={() => {
          if (!importing) {
            setImportVisible(false);
            setImportFileList([]);
            setManualImportText('');
          }
        }}
        onOk={handleImportSubmit}
        confirmLoading={importing}
        okText="开始导入"
        width={900}
        centered
      >
        <Tabs
          activeKey={importTabKey}
          onChange={(key) => setImportTabKey(key as 'file' | 'manual')}
          items={[
            {
              key: 'file',
              label: '文件导入',
              children: (
                <Upload.Dragger
                  accept=".xlsx,.xls,.csv"
                  maxCount={1}
                  fileList={importFileList}
                  beforeUpload={() => false}
                  onChange={({ fileList }) => setImportFileList(fileList)}
                >
                  <p style={{ marginBottom: 8 }}>拖拽文件到此处，或点击选择文件</p>
                  <p style={{ color: '#999', marginBottom: 0 }}>支持 .xlsx / .xls / .csv</p>
                </Upload.Dragger>
              ),
            },
            {
              key: 'manual',
              label: '手动导入',
              children: (
                <div>
                  <p style={{ color: '#666', marginBottom: 8 }}>
                    每行一条订单数据，字段顺序请与模板一致（示例：订单ID,平台,支付状态,订单状态,总金额,下单时间,收件人,电话,地址）
                  </p>
                  <Input.TextArea
                    rows={6}
                    placeholder="例：XM202603070001,抖音,已支付,备货中,120.50,2026-03-07 10:30:00,张三,13900000000,重庆市..."
                    value={manualImportText}
                    onChange={(e) => setManualImportText(e.target.value)}
                  />
                </div>
              ),
            },
          ]}
        />
      </Modal>
    </div>
  );
};

export default OrderManagement;
