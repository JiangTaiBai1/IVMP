import React, { useState, useEffect } from 'react';
import {
  Card,
  Button,
  Table,
  Modal,
  Form,
  Select,
  DatePicker,
  Space,
  Tag,
  message,
  Row,
  Col,
  Statistic,
  Typography,
  Descriptions,
  Divider,
  Spin,
  Badge,
  Popconfirm,
  Tooltip,
  Input,
} from 'antd';
import {
  PlusOutlined,
  ReloadOutlined,
  DownloadOutlined,
  FileExcelOutlined,
  FilePdfOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  DollarOutlined,
  FileTextOutlined,
  UserOutlined,
  CreditCardOutlined,
  CalendarOutlined,
  EyeOutlined,
  CopyOutlined,
  ExclamationCircleOutlined,
} from '@ant-design/icons';
import { sortingFactoryApi } from '@/services/xm/sortingFactory';
import dayjs from 'dayjs';
import type { ColumnsType } from 'antd/es/table';

const { MonthPicker } = DatePicker;
const { Option } = Select;
const { Title, Text } = Typography;

interface SettlementRecord {
  settlementId: string;
  partnerId: string;
  partnerName: string;
  settlementNo: string;
  settlementMonth: string;
  totalTaskAmount: number;
  deductionAmount: number;
  settlementAmount: number;
  settlementStatus: string;
  invoiceNo: string | null;
  applyUserId: string | null;
  applyTime: string | null;
  checkUserId: string | null;
  checkTime: string | null;
  payTime: string | null;
  createTime: string;
  updateTime: string | null;
  remark: string | null;
}

const statusConfig: Record<string, { color: string; icon: React.ComponentType; text: string }> = {
  '待申请': { color: 'default', icon: ClockCircleOutlined, text: '待申请' },
  '已申请': { color: 'blue', icon: FileTextOutlined, text: '已申请' },
  '已确认': { color: 'cyan', icon: CheckCircleOutlined, text: '已确认' },
  '已开票': { color: 'purple', icon: FileTextOutlined, text: '已开票' },
  '已付款': { color: 'green', icon: CreditCardOutlined, text: '已付款' },
};

