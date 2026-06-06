import {
  Modal,
  Timeline,
  Tag,
  Empty,
  Spin,
  Button,
  Space,
  Descriptions,
  Card,
} from 'antd';
import {
  ClockCircleOutlined,
  CheckCircleOutlined,
  SyncOutlined,
  CarOutlined,
  FileTextOutlined,
  EnvironmentOutlined,
} from '@ant-design/icons';
import React, { useState, useEffect } from 'react';
import { services } from '@/services/order';

interface OrderLifecycleProps {
  visible: boolean;
  onCancel: () => void;
  orderId?: string;
}

const OrderLifecycle: React.FC<OrderLifecycleProps> = ({
  visible,
  onCancel,
  orderId,
}) => {
  const [loading, setLoading] = useState(false);
  const [lifecycle, setLifecycle] = useState<API.OrderLifecycle[]>([]);
  const [orderInfo, setOrderInfo] = useState<API.OrderInfo | null>(null);

  useEffect(() => {
    if (visible && orderId) {
      loadLifecycle();
    }
  }, [visible, orderId]);

  const loadLifecycle = async () => {
    if (!orderId) {
      return;
    }
    setLoading(true);
    try {
      const response = await services.OrderController.getOrderDetail({ orderId });
      setOrderInfo(response.data);
      setLifecycle(response.data?.lifecycle || []);
    } catch (error) {
      console.error('Failed to load lifecycle:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusIcon = (status: API.OrderStatus) => {
    const iconMap: Record<API.OrderStatus, React.ReactNode> = {
      PENDING_PAYMENT: <ClockCircleOutlined />,
      PAID: <CheckCircleOutlined />,
      PICKING: <SyncOutlined spin />,
      SORTING: <SyncOutlined spin />,
      PACKING: <SyncOutlined spin />,
      TRANSPORTING: <CarOutlined />,
      DELIVERING: <CarOutlined />,
      COMPLETED: <CheckCircleOutlined />,
      CANCELLED: <CheckCircleOutlined />,
      REFUNDED: <CheckCircleOutlined />,
    };
    return iconMap[status] || <FileTextOutlined />;
  };

  const getStatusColor = (status: API.OrderStatus) => {
    const colorMap: Record<API.OrderStatus, string> = {
      PENDING_PAYMENT: 'default',
      PAID: 'blue',
      PICKING: 'cyan',
      SORTING: 'geekblue',
      PACKING: 'purple',
      TRANSPORTING: 'orange',
      DELIVERING: 'gold',
      COMPLETED: 'success',
      CANCELLED: 'error',
      REFUNDED: 'warning',
    };
    return colorMap[status] || 'default';
  };

  const getStatusText = (status: API.OrderStatus) => {
    const textMap: Record<API.OrderStatus, string> = {
      PENDING_PAYMENT: '待付款',
      PAID: '已付款',
      PICKING: '采摘中',
      SORTING: '分拣中',
      PACKING: '打包中',
      TRANSPORTING: '运输中',
      DELIVERING: '配送中',
      COMPLETED: '已完成',
      CANCELLED: '已取消',
      REFUNDED: '已退款',
    };
    return textMap[status] || status;
  };

  const getOperationText = (operation: string) => {
    const operationMap: Record<string, string> = {
      CREATE: '创建订单',
      PAY: '支付',
      CANCEL: '取消订单',
      REFUND: '退款',
      START_PICKING: '开始采摘',
      COMPLETE_PICKING: '完成采摘',
      START_SORTING: '开始分拣',
      COMPLETE_SORTING: '完成分拣',
      START_PACKING: '开始打包',
      COMPLETE_PACKING: '完成打包',
      START_TRANSPORT: '开始运输',
      COMPLETE_TRANSPORT: '完成运输',
      START_DELIVERY: '开始配送',
      COMPLETE_DELIVERY: '完成配送',
      BIND_EXPRESS: '关联快递',
      UPDATE_EXPRESS: '更新快递',
      SYNC_EXPRESS: '同步快递状态',
      UPDATE_STATUS: '更新状态',
      UPDATE_INFO: '更新信息',
    };
    return operationMap[operation] || operation;
  };

  return (
    <Modal
      title="订单生命周期"
      open={visible}
      onCancel={onCancel}
      width={800}
      footer={[
        <Button key="refresh" onClick={loadLifecycle} loading={loading}>
          刷新
        </Button>,
        <Button key="close" onClick={onCancel}>
          关闭
        </Button>,
      ]}
    >
      <Spin spinning={loading}>
        {orderInfo && (
          <Card style={{ marginBottom: 16 }}>
            <Descriptions column={2} size="small">
              <Descriptions.Item label="订单号">{orderInfo.orderId}</Descriptions.Item>
              <Descriptions.Item label="当前状态">
                <Tag color={getStatusColor(orderInfo.status)} icon={getStatusIcon(orderInfo.status)}>
                  {getStatusText(orderInfo.status)}
                </Tag>
              </Descriptions.Item>
              <Descriptions.Item label="客户姓名">{orderInfo.receiverName}</Descriptions.Item>
              <Descriptions.Item label="客户电话">{orderInfo.receiverPhone}</Descriptions.Item>
              <Descriptions.Item label="订单金额">¥{orderInfo.totalAmount.toFixed(2)}</Descriptions.Item>
              <Descriptions.Item label="下单时间">
                {new Date(orderInfo.orderTime).toLocaleString('zh-CN')}
              </Descriptions.Item>
              {orderInfo.expressNo && (
                  <>
                    <Descriptions.Item label="快递单号">{orderInfo.expressNo}</Descriptions.Item>
                    <Descriptions.Item label="快递状态">{orderInfo.expressStatus || '-'}</Descriptions.Item>
                  </>
                )}
            </Descriptions>
          </Card>
        )}

        {lifecycle && lifecycle.length > 0 ? (
          <Card title="操作记录">
            <Timeline
              mode="left"
              items={lifecycle.map((item) => ({
                color: getStatusColor(item.status),
                dot: getStatusIcon(item.status),
                children: (
                  <div>
                    <div style={{ marginBottom: 4 }}>
                      <Tag color={getStatusColor(item.status)}>
                        {getStatusText(item.status)}
                      </Tag>
                      <span style={{ marginLeft: 8, fontWeight: 500 }}>
                        {getOperationText(item.operation)}
                      </span>
                    </div>
                    <div style={{ color: '#666', fontSize: 12, marginBottom: 4 }}>
                      {new Date(item.operateTime).toLocaleString('zh-CN')}
                    </div>
                    {item.operator && (
                      <div style={{ color: '#999', fontSize: 12 }}>
                        操作人: {item.operator}
                      </div>
                    )}
                    {item.location && (
                      <div style={{ color: '#999', fontSize: 12, marginTop: 2 }}>
                        <EnvironmentOutlined /> {item.location}
                      </div>
                    )}
                    {item.remark && (
                      <div style={{ color: '#666', fontSize: 12, marginTop: 4 }}>
                        备注: {item.remark}
                      </div>
                    )}
                  </div>
                ),
              }))}
            />
          </Card>
        ) : (
          <Empty description="暂无生命周期记录" />
        )}
      </Spin>
    </Modal>
  );
};

export default OrderLifecycle;
