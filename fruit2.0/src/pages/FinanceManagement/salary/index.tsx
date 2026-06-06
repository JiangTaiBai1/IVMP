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
  Popconfirm,
  Tabs,
  Descriptions,
  Divider,
  Alert,
  Typography,
  List,
  Avatar,
  Checkbox,
  Pagination,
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
  CalculatorOutlined,
  UserOutlined,
  FilePdfOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  EyeOutlined,
  AuditOutlined,
  WalletOutlined,
  MoneyCollectOutlined,
  MinusCircleOutlined,
  CalendarOutlined,
} from '@ant-design/icons';
import { salaryApi } from '@/services/xm/salaryApi';
import { userApi } from '@/services/xm/userApi';
import dayjs from 'dayjs';
import type { ColumnsType } from 'antd/es/table';
import { exportData } from '@/utils/exportUtils';
// 工资记录接口 - 与数据库表 xm_salary_record 结构一致
interface SalaryRecord {
  salaryId: string;
  userId: string;
  userName?: string; // 关联用户姓名
  salaryMonth: string;
  taskCount?: number;
  baseSalary: number;
  taskBonus: number;
  totalSalary: number;
  deductionAmount: number;
  actualSalary: number;
  salaryStatus: string;
  payTime?: string;
  createTime?: string;
  updateTime?: string;
  checkUserId?: string;
  checkTime?: string;
  rejectReason?: string;
  checkRemark?: string;
  workStatJson?: string;
  salaryCompJson?: string;
}

const { Option } = Select;
const { TextArea } = Input;
const { TabPane } = Tabs;
const { Title, Paragraph, Text } = Typography;

