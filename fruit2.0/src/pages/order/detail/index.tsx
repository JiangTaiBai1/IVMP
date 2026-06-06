import React, { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Button,
  Card,
  Col,
  Descriptions,
  Empty,
  Input,
  List,
  Row,
  Space,
  Spin,
  Steps,
  Tag,
  Timeline,
  Typography,
  message,
} from 'antd';
import {
  CarOutlined,
  ClockCircleOutlined,
  ReloadOutlined,
  ShoppingOutlined,
  UserOutlined,
} from '@ant-design/icons';
import { useNavigate, useParams } from '@umijs/max';
import {
  addOrderLogistics,
  editOrderLogistics,
  getOrderItemList,
  getOrderLogisticsList,
  getOrderMainById,
  getOrderReceiveList,
} from '@/services/order/orderApi';
import './index.less';

const { Title, Text } = Typography;

const ORDER_STEPS = ['待支付', '备货中', '运输中', '已完成'];

const statusColorMap: Record<string, string> = {
  未支付: 'default',
  已支付: 'blue',
  备货中: 'processing',
  采摘中: 'processing',
  分拣中: 'processing',
  打包中: 'processing',
  运输中: 'orange',
  配送中: 'orange',
  已完成: 'success',
  已取消: 'error',
  已退款: 'warning',
  待揽收: 'default',
  已签收: 'success',
};

const getStatusColor = (status?: string) => statusColorMap[status || ''] || 'default';

const getStepIndex = (status?: string) => {
  switch (status) {
    case '未支付':
      return 0;
    case '已支付':
    case '备货中':
    case '采摘中':
    case '分拣中':
    case '打包中':
      return 1;
    case '运输中':
    case '配送中':
    case '待揽收':
      return 2;
    case '已完成':
      return 3;
    default:
      return 0;
  }
};

const formatDateTime = (value?: string) => {
  if (!value) return '-';
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? value : parsed.toLocaleString('zh-CN');
};

const formatMoney = (value?: number) => `¥${Number(value ?? 0).toFixed(2)}`;

const getReceiveField = (receive: any, camelKey: string, snakeKey: string) =>
  receive?.[camelKey] ?? receive?.[snakeKey] ?? '-';

const matchOrderRow = (rows: any[], currentOrderId?: string) =>
  rows.find((item) => String(item?.orderId || item?.order_id || '') === String(currentOrderId || '')) || rows[0] || null;

