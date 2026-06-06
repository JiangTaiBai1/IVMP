import React, { useState, useEffect, useRef } from 'react';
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
  Popconfirm,
  Descriptions,
  Typography,
  Progress,
  List,
  Avatar,
  Badge,
} from 'antd';
import {
  PlusOutlined,
  SearchOutlined,
  ReloadOutlined,
  DeleteOutlined,
  EditOutlined,
  FileExcelOutlined,
  DownloadOutlined,
  DollarOutlined,
  FilePdfOutlined,
  EyeOutlined,
  AuditOutlined,
  TeamOutlined,
  ShoppingCartOutlined,
  CarOutlined,
  ToolOutlined,
  GiftOutlined,
  FileTextOutlined,
  ArrowUpOutlined,
  ArrowDownOutlined,
  PieChartOutlined,
  BankOutlined,
  CalendarOutlined,
  TagOutlined,
  CheckCircleOutlined,
  ExclamationCircleOutlined,
} from '@ant-design/icons';
import { financeApi } from '@/services/xm/financeApi';
import { taskApi } from '@/services/xm/taskApi';
import dayjs from 'dayjs';
import type { ColumnsType } from 'antd/es/table';
import { exportData } from '@/utils/exportUtils';

interface FinanceRecord {
  entryId: string;
  entryType: 'INCOME' | 'EXPENSE';
  amount: number;
  entryDate: string;
  description: string;
  category: string;
  relatedTaskId?: string;
  relatedTaskName?: string;
  source: 'AUTO' | 'MANUAL';
  status: 'normal' | 'deleted';
  createTime: string;
  updateTime: string;
  [key: string]: any;
}

// 导入echarts-for-react
import ReactECharts from 'echarts-for-react';

const { Option } = Select;
const { TextArea } = Input;
const { Title, Text, Paragraph } = Typography;