const Settlement: React.FC = () => {
  const [records, setRecords] = useState<SettlementRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [detailVisible, setDetailVisible] = useState(false);
  const [viewingRecord, setViewingRecord] = useState<SettlementRecord | null>(null);
  const [form] = Form.useForm();
  const [partners, setPartners] = useState<{ value: string; label: string }[]>([]);
  const [pagination, setPagination] = useState({ current: 1, pageSize: 10, total: 0 });
  const [filters, setFilters] = useState({
    partnerId: '',
    status: '',
    month: '',
  });

  // 加载结算记录
  const loadRecords = async (params?: any, pageNum?: number, pageSize?: number) => {
    setLoading(true);
    try {
      const requestParams = {
        pageNum: pageNum || pagination.current,
        pageSize: pageSize || pagination.pageSize,
        ...filters,
        ...params
      };

      console.log('调用接口获取结算记录:', requestParams);
      const response = await sortingFactoryApi.getSettlementList(requestParams);
      console.log('接口返回数据:', response);

      if (response && (response.rows || response.list || response.data)) {
        const data = response.rows || response.list || response.data;
        const mappedRecords = data.map((record: any) => ({
          settlementId: record.settlementId || record.id,
          partnerId: record.partnerId,
          partnerName: record.partnerName || `合作方${record.partnerId?.slice(-3) || '未知'}`,
          settlementNo: record.settlementNo,
          settlementMonth: record.settlementMonth || record.month,
          totalTaskAmount: record.totalTaskAmount || record.totalAmount || 0,
          deductionAmount: record.deductionAmount || 0,
          settlementAmount: record.settlementAmount || 0,
          settlementStatus: record.settlementStatus || record.status || '待申请',
          invoiceNo: record.invoiceNo,
          applyUserId: record.applyUserId,
          applyTime: record.applyTime,
          checkUserId: record.checkUserId,
          checkTime: record.checkTime,
          payTime: record.payTime,
          createTime: record.createTime,
          updateTime: record.updateTime,
          remark: record.remark,
        }));

        setRecords(mappedRecords);
        setPagination(prev => ({
          ...prev,
          total: response.total || mappedRecords.length,
          current: pageNum || prev.current,
          pageSize: pageSize || prev.pageSize
        }));
        console.log('记录加载成功，共', mappedRecords.length, '条');
      } else {
        message.error('加载结算记录失败：数据结构不正确');
      }
    } catch (error) {
      console.error('加载结算记录失败:', error);
      message.error('加载结算记录失败');
    } finally {
      setLoading(false);
    }
  };

  // 生成结算单
  const handleGenerate = async (values: any) => {
    try {
      const data = {
        partnerId: values.partnerId,
        settlementMonth: values.settlementMonth.format('YYYY-MM'),
      };

      console.log('生成结算单:', data);
      await sortingFactoryApi.generateSettlement(data);
      message.success('结算单生成成功');
      setModalVisible(false);
      loadRecords();
    } catch (error) {
      message.error('生成失败');
      console.error('结算单生成失败:', error);
    }
  };

  // 确认结算
  const handleConfirm = async (settlementId: string) => {
    try {
      console.log('确认结算:', settlementId);
      await sortingFactoryApi.confirmSettlement({ settlementId });
      message.success('确认成功');
      loadRecords();
    } catch (error) {
      message.error('确认失败');
      console.error('结算确认失败:', error);
    }
  };

  // 付款确认
  const handlePay = async (settlementId: string) => {
    try {
      console.log('付款确认:', settlementId);
      await sortingFactoryApi.paySettlement({ settlementId });
      message.success('付款成功');
      loadRecords();
    } catch (error) {
      message.error('付款失败');
      console.error('付款确认失败:', error);
    }
  };

  // 查看详情
  const handleViewDetail = (record: SettlementRecord) => {
    console.log('查看详情:', record);
    setViewingRecord(record);
    setDetailVisible(true);
  };

  // 复制结算编号
  const handleCopyNo = (no: string) => {
    navigator.clipboard.writeText(no);
    message.success('复制成功');
  };

  // 获取统计数据
  const getStatistics = () => {
    const totalTaskAmount = records.reduce((sum, record) => sum + record.totalTaskAmount, 0);
    const totalDeduction = records.reduce((sum, record) => sum + record.deductionAmount, 0);
    const totalSettlement = records.reduce((sum, record) => sum + record.settlementAmount, 0);
    const paidAmount = records.filter(r => r.settlementStatus === '已付款').reduce((sum, r) => sum + r.settlementAmount, 0);
    
    const statusCount = {
      '待申请': records.filter(r => r.settlementStatus === '待申请').length,
      '已申请': records.filter(r => r.settlementStatus === '已申请').length,
      '已确认': records.filter(r => r.settlementStatus === '已确认').length,
      '已开票': records.filter(r => r.settlementStatus === '已开票').length,
      '已付款': records.filter(r => r.settlementStatus === '已付款').length,
    };
    
    return { totalTaskAmount, totalDeduction, totalSettlement, paidAmount, statusCount };
  };

  const stats = getStatistics();

  // 表格列定义
  const columns: ColumnsType<SettlementRecord> = [
    {
      title: '结算编号',
      dataIndex: 'settlementNo',
      key: 'settlementNo',
      width: 150,
      render: (no) => (
        <Space size="small">
          <Text>{no}</Text>
          <Tooltip title="复制">
            <Button
              type="text"
              size="small"
              icon={<CopyOutlined />}
              onClick={() => handleCopyNo(no)}
            />
          </Tooltip>
        </Space>
      ),
    },
    {
      title: '合作方',
      dataIndex: 'partnerName',
      key: 'partnerName',
      width: 180,
      render: (name, record) => (
        <Space size="small" align="center">
          <UserOutlined size={16} />
          <span>{name}</span>
          <Tag size="small" color="blue">{record.partnerId}</Tag>
        </Space>
      ),
    },
    {
      title: '结算月份',
      dataIndex: 'settlementMonth',
      key: 'settlementMonth',
      width: 120,
      render: (month) => (
        <Space size="small" align="center">
          <CalendarOutlined size={16} />
          <span>{month}</span>
        </Space>
      ),
    },
    {
      title: '任务总额',
      dataIndex: 'totalTaskAmount',
      key: 'totalTaskAmount',
      width: 120,
      align: 'right',
      render: (amount) => (
        <Text type="secondary">¥{amount.toLocaleString('zh-CN', { minimumFractionDigits: 2 })}</Text>
      ),
    },
    {
      title: '扣款金额',
      dataIndex: 'deductionAmount',
      key: 'deductionAmount',
      width: 100,
      align: 'right',
      render: (amount) => (
        <Text type="danger">¥{amount.toLocaleString('zh-CN', { minimumFractionDigits: 2 })}</Text>
      ),
    },
    {
      title: '结算金额',
      dataIndex: 'settlementAmount',
      key: 'settlementAmount',
      width: 120,
      align: 'right',
      render: (amount, record) => (
        <Text strong style={{ 
          color: record.settlementStatus === '已付款' ? '#52c41a' : '#1890ff' 
        }}>
          ¥{amount.toLocaleString('zh-CN', { minimumFractionDigits: 2 })}
        </Text>
      ),
    },
    {
      title: '状态',
      dataIndex: 'settlementStatus',
      key: 'settlementStatus',
      width: 100,
      render: (status) => {
        const config = statusConfig[status as keyof typeof statusConfig] || { color: 'default', icon: ClockCircleOutlined, text: status };
        const Icon = config.icon;
        return (
          <Tag color={config.color} className="flex items-center">
            <Icon size={14} className="mr-1" />
            {config.text}
          </Tag>
        );
      },
    },
    {
      title: '创建时间',
      dataIndex: 'createTime',
      key: 'createTime',
      width: 180,
    },
    {
      title: '操作',
      key: 'action',
      width: 150,
      render: (_, record) => (
        <Space size="small">
          <Button
            size="small"
            icon={<EyeOutlined />}
            onClick={() => handleViewDetail(record)}
          >
            详情
          </Button>
          {record.settlementStatus === '已确认' && (
            <Popconfirm
              title="确定要付款吗？"
              onConfirm={() => handlePay(record.settlementId)}
              okText="确定"
              cancelText="取消"
            >
              <Button
                size="small"
                type="primary"
                danger
                icon={<CreditCardOutlined />}
              >
                付款
              </Button>
            </Popconfirm>
          )}
        </Space>
      ),
    },
  ];

  useEffect(() => {
    console.log('组件挂载，加载数据');
    loadRecords();
  }, [filters]);

  return (
    <div className="p-6">
      {/* 页面标题 */}
      <div className="mb-12">
        <Title level={3} style={{ marginBottom: '16px' }}>合作方对账结算</Title>
        <Text type="secondary">管理分果厂合作方的月度结算账单</Text>
      </div>

      {/* 统计卡片 */}
      <Row gutter={32} className="mb-12">
        <Col xs={24} sm={12} md={8} lg={6}>
          <Card hoverable className="shadow-sm p-6" style={{ height: '160px', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '24px' }}>
            <Statistic
              title="任务总额"
              value={stats.totalTaskAmount}
              precision={2}
              prefix={<DollarOutlined className="text-blue-500" />}
              suffix="元"
              valueStyle={{ color: '#1890ff', fontSize: '28px' }}
              titleStyle={{ marginBottom: '12px', fontSize: '16px' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={8} lg={6}>
          <Card hoverable className="shadow-sm p-6" style={{ height: '160px', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '24px' }}>
            <Statistic
              title="扣款金额"
              value={stats.totalDeduction}
              precision={2}
              prefix={<DollarOutlined className="text-red-500" />}
              suffix="元"
              valueStyle={{ color: '#ff4d4f', fontSize: '28px' }}
              titleStyle={{ marginBottom: '12px', fontSize: '16px' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={8} lg={6}>
          <Card hoverable className="shadow-sm p-6" style={{ height: '160px', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '24px' }}>
            <Statistic
              title="结算金额"
              value={stats.totalSettlement}
              precision={2}
              prefix={<DollarOutlined className="text-green-500" />}
              suffix="元"
              valueStyle={{ color: '#52c41a', fontSize: '28px' }}
              titleStyle={{ marginBottom: '12px', fontSize: '16px' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={8} lg={6}>
          <Card hoverable className="shadow-sm p-6" style={{ height: '160px', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '24px' }}>
            <Statistic
              title="已付款"
              value={stats.paidAmount}
              precision={2}
              prefix={<CreditCardOutlined className="text-blue-500" />}
              suffix="元"
              valueStyle={{ color: '#1890ff', fontSize: '28px' }}
              titleStyle={{ marginBottom: '12px', fontSize: '16px' }}
            />
          </Card>
        </Col>
      </Row>

      {/* 状态统计 */}
      <Card className="mb-12 shadow-sm p-8">
        <Row gutter={40} align="middle" justify="center">
          <Col xs={24} sm={12} md={8} lg={4} style={{ textAlign: 'center', marginBottom: '20px' }}>
            <Space align="center" className="w-full justify-center">
              <Badge count={stats.statusCount['待申请']} style={{ backgroundColor: '#d9d9d9', fontSize: '16px', height: '24px', lineHeight: '24px' }} />
              <Text style={{ fontSize: '16px' }}>待申请</Text>
            </Space>
          </Col>
          <Col xs={24} sm={12} md={8} lg={4} style={{ textAlign: 'center', marginBottom: '20px' }}>
            <Space align="center" className="w-full justify-center">
              <Badge count={stats.statusCount['已申请']} style={{ backgroundColor: '#1890ff', fontSize: '16px', height: '24px', lineHeight: '24px' }} />
              <Text style={{ fontSize: '16px' }}>已申请</Text>
            </Space>
          </Col>
          <Col xs={24} sm={12} md={8} lg={4} style={{ textAlign: 'center', marginBottom: '20px' }}>
            <Space align="center" className="w-full justify-center">
              <Badge count={stats.statusCount['已确认']} style={{ backgroundColor: '#13c2c2', fontSize: '16px', height: '24px', lineHeight: '24px' }} />
              <Text style={{ fontSize: '16px' }}>已确认</Text>
            </Space>
          </Col>
          <Col xs={24} sm={12} md={8} lg={4} style={{ textAlign: 'center', marginBottom: '20px' }}>
            <Space align="center" className="w-full justify-center">
              <Badge count={stats.statusCount['已开票']} style={{ backgroundColor: '#722ed1', fontSize: '16px', height: '24px', lineHeight: '24px' }} />
              <Text style={{ fontSize: '16px' }}>已开票</Text>
            </Space>
          </Col>
          <Col xs={24} sm={12} md={8} lg={4} style={{ textAlign: 'center', marginBottom: '20px' }}>
            <Space align="center" className="w-full justify-center">
              <Badge count={stats.statusCount['已付款']} style={{ backgroundColor: '#52c41a', fontSize: '16px', height: '24px', lineHeight: '24px' }} />
              <Text style={{ fontSize: '16px' }}>已付款</Text>
            </Space>
          </Col>
        </Row>
      </Card>

      {/* 操作栏 */}
      <div className="flex flex-wrap justify-between items-center mb-12 gap-8">
        <Space size="middle" style={{margin: '20px 0'}}>
          <Button type="primary" icon={<PlusOutlined />} size="large" onClick={() => setModalVisible(true)} style={{ padding: '0 15px', marginRight: '16px' }}>
            生成月账单
          </Button>
          <Button icon={<ReloadOutlined />} size="large" onClick={() => loadRecords()} style={{ padding: '0 24px', marginRight: '16px' }}>
            刷新
          </Button>
          <Button icon={<DownloadOutlined />} size="large" style={{ padding: '0 24px', marginRight: '10px'}}>
            导出
          </Button>
        </Space>
        <Space size="middle" className="flex-wrap gap-8">
          <Select
            placeholder="选择合作方"
            style={{ width: 260 }}
            allowClear
            onChange={(value) => setFilters(prev => ({ ...prev, partnerId: value }))}
          >
            {/* 动态从接口获取合作方列表 */}
          </Select>
          <Select
            placeholder="选择状态"
            style={{ width: 180 }}
            allowClear
            onChange={(value) => setFilters(prev => ({ ...prev, status: value }))}
          >
            {Object.entries(statusConfig).map(([key, config]) => (
              <Option key={key} value={key}>
                {config.text}
              </Option>
            ))}
          </Select>
          <MonthPicker
            placeholder="选择月份"
            style={{ width: 220 }}
            onChange={(date) => {
              setFilters(prev => ({
                ...prev,
                month: date ? date.format('YYYY-MM') : ''
              }));
            }}
          />
        </Space>
      </div>

      {/* 结算列表 */}
      <Card className="shadow-sm p-10">
        <Spin spinning={loading}>
          <Table
            columns={columns}
            dataSource={records}
            rowKey="settlementId"
            pagination={{
              current: pagination.current,
              pageSize: pagination.pageSize,
              total: pagination.total,
              onChange: (page, pageSize) => loadRecords({}, page, pageSize),
              showSizeChanger: true,
              showTotal: (total) => `共 ${total} 条记录`,
              style: { marginTop: '40px' },
              size: 'large'
            }}
            className="min-h-[400px]"
            scroll={{ x: 1500 }}
            rowClassName={(record) => {
              if (record.settlementStatus === '已付款') {
                return 'bg-green-50';
              }
              if (record.settlementStatus === '待申请') {
                return 'bg-gray-50';
              }
              return '';
            }}
            size="middle"
            rowStyle={{ padding: '24px 0' }}
            tableLayout="fixed"
          />
        </Spin>
      </Card>

      {/* 生成结算单弹窗 */}
      <Modal
        title="生成月账单"
        open={modalVisible}
        onCancel={() => setModalVisible(false)}
        onOk={() => form.submit()}
        width={500}
      >
        <Form form={form} layout="vertical" onFinish={handleGenerate}>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="partnerId"
                label="合作方"
                rules={[{ required: true, message: '请选择合作方' }]}
              >
                <Input placeholder="请输入合作方ID" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="settlementMonth"
                label="结算月份"
                rules={[{ required: true, message: '请选择结算月份' }]}
              >
                <MonthPicker style={{ width: '100%' }} placeholder="选择月份" />
              </Form.Item>
            </Col>
          </Row>
        </Form>
      </Modal>

      {/* 详情弹窗 */}
      <Modal
        title="结算详情"
        open={detailVisible}
        onCancel={() => setDetailVisible(false)}
        footer={null}
        width={600}
      >
        {viewingRecord && (
          <div className="space-y-4">
            <Descriptions title="基本信息" column={2} bordered>
              <Descriptions.Item label="结算编号">{viewingRecord.settlementNo}</Descriptions.Item>
              <Descriptions.Item label="合作方">
                <Space>
                  <UserOutlined />
                  {viewingRecord.partnerName}
                  <Tag size="small" color="blue">{viewingRecord.partnerId}</Tag>
                </Space>
              </Descriptions.Item>
              <Descriptions.Item label="结算月份">
                <Space>
                  <CalendarOutlined />
                  {viewingRecord.settlementMonth}
                </Space>
              </Descriptions.Item>
              <Descriptions.Item label="状态">
                {(() => {
                  const config = statusConfig[viewingRecord.settlementStatus as keyof typeof statusConfig] || { color: 'default', icon: ClockCircleOutlined, text: viewingRecord.settlementStatus };
                  const Icon = config.icon;
                  return (
                    <Tag color={config.color} className="flex items-center">
                      <Icon size={14} className="mr-1" />
                      {config.text}
                    </Tag>
                  );
                })()}
              </Descriptions.Item>
            </Descriptions>

            <Divider orientation="left">金额信息</Divider>
            <Descriptions column={3} bordered>
              <Descriptions.Item label="任务总额">
                <Text type="secondary">¥{viewingRecord.totalTaskAmount.toLocaleString('zh-CN', { minimumFractionDigits: 2 })}</Text>
              </Descriptions.Item>
              <Descriptions.Item label="扣款金额">
                <Text type="danger">¥{viewingRecord.deductionAmount.toLocaleString('zh-CN', { minimumFractionDigits: 2 })}</Text>
              </Descriptions.Item>
              <Descriptions.Item label="结算金额">
                <Text strong style={{ color: '#1890ff' }}>
                  ¥{viewingRecord.settlementAmount.toLocaleString('zh-CN', { minimumFractionDigits: 2 })}
                </Text>
              </Descriptions.Item>
            </Descriptions>

            <Divider orientation="left">时间信息</Divider>
            <Descriptions column={2} bordered>
              <Descriptions.Item label="创建时间">{viewingRecord.createTime}</Descriptions.Item>
              <Descriptions.Item label="申请时间">{viewingRecord.applyTime || '-'}</Descriptions.Item>
              <Descriptions.Item label="确认时间">{viewingRecord.checkTime || '-'}</Descriptions.Item>
              <Descriptions.Item label="付款时间">{viewingRecord.payTime || '-'}</Descriptions.Item>
            </Descriptions>

            <Divider orientation="left">其他信息</Divider>
            <Descriptions column={1} bordered>
              <Descriptions.Item label="申请人">{viewingRecord.applyUserId || '-'}</Descriptions.Item>
              <Descriptions.Item label="确认人">{viewingRecord.checkUserId || '-'}</Descriptions.Item>
              <Descriptions.Item label="发票编号">{viewingRecord.invoiceNo || '-'}</Descriptions.Item>
              <Descriptions.Item label="备注">{viewingRecord.remark || '-'}</Descriptions.Item>
            </Descriptions>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default Settlement;