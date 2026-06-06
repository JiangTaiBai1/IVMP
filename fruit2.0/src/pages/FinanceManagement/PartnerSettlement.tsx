import React, { useState, useEffect } from 'react';
import {
  Card,
  Button,
  Table,
  Modal,
  Form,
  Input,
  InputNumber,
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
  List,
  Pagination,
} from 'antd';
import {
  PlusOutlined,
  SearchOutlined,
  ReloadOutlined,
  FileExcelOutlined,
  FilePdfOutlined,
  DownloadOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  DollarOutlined,
  FileTextOutlined,
  TeamOutlined,
} from '@ant-design/icons';
import { financeApi } from '@/services/xm/financeApi';
import { partnerApi } from '@/services/xm/partnerApi';
import dayjs from 'dayjs';
import type { ColumnsType } from 'antd/es/table';
import { exportData } from '@/utils/exportUtils';

const { RangePicker } = DatePicker;
const { Option } = Select;
const { Title, Paragraph, Text } = Typography;

interface PartnerSettlementRecord {
  settlementId: string;
  partnerId: string;
  partnerName: string;
  partnerType: string;
  settlementMonth: string;
  startDate: string;
  endDate: string;
  totalAmount: number;
  paidAmount: number;
  unpaidAmount: number;
  invoiceAmount: number;
  settlementStatus: '待核对' | '已确认' | '已付款' | '已开票';
  items: {
    id: string;
    date: string;
    type: 'income' | 'expense';
    description: string;
    amount: number;
    quantity?: number;
    unitPrice?: number;
    referenceNo?: string;
    category?: string;
  }[];
  createTime: string;
  updateTime: string;
  applyUserId: string;
  checkUserId?: string;
  checkTime?: string;
  payTime?: string;
  settlementDate?: string;
  settlementNo?: string;
  deductionAmount?: number;
  settlementAmount?: number;
  invoiceNo?: string;
  applyTime?: string;
  remark?: string;
}