const FinanceRecords: React.FC = () => {
  const [records, setRecords] = useState<FinanceRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingRecord, setEditingRecord] = useState<FinanceRecord | null>(null);
  const [form] = Form.useForm();
  const [searchForm] = Form.useForm();
  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([]);
  const [exporting, setExporting] = useState(false);
  const [detailModalVisible, setDetailModalVisible] = useState(false);
  const [detailRecord, setDetailRecord] = useState<FinanceRecord | null>(null);
  const [activeTab, setActiveTab] = useState('all');
  const [tasks, setTasks] = useState<{ value: string; label: string }[]>([]);
  const [tasksLoading, setTasksLoading] = useState(false);
  const [viewMode, setViewMode] = useState<'card' | 'table'>('card');

  // 生成唯一ID（不超过32个字符）
  const generateEntryId = () => {
    const timestamp = Date.now().toString();
    const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
    return `ENTRY_${timestamp}_${random}`.substring(0, 32);
  };

  // 加载任务列表
  const loadTasks = async () => {
    setTasksLoading(true);
    try {
      const response = await taskApi.getTaskList({
        pageNum: 1,
        pageSize: 100
      });
      if (response && response.list) {
        const taskOptions = response.list.map((task: any) => ({
          value: task.taskId,
          label: task.taskName
        }));
        setTasks(taskOptions);
        // 任务列表加载完成后，重新加载财务记录以显示任务名称
        loadRecords();
      }
    } catch (error) {
      console.error('加载任务列表失败:', error);
    } finally {
      setTasksLoading(false);
    }
  };

  // 加载财务记录
  const loadRecords = async (params?: any) => {
    setLoading(true);
    try {
      const response = await financeApi.getLedgerList(params || {
        pageNum: 1,
        pageSize: 100
      });
      console.log('财务记录API响应:', response);
      // 响应拦截器将 data.rows 映射为 list
      if (response && response.list) {
        // 字段映射，确保与前端组件使用的字段一致
        const mappedRecords = response.list.map((record: any) => {
          const taskId = record.relatedTaskId;
          const task = tasks.find(t => t.value === taskId);
          return {
            ...record,
            entryDate: record.bizDate, // API返回bizDate，前端使用entryDate
            relatedTaskId: taskId, // 保存任务ID
            relatedTaskName: task ? task.label : taskId, // 根据任务ID获取任务名称
            description: record.remark, // API返回remark，前端使用description
            status: record.status || 'normal', // 使用API返回的状态，默认为normal
            source: record.source || 'MANUAL' // 使用API返回的来源，默认为MANUAL
          };
        });
        setRecords(mappedRecords);
      } else {
        console.warn('API响应格式不符合预期:', response);
        setRecords([]);
      }
    } catch (error) {
      console.error('加载财务记录失败:', error);
      message.error('加载财务记录失败');
      setRecords([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTasks();
  }, []);

  // 生成收支趋势图表选项
  const getIncomeExpenseOption = () => {
    // 按日期分组数据
    const dailyData = records.reduce((acc, record) => {
      const date = record.entryDate;
      if (!acc[date]) {
        acc[date] = { income: 0, expense: 0 };
      }
      if (record.entryType === 'INCOME') {
        acc[date].income += record.amount;
      } else {
        acc[date].expense += record.amount;
      }
      return acc;
    }, {} as Record<string, { income: number; expense: number }>);

    // 转换为图表数据格式
    const dates = Object.keys(dailyData).sort();
    const incomeData = dates.map(date => dailyData[date].income);
    const expenseData = dates.map(date => dailyData[date].expense);

    return {
      tooltip: {
        trigger: 'axis',
        backgroundColor: 'rgba(255, 255, 255, 0.95)',
        borderColor: '#e8e8e8',
        borderWidth: 1,
        textStyle: { color: '#2c3e50' },
      },
      legend: {
        data: ['收入', '支出'],
        bottom: 0,
        textStyle: { color: '#666' },
      },
      grid: {
        left: '3%',
        right: '4%',
        bottom: '12%',
        top: '10%',
        containLabel: true,
      },
      xAxis: {
        type: 'category',
        data: dates,
        axisLabel: { color: '#666', rotate: 45 },
        axisLine: { lineStyle: { color: '#e8e8e8' } },
      },
      yAxis: {
        type: 'value',
        name: '金额(元)',
        nameTextStyle: { color: '#999' },
        axisLabel: { color: '#666' },
        axisLine: { lineStyle: { color: '#e8e8e8' } },
        splitLine: { lineStyle: { color: '#f0f0f0' } },
      },
      series: [
        {
          name: '收入',
          type: 'line',
          data: incomeData,
          itemStyle: { color: '#52c41a' },
          lineStyle: { width: 2 },
          symbol: 'circle',
          symbolSize: 6,
        },
        {
          name: '支出',
          type: 'line',
          data: expenseData,
          itemStyle: { color: '#ff6b6b' },
          lineStyle: { width: 2 },
          symbol: 'circle',
          symbolSize: 6,
        },
      ],
    };
  };

  // 生成类别分布图表选项
  const getCategoryOption = () => {
    // 按类别统计
    const categoryData = records.reduce((acc, record) => {
      const key = record.category;
      acc[key] = (acc[key] || 0) + record.amount;
      return acc;
    }, {} as Record<string, number>);

    // 转换为图表数据格式
    const chartData = Object.entries(categoryData).map(([name, value]) => ({
      name,
      value,
    }));

    return {
      tooltip: {
        trigger: 'item',
        formatter: '{a} <br/>{b}: {c}元 ({d}%)',
        backgroundColor: 'rgba(255, 255, 255, 0.95)',
        borderColor: '#e8e8e8',
        borderWidth: 1,
        textStyle: { color: '#2c3e50' },
      },
      legend: {
        orient: 'vertical',
        left: 'left',
        data: Object.keys(categoryData),
        textStyle: { color: '#666' },
      },
      series: [
        {
          name: '类别分布',
          type: 'pie',
          radius: '60%',
          center: ['65%', '50%'],
          data: chartData,
          emphasis: {
            itemStyle: {
              shadowBlur: 10,
              shadowOffsetX: 0,
              shadowColor: 'rgba(0, 0, 0, 0.5)',
            },
          },
          itemStyle: {
            borderRadius: 8,
            borderColor: '#fff',
            borderWidth: 2,
          },
          label: {
            formatter: '{b}\n{c}元\n({d}%)',
            fontSize: 12,
          },
        },
      ],
    };
  };

  // 处理搜索
  const handleSearch = (values: any) => {
    // 字段映射：前端搜索字段 -> 后端API字段
    const searchParams: any = {};
    if (values.type) searchParams.entryType = values.type === 'income' ? 'INCOME' : 'EXPENSE';
    if (values.category) searchParams.category = values.category;
    if (values.date) searchParams.bizDate = values.date.format('YYYY-MM-DD');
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

  // 处理编辑
  const handleEdit = (record: FinanceRecord) => {
    setEditingRecord(record);
    // 字段映射：后端字段 -> 前端表单字段
    form.setFieldsValue({
      type: record.entryType === 'INCOME' ? 'income' : 'expense',
      amount: record.amount,
      date: record.entryDate ? dayjs(record.entryDate) : undefined,
      category: record.category,
      relatedTaskId: record.relatedTaskId,
      description: record.description,
    });
    setModalVisible(true);
  };

  // 处理删除
  const handleDelete = async (entryId: string) => {
    try {
      await financeApi.deleteLedger(entryId);
      message.success('删除成功');
      loadRecords();
    } catch (error) {
      console.error('删除失败:', error);
      message.error('删除失败');
    }
  };

  // 处理批量删除
  const handleBatchDelete = async () => {
    if (selectedRowKeys.length === 0) {
      message.warning('请选择要删除的记录');
      return;
    }
    try {
      await Promise.all(selectedRowKeys.map(id => financeApi.deleteLedger(id as string)));
      message.success('批量删除成功');
      setSelectedRowKeys([]);
      loadRecords();
    } catch (error) {
      console.error('批量删除失败:', error);
      message.error('批量删除失败');
    }
  };

  // 处理表单提交
  const handleSubmit = async (values: any): Promise<boolean | void> => {
    try {
      // 检查用户是否登录
      const userInfoStr = localStorage.getItem('userInfo');
      const userInfo = userInfoStr ? JSON.parse(userInfoStr) : null;
      if (!userInfo || !userInfo.userId) {
        message.error('请先登录');
        window.location.href = '/Login';
        return false;
      }

      // 字段映射：前端字段 -> 后端API字段
      const submitData = {
        entryType: values.type === 'income' ? 'INCOME' : 'EXPENSE',
        category: values.category,
        amount: values.amount,
        bizDate: values.date?.format('YYYY-MM-DD'),
        remark: values.description,
        relatedTaskId: values.relatedTaskId,
        createUserId: userInfo.userId,
      };

      if (editingRecord) {
        await financeApi.updateLedger({
          ...submitData,
          entryId: editingRecord.entryId
        });
        message.success('更新成功');
      } else {
        await financeApi.addLedger({
          ...submitData,
          entryId: generateEntryId()
        });
        message.success('添加成功');
      }
      setModalVisible(false);
      setEditingRecord(null);
      form.resetFields();
      loadRecords();
      return true;
    } catch (error) {
      console.error('保存失败:', error);
      message.error('保存失败');
      return false;
    }
  };

  // 处理导出
  const handleExport = (format: 'excel' | 'csv' | 'pdf') => {
    try {
      setExporting(true);
      
      const exportRecords = selectedRowKeys.length > 0
        ? records.filter(record => selectedRowKeys.includes(record.entryId))
        : records;

      const exportDataList = exportRecords.map(record => ({
        '记录ID': record.entryId,
        '类型': record.entryType === 'INCOME' ? '收入' : '支出',
        '金额': record.amount,
        '日期': record.entryDate,
        '类别': record.category,
        '关联任务': record.relatedTaskName || '-',
        '来源': record.source === 'AUTO' ? '系统自动' : '手动录入',
        '状态': record.status === 'normal' ? '正常' : '已删除',
        '描述': record.description || '-',
      }));

      exportData(
        exportDataList,
        `财务记录_${dayjs().format('YYYY-MM-DD')}`,
        format,
        { sheetName: '财务记录' }
      );

      message.success('导出成功');
    } catch (error) {
      message.error('导出失败');
    } finally {
      setExporting(false);
    }
  };



  // 查看详情
  const handleViewDetail = (record: FinanceRecord) => {
    setDetailRecord(record);
    setDetailModalVisible(true);
  };

  // 计算统计数据
  const totalIncome = records
    .filter(record => record.entryType === 'INCOME')
    .reduce((sum, record) => sum + record.amount, 0);
  const totalExpense = records
    .filter(record => record.entryType === 'EXPENSE')
    .reduce((sum, record) => sum + record.amount, 0);
  const netAmount = totalIncome - totalExpense;

  // 按类别统计
  const categoryStats = records.reduce((acc, record) => {
    const key = `${record.entryType}-${record.category}`;
    acc[key] = (acc[key] || 0) + record.amount;
    return acc;
  }, {} as Record<string, number>);

  // 获取类别图标
  const getCategoryIcon = (category: string) => {
    const iconMap: Record<string, React.ReactNode> = {
      '销售收入': <ShoppingCartOutlined />,
      '运输收入': <CarOutlined />,
      '其他收入': <GiftOutlined />,
      '采购支出': <ShoppingCartOutlined />,
      '运输支出': <CarOutlined />,
      '人工费用': <TeamOutlined />,
      '设备费用': <ToolOutlined />,
      '办公费用': <FileTextOutlined />,
      '其他支出': <GiftOutlined />,
    };
    return iconMap[category] || <DollarOutlined />;
  };

  // 获取类别颜色
  const getCategoryColor = (category: string) => {
    const colorMap: Record<string, string> = {
      '销售收入': '#52c41a',
      '运输收入': '#1890ff',
      '其他收入': '#722ed1',
      '采购支出': '#fa8c16',
      '运输支出': '#eb2f96',
      '人工费用': '#13c2c2',
      '设备费用': '#f5222d',
      '办公费用': '#8c8c8c',
      '其他支出': '#595959',
    };
    return colorMap[category] || '#1890ff';
  };

  // 表格列定义
  const columns: ColumnsType<FinanceRecord> = [
    {
      title: '记录ID',
      dataIndex: 'entryId',
      width: 100,
    },
    {
      title: '类型',
      dataIndex: 'entryType',
      width: 100,
      render: (entryType: string) => (
        <Tag 
          color={entryType === 'INCOME' ? 'green' : 'red'}
          style={{ fontSize: 13, padding: '4px 8px' }}
        >
          {entryType === 'INCOME' ? (
            <><ArrowUpOutlined style={{ marginRight: 4 }} />收入</>
          ) : (
            <><ArrowDownOutlined style={{ marginRight: 4 }} />支出</>
          )}
        </Tag>
      ),
    },
    {
      title: '金额',
      dataIndex: 'amount',
      width: 130,
      render: (amount: number, record: FinanceRecord) => (
        <span style={{ 
          color: record.entryType === 'INCOME' ? '#52c41a' : '#ff6b6b', 
          fontWeight: 'bold', 
          fontSize: 15 
        }}>
          {record.entryType === 'INCOME' ? '+' : '-'}¥{amount.toLocaleString()}
        </span>
      ),
    },
    {
      title: '日期',
      dataIndex: 'entryDate',
      width: 120,
    },
    {
      title: '类别',
      dataIndex: 'category',
      width: 120,
      render: (category: string) => (
        <Tag 
          icon={getCategoryIcon(category)} 
          color={getCategoryColor(category)}
          style={{ fontSize: 13, padding: '4px 8px' }}
        >
          {category}
        </Tag>
      ),
    },

    {
      title: '关联任务',
      dataIndex: 'relatedTaskName',
      width: 150,
      render: (task: string) => task || '-',
    },
    {
      title: '状态',
      dataIndex: 'status',
      width: 100,
      render: (status: string) => {
        const colorMap: Record<string, string> = {
          normal: 'success',
          deleted: 'default',
        };
        const textMap: Record<string, string> = {
          normal: '正常',
          deleted: '已删除',
        };
        return <Tag color={colorMap[status] || 'default'}>{textMap[status] || '正常'}</Tag>;
      },
    },
    {
      title: '来源',
      dataIndex: 'source',
      width: 100,
      render: (source: string) => {
        const textMap: Record<string, string> = {
          AUTO: '系统自动',
          MANUAL: '手动录入',
        };
        return textMap[source] || source || '-';
      },
    },
    {
      title: '操作',
      key: 'action',
      width: 180,
      fixed: 'right',
      render: (_, record) => (
        <Space size="small">
          <Button
            type="link"
            icon={<EyeOutlined />}
            onClick={() => handleViewDetail(record)}
          >
            详情
          </Button>
          {record.status === 'normal' && record.source === 'MANUAL' && (
            <Button
              type="link"
              icon={<EditOutlined />}
              onClick={() => handleEdit(record)}
            >
              编辑
            </Button>
          )}
          <Popconfirm
            title="确认删除"
            description="确定要删除这条记录吗？"
            onConfirm={() => handleDelete(record.entryId)}
            okText="确定"
            cancelText="取消"
          >
            <Button type="link" danger icon={<DeleteOutlined />}>
              删除
            </Button>
          </Popconfirm>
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

  // 按状态过滤记录
  const getFilteredRecords = () => {
    if (activeTab === 'all') return records;
    if (activeTab === 'income') return records.filter(record => record.entryType === 'INCOME');
    if (activeTab === 'expense') return records.filter(record => record.entryType === 'EXPENSE');
    return records.filter(record => record.status === activeTab);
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
              <BankOutlined style={{ marginRight: 12, color: '#1890ff' }} />
              收支记录
            </Title>
            <Paragraph type="secondary" style={{ margin: '8px 0 0 0' }}>
              管理企业财务收支记录，支持分类统计、审核和导出功能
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
              background: 'linear-gradient(135deg, #ffffff 0%, #f6ffed 100%)',
            }}
            bodyStyle={{ padding: '20px' }}
          >
            <Statistic
              title={<Text style={{ color: '#666', fontSize: 14 }}>总收入</Text>}
              value={totalIncome}
              precision={2}
              valueStyle={{ color: '#52c41a', fontSize: 26, fontWeight: 'bold' }}
              prefix={<ArrowUpOutlined style={{ fontSize: 18 }} />}
              suffix="元"
            />
            <div style={{ marginTop: 8 }}>
              <Text type="secondary" style={{ fontSize: 12 }}>
                收入笔数: {records.filter(r => r.entryType === 'INCOME').length} 笔
              </Text>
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
              title={<Text style={{ color: '#666', fontSize: 14 }}>总支出</Text>}
              value={totalExpense}
              precision={2}
              valueStyle={{ color: '#ff6b6b', fontSize: 26, fontWeight: 'bold' }}
              prefix={<ArrowDownOutlined style={{ fontSize: 18 }} />}
              suffix="元"
            />
            <div style={{ marginTop: 8 }}>
              <Text type="secondary" style={{ fontSize: 12 }}>
                支出笔数: {records.filter(r => r.entryType === 'EXPENSE').length} 笔
              </Text>
            </div>
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card 
            style={{ 
              borderRadius: 12, 
              boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
              border: 'none',
              background: netAmount >= 0 
                ? 'linear-gradient(135deg, #ffffff 0%, #f6ffed 100%)'
                : 'linear-gradient(135deg, #ffffff 0%, #fff1f0 100%)',
            }}
            bodyStyle={{ padding: '20px' }}
          >
            <Statistic
              title={<Text style={{ color: '#666', fontSize: 14 }}>净收入</Text>}
              value={netAmount}
              precision={2}
              valueStyle={{ 
                color: netAmount >= 0 ? '#52c41a' : '#ff6b6b', 
                fontSize: 26, 
                fontWeight: 'bold' 
              }}
              prefix={<DollarOutlined style={{ fontSize: 18 }} />}
              suffix="元"
            />
            <div style={{ marginTop: 8 }}>
              <Text type="secondary" style={{ fontSize: 12 }}>
                收支差额
              </Text>
            </div>
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card 
            style={{ 
              borderRadius: 12, 
              boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
              border: 'none',
              background: 'linear-gradient(135deg, #ffffff 0%, #fff7e6 100%)',
            }}
            bodyStyle={{ padding: '20px' }}
          >
            <Statistic
              title={<Text style={{ color: '#666', fontSize: 14 }}>总记录数</Text>}
              value={records.length}
              valueStyle={{ color: '#1890ff', fontSize: 26, fontWeight: 'bold' }}
              prefix={<AuditOutlined style={{ fontSize: 18 }} />}
              suffix="笔"
            />
            <div style={{ marginTop: 8 }}>
              <Text type="secondary" style={{ fontSize: 12 }}>
                正常记录: {records.filter(r => r.status === 'normal').length} 笔
              </Text>
            </div>
          </Card>
        </Col>
      </Row>

      {/* 图表展示 */}
      <Row gutter={[24, 24]} style={{ marginBottom: 24 }}>
        <Col xs={24} lg={12}>
          <Card 
            title="收支趋势" 
            style={{ 
              borderRadius: 12, 
              boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
              border: 'none',
            }}
            bodyStyle={{ padding: 0 }}
          >
            <ReactECharts 
              option={getIncomeExpenseOption()} 
              style={{ height: 400, padding: '20px' }} 
              opts={{ renderer: 'canvas' }} 
            />
          </Card>
        </Col>
        <Col xs={24} lg={12}>
          <Card 
            title="类别分布" 
            style={{ 
              borderRadius: 12, 
              boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
              border: 'none',
            }}
            bodyStyle={{ padding: 0 }}
          >
            <ReactECharts 
              option={getCategoryOption()} 
              style={{ height: 400, padding: '20px' }} 
              opts={{ renderer: 'canvas' }} 
            />
          </Card>
        </Col>
      </Row>

      {/* 类别统计 */}
      <div style={{ marginBottom: 24, overflowX: 'auto' }}>
        <div style={{ display: 'flex', gap: 16, minWidth: 'max-content' }}>
          {Object.entries(categoryStats).map(([key, amount]) => {
            const [entryType, category] = key.split('-');
            const total = entryType === 'INCOME' ? totalIncome : totalExpense;
            const percentage = total > 0 ? (amount / total * 100).toFixed(1) : '0';
            return (
              <div key={key} style={{ flex: '0 0 auto', width: 200 }}>
                <Card 
                  style={{ 
                    borderRadius: 12, 
                    boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
                    border: 'none',
                    width: '100%',
                  }}
                  bodyStyle={{ padding: '16px' }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', marginBottom: 12 }}>
                    <div 
                      style={{ 
                        width: 40, 
                        height: 40, 
                        borderRadius: '50%', 
                        background: getCategoryColor(category) + '20',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        marginRight: 12,
                        color: getCategoryColor(category),
                        fontSize: 18,
                      }}
                    >
                      {getCategoryIcon(category)}
                    </div>
                    <div>
                      <Text strong style={{ fontSize: 14 }}>{category}</Text>
                      <div style={{ 
                        color: entryType === 'INCOME' ? '#52c41a' : '#ff6b6b', 
                        fontWeight: 'bold', 
                        fontSize: 16 
                      }}>
                        {entryType === 'INCOME' ? '+' : '-'}¥{amount.toLocaleString()}
                      </div>
                    </div>
                  </div>
                  <Progress 
                    percent={parseFloat(percentage)} 
                    size="small" 
                    strokeColor={getCategoryColor(category)}
                    showInfo={false}
                  />
                  <div style={{ textAlign: 'right', marginTop: 4 }}>
                    <Text type="secondary" style={{ fontSize: 12 }}>{percentage}%</Text>
                  </div>
                </Card>
              </div>
            );
          })}
        </div>
      </div>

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
        >
          <Form.Item name="type" label="类型">
            <Select placeholder="选择类型" allowClear style={{ width: 120 }}>
              <Option value="income">收入</Option>
              <Option value="expense">支出</Option>
            </Select>
          </Form.Item>
          <Form.Item name="category" label="类别">
            <Select placeholder="选择类别" allowClear style={{ width: 150 }}>
              <Option value="销售收入">销售收入</Option>
              <Option value="运输收入">运输收入</Option>
              <Option value="其他收入">其他收入</Option>
              <Option value="采购支出">采购支出</Option>
              <Option value="运输支出">运输支出</Option>
              <Option value="人工费用">人工费用</Option>
              <Option value="设备费用">设备费用</Option>
              <Option value="办公费用">办公费用</Option>
              <Option value="其他支出">其他支出</Option>
            </Select>
          </Form.Item>

          <Form.Item name="date" label="日期">
            <DatePicker style={{ width: 150 }} />
          </Form.Item>
          <Form.Item>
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
      <Card 
        style={{ 
          marginBottom: 24, 
          borderRadius: 12,
          boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
          border: 'none',
        }}
      >
        <div style={{ marginBottom: 16 }}>
          <Space size="middle">
            <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>
              新增记录
            </Button>
            <Button danger icon={<DeleteOutlined />} onClick={handleBatchDelete} disabled={selectedRowKeys.length === 0}>
              批量删除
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
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Space size="middle">
            <Button 
              type={activeTab === 'all' ? 'primary' : 'default'}
              onClick={() => setActiveTab('all')}
              icon={<PieChartOutlined />}
            >
              全部 ({records.length})
            </Button>
            <Button 
              type={activeTab === 'income' ? 'primary' : 'default'}
              onClick={() => setActiveTab('income')}
              icon={<ArrowUpOutlined />}
              style={{ color: activeTab === 'income' ? '#fff' : '#52c41a' }}
            >
              收入 ({records.filter(r => r.entryType === 'INCOME').length})
            </Button>
            <Button 
              type={activeTab === 'expense' ? 'primary' : 'default'}
              onClick={() => setActiveTab('expense')}
              icon={<ArrowDownOutlined />}
              style={{ color: activeTab === 'expense' ? '#fff' : '#ff6b6b' }}
            >
              支出 ({records.filter(r => r.entryType === 'EXPENSE').length})
            </Button>
          </Space>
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
        </div>
      </Card>

      {/* 数据展示 */}
      <Card 
        style={{ 
          borderRadius: 12,
          boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
          border: 'none',
        }}
      >
        {viewMode === 'card' ? (
          <List
            grid={{
              gutter: 24,
              xs: 1,
              sm: 2,
              md: 3,
              lg: 3,
              xl: 3,
              xxl: 3,
            }}
            dataSource={getFilteredRecords()}
            loading={loading}
            renderItem={(record) => (
              <List.Item>
                <Card
                  hoverable
                  style={{
                    borderRadius: 12,
                    border: `2px solid ${record.entryType === 'INCOME' ? '#b7eb8f' : '#ffccc7'}`,
                    padding: '16px',
                  }}
                  bodyStyle={{
                    padding: '16px',
                  }}
                  actions={[
                    <Button
                      key="view"
                      type="link"
                      icon={<EyeOutlined />}
                      onClick={() => handleViewDetail(record)}
                    >
                      详情
                    </Button>,
                    record.status === 'normal' && record.source === 'MANUAL' && (
                      <Button
                        key="edit"
                        type="link"
                        icon={<EditOutlined />}
                        onClick={() => handleEdit(record)}
                      >
                        编辑
                      </Button>
                    ),
                    <Popconfirm
                      key="delete"
                      title="确认删除"
                      description="确定要删除这条记录吗？"
                      onConfirm={() => handleDelete(record.entryId)}
                      okText="确定"
                      cancelText="取消"
                    >
                      <Button type="link" danger icon={<DeleteOutlined />}>
                        删除
                      </Button>
                    </Popconfirm>
                  ]}
                >
                  <Card.Meta
                    avatar={
                      <Avatar 
                        style={{ 
                          backgroundColor: record.entryType === 'INCOME' ? '#52c41a' : '#ff6b6b',
                          fontSize: 16,
                          width: 48,
                          height: 48,
                        }}
                      >
                        {record.entryType === 'INCOME' ? '收' : '支'}
                      </Avatar>
                    }
                    title={
                      <div style={{ marginBottom: 8 }}>
                        <Text strong style={{ fontSize: 16 }}>
                          {record.category}
                        </Text>
                        <Tag 
                          color={record.entryType === 'INCOME' ? 'green' : 'red'}
                          style={{ marginLeft: 8, fontSize: 12, marginTop: 4 }}
                        >
                          {record.entryType === 'INCOME' ? '收入' : '支出'}
                        </Tag>
                      </div>
                    }
                    description={
                      <div style={{ marginTop: 8 }}>
                        <div style={{ marginBottom: 12 }}>
                          <Text style={{ 
                            color: record.entryType === 'INCOME' ? '#52c41a' : '#ff6b6b', 
                            fontWeight: 'bold', 
                            fontSize: 20 
                          }}>
                            {record.entryType === 'INCOME' ? '+' : '-'}¥{record.amount.toLocaleString()}
                          </Text>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', marginBottom: 6 }}>
                          <CalendarOutlined style={{ marginRight: 6, fontSize: 14, color: '#999' }} />
                          <Text style={{ fontSize: 13, color: '#666' }}>{record.entryDate}</Text>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', marginBottom: 6 }}>
                          <TagOutlined style={{ marginRight: 6, fontSize: 14, color: '#999' }} />
                          <Text style={{ fontSize: 13, color: '#666' }}>{record.relatedTaskName || '无关联任务'}</Text>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center' }}>
                          <CheckCircleOutlined style={{ marginRight: 6, fontSize: 14, color: '#999' }} />
                          <Text style={{ fontSize: 13, color: '#666' }}>
                            {record.source === 'AUTO' ? '系统自动' : '手动录入'}
                          </Text>
                        </div>
                      </div>
                    }
                  />
                </Card>
              </List.Item>
            )}
          />
        ) : (
          <Table
            rowKey="entryId"
            rowSelection={rowSelection}
            columns={columns}
            dataSource={getFilteredRecords()}
            loading={loading}
            pagination={{
              pageSize: 10,
              showSizeChanger: true,
              showTotal: (total) => `共 ${total} 条记录`,
            }}
            scroll={{ x: 1400 }}
          />
        )}
      </Card>

      {/* 新增/编辑弹窗 */}
      <Modal
        title={editingRecord ? '编辑财务记录' : '新增财务记录'}
        open={modalVisible}
        onOk={() => form.submit()}
        onCancel={() => setModalVisible(false)}
        width={700}
        destroyOnClose
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
        >
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="type"
                label="类型"
                rules={[{ required: true, message: '请选择类型' }]}
              >
                <Select placeholder="选择类型">
                  <Option value="income">收入</Option>
                  <Option value="expense">支出</Option>
                </Select>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="amount"
                label="金额"
                rules={[{ required: true, message: '请输入金额' }]}
              >
                <InputNumber style={{ width: '100%' }} min={0} prefix="¥" placeholder="请输入金额" />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="date"
                label="日期"
                rules={[{ required: true, message: '请选择日期' }]}
              >
                <DatePicker style={{ width: '100%' }} placeholder="选择日期" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="category"
                label="类别"
                rules={[{ required: true, message: '请选择类别' }]}
              >
                <Select placeholder="选择类别">
                  <Option value="销售收入">销售收入</Option>
                  <Option value="运输收入">运输收入</Option>
                  <Option value="其他收入">其他收入</Option>
                  <Option value="采购支出">采购支出</Option>
                  <Option value="运输支出">运输支出</Option>
                  <Option value="人工费用">人工费用</Option>
                  <Option value="设备费用">设备费用</Option>
                  <Option value="办公费用">办公费用</Option>
                  <Option value="其他支出">其他支出</Option>
                </Select>
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="relatedTaskId"
                label="关联任务"
              >
                <Select 
                  placeholder="选择关联任务" 
                  loading={tasksLoading}
                  style={{ width: '100%' }}
                >
                  {tasks.map(task => (
                    <Option key={task.value} value={task.value}>{task.label}</Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
          </Row>
          <Form.Item
            name="description"
            label="描述"
          >
            <TextArea rows={3} placeholder="请输入描述信息" />
          </Form.Item>
        </Form>
      </Modal>

      {/* 详情弹窗 */}
      <Modal
        title="财务详情"
        open={detailModalVisible}
        onCancel={() => setDetailModalVisible(false)}
        footer={[
          <Button key="close" type="primary" onClick={() => setDetailModalVisible(false)}>
            关闭
          </Button>,
        ]}
        width={700}
      >
        {detailRecord && (
          <Descriptions bordered column={2}>
            <Descriptions.Item label="记录ID">{detailRecord.entryId}</Descriptions.Item>
            <Descriptions.Item label="类型">
              <Tag color={detailRecord.entryType === 'INCOME' ? 'green' : 'red'}>
                {detailRecord.entryType === 'INCOME' ? '收入' : '支出'}
              </Tag>
            </Descriptions.Item>
            <Descriptions.Item label="金额" span={2}>
              <Text strong style={{ 
                color: detailRecord.entryType === 'INCOME' ? '#52c41a' : '#ff6b6b', 
                fontSize: 18 
              }}>
                {detailRecord.entryType === 'INCOME' ? '+' : '-'}¥{detailRecord.amount.toLocaleString()}
              </Text>
            </Descriptions.Item>
            <Descriptions.Item label="日期">{detailRecord.entryDate}</Descriptions.Item>
            <Descriptions.Item label="类别">
              <Tag color={getCategoryColor(detailRecord.category)}>
                {detailRecord.category}
              </Tag>
            </Descriptions.Item>
            <Descriptions.Item label="关联任务">{detailRecord.relatedTaskName || '-'}</Descriptions.Item>
            <Descriptions.Item label="来源">
              <Tag color={detailRecord.source === 'auto' ? 'blue' : 'green'}>
                {detailRecord.source === 'auto' ? '系统自动' : '手动录入'}
              </Tag>
            </Descriptions.Item>
            <Descriptions.Item label="状态" span={2}>
              <Tag color={
                detailRecord.status === 'normal' ? 'success' : 'default'
              }>
                {detailRecord.status === 'normal' ? '正常' : '已删除'}
              </Tag>
            </Descriptions.Item>
            <Descriptions.Item label="创建时间">{detailRecord.createTime}</Descriptions.Item>
            <Descriptions.Item label="描述" span={2}>{detailRecord.description || '-'}</Descriptions.Item>
          </Descriptions>
        )}
      </Modal>
    </div>
  );
};

export default FinanceRecords;