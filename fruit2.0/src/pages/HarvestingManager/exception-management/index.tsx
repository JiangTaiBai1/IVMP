import React, { useState, useEffect } from 'react';
import {
  Table,
  Card,
  Button,
  Space,
  Input,
  Select,
  Tag,
  Modal,
  Form,
  message,
  Row,
  Col,
  Badge,
  Spin,
  Statistic,
  Typography,
  Descriptions,
  Timeline,
  Popconfirm,
  Progress,
  List,
  Pagination,
  Checkbox,
} from 'antd';
import {
  AlertOutlined,
  SearchOutlined,
  EyeOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  ExclamationCircleOutlined,
  ReloadOutlined,
  FilterOutlined,
  CalendarOutlined,
  UserOutlined,
  EnvironmentOutlined,
  FileTextOutlined,
  PlusOutlined,
  MessageOutlined,
} from '@ant-design/icons';
import dayjs from 'dayjs';
import harvestingApi from '@/services/xm/harvestingApi';

const { Option } = Select;
const { Title, Text } = Typography;

// 异常数据接口（与数据库表 xm_exception 对应）
interface Exception {
  exceptionId: string; // 对应数据库 exception_id
  taskId: string; // 对应数据库 task_id
  taskName: string; // 对应数据库 task_name
  exceptionType: string; // 对应数据库 exception_type
  exceptionDetail: string; // 对应数据库 exception_detail
  reporterName: string; // 对应数据库 reporter_name
  reportTime: string; // 对应数据库 report_time
  status: number; // 对应数据库 status (0-未处理，1-已处理)
}

// 异常类型映射
const exceptionTypeMap: Record<string, string> = {
  'equipment': '设备故障',
  'material': '物料短缺',
  'quality': '质量问题',
  'safety': '安全隐患',
  'other': '其他异常',
  'delay': '延误',
  'damage': '损坏',
};

// 状态映射（与数据库表对应）
const statusMap: Record<string, { text: string; color: string }> = {
  '0': { text: '未处理', color: 'orange' },
  '1': { text: '已处理', color: 'green' },
};

// 获取状态信息（处理数字和字符串类型）
const getStatusInfo = (status: number | string | undefined) => {
  const statusStr = String(status || '0');
  return statusMap[statusStr] || { text: '未知状态', color: 'gray' };
};