const OrderDetail: React.FC = () => {
  const navigate = useNavigate();
  const { orderId } = useParams<{ orderId: string }>();
  const [loading, setLoading] = useState(false);
  const [lifecycle, setLifecycle] = useState<any | null>(null);
  const [logisticsDraft, setLogisticsDraft] = useState<any | null>(null);
  const [editingLogistics, setEditingLogistics] = useState(false);
  const [savingLogistics, setSavingLogistics] = useState(false);

  const loadDetail = async () => {
    if (!orderId) {
      return;
    }
    setLoading(true);
    try {
      const [orderRes, itemsRes, receiveRes, logisticsRes] = await Promise.all([
        getOrderMainById(orderId),
        getOrderItemList({ orderId, pageNum: 1, pageSize: 100 }),
        getOrderReceiveList({ orderId, pageNum: 1, pageSize: 10 }),
        getOrderLogisticsList({ orderId, pageNum: 1, pageSize: 10 }),
      ]);

      const itemsList = (itemsRes as any)?.list || (itemsRes as any)?.rows || [];
      const receiveList = (receiveRes as any)?.list || (receiveRes as any)?.rows || [];
      const logisticsList = (logisticsRes as any)?.list || (logisticsRes as any)?.rows || [];

      const matchedReceive = matchOrderRow(receiveList, orderId);
      const matchedLogisticsList = logisticsList.filter(
        (item: any) => String(item?.orderId || item?.order_id || '') === String(orderId || ''),
      );

      const composed = {
        order: orderRes,
        items: itemsList,
        receive: matchedReceive,
        logisticsList: matchedLogisticsList.length ? matchedLogisticsList : logisticsList,
        timeline: [],
      };

      setLifecycle(composed);
      const firstLogistics = (matchedLogisticsList.length ? matchedLogisticsList : logisticsList)[0] || null;
      setLogisticsDraft(
        firstLogistics
          ? { logisticsCompany: firstLogistics.logisticsCompany || '', logisticsId: firstLogistics.logisticsId || '' }
          : { logisticsCompany: '', logisticsId: '' },
      );
    } catch (error) {
      console.error('加载订单生命周期失败:', error);
      setLifecycle(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDetail();
  }, [orderId]);

  const order = lifecycle?.order;
  const items = lifecycle?.items || [];
  const receive = lifecycle?.receive;
  const logisticsList = lifecycle?.logisticsList || [];
  const timeline = lifecycle?.timeline || [];

  const totalQuantity = useMemo(
    () => items.reduce((sum: number, item: any) => sum + Number(item.fruitQuantity || 0), 0),
    [items],
  );

  const isShipped = useMemo(() => {
    const status = order?.orderStatus;
    if (['运输中', '已完成', '已取消', '已退款'].includes(status)) {
      return true;
    }
    if (!logisticsList || logisticsList.length === 0) {
      return false;
    }
    return logisticsList.some((item: any) => item.shipTime || item.signTime || item.logisticsStatus === '已签收');
  }, [order?.orderStatus, logisticsList]);

  const canEditLogistics = !!order && !isShipped;

  const handleSaveLogistics = async () => {
    if (!order?.orderId) {
      return;
    }
    if (!logisticsDraft?.logisticsCompany || !logisticsDraft?.logisticsId) {
      message.warning('请填写完整的物流公司和物流单号');
      return;
    }

    setSavingLogistics(true);
    try {
      const current = logisticsList[0];
      const payload = {
        logisticsId: logisticsDraft.logisticsId,
        orderId: order.orderId,
        logisticsCompany: logisticsDraft.logisticsCompany,
        logisticsStatus: current?.logisticsStatus || '待揽收',
        shipTime: current?.shipTime,
        collectTime: current?.collectTime,
        signTime: current?.signTime,
      };

      if (current?.logisticsId) {
        await editOrderLogistics(payload);
      } else {
        await addOrderLogistics(payload);
      }

      message.success('物流信息已保存');
      setEditingLogistics(false);
      await loadDetail();
    } catch (error) {
      console.error('保存物流信息失败:', error);
      message.error('保存物流信息失败');
    } finally {
      setSavingLogistics(false);
    }
  };

  return (
    <div className="order-detail-page">
      <Card
        className="order-detail-card"
        title={
          <div className="card-header">
            <Button type="link" onClick={() => navigate('/order/list')}>
              ← 返回订单列表
            </Button>
            <div className="header-right">
              <Button icon={<ReloadOutlined />} onClick={loadDetail} loading={loading}>
                刷新
              </Button>
            </div>
          </div>
        }
        bordered
      >
        <Spin spinning={loading} tip="正在加载订单详情...">
          {!lifecycle && !loading ? (
            <Empty description="未获取到订单详情数据" />
          ) : (
            <div className="detail-container">
              <div className="section">
                <div className="section-header">
                  <h3>订单信息</h3>
                  {order?.orderStatus && (
                    <Tag color={getStatusColor(order.orderStatus)}>{order.orderStatus}</Tag>
                  )}
                </div>

                <div className="info-grid">
                  <div className="info-item">
                    <div className="info-item-label">订单号</div>
                    <div className="info-item-value">{order?.orderId || '-'}</div>
                  </div>
                  <div className="info-item">
                    <div className="info-item-label">订单状态</div>
                    <div className="info-item-value">
                      <Tag color={getStatusColor(order?.orderStatus)}>{order?.orderStatus || '-'}</Tag>
                    </div>
                  </div>
                  <div className="info-item">
                    <div className="info-item-label">支付状态</div>
                    <div className="info-item-value">
                      <Tag color={getStatusColor(order?.payStatus)}>{order?.payStatus || '-'}</Tag>
                    </div>
                  </div>
                  <div className="info-item">
                    <div className="info-item-label">支付方式</div>
                    <div className="info-item-value">{order?.payMethod || '-'}</div>
                  </div>
                  <div className="info-item">
                    <div className="info-item-label">下单时间</div>
                    <div className="info-item-value">{formatDateTime(order?.orderTime)}</div>
                  </div>
                  <div className="info-item">
                    <div className="info-item-label">创建人ID</div>
                    <div className="info-item-value">{order?.createUserId || '-'}</div>
                  </div>
                  <div className="info-item">
                    <div className="info-item-label">总金额</div>
                    <div className="info-item-value">{formatMoney(order?.totalAmount)}</div>
                  </div>
                  <div className="info-item">
                    <div className="info-item-label">订单渠道</div>
                    <div className="info-item-value">{order?.channel || '-'}</div>
                  </div>
                  <div className="info-item">
                    <div className="info-item-label">明细数量</div>
                    <div className="info-item-value">{totalQuantity}</div>
                  </div>
                </div>

                <div className="status-timeline">
                  {ORDER_STEPS.map((step, index) => {
                    const currentIndex = getStepIndex(order?.orderStatus);
                    const completed = index < currentIndex;
                    const active = index === currentIndex;
                    return (
                      <div
                        key={step}
                        className={`timeline-item${completed ? ' completed' : ''}${active ? ' active' : ''}`}
                      >
                        <div className="timeline-dot" />
                        <div className="timeline-label">{step}</div>
                      </div>
                    );
                  })}
                </div>

                {(order?.orderStatus === '已取消' || order?.orderStatus === '已退款') && (
                  <Alert
                    style={{ marginTop: 16 }}
                    type={order.orderStatus === '已取消' ? 'error' : 'warning'}
                    message={`当前订单状态为${order.orderStatus}`}
                    showIcon
                  />
                )}
              </div>

              <div className="section">
                <div className="section-header">
                  <h3>商品信息</h3>
                  <Tag icon={<ShoppingOutlined />}>{items.length} 条明细</Tag>
                </div>

                {items.length > 0 ? (
                  <List
                    itemLayout="vertical"
                    dataSource={items}
                    renderItem={(item: any) => (
                      <List.Item>
                        <Descriptions column={2} size="small">
                          <Descriptions.Item label="明细ID">{item.itemId}</Descriptions.Item>
                          <Descriptions.Item label="果品等级">{item.fruitGrade || '-'}</Descriptions.Item>
                          <Descriptions.Item label="购买数量">{item.fruitQuantity || 0}</Descriptions.Item>
                          <Descriptions.Item label="单价">{formatMoney(item.unitPrice)}</Descriptions.Item>
                          <Descriptions.Item label="小计金额">{formatMoney(item.itemAmount)}</Descriptions.Item>
                          <Descriptions.Item label="所属订单">{item.orderId || order?.orderId || '-'}</Descriptions.Item>
                          <Descriptions.Item label="关联商品">{item.productId || '-'}</Descriptions.Item>
                          <Descriptions.Item label="包装净重">{item.packWeight != null ? `${item.packWeight}kg` : '-'}</Descriptions.Item>
                        </Descriptions>
                      </List.Item>
                    )}
                  />
                ) : (
                  <Empty description="暂无订单明细" />
                )}
              </div>

              <div className="section">
                <div className="section-header">
                  <h3>收货信息</h3>
                </div>

                {receive ? (
                  <div className="receiver-card">
                    <div className="receiver-row">
                      <span className="receiver-row-label">收货人</span>
                      <span className="receiver-row-value">{getReceiveField(receive, 'receiverName', 'receiver_name')}</span>
                    </div>
                    <div className="receiver-row">
                      <span className="receiver-row-label">联系方式</span>
                      <span className="receiver-row-value">{getReceiveField(receive, 'receiverPhone', 'receiver_phone')}</span>
                    </div>
                    <div className="receiver-row">
                      <span className="receiver-row-label">地址</span>
                      <div className="receiver-row-value address">
                        <div>{getReceiveField(receive, 'receiverAddress', 'receiver_address')}</div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <Empty description="暂无收货信息" />
                )}
              </div>

              <div className="section">
                <div className="section-header">
                  <h3>物流信息</h3>
                </div>

                <div className="express-card">
                  {logisticsList.length > 0 ? (
                    <>
                      <div className="express-header">
                        <span className="express-company">{logisticsList[0].logisticsCompany || '-'}</span>
                        <span className="express-tracking-no">{logisticsList[0].logisticsId || '-'}</span>
                        <Button type="link" size="small" onClick={loadDetail}>
                          刷新
                        </Button>
                      </div>

                      <Descriptions column={1} size="small">
                        <Descriptions.Item label="物流状态">
                          <Tag color={getStatusColor(logisticsList[0].logisticsStatus)}>
                            {logisticsList[0].logisticsStatus || '-'}
                          </Tag>
                        </Descriptions.Item>
                        <Descriptions.Item label="发货时间">{formatDateTime(logisticsList[0].shipTime)}</Descriptions.Item>
                        <Descriptions.Item label="揽收时间">{formatDateTime(logisticsList[0].collectTime)}</Descriptions.Item>
                        <Descriptions.Item label="签收时间">{formatDateTime(logisticsList[0].signTime)}</Descriptions.Item>
                      </Descriptions>
                    </>
                  ) : (
                    <Alert
                      type="info"
                      message="暂无物流信息"
                      description="订单还未发货或物流信息未更新"
                      showIcon
                    />
                  )}

                  {editingLogistics && canEditLogistics && (
                    <div className="express-edit">
                      <Row gutter={16}>
                        <Col span={12}>
                          <div style={{ marginBottom: 8 }}>快递公司</div>
                          <Input
                            placeholder="请输入快递公司"
                            value={logisticsDraft?.logisticsCompany}
                            onChange={(e) =>
                              setLogisticsDraft((prev: any) => ({
                                ...(prev || {}),
                                logisticsCompany: e.target.value,
                              }))
                            }
                          />
                        </Col>
                        <Col span={12}>
                          <div style={{ marginBottom: 8 }}>快递单号</div>
                          <Input
                            placeholder="请输入快递单号"
                            value={logisticsDraft?.logisticsId}
                            onChange={(e) =>
                              setLogisticsDraft((prev: any) => ({
                                ...(prev || {}),
                                logisticsId: e.target.value,
                              }))
                            }
                          />
                        </Col>
                      </Row>
                      <Space style={{ marginTop: 16 }}>
                        <Button type="primary" loading={savingLogistics} onClick={handleSaveLogistics}>
                          保存物流信息
                        </Button>
                        <Button onClick={() => setEditingLogistics(false)}>取消</Button>
                      </Space>
                    </div>
                  )}

                  {!editingLogistics && canEditLogistics && (
                    <div className="express-add">
                      <Button type="primary" onClick={() => setEditingLogistics(true)}>
                        {logisticsList.length > 0 ? '修改物流信息' : '录入物流信息'}
                      </Button>
                    </div>
                  )}
                </div>
              </div>

              <div className="section">
                <div className="section-header">
                  <h3>时间轴</h3>
                </div>

                {timeline.length > 0 ? (
                  <Card size="small" bordered={false} bodyStyle={{ padding: 0 }}>
                    <Timeline
                      items={timeline.map((item: any) => ({
                        color: item.type === 'pay' ? 'green' : item.type === 'logistics' ? 'orange' : 'blue',
                        children: (
                          <div>
                            <div style={{ fontWeight: 600, marginBottom: 4 }}>{item.title || '-'}</div>
                            <div style={{ color: '#666', marginBottom: 4 }}>{item.detail || '-'}</div>
                            <Space size={8} style={{ color: '#999', fontSize: 12 }}>
                              <ClockCircleOutlined />
                              <span>{formatDateTime(item.time)}</span>
                            </Space>
                          </div>
                        ),
                      }))}
                    />
                  </Card>
                ) : (
                  <Empty description="暂无时间轴记录" />
                )}
              </div>
            </div>
          )}
        </Spin>
      </Card>
    </div>
  );
};

export default OrderDetail;