const SalaryManagement: React.FC = () => {
  const [records, setRecords] = useState<SalaryRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingRecord, setEditingRecord] = useState<SalaryRecord | null>(null);
  const [form] = Form.useForm();
  const [searchForm] = Form.useForm();
  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([]);
  const [exporting, setExporting] = useState(false);
  const [generateModalVisible, setGenerateModalVisible] = useState(false);
  const [generateForm] = Form.useForm();
  // 分页状态
  const [pagination, setPagination] = useState({ current: 1, pageSize: 10, total: 0 });
  
  // 复核相关状态
  const [reviewModalVisible, setReviewModalVisible] = useState(false);
  const [reviewingRecord, setReviewingRecord] = useState<SalaryRecord | null>(null);
  const [reviewForm] = Form.useForm();
  const [detailModalVisible, setDetailModalVisible] = useState(false);
  const [detailRecord, setDetailRecord] = useState<SalaryRecord | null>(null);
  const [userMap, setUserMap] = useState<Map<string, string>>(new Map());
  const [viewMode, setViewMode] = useState<'card' | 'table'>('card');

  // 加载用户列表，建立用户ID到姓名的映射
  const [users, setUsers] = useState<{ value: string; label: string }[]>([]);
  
  const loadUserMap = async () => {
    try {
      const response = await userApi.getUserList({ pageSize: 1000 });
      const usersData = response.list || [];
      const map = new Map<string, string>();
      const userOptions = usersData.map((user: any) => {
        map.set(user.userId, user.userName);
        return {
          value: user.userId,
          label: user.userName
        };
      });
      setUserMap(map);
      setUsers(userOptions);
    } catch (error) {
      console.error('加载用户列表失败:', error);
    }
  };

  // 加载工资记录
  const loadRecords = async (params?: any, pageNum?: number, pageSize?: number) => {
    try {
      setLoading(true);
      const requestParams = {
        pageNum: pageNum || pagination.current,
        pageSize: pageSize || pagination.pageSize,
        ...params
      };
      const response = await salaryApi.getSalaryRecordList(requestParams);
      // request.ts响应拦截器返回结构: { list: [...], total: number }
      let data = response.list || [];
      
      // 打印原始数据结构，查看字段名
      console.log('原始响应数据:', response);
      if (data.length > 0) {
        console.log('第一条记录的字段:', Object.keys(data[0]));
      }
      
      // 字段映射处理，确保时间字段正确显示
      data = data.map((record: any) => ({
        ...record,
        // 处理时间字段的不同命名方式
        createTime: record.createTime || record.CreateTime || '',
        updateTime: record.updateTime || record.UpdateTime || record.updatetime || '',
        payTime: record.payTime || record.PayTime || '',
        checkTime: record.checkTime || record.CheckTime || '',
        // 处理用户名字段
        userName: record.userName || userMap.get(record.userId) || ''
      }));
      
      setRecords(data);
      setPagination(prev => ({
        ...prev,
        total: response.total || data.length,
        current: pageNum || prev.current,
        pageSize: pageSize || prev.pageSize
      }));
      message.success(`成功加载 ${data.length} 条工资记录`);
    } catch (error) {
      console.error('加载工资记录失败:', error);
      message.error('加载工资记录失败');
      setRecords([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUserMap();
    loadRecords();
  }, []);

  // 处理搜索
  const handleSearch = async (values: any) => {
    try {
      setLoading(true);
      let data: SalaryRecord[] = [];
      
      // 使用列表查询接口
      const response = await salaryApi.getSalaryRecordList({});
      let listData = response.list || [];
      // 对列表数据进行字段映射处理
      listData = listData.map((record: any) => ({
        ...record,
        // 处理时间字段的不同命名方式
        createTime: record.createTime || record.CreateTime || '',
        updateTime: record.updateTime || record.UpdateTime || record.updatetime || '',
        payTime: record.payTime || record.PayTime || '',
        checkTime: record.checkTime || record.CheckTime || '',
        // 处理用户名字段
        userName: record.userName || userMap.get(record.userId) || ''
      }));
      data = listData;
      
      // 前端模糊查询处理
      if (values.userName) {
        const userName = values.userName.toLowerCase();
        data = data.filter((record: SalaryRecord) => {
          const name = record.userName?.toLowerCase() || '';
          return name.includes(userName);
        });
      }
      
      if (values.salaryStatus) {
        data = data.filter((record: SalaryRecord) => record.salaryStatus === values.salaryStatus);
      }
      
      if (values.salaryMonth) {
        const month = values.salaryMonth.format('YYYY-MM');
        data = data.filter((record: SalaryRecord) => record.salaryMonth === month);
      }
      
      setRecords(data);
      message.success(`成功搜索到 ${data.length} 条工资记录`);
    } catch (error) {
      console.error('搜索失败:', error);
      message.error('搜索失败');
      setRecords([]);
    } finally {
      setLoading(false);
    }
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
  const handleEdit = (record: SalaryRecord) => {
    setEditingRecord(record);
    form.setFieldsValue({
      userId: record.userId,
      salaryMonth: record.salaryMonth ? dayjs(record.salaryMonth) : undefined,
      baseSalary: record.baseSalary,
      taskBonus: record.taskBonus,
      deductionAmount: record.deductionAmount,
      actualSalary: record.actualSalary,
      salaryStatus: record.salaryStatus,
    });
    setModalVisible(true);
  };

  // 处理删除
  const handleDelete = async (salaryId: string) => {
    try {
      await salaryApi.deleteSalaryRecord(salaryId);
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
      await salaryApi.deleteSalaryRecord(selectedRowKeys as string[]);
      message.success('批量删除成功');
      setSelectedRowKeys([]);
      loadRecords();
    } catch (error) {
      console.error('批量删除失败:', error);
      message.error('批量删除失败');
    }
  };

  // 生成唯一的薪资记录ID（确保长度不超过数据库字段限制）
  const generateSalaryId = () => {
    // 从现有记录中获取最大的薪资ID
    const existingIds = records.map(record => record.salaryId);
    let maxId = 0;
    
    existingIds.forEach(id => {
      if (id && id.startsWith('SALARY')) {
        const numPart = id.substring(6); // 提取数字部分
        const num = parseInt(numPart, 10);
        if (!isNaN(num) && num > maxId) {
          maxId = num;
        }
      }
    });
    
    // 生成新的ID：SALARY + 四位数字编号，确保总长度不超过10个字符
    const newId = (maxId + 1) % 10000; // 限制为4位数字，超过9999从1重新开始
    return `SALARY${newId.toString().padStart(4, '0')}`;
  };

  // 处理表单字段变化，实时计算实发工资
  const handleFormChange = (changedValues: any) => {
    if (changedValues.baseSalary !== undefined || changedValues.taskBonus !== undefined || changedValues.deductionAmount !== undefined) {
      const currentValues = form.getFieldsValue();
      const baseSalary = currentValues.baseSalary || 0;
      const taskBonus = currentValues.taskBonus || 0;
      const deductionAmount = currentValues.deductionAmount || 0;
      const totalSalary = baseSalary + taskBonus;
      const actualSalary = totalSalary - deductionAmount;
      
      form.setFieldsValue({ actualSalary });
    }
  };

  // 处理表单提交
  const handleSubmit = async (values: any): Promise<boolean | void> => {
    try {
      // 计算总薪资和实发工资
      const baseSalary = values.baseSalary || 0;
      const taskBonus = values.taskBonus || 0;
      const deductionAmount = values.deductionAmount || 0;
      const totalSalary = baseSalary + taskBonus;
      const actualSalary = totalSalary - deductionAmount;

      // 映射前端字段到API字段 - 与后端API期望的驼峰命名一致
      const submitData = {
        salaryId: editingRecord?.salaryId || generateSalaryId(),
        userId: values.userId,
        salaryMonth: values.salaryMonth ? values.salaryMonth.format('YYYY-MM') : null,
        taskCount: 0, // 默认任务数量
        baseSalary: baseSalary,
        taskBonus: taskBonus,
        totalSalary: totalSalary,
        deductionAmount: deductionAmount,
        actualSalary: actualSalary,
        workStatJson: '{}', // 默认空JSON
        salaryCompJson: '{}', // 默认空JSON
        salaryStatus: values.salaryStatus || '待核对',
      };

      if (editingRecord) {
        await salaryApi.updateSalaryRecord(submitData);
        message.success('更新成功');
      } else {
        await salaryApi.addSalaryRecord(submitData);
        message.success('创建成功');
      }
      setModalVisible(false);
      setEditingRecord(null);
      form.resetFields();
      loadRecords();
      return true;
    } catch (error) {
      console.error('操作失败:', error);
      message.error('操作失败');
      return false;
    }
  };

  // 处理导出
  const handleExport = (format: 'excel' | 'csv' | 'pdf') => {
    try {
      setExporting(true);
      
      const exportRecords = selectedRowKeys.length > 0
        ? records.filter(record => selectedRowKeys.includes(record.salaryId))
        : records;

      const exportDataList = exportRecords.map(record => ({
        '薪资记录ID': record.salaryId,
        '用户ID': record.userId,
        '用户姓名': record.userName || '-',
        '薪资月份': record.salaryMonth,
        '任务数量': record.taskCount,
        '基本工资': record.baseSalary,
        '任务奖金': record.taskBonus,
        '总薪资': record.totalSalary,
        '扣款金额': record.deductionAmount,
        '实发工资': record.actualSalary,
        '薪资状态': record.salaryStatus,
        '发放时间': record.payTime || '-',
        '创建时间': record.createTime,
        '更新时间': record.updateTime,
      }));

      exportData(
        exportDataList,
        `工资记录_${dayjs().format('YYYY-MM-DD')}`,
        format,
        { sheetName: '工资记录' }
      );

      message.success('导出成功');
    } catch (error) {
      message.error('导出失败');
    } finally {
      setExporting(false);
    }
  };

  // 计算统计数据
  const totalBaseSalary = records.reduce((sum, record) => sum + record.baseSalary, 0);
  const totalBonus = records.reduce((sum, record) => sum + record.taskBonus, 0);
  const totalDeduction = records.reduce((sum, record) => sum + record.deductionAmount, 0);
  const totalNetSalary = records.reduce((sum, record) => sum + record.actualSalary, 0);



  // 查看工资详情
  const handleViewDetail = (record: SalaryRecord) => {
    setDetailRecord(record);
    setDetailModalVisible(true);
  };

  // 打开复核弹窗
  const handleOpenReviewModal = (record: SalaryRecord) => {
    setReviewingRecord(record);
    reviewForm.resetFields();
    setReviewModalVisible(true);
  };

  // 提交复核 - 通过
  const handleReviewApprove = async () => {
    if (!reviewingRecord) return;
    
    try {
      const values = reviewForm.getFieldsValue();
      const response = await salaryApi.checkPayroll({
        salaryId: reviewingRecord.salaryId,
        remark: values.comment
      });
      if (response.code === 200) {
        message.success('复核通过');
        setReviewModalVisible(false);
        loadRecords();
      } else {
        message.error(response.message || '复核失败');
      }
    } catch (error) {
      console.error('复核失败:', error);
      message.error('复核失败');
    }
  };

  // 提交复核 - 驳回
  const handleReviewReject = async () => {
    if (!reviewingRecord) return;
    
    try {
      const values = reviewForm.getFieldsValue();
      if (!values.comment) {
        message.warning('驳回时必须填写原因');
        return;
      }
      const response = await salaryApi.rejectPayroll({
        salaryId: reviewingRecord.salaryId,
        reason: values.comment
      });
      if (response.code === 200) {
        message.success('已驳回');
        setReviewModalVisible(false);
        loadRecords();
      } else {
        message.error(response.message || '驳回失败');
      }
    } catch (error) {
      console.error('驳回失败:', error);
      message.error('驳回失败');
    }
  };

  // 提交复核（从草稿到待复核）
  const handleSubmitForReview = (record: SalaryRecord) => {
    // 注意：真实API中没有提交复核接口，此功能需要后端实现
    message.info('提交复核功能需要后端支持，暂时不可用');
    // try {
    //   const response = salaryAPI.submitForReview(record.id);
    //   if (response.success) {
    //     message.success('已提交复核');
    //     loadRecords();
    //   } else {
    //     message.error(response.message);
    //   }
    // } catch (error) {
    //   message.error('提交失败');
    // }
  };

  // 发放工资
  const handlePaySalary = async (record: SalaryRecord) => {
    try {
      // 操作前提示
      const confirm = window.confirm(`确定要发放 ${record.userName || record.userId} 的工资吗？`);
      if (!confirm) return;
      
      const response = await salaryApi.payPayroll({
        salaryId: record.salaryId,
        remark: '财务发放'
      });
      if (response.code === 200) {
        message.success('工资发放成功');
        loadRecords();
      } else {
        message.error(response.message || '工资发放失败');
      }
    } catch (error) {
      console.error('工资发放失败:', error);
      message.error('工资发放失败');
    }
  };

  // 生成工资单
  const handleGeneratePayroll = () => {
    generateForm.resetFields();
    setGenerateModalVisible(true);
  };

  // 处理生成工资单
  const handleGeneratePayrollSubmit = async (values: any) => {
    try {
      setLoading(true);
      const salaryMonth = values.salaryMonth ? values.salaryMonth.format('YYYY-MM') : null;
      
      const response = await salaryApi.generatePayroll({
        salaryMonth: salaryMonth,
        overwrite: values.overwrite || false,
        salaryIdPrefix: values.salaryIdPrefix || 'SALARY'
      });
      
      if (response.code === 200) {
        message.success('工资单生成成功');
        setGenerateModalVisible(false);
        loadRecords();
      } else {
        message.error(response.message || '工资单生成失败');
      }
    } catch (error) {
      console.error('生成工资单失败:', error);
      message.error('生成工资单失败');
    } finally {
      setLoading(false);
    }
  };



  // 表格列定义
  const columns: ColumnsType<SalaryRecord> = [
    {
      title: '薪资记录ID',
      dataIndex: 'salaryId',
      key: 'salaryId',
      width: 120,
      ellipsis: true,
    },
    {
      title: '用户ID',
      dataIndex: 'userId',
      key: 'userId',
      width: 120,
      ellipsis: true,
    },
    {
      title: '用户姓名',
      dataIndex: 'userName',
      key: 'userName',
      width: 100,
      render: (_: any, record: SalaryRecord) => userMap.get(record.userId) || '-',
    },
    {
      title: '薪资月份',
      dataIndex: 'salaryMonth',
      key: 'salaryMonth',
      width: 100,
    },
    {
      title: '任务数量',
      dataIndex: 'taskCount',
      key: 'taskCount',
      width: 90,
    },
    {
      title: '基本工资',
      dataIndex: 'baseSalary',
      key: 'baseSalary',
      width: 100,
      render: (text: number) => `¥${text?.toFixed(2) || '0.00'}`,
    },
    {
      title: '任务奖金',
      dataIndex: 'taskBonus',
      key: 'taskBonus',
      width: 100,
      render: (text: number) => `¥${text?.toFixed(2) || '0.00'}`,
    },
    {
      title: '总薪资',
      dataIndex: 'totalSalary',
      key: 'totalSalary',
      width: 100,
      render: (text: number) => `¥${text?.toFixed(2) || '0.00'}`,
    },
    {
      title: '扣款金额',
      dataIndex: 'deductionAmount',
      key: 'deductionAmount',
      width: 100,
      render: (text: number) => `¥${text?.toFixed(2) || '0.00'}`,
    },
    {
      title: '实发工资',
      dataIndex: 'actualSalary',
      key: 'actualSalary',
      width: 100,
      render: (text: number) => `¥${text?.toFixed(2) || '0.00'}`,
    },
    {
      title: '薪资状态',
      dataIndex: 'salaryStatus',
      key: 'salaryStatus',
      width: 100,
      render: (status: string) => {
        const statusMap: Record<string, { text: string; color: string }> = {
          '待核对': { text: '待核对', color: 'orange' },
          '已核对': { text: '已核对', color: 'blue' },
          '已驳回': { text: '已驳回', color: 'red' },
          '已发放': { text: '已发放', color: 'green' },
        };
        const config = statusMap[status] || { text: status, color: 'default' };
        return <Tag color={config.color}>{config.text}</Tag>;
      },
    },
    {
      title: '发放时间',
      dataIndex: 'payTime',
      key: 'payTime',
      width: 150,
    },
    {
      title: '创建时间',
      dataIndex: 'createTime',
      key: 'createTime',
      width: 150,
      render: (text: string) => text || '-',
    },
    {
      title: '更新时间',
      dataIndex: 'updateTime',
      key: 'updateTime',
      width: 150,
      render: (text: string) => text || '-',
    },
    {
      title: '操作',
      key: 'action',
      fixed: 'right',
      width: 280,
      render: (_: any, record: SalaryRecord) => (
        <Space size="small">
          <Button
            type="primary"
            size="small"
            onClick={() => handleEdit(record)}
          >
            编辑
          </Button>
          <Popconfirm
            title="确认删除"
            description="确定要删除这条工资记录吗？"
            onConfirm={() => handleDelete(record.salaryId)}
            okText="确定"
            cancelText="取消"
          >
            <Button danger size="small">
              删除
            </Button>
          </Popconfirm>
          {record.salaryStatus === '已核对' && (
            <Button
              type="primary"
              size="small"
              style={{ backgroundColor: '#52c41a', borderColor: '#52c41a' }}
              onClick={() => handlePaySalary(record)}
            >
              发放
            </Button>
          )}
          <Button
            size="small"
            onClick={() => handleOpenReviewModal(record)}
          >
            复核
          </Button>
          <Button
            size="small"
            onClick={() => handleViewDetail(record)}
          >
            详情
          </Button>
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
              <WalletOutlined style={{ marginRight: 12, color: '#1890ff' }} />
              工资管理
            </Title>
            <Paragraph type="secondary" style={{ margin: '8px 0 0 0' }}>
              管理员工工资记录，支持工资核算、复核审批和导出功能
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
              title={<Text style={{ color: '#666', fontSize: 14 }}>基本工资总额</Text>}
              value={totalBaseSalary}
              precision={2}
              valueStyle={{ color: '#1890ff', fontSize: 26, fontWeight: 'bold' }}
              prefix={<DollarOutlined style={{ fontSize: 18 }} />}
              suffix="元"
            />
            <div style={{ marginTop: 8 }}>
              <Text type="secondary" style={{ fontSize: 12 }}>本期累计基本工资</Text>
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
              title={<Text style={{ color: '#666', fontSize: 14 }}>奖金总额</Text>}
              value={totalBonus}
              precision={2}
              valueStyle={{ color: '#52c41a', fontSize: 26, fontWeight: 'bold' }}
              prefix={<MoneyCollectOutlined style={{ fontSize: 18 }} />}
              suffix="元"
            />
            <div style={{ marginTop: 8 }}>
              <Text type="secondary" style={{ fontSize: 12 }}>本期累计绩效奖金</Text>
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
              title={<Text style={{ color: '#666', fontSize: 14 }}>扣款总额</Text>}
              value={totalDeduction}
              precision={2}
              valueStyle={{ color: '#ff6b6b', fontSize: 26, fontWeight: 'bold' }}
              prefix={<MinusCircleOutlined style={{ fontSize: 18 }} />}
              suffix="元"
            />
            <div style={{ marginTop: 8 }}>
              <Text type="secondary" style={{ fontSize: 12 }}>本期累计扣款金额</Text>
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
              title={<Text style={{ color: '#666', fontSize: 14 }}>实发工资总额</Text>}
              value={totalNetSalary}
              precision={2}
              valueStyle={{ color: '#722ed1', fontSize: 26, fontWeight: 'bold' }}
              prefix={<CalculatorOutlined style={{ fontSize: 18 }} />}
              suffix="元"
            />
            <div style={{ marginTop: 8 }}>
              <Text type="secondary" style={{ fontSize: 12 }}>本期累计实发工资</Text>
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
        >

          <Form.Item name="userName" label="员工姓名">
            <Input placeholder="请输入员工姓名" allowClear style={{ width: 150 }} />
          </Form.Item>
          <Form.Item name="salaryStatus" label="状态">
            <Select placeholder="选择状态" allowClear style={{ width: 120 }}>
              <Option value="待核对">待核对</Option>
              <Option value="已核对">已核对</Option>
              <Option value="已驳回">已驳回</Option>
              <Option value="已发放">已发放</Option>
            </Select>
          </Form.Item>
          <Form.Item name="salaryMonth" label="月份">
            <DatePicker.MonthPicker style={{ width: 150 }} format="YYYY-MM" />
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
        <Row justify="space-between" align="middle">
          <Col>
            <Space>
              <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>
                新增工资记录
              </Button>
              <Button type="primary" icon={<CalculatorOutlined />} onClick={handleGeneratePayroll}>
                生成工资单
              </Button>
              <Popconfirm
                title="批量删除"
                description={`确定要删除选中的 ${selectedRowKeys.length} 条工资记录吗？`}
                onConfirm={handleBatchDelete}
                okText="确定"
                cancelText="取消"
              >
                <Button danger icon={<DeleteOutlined />} disabled={selectedRowKeys.length === 0}>
                  批量删除
                </Button>
              </Popconfirm>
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
            <Space>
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
              gutter: 16,
              xs: 1,
              sm: 2,
              md: 3,
              lg: 2,
              xl: 3,
            }}
            dataSource={records}
            loading={loading}
            renderItem={(record) => {
              const userName = userMap.get(record.userId) || record.userName || '未知用户';
              const statusConfig = {
                '待核对': { color: 'orange', text: '待核对' },
                '已核对': { color: 'blue', text: '已核对' },
                '已驳回': { color: 'red', text: '已驳回' },
                '已发放': { color: 'green', text: '已发放' },
              }[record.salaryStatus] || { color: 'default', text: record.salaryStatus };
              
              return (
                <List.Item>
                  <Card
                    hoverable
                    style={{
                      borderRadius: 12,
                      border: `2px solid ${statusConfig.color === 'orange' ? '#ffd591' : statusConfig.color === 'blue' ? '#91d5ff' : statusConfig.color === 'red' ? '#ffccc7' : statusConfig.color === 'green' ? '#b7eb8f' : '#d9d9d9'}`,
                    }}
                    actions={[
                      <Button
                        key="edit"
                        type="link"
                        icon={<EditOutlined />}
                        onClick={() => handleEdit(record)}
                      >
                        编辑
                      </Button>,
                      <Popconfirm
                        key="delete"
                        title="确认删除"
                        description="确定要删除这条工资记录吗？"
                        onConfirm={() => handleDelete(record.salaryId)}
                        okText="确定"
                        cancelText="取消"
                      >
                        <Button type="link" danger icon={<DeleteOutlined />}>
                          删除
                        </Button>
                      </Popconfirm>,
                      record.salaryStatus === '已核对' && (
                        <Button
                          key="pay"
                          type="link"
                          style={{ color: '#52c41a' }}
                          onClick={() => handlePaySalary(record)}
                        >
                          发放
                        </Button>
                      ),
                      <Button
                        key="review"
                        type="link"
                        onClick={() => handleOpenReviewModal(record)}
                      >
                        复核
                      </Button>,
                      <Button
                        key="detail"
                        type="link"
                        onClick={() => handleViewDetail(record)}
                      >
                        详情
                      </Button>,
                    ]}
                  >
                    <Card.Meta
                      avatar={
                        <Avatar style={{ backgroundColor: '#1890ff' }}>
                          {userName.charAt(0)}
                        </Avatar>
                      }
                      title={
                        <div>
                          <Text strong style={{ fontSize: 16 }}>{userName}</Text>
                          <Tag color={statusConfig.color} style={{ marginLeft: 8, fontSize: 12 }}>
                            {statusConfig.text}
                          </Tag>
                        </div>
                      }
                      description={
                        <div>
                          <div style={{ marginBottom: 8 }}>
                            <Text style={{ color: '#722ed1', fontWeight: 'bold', fontSize: 18 }}>
                              ¥{record.actualSalary?.toLocaleString() || '0'}
                            </Text>
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center', marginBottom: 4 }}>
                            <CalendarOutlined style={{ marginRight: 4, fontSize: 12, color: '#999' }} />
                            <Text style={{ fontSize: 12, color: '#666' }}>{record.salaryMonth}</Text>
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center', marginBottom: 4 }}>
                            <DollarOutlined style={{ marginRight: 4, fontSize: 12, color: '#999' }} />
                            <Text style={{ fontSize: 12, color: '#666' }}>基本工资: ¥{record.baseSalary?.toLocaleString() || '0'}</Text>
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center' }}>
                            <MoneyCollectOutlined style={{ marginRight: 4, fontSize: 12, color: '#999' }} />
                            <Text style={{ fontSize: 12, color: '#666' }}>奖金: ¥{record.taskBonus?.toLocaleString() || '0'}</Text>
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
        </>) : (
          <Table
            rowKey="salaryId"
            rowSelection={rowSelection}
            columns={columns}
            dataSource={records}
            loading={loading}
            pagination={{
              pageSize: 10,
              showSizeChanger: true,
              showTotal: (total) => `共 ${total} 条记录`,
            }}
            scroll={{ x: 1500 }}
          />
        )}
      </Card>

      {/* 新增/编辑弹窗 */}
      <Modal
        title={editingRecord ? '编辑工资记录' : '新增工资记录'}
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
          onValuesChange={handleFormChange}
        >
          <Form.Item
            name="userId"
            label="用户"
            rules={[{ required: true, message: '请选择用户' }]}
          >
            <Select 
              placeholder="选择用户" 
              style={{ width: '100%' }}
              disabled={!!editingRecord}
            >
              {users.map(user => (
                <Option key={user.value} value={user.value}>{user.label}</Option>
              ))}
            </Select>
          </Form.Item>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="salaryMonth"
                label="薪资月份"
                rules={[{ required: true, message: '请选择薪资月份' }]}
              >
                <DatePicker.MonthPicker style={{ width: '100%' }} placeholder="选择薪资月份" format="YYYY-MM" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="baseSalary"
                label="基本工资"
                rules={[{ required: true, message: '请输入基本工资' }]}
              >
                <InputNumber style={{ width: '100%' }} min={0} prefix="¥" placeholder="请输入基本工资" />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="taskBonus"
                label="任务奖金"
                rules={[{ required: true, message: '请输入任务奖金' }]}
              >
                <InputNumber style={{ width: '100%' }} min={0} prefix="¥" placeholder="请输入任务奖金" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="deductionAmount"
                label="扣款金额"
                rules={[{ required: true, message: '请输入扣款金额' }]}
              >
                <InputNumber style={{ width: '100%' }} min={0} prefix="¥" placeholder="请输入扣款金额" />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="actualSalary"
                label="实发工资"
                rules={[{ required: true, message: '实发工资将自动计算' }]}
              >
                <InputNumber style={{ width: '100%' }} min={0} prefix="¥" placeholder="实发工资将自动计算" disabled />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="salaryStatus"
                label="薪资状态"
                rules={[{ required: true, message: '请选择薪资状态' }]}
              >
                <Select placeholder="选择薪资状态">
                  <Option value="待核对">待核对</Option>
                  <Option value="已核对">已核对</Option>
                  <Option value="已驳回">已驳回</Option>
                  <Option value="已发放">已发放</Option>
                </Select>
              </Form.Item>
            </Col>
          </Row>
        </Form>
      </Modal>



      {/* 工资复核弹窗 */}
      <Modal
        title="工资复核"
        open={reviewModalVisible}
        onCancel={() => setReviewModalVisible(false)}
        footer={[
          <Button key="cancel" onClick={() => setReviewModalVisible(false)}>
            取消
          </Button>,
          <Button key="reject" danger icon={<CloseCircleOutlined />} onClick={handleReviewReject}>
            驳回
          </Button>,
          <Button key="approve" type="primary" icon={<CheckCircleOutlined />} onClick={handleReviewApprove}>
            通过
          </Button>,
        ]}
        width={600}
      >
        {reviewingRecord && (
          <Space direction="vertical" style={{ width: '100%' }} size="large">
            <Descriptions title="工资信息" bordered size="small" column={2}>
              <Descriptions.Item label="用户姓名">{userMap.get(reviewingRecord.userId) || reviewingRecord.userName || '-'}</Descriptions.Item>
              <Descriptions.Item label="薪资月份">{reviewingRecord.salaryMonth}</Descriptions.Item>
              <Descriptions.Item label="任务数量">{reviewingRecord.taskCount || 0} 个</Descriptions.Item>
              <Descriptions.Item label="基本工资">¥{(reviewingRecord.baseSalary || 0).toLocaleString()}</Descriptions.Item>
              <Descriptions.Item label="任务奖金">¥{(reviewingRecord.taskBonus || 0).toLocaleString()}</Descriptions.Item>
              <Descriptions.Item label="总薪资" span={2}>
                <span style={{ color: '#1890ff', fontWeight: 'bold' }}>¥{(reviewingRecord.totalSalary || 0).toLocaleString()}</span>
              </Descriptions.Item>
              <Descriptions.Item label="扣款金额">¥{(reviewingRecord.deductionAmount || 0).toLocaleString()}</Descriptions.Item>
              <Descriptions.Item label="实发工资" span={2}>
                <span style={{ color: '#52c41a', fontWeight: 'bold', fontSize: 16 }}>¥{(reviewingRecord.actualSalary || 0).toLocaleString()}</span>
              </Descriptions.Item>
            </Descriptions>
            <Form form={reviewForm} layout="vertical">
              <Form.Item
                name="comment"
                label="复核意见"
                rules={[{ required: false, message: '请输入复核意见' }]}
              >
                <TextArea rows={4} placeholder="请输入复核意见或驳回原因（驳回时必填）" />
              </Form.Item>
            </Form>
          </Space>
        )}
      </Modal>

      {/* 工资详情弹窗 */}
      <Modal
        title="工资详情"
        open={detailModalVisible}
        onCancel={() => setDetailModalVisible(false)}
        footer={[
          <Button key="close" onClick={() => setDetailModalVisible(false)}>
            关闭
          </Button>,
        ]}
        width={700}
      >
        {detailRecord && (
          <Tabs defaultActiveKey="1">
            <TabPane tab="基本信息" key="1">
              <Descriptions bordered size="small" column={2}>
                <Descriptions.Item label="薪资记录ID">{detailRecord.salaryId}</Descriptions.Item>
                <Descriptions.Item label="用户ID">{detailRecord.userId}</Descriptions.Item>
                <Descriptions.Item label="用户姓名">{userMap.get(detailRecord.userId) || detailRecord.userName || '-'}</Descriptions.Item>
                <Descriptions.Item label="薪资月份">{detailRecord.salaryMonth}</Descriptions.Item>
                <Descriptions.Item label="任务数量">{detailRecord.taskCount || 0} 个</Descriptions.Item>
                <Descriptions.Item label="薪资状态">
                  <Tag color={
                    detailRecord.salaryStatus === '待核对' ? 'default' :
                    detailRecord.salaryStatus === '已核对' ? 'success' :
                    detailRecord.salaryStatus === '已发放' ? 'blue' : 'red'
                  }>
                    {detailRecord.salaryStatus}
                  </Tag>
                </Descriptions.Item>
                <Descriptions.Item label="创建时间">{detailRecord.createTime}</Descriptions.Item>
                <Descriptions.Item label="更新时间">{detailRecord.updateTime}</Descriptions.Item>
              </Descriptions>
            </TabPane>
            <TabPane tab="工资明细" key="2">
              <Descriptions bordered size="small" column={2}>
                <Descriptions.Item label="基本工资">¥{(detailRecord.baseSalary || 0).toLocaleString()}</Descriptions.Item>
                <Descriptions.Item label="任务奖金">¥{(detailRecord.taskBonus || 0).toLocaleString()}</Descriptions.Item>
                <Descriptions.Item label="总薪资" span={2}>
                  <span style={{ color: '#1890ff', fontWeight: 'bold', fontSize: 16 }}>¥{(detailRecord.totalSalary || 0).toLocaleString()}</span>
                </Descriptions.Item>
                <Descriptions.Item label="扣款金额">¥{(detailRecord.deductionAmount || 0).toLocaleString()}</Descriptions.Item>
                <Descriptions.Item label="实发工资" span={2}>
                  <span style={{ color: '#52c41a', fontWeight: 'bold', fontSize: 18 }}>¥{(detailRecord.actualSalary || 0).toLocaleString()}</span>
                </Descriptions.Item>
              </Descriptions>
            </TabPane>
            <TabPane tab="核算信息" key="3">
              <Descriptions bordered size="small" column={1}>
                <Descriptions.Item label="核对人ID">{detailRecord.checkUserId || '-'}</Descriptions.Item>
                <Descriptions.Item label="核对时间">{detailRecord.checkTime || '-'}</Descriptions.Item>
                <Descriptions.Item label="核对备注">{detailRecord.checkRemark || '-'}</Descriptions.Item>
                <Descriptions.Item label="驳回原因">{detailRecord.rejectReason || '-'}</Descriptions.Item>
                <Descriptions.Item label="发放时间">{detailRecord.payTime || '-'}</Descriptions.Item>
              </Descriptions>
            </TabPane>
          </Tabs>
        )}
      </Modal>

      {/* 生成工资单弹窗 */}
      <Modal
        title="生成工资单"
        open={generateModalVisible}
        onOk={() => generateForm.submit()}
        onCancel={() => setGenerateModalVisible(false)}
        width={600}
        destroyOnClose
      >
        <Form
          form={generateForm}
          layout="vertical"
          onFinish={handleGeneratePayrollSubmit}
        >
          <Form.Item
            name="salaryMonth"
            label="薪资月份"
            rules={[{ required: true, message: '请选择薪资月份' }]}
          >
            <DatePicker.MonthPicker style={{ width: '100%' }} placeholder="选择薪资月份" format="YYYY-MM" />
          </Form.Item>
          <Form.Item
            name="overwrite"
            label="是否覆盖"
            valuePropName="checked"
          >
            <Checkbox>如果该月份已有工资单，是否覆盖</Checkbox>
          </Form.Item>
          <Form.Item
            name="salaryIdPrefix"
            label="薪资ID前缀"
            initialValue="SALARY"
          >
            <Input placeholder="请输入薪资ID前缀" />
          </Form.Item>
          <Alert
            message="提示"
            description="生成工资单将会根据薪资配置和员工任务数据自动计算工资。"
            type="info"
            style={{ marginTop: 16 }}
          />
        </Form>
      </Modal>

    </div>
  );
};

export default SalaryManagement;