const PartnerSettlement: React.FC = () => {
  const [records, setRecords] = useState<PartnerSettlementRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [detailModalVisible, setDetailModalVisible] = useState(false);
  const [editingRecord, setEditingRecord] = useState<PartnerSettlementRecord | null>(null);
  const [viewingRecord, setViewingRecord] = useState<PartnerSettlementRecord | null>(null);
  const [form] = Form.useForm();
  const [searchForm] = Form.useForm();
  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([]);
  const [exporting, setExporting] = useState(false);
  const [partners, setPartners] = useState<{ value: string; label: string; type?: string }[]>([]);
  const [loadingPartners, setLoadingPartners] = useState(false);
  const [viewMode, setViewMode] = useState<'card' | 'table'>('table');
  // 合作方任务月份列表
  const [partnerTaskMonths, setPartnerTaskMonths] = useState<string[]>([]);
  const [loadingTaskMonths, setLoadingTaskMonths] = useState(false);
  // 分页状态
  const [pagination, setPagination] = useState({ current: 1, pageSize: 10, total: 0 });

  // 加载合作方结算记录
  const loadRecords = async (params?: any, pageNum?: number, pageSize?: number) => {
    setLoading(true);
    try {
      // 确保参数对象包含分页信息
      const requestParams = {
        pageNum: pageNum || pagination.current,
        pageSize: pageSize || pagination.pageSize,
        ...params
      };
      
      console.log('Request params:', requestParams);
      
      const response = await financeApi.getSettlementList(requestParams);
      
      if (response && response.list && Array.isArray(response.list)) {
        const mappedRecords = response.list.map((record: any) => ({
          ...record,
          settlementId: record.settlementId || record.id,
          partnerId: record.partnerId || record.partner_id,
          partnerName: record.partnerName || record.partner_name || `合作方${record.partnerId ? record.partnerId.slice(-3) : '未知'}`,
          partnerType: record.partnerType || record.partner_type || 'supplier',
          settlementMonth: record.settlementMonth || record.period,
          totalAmount: record.totalAmount || record.total_amount || record.totalTaskAmount || 0,
          paidAmount: record.paidAmount || record.paid_amount || (record.settlementStatus === '已付款' ? (record.settlementAmount || 0) : 0),
          unpaidAmount: record.unpaidAmount || record.unpaid_amount || (record.settlementStatus === '已付款' ? 0 : (record.settlementAmount || 0)),
          invoiceAmount: record.invoiceAmount || record.invoice_amount || (record.invoiceNo ? (record.settlementAmount || 0) : 0),
          settlementStatus: record.settlementStatus || record.status || '待核对',
          createTime: record.createTime || record.create_time,
          updateTime: record.updateTime || record.update_time,
          applyUserId: record.applyUserId || record.creator,
          settlementNo: record.settlementNo || record.settlement_no,
          deductionAmount: record.deductionAmount || 0,
          settlementAmount: record.settlementAmount || record.settlement_amount || 0,
          invoiceNo: record.invoiceNo || record.invoice_no,
          applyTime: record.applyTime || record.apply_time,
          checkUserId: record.checkUserId,
          checkTime: record.checkTime,
          payTime: record.payTime,
          startDate: record.startDate || record.start_date || record.createTime,
          endDate: record.endDate || record.end_date || record.createTime,
          items: record.items || []
        }));
        
        setRecords(mappedRecords);
        setPagination(prev => ({
          ...prev,
          total: response.total || response.count || mappedRecords.length,
          current: pageNum || prev.current,
          pageSize: pageSize || prev.pageSize
        }));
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

  // 加载合作方列表
  const loadPartners = async () => {
    setLoadingPartners(true);
    try {
      const response = await partnerApi.getPartnerList({ pageSize: 1000 });
      if (response && response.list && Array.isArray(response.list)) {
        const partnerOptions = response.list.map((partner: any) => ({
          value: partner.partnerId || partner.id,
          label: partner.partnerName || partner.name,
          type: partner.partnerType || partner.type
        }));
        setPartners(partnerOptions);
      }
    } catch (error) {
      console.error('加载合作方列表失败:', error);
    } finally {
      setLoadingPartners(false);
    }
  };

  // 获取合作方的任务月份
  const loadPartnerTaskMonths = async (partnerId: string) => {
    if (!partnerId) {
      setPartnerTaskMonths([]);
      return;
    }
    
    setLoadingTaskMonths(true);
    try {
      const response = await partnerApi.getPartnerTaskList({ partnerId });
      if (response && response.list && Array.isArray(response.list)) {
        // 提取所有任务的月份（从分配时间中提取）
        const months = Array.from(
          new Set(
            response.list.map((task: any) => {
              const assignTime = task.assignTime;
              if (assignTime) {
                return assignTime.substring(0, 7); // 提取 YYYY-MM 格式
              }
              return null;
            }).filter(Boolean)
          )
        ).sort().reverse(); // 按月份倒序排列
        setPartnerTaskMonths(months);
      } else {
        setPartnerTaskMonths([]);
      }
    } catch (error) {
      console.error('获取合作方任务月份失败:', error);
      setPartnerTaskMonths([]);
    } finally {
      setLoadingTaskMonths(false);
    }
  };

  useEffect(() => {
    loadRecords();
    loadPartners();
  }, []);

  // 处理搜索
  const handleSearch = (values: any) => {
    const searchParams: any = {};
    
    if (values.partnerName) {
      searchParams.partnerName = values.partnerName;
    }
    
    if (values.status) {
      const statusMap: Record<string, string> = {
        'unreconciled': '待核对',
        'confirmed': '已确认',
        'paid': '已付款',
        'invoiced': '已开票'
      };
      searchParams.settlementStatus = statusMap[values.status] || values.status;
    }
    
    if (values.settlementDate) {
      searchParams.settlementDate = values.settlementDate.format('YYYY-MM-DD');
    }
    
    console.log('Search params:', searchParams);
    loadRecords(searchParams);
  };

  // 处理重置
  const handleReset = () => {
    searchForm.resetFields();
    loadRecords();
  };

  // 处理新增
  const handleAdd = () => {
    setEditingRecord(null);
    form.resetFields();
    setModalVisible(true);
  };

  // 处理查看详情
  const handleViewDetail = async (record: PartnerSettlementRecord) => {
    try {
      const detailResponse = await financeApi.getSettlementDetail(record.settlementId);
      setViewingRecord(detailResponse);
      setDetailModalVisible(true);
    } catch (error) {
      console.error('获取结算详情失败:', error);
      message.error('获取结算详情失败');
    }
  };

  // 处理确认账单
  const handleConfirmSettlement = async (record: PartnerSettlementRecord) => {
    try {
      const response = await financeApi.confirmSettlement({ settlementId: record.settlementId });
      if (response.code === 200) {
        message.success('确认成功');
        loadRecords();
      } else {
        message.error(response.message || '确认失败');
      }
    } catch (error) {
      console.error('确认账单失败:', error);
      message.error('确认账单失败');
    }
  };

  // 处理付款
  const handlePaySettlement = async (record: PartnerSettlementRecord) => {
    try {
      const response = await financeApi.paySettlement({ settlementId: record.settlementId });
      if (response.code === 200) {
        message.success('付款成功');
        loadRecords();
      } else {
        message.error(response.message || '付款失败');
      }
    } catch (error) {
      console.error('付款失败:', error);
      message.error('付款失败');
    }
  };

  // 处理开票
  const handleInvoiceSettlement = async (record: PartnerSettlementRecord) => {
    try {
      const invoiceNo = window.prompt('请输入发票号:');
      if (!invoiceNo) return;
      
      const response = await financeApi.invoiceSettlement({ 
        settlementId: record.settlementId,
        invoiceNo: invoiceNo
      });
      if (response.code === 200) {
        message.success('开票成功');
        loadRecords();
      } else {
        message.error(response.message || '开票失败');
      }
    } catch (error) {
      console.error('开票失败:', error);
      message.error('开票失败');
    }
  };

  // 处理表单提交
  const handleSubmit = async (values: any) => {
    try {
      const partnerId = values.partnerId;
      const month = values.settlementMonth; // 现在直接是字符串格式 YYYY-MM
      const overwrite = values.overwrite || false;

      if (!partnerId) {
        message.error('请选择合作方');
        return;
      }

      if (!month) {
        message.error('请选择结算月份');
        return;
      }

      // 获取该合作方在指定月份的任务金额
      let totalTaskAmount = 0;
      try {
        const taskResponse = await partnerApi.getPartnerTaskList({
          partnerId,
          month: month
        });
        
        if (taskResponse && taskResponse.list) {
          totalTaskAmount = taskResponse.list.reduce((sum: number, task: any) => sum + (task.taskAmount || 0), 0);
          console.log('合作方任务总金额:', totalTaskAmount);
        }
      } catch (taskError) {
        console.error('获取任务金额失败:', taskError);
        // 继续生成账单，即使获取任务金额失败
      }

      await financeApi.generateSettlement({
        partnerId,
        month,
        overwrite,
        totalAmount: totalTaskAmount
      });
      
      message.success('生成账单成功');
      setModalVisible(false);
      form.resetFields();
      loadRecords();
    } catch (error) {
      console.error('生成账单失败:', error);
      message.error('生成账单失败');
    }
  };

  // 导出功能
  const handleExport = (format: 'excel' | 'csv' | 'pdf') => {
    try {
      setExporting(true);
      
      const exportRecords = selectedRowKeys.length > 0
        ? records.filter(record => selectedRowKeys.includes(record.settlementId))
        : records;

      const exportDataList = exportRecords.map(record => ({
        '结算单号': record.settlementNo || '-',
        '合作方名称': record.partnerName || '-',
        '合作方类型': record.partnerType === 'supplier' ? '供应商' : record.partnerType === 'customer' ? '客户' : '物流商',
        '结算周期': record.settlementMonth || '-',
        '总金额': record.totalAmount || 0,
        '已付金额': record.paidAmount || 0,
        '未付金额': record.unpaidAmount || 0,
        '开票金额': record.invoiceAmount || 0,
        '状态': record.settlementStatus || '-',
        '开始日期': record.startDate || '-',
        '结束日期': record.endDate || '-',
        '创建时间': record.createTime || '-',
        '更新时间': record.updateTime || '-',
      }));

      exportData(
        exportDataList,
        `合作方结算_${dayjs().format('YYYY-MM-DD')}`,
        format,
        { sheetName: '合作方结算' }
      );

      message.success('导出成功');
    } catch (error) {
      message.error('导出失败');
    } finally {
      setExporting(false);
    }
  };

  // 计算统计数据
  const totalAmount = records.reduce((sum, record) => sum + (record.totalAmount || 0), 0);
  const totalPaid = records.reduce((sum, record) => sum + (record.paidAmount || 0), 0);
  const totalUnpaid = records.reduce((sum, record) => sum + (record.unpaidAmount || 0), 0);
  const completedCount = records.filter(record => record.settlementStatus === '已付款' || record.settlementStatus === '已开票').length;

  // 表格列定义
  const columns: ColumnsType<PartnerSettlementRecord> = [
    {
      title: '结算单号',
      dataIndex: 'settlementNo',
      width: 150,
    },
    {
      title: '合作方名称',
      dataIndex: 'partnerName',
      width: 150,
    },
    {
      title: '类型',
      dataIndex: 'partnerType',
      width: 100,
      render: (type: string) => {
        const textMap: Record<string, string> = {
          supplier: '供应商',
          customer: '客户',
          logistics: '物流商',
        };
        return <Tag>{textMap[type] || '未知'}</Tag>;
      },
    },
    {
      title: '结算周期',
      dataIndex: 'settlementMonth',
      width: 120,
    },
    {
      title: '总金额',
      dataIndex: 'totalAmount',
      width: 120,
      render: (amount: number) => `¥${(amount || 0).toLocaleString()}`,
    },
    {
      title: '已付金额',
      dataIndex: 'paidAmount',
      width: 120,
      render: (amount: number) => (
        <span style={{ color: '#52c41a' }}>¥{(amount || 0).toLocaleString()}</span>
      ),
    },
    {
      title: '未付金额',
      dataIndex: 'unpaidAmount',
      width: 120,
      render: (amount: number) => (
        <span style={{ color: '#ff4d4f', fontWeight: 'bold' }}>¥{(amount || 0).toLocaleString()}</span>
      ),
    },
    {
      title: '状态',
      dataIndex: 'settlementStatus',
      width: 100,
      render: (status: string) => {
        const colorMap: Record<string, string> = {
          '待核对': 'default',
          '已确认': 'warning',
          '已付款': 'processing',
          '已开票': 'success',
        };
        const iconMap: Record<string, React.ReactNode> = {
          '待核对': <ClockCircleOutlined />,
          '已确认': <CheckCircleOutlined />,
          '已付款': <DollarOutlined />,
          '已开票': <FileTextOutlined />,
        };
        return (
          <Tag color={colorMap[status] || 'default'} icon={iconMap[status]}>
            {status || '未知'}
          </Tag>
        );
      },
    },
    {
      title: '操作',
      key: 'action',
      width: 300,
      render: (_, record) => (
        <Space size="small">
          <Button
            type="link"
            icon={<FileTextOutlined />}
            onClick={() => handleViewDetail(record)}
          >
            详情
          </Button>
          {record.settlementStatus === '待核对' && (
            <Button
              type="primary"
              icon={<CheckCircleOutlined />}
              onClick={() => handleConfirmSettlement(record)}
            >
              确认
            </Button>
          )}
          {/* 付款按钮：已确认状态时显示 */}
          {record.settlementStatus === '已确认' && (
            <Button
              type="primary"
              style={{ backgroundColor: '#52c41a', borderColor: '#52c41a' }}
              icon={<DollarOutlined />}
              onClick={() => handlePaySettlement(record)}
            >
              付款
            </Button>
          )}
          {/* 开票按钮：已付款状态且未开票时显示 */}
          {(() => {
            const shouldShowInvoice = record.settlementStatus === '已付款' && !record.invoiceNo;
            console.log('开票按钮检查:', {
              settlementStatus: record.settlementStatus,
              invoiceNo: record.invoiceNo,
              invoice_no: record.invoice_no,
              shouldShowInvoice
            });
            return shouldShowInvoice;
          })() && (
            <Button
              type="default"
              icon={<FilePdfOutlined />}
              onClick={() => handleInvoiceSettlement(record)}
            >
              开票
            </Button>
          )}
        </Space>
      ),
    },
  ];

  // 行选择配置
  const rowSelection = {
    selectedRowKeys,
    onChange: (newSelectedRowKeys: React.Key[]) => {
      setSelectedRowKeys(newSelectedRowKeys);
    },
  };

  return (
    <div style={{ 
      padding: '24px',
      background: 'linear-gradient(135deg, #f5f7fa 0%, #e4edf5 100%)',
      minHeight: '100vh',
    }}>
      {/* 页面标题 */}
      <Card 
        style={{ 
          marginBottom: 24, 
          borderRadius: 16,
          boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
          border: 'none',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <Title level={3} style={{ margin: 0, color: '#2c3e50' }}>
              <TeamOutlined style={{ marginRight: 12, color: '#1890ff' }} />
              合作方对账结算
            </Title>
            <Paragraph type="secondary" style={{ margin: '8px 0 0 0' }}>
              生成账单、在线确认、付款、开票全流程管理
            </Paragraph>
          </div>
          <div style={{ textAlign: 'right' }}>
            <Text type="secondary" style={{ fontSize: 13 }}>
              数据更新时间: {dayjs().format('YYYY-MM-DD HH:mm')}
            </Text>
          </div>
        </div>
      </Card>

      {/* 统计卡片 */}
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={24} sm={12} lg={6}>
          <Card 
            style={{ 
              borderRadius: 12, 
              boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
              border: 'none',
              background: 'linear-gradient(135deg, #ffffff 0%, #e6f7ff 100%)',
            }}
            bodyStyle={{ padding: '20px' }}
          >
            <Statistic
              title={<Text style={{ color: '#666', fontSize: 14 }}>结算总额</Text>}
              value={totalAmount}
              precision={2}
              valueStyle={{ color: '#1890ff', fontSize: 26, fontWeight: 'bold' }}
              prefix={<DollarOutlined style={{ fontSize: 18 }} />}
              suffix="元"
            />
            <div style={{ marginTop: 8 }}>
              <Text type="secondary" style={{ fontSize: 12 }}>本期累计结算金额</Text>
            </div>
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card 
            style={{ 
              borderRadius: 12, 
              boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
              border: 'none',
              background: 'linear-gradient(135deg, #ffffff 0%, #f6ffed 100%)',
            }}
            bodyStyle={{ padding: '20px' }}
          >
            <Statistic
              title={<Text style={{ color: '#666', fontSize: 14 }}>已付金额</Text>}
              value={totalPaid}
              precision={2}
              valueStyle={{ color: '#52c41a', fontSize: 26, fontWeight: 'bold' }}
              prefix={<CheckCircleOutlined style={{ fontSize: 18 }} />}
              suffix="元"
            />
            <div style={{ marginTop: 8 }}>
              <Text type="secondary" style={{ fontSize: 12 }}>本期已支付金额</Text>
            </div>
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card 
            style={{ 
              borderRadius: 12, 
              boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
              border: 'none',
              background: 'linear-gradient(135deg, #ffffff 0%, #fff1f0 100%)',
            }}
            bodyStyle={{ padding: '20px' }}
          >
            <Statistic
              title={<Text style={{ color: '#666', fontSize: 14 }}>未付金额</Text>}
              value={totalUnpaid}
              precision={2}
              valueStyle={{ color: '#ff4d4f', fontSize: 26, fontWeight: 'bold' }}
              prefix={<ClockCircleOutlined style={{ fontSize: 18 }} />}
              suffix="元"
            />
            <div style={{ marginTop: 8 }}>
              <Text type="secondary" style={{ fontSize: 12 }}>本期待支付金额</Text>
            </div>
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card 
            style={{ 
              borderRadius: 12, 
              boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
              border: 'none',
              background: 'linear-gradient(135deg, #ffffff 0%, #f9f0ff 100%)',
            }}
            bodyStyle={{ padding: '20px' }}
          >
            <Statistic
              title={<Text style={{ color: '#666', fontSize: 14 }}>已结清合作方</Text>}
              value={completedCount}
              valueStyle={{ color: '#722ed1', fontSize: 26, fontWeight: 'bold' }}
              prefix={<TeamOutlined style={{ fontSize: 18 }} />}
              suffix="个"
            />
            <div style={{ marginTop: 8 }}>
              <Text type="secondary" style={{ fontSize: 12 }}>本期已完成结算的合作方</Text>
            </div>
          </Card>
        </Col>
      </Row>

      {/* 搜索表单 */}
      <Card 
        style={{ 
          marginBottom: 24, 
          borderRadius: 12,
          boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
          border: 'none',
        }}
      >
        <Form
          form={searchForm}
          layout="inline"
          onFinish={handleSearch}
          style={{ width: '100%' }}
        >
          <Form.Item name="partnerName" label="合作方名称" style={{ marginRight: 24, marginBottom: 8 }}>
            <Input placeholder="请输入合作方名称" allowClear style={{ width: 180 }} />
          </Form.Item>
          <Form.Item name="status" label="状态" style={{ marginRight: 24, marginBottom: 8 }}>
            <Select placeholder="选择状态" allowClear style={{ width: 140 }}>
              <Option value="unreconciled">待核对</Option>
              <Option value="confirmed">已确认</Option>
              <Option value="paid">已付款</Option>
              <Option value="invoiced">已开票</Option>
            </Select>
          </Form.Item>
          <Form.Item name="settlementDate" label="结算日期" style={{ marginRight: 24, marginBottom: 8 }}>
            <DatePicker style={{ width: 180 }} placeholder="选择结算日期" />
          </Form.Item>
          <Form.Item style={{ marginBottom: 8 }}>
            <Space>
              <Button type="primary" icon={<SearchOutlined />} onClick={() => searchForm.submit()}>
                搜索
              </Button>
              <Button icon={<ReloadOutlined />} onClick={handleReset}>
                重置
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Card>

      {/* 操作按钮 */}
      <Row style={{ marginBottom: 24 }}>
        <Col span={24}>
          <Card 
            style={{ 
              borderRadius: 12, 
              boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
              border: 'none',
            }}
            bodyStyle={{ padding: '20px' }}
          >
            <Row justify="space-between" align="middle">
              <Col>
                <Space size="middle">
                  <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>
                    生成账单
                  </Button>
                  <Button icon={<FileExcelOutlined />} onClick={() => handleExport('excel')} loading={exporting}>
                    导出Excel
                  </Button>
                  <Button icon={<DownloadOutlined />} onClick={() => handleExport('csv')} loading={exporting}>
                    导出CSV
                  </Button>
                  <Button icon={<FilePdfOutlined />} onClick={() => handleExport('pdf')} loading={exporting}>
                    导出PDF
                  </Button>
                </Space>
              </Col>
              <Col>
                <Space size="middle">
                  <Button 
                    type={viewMode === 'card' ? 'primary' : 'default'}
                    onClick={() => setViewMode('card')}
                  >
                    卡片视图
                  </Button>
                  <Button 
                    type={viewMode === 'table' ? 'primary' : 'default'}
                    onClick={() => setViewMode('table')}
                  >
                    表格视图
                  </Button>
                </Space>
              </Col>
            </Row>
          </Card>
        </Col>
      </Row>

      {/* 数据展示 */}
      <Card 
        style={{ 
          borderRadius: 12,
          boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
          border: 'none',
        }}
      >
        {viewMode === 'card' ? (<>
          <List
            grid={{
              gutter: 32,
              xs: 1,
              sm: 1,
              md: 2,
              lg: 3,
              xl: 3,
            }}
            dataSource={records}
            loading={loading}
            style={{
              padding: '16px',
            }}
            renderItem={(record) => {
              const statusConfig = {
                '待核对': { color: 'default', text: '待核对' },
                '已确认': { color: 'warning', text: '已确认' },
                '已付款': { color: 'processing', text: '已付款' },
                '已开票': { color: 'success', text: '已开票' },
              }[record.settlementStatus] || { color: 'default', text: record.settlementStatus };
              
              return (
                <List.Item>
                  <Card
                    hoverable
                    style={{
                      borderRadius: 16,
                      border: `2px solid ${statusConfig.color === 'default' ? '#d9d9d9' : statusConfig.color === 'warning' ? '#faad14' : '#52c41a'}`,
                      boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
                      transition: 'all 0.3s ease',
                    }}
                    bodyStyle={{
                      padding: '24px',
                    }}
                    actions={[
                      <Space size="small" key="actions">
                        <Button
                          type="link"
                          icon={<FileTextOutlined />}
                          onClick={() => handleViewDetail(record)}
                          size="small"
                        >
                          详情
                        </Button>
                        {record.settlementStatus === '待核对' && (
                          <Button
                            type="link"
                            style={{ color: '#1890ff' }}
                            icon={<CheckCircleOutlined />}
                            onClick={() => handleConfirmSettlement(record)}
                            size="small"
                          >
                            确认
                          </Button>
                        )}
                        {/* 付款按钮：已确认状态时显示 */}
                        {record.settlementStatus === '已确认' && (
                          <Button
                            type="link"
                            style={{ color: '#52c41a' }}
                            icon={<DollarOutlined />}
                            onClick={() => handlePaySettlement(record)}
                            size="small"
                          >
                            付款
                          </Button>
                        )}
                        {/* 开票按钮：已付款状态且未开票时显示 */}
                        {record.settlementStatus === '已付款' && !record.invoiceNo && (
                          <Button
                            type="link"
                            style={{ color: '#722ed1' }}
                            icon={<FilePdfOutlined />}
                            onClick={() => handleInvoiceSettlement(record)}
                            size="small"
                          >
                            开票
                          </Button>
                        )}
                      </Space>
                    ]}
                  >
                    <Card.Meta
                      title={
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
                          <Text strong style={{ fontSize: 18 }}>{record.partnerName}</Text>
                          <Tag color={statusConfig.color} style={{ fontSize: 12, padding: '4px 8px' }}>
                            {statusConfig.text}
                          </Tag>
                        </div>
                      }
                      description={
                        <div style={{ marginTop: 8 }}>
                          <div style={{ marginBottom: 16, textAlign: 'center' }}>
                            <Text style={{ color: '#1890ff', fontWeight: 'bold', fontSize: 24 }}>
                              ¥{(record.totalAmount || 0).toLocaleString()}
                            </Text>
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center', marginBottom: 8 }}>
                            <ClockCircleOutlined style={{ marginRight: 8, fontSize: 14, color: '#999' }} />
                            <Text style={{ fontSize: 14, color: '#666' }}>结算周期: {record.settlementMonth}</Text>
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center', marginBottom: 8 }}>
                            <CheckCircleOutlined style={{ marginRight: 8, fontSize: 14, color: '#52c41a' }} />
                            <Text style={{ fontSize: 14, color: '#666' }}>已付: ¥{(record.paidAmount || 0).toLocaleString()}</Text>
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center' }}>
                            <ClockCircleOutlined style={{ marginRight: 8, fontSize: 14, color: '#ff4d4f' }} />
                            <Text style={{ fontSize: 14, color: '#666' }}>未付: ¥{(record.unpaidAmount || 0).toLocaleString()}</Text>
                          </div>
                        </div>
                      }
                    />
                  </Card>
                </List.Item>
              );
            }}
          />
          {records.length > 0 && (
            <div style={{ marginTop: 20, textAlign: 'center' }}>
              <Pagination
                current={pagination.current}
                pageSize={pagination.pageSize}
                total={pagination.total}
                showSizeChanger
                pageSizeOptions={['10', '20', '50', '100']}
                showTotal={(total) => `共 ${total} 条记录`}
                onChange={(page, pageSize) => {
                  loadRecords(searchForm.getFieldsValue(), page, pageSize);
                }}
                onShowSizeChange={(current, pageSize) => {
                  loadRecords(searchForm.getFieldsValue(), 1, pageSize);
                }}
              />
            </div>
          )}
        </>) : (<Table
            rowKey="settlementId"
            rowSelection={rowSelection}
            columns={columns}
            dataSource={records}
            loading={loading}
            pagination={{ 
              current: pagination.current,
              pageSize: pagination.pageSize,
              total: pagination.total,
              showSizeChanger: true, 
              showQuickJumper: true,
              showTotal: (total) => `共 ${total} 条`,
              onChange: (page, pageSize) => {
                loadRecords(searchForm.getFieldsValue(), page, pageSize);
              },
              onShowSizeChange: (current, pageSize) => {
                loadRecords(searchForm.getFieldsValue(), 1, pageSize);
              },
            }}
            scroll={{ x: 1200 }}
            size="middle"
          />
        )}
      </Card>

      {/* 生成账单弹窗 */}
      <Modal
        title="生成账单"
        open={modalVisible}
        onOk={() => form.submit()}
        onCancel={() => setModalVisible(false)}
        width={600}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
        >
          <Form.Item
            name="partnerId"
            label="合作方"
            rules={[{ required: true, message: '请选择合作方' }]}
          >
            <Select 
              placeholder="选择合作方" 
              loading={loadingPartners}
              style={{ width: '100%' }}
              onChange={(value) => {
                loadPartnerTaskMonths(value);
                // 重置月份选择
                form.setFieldValue('settlementMonth', undefined);
              }}
            >
              {partners.map(partner => (
                <Option key={partner.value} value={partner.value}>{partner.label}</Option>
              ))}
            </Select>
          </Form.Item>
          <Form.Item
            name="settlementMonth"
            label="结算月份"
            rules={[{ required: true, message: '请选择结算月份' }]}
          >
            <Select 
              placeholder="选择结算月份" 
              loading={loadingTaskMonths}
              style={{ width: '100%' }}
              disabled={partnerTaskMonths.length === 0}
            >
              {partnerTaskMonths.map(month => (
                <Option key={month} value={month}>{month}</Option>
              ))}
            </Select>
            {partnerTaskMonths.length === 0 && (
              <div style={{ marginTop: 8, color: '#999', fontSize: 12 }}>
                该合作方暂无任务记录
              </div>
            )}
          </Form.Item>
          <Form.Item
            name="overwrite"
            label="覆盖选项"
            valuePropName="checked"
          >
            <div style={{ display: 'flex', alignItems: 'center' }}>
              <input type="checkbox" style={{ marginRight: 8 }} />
              <span>覆盖已存在的对账单</span>
            </div>
          </Form.Item>
        </Form>
      </Modal>

      {/* 详情弹窗 */}
      <Modal
        title="结算详情"
        open={detailModalVisible}
        onCancel={() => setDetailModalVisible(false)}
        footer={[
          <Button key="close" onClick={() => setDetailModalVisible(false)}>
            关闭
          </Button>,
        ]}
        width={800}
      >
        {viewingRecord && (
          <div>
            <Descriptions title="基本信息" bordered column={2}>
              <Descriptions.Item label="结算单号">{viewingRecord.settlementNo || viewingRecord.settlement_no || '-'}</Descriptions.Item>
              <Descriptions.Item label="合作方名称">{viewingRecord.partnerName}</Descriptions.Item>
              <Descriptions.Item label="合作方类型">
                {viewingRecord.partnerType === 'supplier' ? '供应商' : 
                 viewingRecord.partnerType === 'customer' ? '客户' : '物流商'}
              </Descriptions.Item>
              <Descriptions.Item label="结算周期">{viewingRecord.settlementMonth}</Descriptions.Item>
              <Descriptions.Item label="创建时间">{viewingRecord.createTime}</Descriptions.Item>
              <Descriptions.Item label="更新时间">{viewingRecord.updateTime}</Descriptions.Item>
            </Descriptions>
            
            <Divider />
            
            <Descriptions title="金额信息" bordered column={2}>
              <Descriptions.Item label="总金额">¥{(viewingRecord.totalAmount || 0).toLocaleString()}</Descriptions.Item>
              <Descriptions.Item label="已付金额" style={{ color: '#52c41a' }}>
                ¥{(viewingRecord.paidAmount || 0).toLocaleString()}
              </Descriptions.Item>
              <Descriptions.Item label="未付金额" style={{ color: '#ff4d4f' }}>
                ¥{(viewingRecord.unpaidAmount || 0).toLocaleString()}
              </Descriptions.Item>
              <Descriptions.Item label="开票金额">
                ¥{(viewingRecord.invoiceAmount || 0).toLocaleString()}
              </Descriptions.Item>
              <Descriptions.Item label="状态">
                <Tag color={viewingRecord.settlementStatus === '已开票' ? 'success' : 
                           viewingRecord.settlementStatus === '已付款' ? 'processing' :
                           viewingRecord.settlementStatus === '已确认' ? 'warning' : 'default'}>
                  {viewingRecord.settlementStatus || '未知'}
                </Tag>
              </Descriptions.Item>
              {viewingRecord.invoiceNo && (
                <Descriptions.Item label="发票号">{viewingRecord.invoiceNo}</Descriptions.Item>
              )}
            </Descriptions>
            
            <Divider />
            
            <Descriptions title="日期信息" bordered column={2}>
              <Descriptions.Item label="开始日期">{viewingRecord.startDate || '-'}</Descriptions.Item>
              <Descriptions.Item label="结束日期">{viewingRecord.endDate || '-'}</Descriptions.Item>
              <Descriptions.Item label="结算日期">{viewingRecord.settlementDate || '-'}</Descriptions.Item>
              <Descriptions.Item label="付款时间">{viewingRecord.payTime || '-'}</Descriptions.Item>
            </Descriptions>
            
            {viewingRecord.remark && (
              <>
                <Divider />
                <Descriptions title="备注" bordered column={1}>
                  <Descriptions.Item label="备注内容">{viewingRecord.remark}</Descriptions.Item>
                </Descriptions>
              </>
            )}
            
            {viewingRecord.items && viewingRecord.items.length > 0 && (
              <>
                <Divider />
                <Title level={5}>交易明细</Title>
                <Table
                  dataSource={viewingRecord.items}
                  rowKey="id"
                  pagination={false}
                  size="small"
                  columns={[
                    { title: '日期', dataIndex: 'date', width: 120 },
                    { title: '描述', dataIndex: 'description', ellipsis: true },
                    { title: '类型', dataIndex: 'type', width: 100, render: (type: string) => type === 'income' ? '收入' : '支出' },
                    { title: '分类', dataIndex: 'category', width: 120 },
                    { 
                      title: '金额', 
                      dataIndex: 'amount', 
                      width: 120,
                      render: (amount: number, record: any) => (
                        <span style={{ color: record.type === 'income' ? '#52c41a' : '#ff4d4f' }}>
                          {record.type === 'income' ? '+' : '-'}¥{amount.toLocaleString()}
                        </span>
                      )
                    },
                  ]}
                />
              </>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
};

export default PartnerSettlement;