import {
  Modal,
  Form,
  Select,
  Input,
  Button,
  Space,
  Timeline,
  Tag,
  Empty,
  Spin,
  Card,
  Row,
  Col,
  message,
} from 'antd';
import {
  CarOutlined,
  SyncOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
} from '@ant-design/icons';
import React, { useState, useEffect } from 'react';
import { getOrderLogisticsList } from '@/services/order/orderApi';

interface OrderLike {
  orderId?: string;
  logisticsCompany?: string;
  logisticsId?: string;
}

interface ExpressCompanyOption {
  id: string;
  name: string;
}

interface ExpressTrackItem {
  time?: string;
  status: string;
  location?: string;
  description?: string;
}

interface ExpressModalProps {
  visible: boolean;
  onCancel: () => void;
  onSubmit: (expressCompanyId: string, expressNo: string) => Promise<boolean>;
  order: OrderLike;
  expressCompanies: ExpressCompanyOption[];
}

const ExpressModal: React.FC<ExpressModalProps> = ({
  visible,
  onCancel,
  onSubmit,
  order,
  expressCompanies,
}) => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [tracks, setTracks] = useState<ExpressTrackItem[]>([]);

  useEffect(() => {
    if (visible && order) {
      form.setFieldsValue({
        logisticsCompany: order.logisticsCompany,
        logisticsId: order.logisticsId,
      });
      if (order.orderId) {
        loadExpressTracks();
      }
    }
  }, [visible, order, form]);

  const loadExpressTracks = async () => {
    if (!order.orderId) {
      return;
    }
    setSyncing(true);
    try {
      const res: any = await getOrderLogisticsList({ orderId: order.orderId, pageNum: 1, pageSize: 50 });
      // 优化物流轨迹数据处理，确保数据的完整性和准确性
      const list = (res.list || []).map((item: any) => ({
        time: item.updateTime || item.shipTime || item.collectTime || item.signTime,
        status: item.logisticsStatus || '待揽收',
        location: item.location || item.city || '',
        description: item.description || `${item.logisticsCompany || ''} ${item.logisticsId || ''}`,
      })).filter((item: any) => item.time); // 过滤掉没有时间的记录
      
      // 按时间倒序排列，最新的在前面
      list.sort((a: any, b: any) => {
        const timeA = new Date(a.time).getTime();
        const timeB = new Date(b.time).getTime();
        return timeB - timeA;
      });
      
      setTracks(list);
    } catch (error) {
      console.error('Failed to load express tracks:', error);
      message.error('获取物流信息失败，请稍后重试');
    } finally {
      setSyncing(false);
    }
  };

  const handleSyncStatus = async () => {
    if (!order.orderId) {
      return;
    }
    setSyncing(true);
    try {
      // 真实项目应调用后端同步接口，这里使用前端模拟
      message.success('快递状态同步成功（模拟）');
      await loadExpressTracks();
    } catch (error) {
      console.error('Failed to sync express status:', error);
      message.error('快递状态同步失败');
    } finally {
      setSyncing(false);
    }
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      setLoading(true);
      const success = await onSubmit(values.logisticsCompany, values.logisticsId);
      if (success) {
        form.resetFields();
        setTracks([]);
      }
    } catch (error) {
      console.error('Validation failed:', error);
    } finally {
      setLoading(false);
    }
  };

  const getExpressCompanyName = (companyId: string) => {
    const company = expressCompanies.find(c => c.id === companyId);
    return company?.name || companyId;
  };

  const getTrackIcon = (status: string) => {
    if (status.includes('派送') || status.includes('派件')) {
      return <CarOutlined />;
    }
    if (status.includes('已签收') || status.includes('签收')) {
      return <CheckCircleOutlined />;
    }
    return <ClockCircleOutlined />;
  };

  const getTrackColor = (status: string) => {
    if (status.includes('派送') || status.includes('派件')) {
      return 'blue';
    }
    if (status.includes('已签收') || status.includes('签收')) {
      return 'green';
    }
    if (status.includes('异常') || status.includes('问题')) {
      return 'red';
    }
    return 'gray';
  };

  return (
    <Modal
      title="快递管理"
      open={visible}
      onOk={handleSubmit}
      onCancel={onCancel}
      confirmLoading={loading}
      width={800}
      okText="保存"
      cancelText="关闭"
    >
      <Card title="快递信息" style={{ marginBottom: 16 }}>
        <Form form={form} layout="vertical">
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                label="快递公司"
                name="logisticsCompany"
                rules={[{ required: true, message: '请选择快递公司' }]}
              >
                <Select placeholder="请选择快递公司">
                  {expressCompanies.map(company => (
                    <Select.Option key={company.id} value={company.name}>
                      {company.name}
                    </Select.Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                label="快递单号"
                name="logisticsId"
                rules={[
                  { required: true, message: '请输入快递单号' },
                  { pattern: /^[A-Za-z0-9]+$/, message: '请输入正确的快递单号' },
                ]}
              >
                <Input placeholder="请输入快递单号" />
              </Form.Item>
            </Col>
          </Row>
        </Form>
        
        {order.logisticsId && (
          <Space>
            <Button
              type="primary"
              icon={<SyncOutlined />}
              onClick={handleSyncStatus}
              loading={syncing}
            >
              同步物流状态
            </Button>
          </Space>
        )}
      </Card>

      {order.logisticsId && (
        <Card
          title="物流跟踪"
          extra={
            <Space>
              <Tag color="blue">
                {order.logisticsCompany || ''}
              </Tag>
              <Tag color="green">{order.logisticsId}</Tag>
            </Space>
          }
        >
          <Spin spinning={syncing}>
            {tracks && tracks.length > 0 ? (
              <Timeline
                mode="left"
                items={tracks.map((track, index) => ({
                  color: getTrackColor(track.status),
                  dot: getTrackIcon(track.status),
                  children: (
                    <div>
                      <div style={{ marginBottom: 4 }}>
                        <Tag color={getTrackColor(track.status)}>
                          {track.status}
                        </Tag>
                      </div>
                      <div style={{ color: '#666', fontSize: 12, marginBottom: 4 }}>
                        {track.time ? new Date(track.time).toLocaleString('zh-CN') : '-'}
                      </div>
                      {track.location && (
                        <div style={{ color: '#999', fontSize: 12, marginBottom: 4 }}>
                          {track.location}
                        </div>
                      )}
                      <div style={{ color: '#333', fontSize: 13 }}>
                        {track.description}
                      </div>
                    </div>
                  ),
                }))}
              />
            ) : (
              <Empty description="暂无物流信息" />
            )}
          </Spin>
        </Card>
      )}

      {!order.logisticsId && (
        <Empty description="请先关联快递信息" />
      )}
    </Modal>
  );
};

export default ExpressModal;