const ExceptionManagement: React.FC = () => {
  // 状态管理
  const [list, setList] = useState<Exception[]>([]);
  const [loading, setLoading] = useState(false);
  const [params, setParams] = useState({
    pageNum: 1,
    pageSize: 10,
    keyword: '',
    status: '',
    exceptionType: '',
    severity: '',
  });
  
  const [detailVisible, setDetailVisible] = useState(false);
  const [currentException, setCurrentException] = useState<Exception | null>(null);
  // 消息通知状态
  const [messageVisible, setMessageVisible] = useState(false);
  const [mobileMessages, setMobileMessages] = useState<Exception[]>([]);
  const [handleVisible, setHandleVisible] = useState(false);
  const [handleForm] = Form.useForm();
  const [reportVisible, setReportVisible] = useState(false);
  const [reportForm] = Form.useForm();
  const [total, setTotal] = useState(0);

  // 获取异常列表
  const fetchExceptionList = async () => {
    try {
      setLoading(true);
      // 构建搜索参数，移除空值
      const searchParams = {
        pageNum: params.pageNum,
        pageSize: params.pageSize,
        ...(params.keyword && { keyword: params.keyword }),
        ...(params.status && { status: params.status }),
        ...(params.exceptionType && { exceptionType: params.exceptionType }),
        ...(params.severity && { severity: params.severity }),
      };
      
      console.log('搜索参数:', searchParams);
      const response = await harvestingApi.getExceptionList(searchParams);
      console.log('API响应:', response);
      
      // 处理多种响应格式
      let data = response.data?.list || response.list || response.data?.rows || response.rows || response.data || [];
      
      // 如果是对象而不是数组，尝试获取列表
      if (!Array.isArray(data)) {
        data = [];
      }
      
      console.log('原始数据:', data);
      
      // 标准化字段名，支持多种格式
      data = data.map((item: any) => ({
        ...item,
        exceptionId: item.exceptionId || item.id || '',
        taskId: item.taskId || '',
        taskName: item.taskName || '',
        exceptionType: item.exceptionType || '',
        exceptionDetail: item.exceptionDetail || '',
        reporterName: item.reporterName || '',
        reportTime: item.reportTime || '',
        status: item.status,
      }));
      
      console.log('标准化后的数据:', data);
      
      setList(data);
      setTotal(response.data?.total || response.total || data.length);
      
      // 筛选出移动端上传的异常消息（未处理的异常）
      const mobileMsgs = data.filter(item => String(item.status) === '0');
      setMobileMessages(mobileMsgs);
    } catch (error) {
      console.error('获取异常列表失败:', error);
      message.error('获取异常列表失败');
      // 使用模拟数据作为降级方案
      setList(mockExceptions);
      setTotal(mockExceptions.length);
      setMobileMessages(mockExceptions.filter(item => String(item.status) === '0'));
    } finally {
      setLoading(false);
    }
  };

  // 初始化加载
  useEffect(() => {
    fetchExceptionList();
  }, [params]);

  // 打开消息面板
  const handleOpenMessages = () => {
    setMessageVisible(true);
  };

  // 打开上报异常模态框
  const handleOpenReport = () => {
    reportForm.resetFields();
    setReportVisible(true);
  };

  // 上报异常
  const handleReportException = async () => {
    try {
      const values = await reportForm.validateFields();
      await harvestingApi.createException({
        taskId: values.taskId,
        taskName: values.taskName,
        exceptionType: values.exceptionType,
        exceptionDetail: values.exceptionDetail,
        reporterName: values.reporterName,
        reportTime: dayjs().format('YYYY-MM-DD HH:mm:ss'),
        status: 0,
        reportToManager: values.reportToManager || false,
      });
      message.success('上报成功');
      setReportVisible(false);
      fetchExceptionList();
    } catch (error) {
      console.error('上报异常失败:', error);
      message.error('上报异常失败');
    }
  };

  // 导出异常
  const handleExportException = async () => {
    try {
      const response = await harvestingApi.exportException(params);
      // 检查响应类型，如果是二进制数据则直接使用，否则尝试转换
      let blob;
      if (response instanceof Blob) {
        blob = response;
      } else if (response.data instanceof Blob) {
        blob = response.data;
      } else if (typeof response === 'string') {
        // 尝试解析字符串响应
        const decoder = new TextDecoder('utf-8');
        const data = decoder.decode(new Uint8Array(Buffer.from(response, 'binary')));
        blob = new Blob([data], { type: 'application/vnd.ms-excel' });
      } else {
        blob = new Blob([JSON.stringify(response)], { type: 'application/vnd.ms-excel' });
      }
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `异常记录_${dayjs().format('YYYYMMDDHHmmss')}.xlsx`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      message.success('导出成功');
    } catch (error) {
      console.error('导出异常失败:', error);
      message.error('导出异常失败');
    }
  };

  // 标记消息为已读
  const handleMarkAsRead = async (exceptionId: string) => {
    try {
      await harvestingApi.updateException({ exceptionId, status: '1' });
      setMobileMessages(prev => prev.filter(item => item.exceptionId !== exceptionId));
      fetchExceptionList();
      message.success('已标记为已处理');
    } catch (error) {
      console.error('标记失败:', error);
      message.error('标记失败');
    }
  };

  // 搜索
  const handleSearch = () => {
    setParams({ ...params, pageNum: 1 });
    fetchExceptionList();
  };

  // 重置
  const handleReset = () => {
    setParams({
      pageNum: 1,
      pageSize: 10,
      keyword: '',
      status: '',
      exceptionType: '',
      severity: '',
    });
  };

  // 分页变化
  const handleTableChange = (pagination: any) => {
    setParams({
      ...params,
      pageNum: pagination.current,
      pageSize: pagination.pageSize,
    });
  };

  // 查看详情
  const handleViewDetail = async (exception: Exception) => {
    console.log('点击查看详情的异常:', exception);
    
    try {
      // 调用API，使用路径参数方式
      const response = await harvestingApi.getExceptionDetail(exception.exceptionId);
      console.log('详情API响应:', response);
      
      // 响应格式: { code, msg, data: {...} }
      const exceptionData = response.data || response;
      console.log('异常详情数据:', exceptionData);
      
      // 字段名是驼峰格式，直接使用
      const normalizedData: any = {
        ...exceptionData,
        exceptionId: exceptionData.exceptionId || '',
        taskId: exceptionData.taskId || '',
        taskName: exceptionData.taskName || '',
        exceptionType: exceptionData.exceptionType || '',
        exceptionDetail: exceptionData.exceptionDetail || '',
        reporterName: exceptionData.reporterName || '',
        reportTime: exceptionData.reportTime || '',
        status: exceptionData.status,
        remark: exceptionData.remark || '',
      };
      
      console.log('标准化后的异常详情:', normalizedData);
      setCurrentException(normalizedData);
    } catch (error) {
      console.error('获取异常详情失败:', error);
      
      // 使用表格中的数据作为后备
      console.log('使用表格数据:', exception);
      setCurrentException({
        ...exception,
        exceptionId: exception.exceptionId || '',
        taskId: exception.taskId || '',
        taskName: exception.taskName || '',
        exceptionType: exception.exceptionType || '',
        exceptionDetail: exception.exceptionDetail || '',
        reporterName: exception.reporterName || '',
        reportTime: exception.reportTime || '',
        status: exception.status,
        remark: exception.remark || '',
      });
    }
    setDetailVisible(true);
  };

  // 处理异常
  const handleHandleException = (exception: Exception) => {
    setCurrentException(exception);
    handleForm.resetFields();
    setHandleVisible(true);
  };

  // 保存处理结果
  const handleSaveHandle = () => {
    handleForm.validateFields().then(async (values) => {
      try {
        if (!currentException) return;
        await harvestingApi.updateException({
          exceptionId: currentException.exceptionId,
          status: '1',
          remark: values.handleResult,
        });
        message.success('处理成功');
        setHandleVisible(false);
        fetchExceptionList();
      } catch (error) {
        console.error('处理异常失败:', error);
        message.error('处理异常失败');
      }
    }).catch(info => {
      console.log('验证失败:', info);
    });
  };

  // 表格列定义
  const columns = [
    {
      title: '异常信息',
      key: 'info',
      render: (_: any, record: Exception) => {
        const statusInfo = getStatusInfo(record.status);
        const exceptionTypeId = record.exceptionType;
        const typeText = exceptionTypeMap[exceptionTypeId] || exceptionTypeId;
        const taskName = record.taskName || '-';
        const exceptionDetail = record.exceptionDetail || '-';
        
        return (
          <Space direction="vertical" size={2}>
            <Space>
              <Tag color={statusInfo.color}>{statusInfo.text}</Tag>
              <Tag color="blue">{typeText}</Tag>
            </Space>
            <span style={{ fontWeight: 600 }}>{taskName}</span>
            <span style={{ fontSize: 12, color: '#999' }}>{exceptionDetail}</span>
          </Space>
        );
      }
    },
    {
      title: '上报人',
      key: 'reporterName',
      width: 100,
      render: (_: any, record: Exception) => record.reporterName || '-',
    },
    {
      title: '任务ID',
      key: 'taskId',
      width: 120,
      render: (_: any, record: Exception) => {
        const taskId = record.taskId || '-';
        return <span style={{ fontSize: 12 }}>{taskId}</span>;
      }
    },
    {
      title: '上报时间',
      key: 'reportTime',
      width: 160,
      render: (_: any, record: Exception) => {
        const reportTime = record.reportTime;
        return (
          <Space>
            <CalendarOutlined style={{ color: '#999' }} />
            <span style={{ fontSize: 12, color: '#666' }}>
              {reportTime ? dayjs(reportTime).format('YYYY-MM-DD HH:mm') : '-'}
            </span>
          </Space>
        );
      }
    },
    {
      title: '操作',
      key: 'action',
      width: 120,
      render: (_: any, record: Exception) => (
        <Space>
          <Button
            type="link"
            icon={<EyeOutlined />}
            size="small"
            onClick={() => handleViewDetail(record)}
          />
          {String(record.status) === '0' && (
            <Button
              type="primary"
              icon={<CheckCircleOutlined />}
              size="small"
              onClick={() => handleHandleException(record)}
            >
              处理
            </Button>
          )}
        </Space>
      )
    }
  ];

  // 统计数据
  const getStatistics = () => {
    const totalExceptions = list.length;
    const pendingExceptions = list.filter(item => String(item.status) === '0').length;
    const processedExceptions = list.filter(item => String(item.status) === '1').length;
    
    return {
      totalExceptions,
      pendingExceptions,
      processedExceptions,
    };
  };

  const stats = getStatistics();

  return (
    <div style={{ padding: 24, background: 'linear-gradient(135deg, #f7faff 0%, #f9fbff 45%, #f5f7ff 100%)', minHeight: '100vh' }}>
      <Card
        bordered={false}
        style={{
          marginBottom: 20,
          borderRadius: 18,
          background: 'linear-gradient(135deg, #eef6ff 0%, #e6efff 40%, #eef0ff 100%)',
          border: '1px solid #dbeafe',
          boxShadow: '0 10px 24px rgba(59, 130, 246, 0.10)',
        }}
        bodyStyle={{ padding: '20px 24px' }}
      >
        <Title level={3} style={{ marginBottom: '8px', color: '#1e3a8a', fontWeight: 700 }}>异常管理</Title>
        <Text style={{ fontSize: '14px', color: '#475569' }}>统一查看异常处理进度、类型分布与处理效率</Text>
      </Card>
      {/* 统计卡片 */}
      <Row gutter={16} style={{ marginBottom: 24 }}>
        <Col xs={24} sm={8}>
          <div 
            className="stat-card stat-card-1"
            style={{ 
              borderRadius: 20, 
              background: 'linear-gradient(135deg, #f3f4f6 0%, #e5e7eb 100%)',
              boxShadow: '0 4px 20px rgba(0, 0, 0, 0.06)',
              transition: 'transform 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275), box-shadow 0.4s ease',
              padding: '24px',
              position: 'relative',
              overflow: 'hidden',
              border: '1px solid #e5e7eb'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', position: 'relative', zIndex: 1 }}>
              <div>
                <div style={{ fontSize: '13px', color: '#6b7280', marginBottom: '6px', letterSpacing: '0.5px' }}>总异常数</div>
                <div style={{ fontSize: '42px', fontWeight: '800', color: '#1f2937' }}>
                  {stats.totalExceptions}
                </div>
                <div style={{ fontSize: '11px', color: '#9ca3af', marginTop: '4px' }}>
                  个异常记录
                </div>
              </div>
              <div style={{ 
                width: '64px',
                height: '64px',
                borderRadius: '16px',
                background: 'linear-gradient(135deg, #60a5fa 0%, #6366f1 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 4px 12px rgba(102, 126, 234, 0.3)'
              }}>
                <AlertOutlined style={{ fontSize: '28px', color: '#fff' }} />
              </div>
            </div>
          </div>
        </Col>
        <Col xs={24} sm={8}>
          <div 
            className="stat-card stat-card-2"
            style={{ 
              borderRadius: 20, 
              background: 'linear-gradient(135deg, #fef3c7 0%, #fde68a 100%)',
              boxShadow: '0 4px 20px rgba(251, 191, 36, 0.15)',
              transition: 'transform 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275), box-shadow 0.4s ease',
              padding: '24px',
              position: 'relative',
              overflow: 'hidden',
              border: '1px solid #fde68a'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', position: 'relative', zIndex: 1 }}>
              <div>
                <div style={{ fontSize: '13px', color: '#92400e', marginBottom: '6px', letterSpacing: '0.5px' }}>待处理</div>
                <div style={{ fontSize: '42px', fontWeight: '800', color: '#78350f' }}>
                  {stats.pendingExceptions}
                </div>
                <div style={{ fontSize: '11px', color: '#d97706', marginTop: '4px' }}>
                  需及时处理
                </div>
              </div>
              <div style={{ 
                width: '64px',
                height: '64px',
                borderRadius: '16px',
                background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 4px 12px rgba(245, 158, 11, 0.3)'
              }}>
                <ExclamationCircleOutlined style={{ fontSize: '28px', color: '#fff' }} />
              </div>
            </div>
          </div>
        </Col>
        <Col xs={24} sm={8}>
          <div 
            className="stat-card stat-card-3"
            style={{ 
              borderRadius: 20, 
              background: 'linear-gradient(135deg, #dbeafe 0%, #bfdbfe 100%)',
              boxShadow: '0 4px 20px rgba(59, 130, 246, 0.15)',
              transition: 'transform 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275), box-shadow 0.4s ease',
              padding: '24px',
              position: 'relative',
              overflow: 'hidden',
              border: '1px solid #bfdbfe'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', position: 'relative', zIndex: 1 }}>
              <div>
                <div style={{ fontSize: '13px', color: '#1e40af', marginBottom: '6px', letterSpacing: '0.5px' }}>已处理</div>
                <div style={{ fontSize: '42px', fontWeight: '800', color: '#1e3a8a' }}>
                  {stats.processedExceptions}
                </div>
                <div style={{ fontSize: '11px', color: '#3b82f6', marginTop: '4px' }}>
                  处理完成
                </div>
              </div>
              <div style={{ 
                width: '64px',
                height: '64px',
                borderRadius: '16px',
                background: 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 4px 12px rgba(59, 130, 246, 0.3)'
              }}>
                <CheckCircleOutlined style={{ fontSize: '28px', color: '#fff' }} />
              </div>
            </div>
          </div>
        </Col>
      </Row>

      {/* 异常类型分布 */}
      <Row gutter={16} style={{ marginBottom: '24px' }}>
        <Col span={12}>
          <div 
            className="chart-card"
            style={{ 
              borderRadius: 20, 
              boxShadow: '0 6px 24px rgba(0,0,0,0.08)',
              transition: 'transform 0.3s ease, box-shadow 0.3s ease',
              padding: '24px',
              background: '#fff'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '20px' }}>
              <div style={{ 
                width: '8px', 
                height: '20px', 
                background: 'linear-gradient(180deg, #667eea 0%, #764ba2 100%)',
                borderRadius: '4px',
                marginRight: '12px'
              }} />
              <h3 style={{ fontSize: '16px', fontWeight: '600', color: '#1e293b' }}>异常类型分布</h3>
            </div>
            
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '16px' }}>
              {(() => {
                const allTypes = [...new Set(list.map(item => 
                  item.exceptionType || '未知类型'
                ))];
                
                return allTypes.map((type, index) => {
                  const typeName = exceptionTypeMap[type] || type;
                  const count = list.filter(item => 
                    (item.exceptionType === type)
                  ).length;
                  const percentage = list.length > 0 ? Math.round((count / list.length) * 100) : 0;
                  const colors = ['#667eea', '#f093fb', '#4facfe', '#00f2fe', '#f5576c', '#43e97b'];
                  const color = colors[index % colors.length];
                  
                  return (
                    <div 
                      key={type} 
                      style={{ 
                        padding: '16px', 
                        borderRadius: 12,
                        background: `linear-gradient(135deg, ${color}15 0%, ${color}08 100%)`,
                        border: `1px solid ${color}20`
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
                        <span style={{ fontSize: '13px', color: '#475569', fontWeight: 500 }}>{typeName}</span>
                        <div style={{ 
                          width: '20px', 
                          height: '20px', 
                          borderRadius: '50%', 
                          background: `linear-gradient(135deg, ${color} 0%, ${color}cc 100%)`,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center'
                        }}>
                          <span style={{ fontSize: '10px', color: '#fff', fontWeight: 'bold' }}>{count}</span>
                        </div>
                      </div>
                      <div style={{ height: '6px', background: '#e2e8f0', borderRadius: '3px', overflow: 'hidden' }}>
                        <div 
                          style={{ 
                            height: '100%', 
                            width: `${percentage}%`,
                            background: `linear-gradient(90deg, ${color} 0%, ${color}cc 100%)`,
                            borderRadius: '3px',
                            transition: 'width 0.5s ease'
                          }} 
                        />
                      </div>
                      <div style={{ textAlign: 'right', marginTop: '4px' }}>
                        <span style={{ fontSize: '11px', color: '#94a3b8' }}>{percentage}%</span>
                      </div>
                    </div>
                  );
                });
              })()}
            </div>
          </div>
        </Col>
        <Col span={12}>
          <div 
            className="chart-card"
            style={{ 
              borderRadius: 20, 
              boxShadow: '0 6px 24px rgba(0,0,0,0.08)',
              transition: 'transform 0.3s ease, box-shadow 0.3s ease',
              padding: '24px',
              background: '#fff'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '20px' }}>
              <div style={{ 
                width: '8px', 
                height: '20px', 
                background: 'linear-gradient(180deg, #4facfe 0%, #00f2fe 100%)',
                borderRadius: '4px',
                marginRight: '12px'
              }} />
              <h3 style={{ fontSize: '16px', fontWeight: '600', color: '#1e293b' }}>异常状态分布</h3>
            </div>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              {Object.entries(statusMap).map(([key, value], index) => {
                const count = list.filter(item => String(item.status) === key).length;
                const percentage = list.length > 0 ? Math.round((count / list.length) * 100) : 0;
                const colorMap: Record<string, string> = {
                  '0': '#f5576c',
                  '1': '#43e97b',
                };
                const bgColor = colorMap[key] || '#94a3b8';
                
                return (
                  <div key={key} style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                    <div style={{ 
                      width: '60px', 
                      height: '60px', 
                      borderRadius: '50%',
                      background: `conic-gradient(${bgColor} ${percentage}%, #e2e8f0 ${percentage}%)`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      position: 'relative'
                    }}>
                      <div style={{ 
                        width: '45px', 
                        height: '45px', 
                        borderRadius: '50%',
                        background: '#fff',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}>
                        <span style={{ fontSize: '14px', fontWeight: 'bold', color: bgColor }}>{percentage}%</span>
                      </div>
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                        <span style={{ fontSize: '14px', fontWeight: '600', color: '#1e293b' }}>{value.text}</span>
                        <span style={{ fontSize: '13px', color: '#64748b' }}>{count} 个</span>
                      </div>
                      <div style={{ height: '4px', background: '#f1f5f9', borderRadius: '2px', overflow: 'hidden' }}>
                        <div 
                          style={{ 
                            height: '100%', 
                            width: `${percentage}%`,
                            background: `linear-gradient(90deg, ${bgColor} 0%, ${bgColor}cc 100%)`,
                            borderRadius: '2px'
                          }} 
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </Col>
      </Row>

      {/* 异常列表 */}
      <Card
        title={<Space><AlertOutlined style={{ fontSize: '18px', color: '#dc2626' }} /><span style={{ fontSize: '16px', fontWeight: '600' }}>异常管理</span></Space>}
        bordered={false}
        style={{ 
          marginBottom: 24,
          borderRadius: 16,
          boxShadow: '0 4px 20px rgba(0,0,0,0.08)'
        }}
      >
        {/* 搜索和筛选区域 */}
        <div style={{ marginBottom: 16, display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center' }}>
          <Input
            placeholder="搜索异常标题/描述/上报人"
            value={params.keyword}
            onChange={(e) => {
              const newKeyword = e.target.value;
              console.log('搜索关键词:', newKeyword);
              setParams({ ...params, keyword: newKeyword, pageNum: 1 });
              fetchExceptionList();
            }}
            style={{ width: 240 }}
            prefix={<SearchOutlined />}
            allowClear
            onPressEnter={handleSearch}
          />
          <Select
            placeholder="状态"
            style={{ width: 120 }}
            allowClear
            value={params.status || undefined}
            onChange={(v) => {
              console.log('状态筛选:', v);
              setParams({ ...params, status: v, pageNum: 1 });
              fetchExceptionList();
            }}
          >
            <Option value="0">待处理</Option>
            <Option value="1">处理中</Option>
            <Option value="2">已解决</Option>
            <Option value="3">已拒绝</Option>
          </Select>
          <Select
            placeholder="类型"
            style={{ width: 120 }}
            allowClear
            value={params.exceptionType || undefined}
            onChange={(v) => {
              console.log('类型筛选:', v);
              setParams({ ...params, exceptionType: v, pageNum: 1 });
              fetchExceptionList();
            }}
          >
            {Object.entries(exceptionTypeMap).map(([key, value]) => (
              <Option key={key} value={key}>{value}</Option>
            ))}
          </Select>
          <Select
            placeholder="严重程度"
            style={{ width: 120 }}
            allowClear
            value={params.severity || undefined}
            onChange={(v) => {
              setParams({ ...params, severity: v });
              fetchExceptionList();
            }}
          >
            <Option value="1">轻微</Option>
            <Option value="2">中等</Option>
            <Option value="3">严重</Option>
          </Select>
          <Button type="primary" onClick={handleSearch}>查询</Button>
          <Button onClick={handleReset}>重置</Button>
          <div style={{ marginLeft: 'auto', display: 'flex', gap: '8px' }}>
            <Button 
              type="default" 
              icon={<PlusOutlined />} 
              onClick={handleOpenReport}
            >
              上报异常
            </Button>
            <Button 
              type="default" 
              icon={<FileTextOutlined />} 
              onClick={handleExportException}
            >
              导出
            </Button>
            <Button 
              type="default" 
              icon={<MessageOutlined />} 
              onClick={handleOpenMessages}
            >
              消息通知
              {mobileMessages.length > 0 && (
                <Badge count={mobileMessages.length} style={{ backgroundColor: '#ff4d4f' }} />
              )}
            </Button>
          </div>
        </div>
        
        {/* 异常卡片列表 */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(400px, 1fr))', gap: '16px', marginTop: 16 }}>
          {list.map((exception) => {
            const statusInfo = getStatusInfo(exception.status);
            const typeName = exceptionTypeMap[exception.exceptionType || ''] || (exception.exceptionType || '未知类型');
            const reportTime = exception.reportTime;
            
            return (
              <Card 
                key={exception.exceptionId}
                className="exception-card"
                hoverable
                style={{ 
                  borderRadius: 16, 
                  boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
                  transition: 'all 0.3s ease',
                  borderLeft: `4px solid ${statusInfo.color === 'green' ? '#22c55e' : statusInfo.color === 'orange' ? '#f97316' : '#6b7280'}`
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Badge status={statusInfo.color} text={statusInfo.text} />
                    <Tag color="purple" style={{ fontSize: 12 }}>{typeName}</Tag>
                  </div>
                  <span style={{ fontSize: '12px', color: '#64748b' }}>
                    {reportTime ? dayjs(reportTime).format('YYYY-MM-DD HH:mm') : '-'}
                  </span>
                </div>
                
                <h3 style={{ fontSize: '16px', fontWeight: '600', color: '#1e293b', marginBottom: '8px' }}>
                  {exception.taskName || exception.taskId || '未知任务'}
                </h3>
                
                <p style={{ fontSize: '13px', color: '#64748b', marginBottom: '12px', lineHeight: '1.5' }}>
                  {exception.exceptionDetail || '暂无详情'}
                </p>
                
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '12px', borderTop: '1px solid #f1f5f9' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', color: '#94a3b8' }}>
                      <UserOutlined />
                      {exception.reporterName || '未知上报人'}
                    </span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', color: '#94a3b8' }}>
                      <FileTextOutlined />
                      {exception.taskId || '-'}
                    </span>
                  </div>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <Button
                      type="link"
                      icon={<EyeOutlined />}
                      size="small"
                      onClick={() => handleViewDetail(exception)}
                    >查看</Button>
                    {String(exception.status) === '0' && (
                      <Button
                        type="primary"
                        icon={<CheckCircleOutlined />}
                        size="small"
                        onClick={() => handleHandleException(exception)}
                      >处理</Button>
                    )}
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
        
        {/* 分页 */}
        <div style={{ marginTop: '16px', textAlign: 'right' }}>
          <Pagination
            current={params.pageNum}
            pageSize={params.pageSize}
            total={total}
            showTotal={(total) => `共 ${total} 条`}
            showSizeChanger
            showQuickJumper
            onChange={(page, pageSize) => {
              setParams({ ...params, pageNum: page, pageSize });
              fetchExceptionList();
            }}
          />
        </div>
      </Card>

      {/* 异常详情模态框 */}
      <Modal
        title="异常详情"
        open={detailVisible}
        onCancel={() => setDetailVisible(false)}
        footer={[
          <Button key="close" onClick={() => setDetailVisible(false)}>关闭</Button>
        ]}
        width={600}
      >
        {currentException && (
          <div>
            <Descriptions bordered>
              <Descriptions.Item label="异常ID" span={3}>
                {currentException.exceptionId || '-'}
              </Descriptions.Item>
              <Descriptions.Item label="状态" span={3}>
                <Tag color={getStatusInfo(currentException.status).color}>
                  {getStatusInfo(currentException.status).text}
                </Tag>
              </Descriptions.Item>
              <Descriptions.Item label="类型" span={3}>
                {(() => {
                  const typeId = currentException.exceptionType;
                  return exceptionTypeMap[typeId] || typeId || '-';
                })()}
              </Descriptions.Item>
              <Descriptions.Item label="任务名称" span={3}>
                {currentException.taskName || '-'}
              </Descriptions.Item>
              <Descriptions.Item label="任务ID" span={3}>
                {currentException.taskId || '-'}
              </Descriptions.Item>
              <Descriptions.Item label="异常详情" span={3}>
                {currentException.exceptionDetail || '-'}
              </Descriptions.Item>
              <Descriptions.Item label="上报人" span={3}>
                <Space>
                  <UserOutlined />
                  {currentException.reporterName || '-'}
                </Space>
              </Descriptions.Item>
              <Descriptions.Item label="上报时间" span={3}>
                <Space>
                  <CalendarOutlined />
                  {(() => {
                    const time = currentException.reportTime;
                    return time ? dayjs(time).format('YYYY-MM-DD HH:mm:ss') : '-';
                  })()}
                </Space>
              </Descriptions.Item>
            </Descriptions>
            
            {/* 处理记录 */}
            <div style={{ marginTop: 24 }}>
              <h4>处理记录</h4>
              <Timeline>
                <Timeline.Item>
                  <div>
                    <p>异常上报</p>
                    <p style={{ color: '#999', fontSize: 12 }}>
                      {(() => {
                        const time = currentException.reportTime;
                        return time ? dayjs(time).format('YYYY-MM-DD HH:mm:ss') : '-';
                      })()}
                    </p>
                  </div>
                </Timeline.Item>
                {String(currentException.status) === '1' && (
                  <Timeline.Item>
                    <div>
                      <p>已处理</p>
                      <p style={{ color: '#999', fontSize: 12 }}>{dayjs().format('YYYY-MM-DD HH:mm:ss')}</p>
                    </div>
                  </Timeline.Item>
                )}
              </Timeline>
            </div>
          </div>
        )}
      </Modal>

      {/* 处理异常模态框 */}
      <Modal
        title="处理异常"
        open={handleVisible}
        onOk={handleSaveHandle}
        onCancel={() => setHandleVisible(false)}
        width={600}
      >
        <Form form={handleForm} layout="vertical">
          <Form.Item
            name="handleResult"
            label="处理结果"
            rules={[{ required: true, message: "请输入处理结果" }]}
          >
            <Input.TextArea rows={4} placeholder="请输入处理结果" />
          </Form.Item>
          <Form.Item
            name="status"
            label="处理状态"
            initialValue={1}
            rules={[{ required: true, message: "请选择处理状态" }]}
          >
            <Select>
              <Option value={1}>已处理</Option>
            </Select>
          </Form.Item>
        </Form>
      </Modal>

      {/* 上报异常模态框 */}
      <Modal
        title="上报异常"
        open={reportVisible}
        onOk={handleReportException}
        onCancel={() => setReportVisible(false)}
        width={600}
      >
        <Form form={reportForm} layout="vertical">
          <Form.Item
            name="taskId"
            label="任务ID"
            rules={[{ required: true, message: "请输入任务ID" }]}
          >
            <Input placeholder="请输入任务ID" />
          </Form.Item>
          <Form.Item
            name="taskName"
            label="任务名称"
            rules={[{ required: true, message: "请输入任务名称" }]}
          >
            <Input placeholder="请输入任务名称" />
          </Form.Item>
          <Form.Item
            name="exceptionType"
            label="异常类型"
            rules={[{ required: true, message: "请选择异常类型" }]}
          >
            <Select placeholder="请选择异常类型">
              {Object.entries(exceptionTypeMap).map(([key, value]) => (
                <Option key={key} value={key}>{value}</Option>
              ))}
            </Select>
          </Form.Item>
          <Form.Item
            name="exceptionDetail"
            label="异常详情"
            rules={[{ required: true, message: "请输入异常详情" }]}
          >
            <Input.TextArea rows={4} placeholder="请输入异常详情" />
          </Form.Item>
          <Form.Item
            name="reporterName"
            label="上报人"
            rules={[{ required: true, message: "请输入上报人" }]}
          >
            <Input placeholder="请输入上报人" />
          </Form.Item>
          <Form.Item
            name="reportToManager"
            label="上报给厂长"
            valuePropName="checked"
          >
            <Checkbox>总负责人无法处理，需要厂长介入</Checkbox>
          </Form.Item>
        </Form>
      </Modal>

      {/* 消息通知面板 */}
      <Modal
        title={<Space><MessageOutlined />异常消息通知</Space>}
        open={messageVisible}
        onCancel={() => setMessageVisible(false)}
        width={600}
        footer={null}
      >
        <div style={{ maxHeight: '400px', overflowY: 'auto' }}>
          {mobileMessages.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px' }}>
              <FileTextOutlined style={{ fontSize: '48px', color: '#d9d9d9' }} />
              <p style={{ marginTop: '16px', color: '#999' }}>暂无新的异常消息</p>
            </div>
          ) : (
            <List
              dataSource={mobileMessages}
              renderItem={(item) => {
                const statusInfo = getStatusInfo(item.status);
                const exceptionTypeId = item.exceptionType || item.exception_type;
                const typeText = exceptionTypeMap[exceptionTypeId] || exceptionTypeId;
                const taskName = item.taskName || '-'
                const exceptionDetail = item.exceptionDetail || item.exception_detail || '-';
                const reporterName = item.reporterName || item.reporter_name || '-';
                const reportTime = item.reportTime || item.report_time || '-';
                const exceptionId = item.exceptionId || item.exception_id || '';
                
                return (
                  <List.Item
                    key={exceptionId}
                    actions={[
                      <Button 
                        type="primary" 
                        size="small" 
                        onClick={() => handleMarkAsRead(exceptionId)}
                      >
                        标记已处理
                      </Button>
                    ]}
                  >
                    <List.Item.Meta
                      avatar={<Tag color={statusInfo.color}>{statusInfo.text}</Tag>}
                      title={
                        <Space>
                          <span>{taskName}</span>
                          <Tag color="blue">{typeText}</Tag>
                        </Space>
                      }
                      description={
                        <div>
                          <p>{exceptionDetail}</p>
                          <p style={{ fontSize: '12px', color: '#999', marginTop: '8px' }}>
                            上报人: {reporterName} | 时间: {reportTime}
                          </p>
                        </div>
                      }
                    />
                  </List.Item>
                );
              }}
            />
          )}
        </div>
      </Modal>
    </div>
  );
};

export default ExceptionManagement;