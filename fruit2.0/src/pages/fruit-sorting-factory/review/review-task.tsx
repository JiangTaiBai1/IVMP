import React, { useState, useEffect } from 'react';
import {
  Card,
  Button,
  Table,
  Modal,
  Form,
  Input,
  Select,
  DatePicker,
  message,
  Row,
  Col,
  Space,
  Tag,
  Spin,
  Typography,
  Divider,
  Descriptions,
  Tooltip,
  Statistic,
} from 'antd';
import dayjs from 'dayjs';
import {
  PlusOutlined,
  EditOutlined,
  SearchOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  EyeOutlined,
  ReloadOutlined,
  FileTextOutlined,
  UserOutlined,
  CalendarOutlined,
  ExclamationCircleOutlined,
} from '@ant-design/icons';
import { sortingFactoryApi } from '@/services/xm/sortingFactory';
import { sortingApi } from '@/services/xm/sortingApi';
import userApi from '@/services/xm/userApi';

const { Option } = Select;
const { Title, Text } = Typography;

interface ReviewRecord {
  reviewId: string;
  taskId: string;
  gradeId: string;
  reviewerUserId: string;
  reviewResult: string;
  reviewTime: string;
  issueDesc: string | null;
  remark: string;
  createTime: string;
  updateTime: string;
  createBy: string | null;
  updateBy: string | null;
}

interface SortingTask {
  taskId: string;
  taskName: string;
}

interface Reviewer {
  userId: string;
  userName: string;
}

const resultConfig: Record<string, { color: string; bgColor: string; icon: React.ComponentType; text: string }> = {
  'PASS': { color: '#52c41a', bgColor: '#f6ffed', icon: CheckCircleOutlined, text: '通过' },
  'FAIL': { color: '#ff4d4f', bgColor: '#fff2f0', icon: ExclamationCircleOutlined, text: '不通过' },
};

const ReviewTask: React.FC = () => {
  const [records, setRecords] = useState<ReviewRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [detailVisible, setDetailVisible] = useState(false);
  const [editingRecord, setEditingRecord] = useState<ReviewRecord | null>(null);
  const [viewingRecord, setViewingRecord] = useState<ReviewRecord | null>(null);
  const [form] = Form.useForm();
  const [searchKey, setSearchKey] = useState('');
  const [resultFilter, setResultFilter] = useState('');
  const [pagination, setPagination] = useState({ current: 1, pageSize: 10, total: 0 });
  const [sortingTasks, setSortingTasks] = useState<SortingTask[]>([]);
  const [reviewers, setReviewers] = useState<Reviewer[]>([]);
  const [gradeConfigs, setGradeConfigs] = useState<{gradeId: string; gradeName: string}[]>([]);

  const generateReviewId = () => {
    const maxId = records.reduce((max, record) => {
      const match = record.reviewId.match(/REV(\d+)/);
      return match ? Math.max(max, parseInt(match[1])) : max;
    }, 0);
    return `REV${String(maxId + 1).padStart(3, '0')}`;
  };



  const getStatistics = () => {
    const total = records.length;
    const passCount = records.filter(r => r.reviewResult === 'PASS').length;
    const failCount = records.filter(r => r.reviewResult === 'FAIL').length;
    const passRate = total > 0 ? ((passCount / total) * 100).toFixed(1) : '0.00';
    return { total, passCount, failCount, passRate };
  };

  const stats = getStatistics();

  const loadRecords = async (searchKeyword?: string, reviewResult?: string, pageNum?: number, pageSize?: number) => {
    setLoading(true);
    try {
      const params: any = {
        pageNum: pageNum || pagination.current,
        pageSize: pageSize || pagination.pageSize,
      };
      if (searchKeyword) params.keyword = searchKeyword;

      const res = await sortingFactoryApi.getReviewList(params);
      const data = res.rows || res.list || res.data?.list || res.data || [];
      let mappedRecords = data.map((item: any) => ({
        reviewId: item.reviewId || item.id,
        taskId: item.taskId,
        gradeId: item.gradeId,
        reviewerUserId: item.reviewerUserId || item.reviewer,
        reviewResult: item.reviewResult || item.status,
        reviewTime: item.reviewTime,
        issueDesc: item.issueDesc || item.remark,
        remark: item.remark || '',
        createTime: item.createTime || '',
        updateTime: item.updateTime || '',
        createBy: item.createBy || null,
        updateBy: item.updateBy || null,
      }));

      if (reviewResult) {
        mappedRecords = mappedRecords.filter(record => {
          const result = record.reviewResult;
          if (reviewResult === 'PASS') {
            return result === 'PASS' || result === '通过';
          } else if (reviewResult === 'FAIL') {
            return result === 'FAIL' || result === '不通过';
          }
          return result === reviewResult;
        });
      }

      setRecords(mappedRecords);
      setPagination(prev => ({
        ...prev,
        total: res.total || mappedRecords.length,
        current: pageNum || prev.current,
        pageSize: pageSize || prev.pageSize
      }));
    } catch (error) {
      message.error('加载质检复核记录失败');
      console.error('加载质检复核记录失败:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadSortingTasks = async () => {
    try {
      const res = await sortingFactoryApi.getSortingTaskList({ pageNum: 1, pageSize: 1000 });
      const data = res.list || res.data?.list || res.data || [];
      const tasks = data.map((item: any) => ({
        taskId: item.taskId || '',
        taskName: item.taskName || '',
      })).filter((t: SortingTask) => t.taskId);
      setSortingTasks(tasks);
    } catch (error) {
      console.error('加载分果任务列表失败:', error);
    }
  };

  const loadReviewers = async () => {
    try {
      const res = await userApi.getUserListDetail({ pageNum: 1, pageSize: 100 });
      let userList: any[] = [];
      if (res && res.list) {
        userList = res.list;
      } else if (res && res.data && res.data.list) {
        userList = res.data.list;
      } else if (res && res.data && res.data.rows) {
        userList = res.data.rows;
      } else if (res && res.rows) {
        userList = res.rows;
      }
      
      // 先尝试过滤出质检相关角色的用户
      let reviewers = userList
        .map((item: any) => ({
          userId: item.userId || item.id || '',
          userName: item.userName || item.name || '',
          roleName: item.roleName || '',
        }))
        .filter((r: any) => r.userId && r.userName);
      
      // 如果没有找到质检相关角色的用户，使用所有用户
      if (reviewers.length === 0) {
        console.warn('未找到质检相关角色的用户，使用所有用户');
      }
      
      setReviewers(reviewers);
    } catch (error) {
      console.error('加载复核人列表失败:', error);
      // 不再使用硬编码数据，而是显示空列表，提示用户检查接口
      setReviewers([]);
      message.warning('无法加载复核人列表，请检查网络连接或联系管理员');
    }
  };

  const loadGradeConfigs = async () => {
    try {
      const res = await sortingApi.getGradeList({ pageNum: 1, pageSize: 100 });
      const data = res.list || res.data?.list || res.data || [];
      const configs = data.map((item: any) => ({
        gradeId: item.gradeId || item.grade_id || item.id || '',
        gradeName: item.gradeName || item.grade_name || item.name || '',
      })).filter((c: {gradeId: string; gradeName: string}) => c.gradeId);
      setGradeConfigs(configs);
    } catch (error) {
      console.error('加载等级配置列表失败:', error);
      setGradeConfigs([]);
      message.warning('无法加载等级配置列表，请检查网络连接或联系管理员');
    }
  };

  const handleSearch = () => {
    console.log('搜索参数:', { searchKey, resultFilter });
    loadRecords(searchKey, resultFilter);
  };

  const handleReset = () => {
    setSearchKey('');
    setResultFilter('');
    loadRecords();
  };

  const handleAdd = async () => {
    await loadSortingTasks();
    await loadReviewers();
    await loadGradeConfigs();
    setEditingRecord(null);
    form.resetFields();
    form.setFieldsValue({
      reviewId: generateReviewId(),
    });
    setModalVisible(true);
  };

  const handleEdit = async (record: ReviewRecord) => {
    await loadSortingTasks();
    await loadReviewers();
    await loadGradeConfigs();
    setEditingRecord(record);
    form.setFieldsValue({
      reviewId: record.reviewId,
      taskId: record.taskId,
      gradeId: record.gradeId,
      reviewerUserId: record.reviewerUserId,
      reviewResult: record.reviewResult,
      reviewTime: record.reviewTime ? dayjs(record.reviewTime) : null,
      issueDesc: record.issueDesc,
      remark: record.remark,
    });
    setModalVisible(true);
  };

  const handleViewDetail = (record: ReviewRecord) => {
    setViewingRecord(record);
    setDetailVisible(true);
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      const data = {
        id: editingRecord?.reviewId,
        reviewId: values.reviewId,
        taskId: values.taskId,
        gradeId: values.gradeId,
        reviewerUserId: values.reviewerUserId,
        reviewResult: values.reviewResult,
        reviewTime: values.reviewTime ? values.reviewTime.format('YYYY-MM-DD HH:mm:ss') : '',
        issueDesc: values.issueDesc,
        remark: values.remark,
      };

      if (editingRecord) {
        await sortingFactoryApi.updateReview(data);
        message.success('修改成功');
      } else {
        await sortingFactoryApi.createReview(data);
        message.success('创建成功');
      }
      setModalVisible(false);
      loadRecords();
    } catch (error) {
      message.error('操作失败');
      console.error('操作失败:', error);
    }
  };

  const columns = [
    {
      title: '复核编号',
      dataIndex: 'reviewId',
      key: 'reviewId',
      width: 120,
      render: (id: string) => (
        <Text strong style={{ color: '#1890ff' }}>{id}</Text>
      ),
    },
    {
      title: '任务编号',
      dataIndex: 'taskId',
      key: 'taskId',
      width: 120,
      render: (taskId: string) => (
        <span className="px-2 py-1 bg-blue-50 text-blue-600 rounded text-sm">{taskId}</span>
      ),
    },
    {
      title: '等级编号',
      dataIndex: 'gradeId',
      key: 'gradeId',
      width: 120,
      render: (gradeId: string) => (
        <span className="px-2 py-1 bg-purple-50 text-purple-600 rounded text-sm">{gradeId}</span>
      ),
    },
    {
      title: '复核人',
      dataIndex: 'reviewerUserId',
      key: 'reviewerUserId',
      width: 150,
      render: (userId: string) => {
        const reviewer = reviewers.find(r => r.userId === userId);
        return (
          <Space align="center">
            <UserOutlined size={14} style={{ color: '#8c8c8c' }} />
            <span>{reviewer?.userName || userId}</span>
          </Space>
        );
      },
    },
    {
      title: '复核结果',
      dataIndex: 'reviewResult',
      key: 'reviewResult',
      width: 110,
      render: (result: string) => {
        const config = resultConfig[result as keyof typeof resultConfig] || { color: '#d9d9d9', bgColor: '#fafafa', icon: ClockCircleOutlined, text: result };
        const Icon = config.icon;
        return (
          <span className="inline-flex items-center px-3 py-1 rounded-full text-sm" style={{ backgroundColor: config.bgColor }}>
            <Icon style={{ color: config.color, marginRight: '6px' }} size={14} />
            <Text style={{ color: config.color }}>{config.text}</Text>
          </span>
        );
      },
    },
    {
      title: '复核时间',
      dataIndex: 'reviewTime',
      key: 'reviewTime',
      width: 180,
      render: (time: string) => (
        <Space align="center">
          <CalendarOutlined size={14} style={{ color: '#8c8c8c' }} />
          <span>{time}</span>
        </Space>
      ),
    },
    {
      title: '问题描述',
      dataIndex: 'issueDesc',
      key: 'issueDesc',
      width: 150,
      ellipsis: true,
      render: (desc: string | null) => (
        <Tooltip title={desc || '无'}>
          <Text>{desc || '-'}</Text>
        </Tooltip>
      ),
    },
    {
      title: '备注',
      dataIndex: 'remark',
      key: 'remark',
      width: 120,
      ellipsis: true,
      render: (remark: string) => (
        <Tooltip title={remark}>
          <Text>{remark || '-'}</Text>
        </Tooltip>
      ),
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
      width: 140,
      render: (_, record: ReviewRecord) => (
        <Space size="small">
          <Button
            size="small"
            icon={<EyeOutlined />}
            onClick={() => handleViewDetail(record)}
          >
            详情
          </Button>
          <Button
            size="small"
            icon={<EditOutlined />}
            onClick={() => handleEdit(record)}
          >
            编辑
          </Button>
        </Space>
      ),
    },
  ];

  useEffect(() => {
    loadRecords();
  }, []);

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #f7faff 0%, #f9fbff 45%, #f5f7ff 100%)', padding: '20px' }}>
      <div className="max-w-7xl mx-auto">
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
          <Title level={3} style={{ marginBottom: '8px', color: '#1e3a8a', fontWeight: 700 }}>质检复核</Title>
          <Text style={{ fontSize: '14px', color: '#475569' }}>管理分果厂质检复核记录，快速查看通过率与异常问题</Text>
        </Card>

        <Row gutter={24} className="mb-8">
          <Col xs={24} sm={12} lg={6}>
            <Card
              className="shadow-sm hover:shadow-md transition-shadow"
              style={{
                borderRadius: '14px',
                padding: '20px',
                background: 'linear-gradient(135deg, #ffffff 0%, #eff6ff 100%)',
                border: '1px solid #e2e8f0',
              }}
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500 mb-1">总记录数</p>
                  <Statistic value={stats.total} style={{ fontSize: '28px', fontWeight: 600, color: '#1890ff' }} />
                </div>
                <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center">
                  <FileTextOutlined size={24} style={{ color: '#1890ff' }} />
                </div>
              </div>
            </Card>
          </Col>
          <Col xs={24} sm={12} lg={6}>
            <Card
              className="shadow-sm hover:shadow-md transition-shadow"
              style={{
                borderRadius: '14px',
                padding: '20px',
                background: 'linear-gradient(135deg, #ffffff 0%, #f0fdf4 100%)',
                border: '1px solid #dcfce7',
              }}
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500 mb-1">通过记录</p>
                  <Statistic value={stats.passCount} style={{ fontSize: '28px', fontWeight: 600, color: '#52c41a' }} />
                </div>
                <div className="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center">
                  <CheckCircleOutlined size={24} style={{ color: '#52c41a' }} />
                </div>
              </div>
            </Card>
          </Col>
          <Col xs={24} sm={12} lg={6}>
            <Card
              className="shadow-sm hover:shadow-md transition-shadow"
              style={{
                borderRadius: '14px',
                padding: '20px',
                background: 'linear-gradient(135deg, #ffffff 0%, #fff5f5 100%)',
                border: '1px solid #fee2e2',
              }}
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500 mb-1">不通过记录</p>
                  <Statistic value={stats.failCount} style={{ fontSize: '28px', fontWeight: 600, color: '#ff4d4f' }} />
                </div>
                <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center">
                  <ExclamationCircleOutlined size={24} style={{ color: '#ff4d4f' }} />
                </div>
              </div>
            </Card>
          </Col>
          <Col xs={24} sm={12} lg={6}>
            <Card
              className="shadow-sm hover:shadow-md transition-shadow"
              style={{
                borderRadius: '14px',
                padding: '20px',
                background: 'linear-gradient(135deg, #ffffff 0%, #fffbeb 100%)',
                border: '1px solid #fde68a',
              }}
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500 mb-1">通过率</p>
                  <Statistic value={stats.passRate} suffix="%" style={{ fontSize: '28px', fontWeight: 600, color: '#fa8c16' }} />
                </div>
                <div className="w-12 h-12 rounded-full bg-orange-100 flex items-center justify-center">
                  <ClockCircleOutlined size={24} style={{ color: '#fa8c16' }} />
                </div>
              </div>
            </Card>
          </Col>
        </Row>

        <Card
          className="shadow-sm mb-6"
          style={{
            margin: '20px 0',
            borderRadius: '14px',
            padding: '16px 24px',
            background: 'linear-gradient(135deg, #f8fafc 0%, #f1f5ff 100%)',
            border: '1px solid #e2e8f0',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '16px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <Button
                type="primary"
                icon={<PlusOutlined />}
                onClick={handleAdd}
                style={{
                  borderRadius: '10px',
                  background: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)',
                  border: 'none',
                  boxShadow: '0 6px 14px rgba(37, 99, 235, 0.25)',
                }}
              >
                新增复核记录
              </Button>
              <Button icon={<ReloadOutlined />} onClick={() => loadRecords(searchKey, resultFilter)} style={{ borderRadius: '10px' }}>
                刷新
              </Button>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Input
                placeholder="搜索任务编号或复核人"
                prefix={<SearchOutlined />}
                value={searchKey}
                onChange={(e) => setSearchKey(e.target.value)}
                onPressEnter={handleSearch}
                style={{ width: 220, borderRadius: '10px' }}
              />
              <Select
                placeholder="选择复核结果"
                style={{ width: 130, borderRadius: '10px' }}
                allowClear
                value={resultFilter || undefined}
                onChange={setResultFilter}
              >
                <Option value="PASS">通过</Option>
                <Option value="FAIL">不通过</Option>
              </Select>
              <Button type="primary" icon={<SearchOutlined />} onClick={handleSearch} style={{ borderRadius: '10px' }}>
                查询
              </Button>
              <Button onClick={handleReset} style={{ borderRadius: '10px' }}>
                重置
              </Button>
              
            </div>
          </div>
        </Card>

        <Card className="shadow-sm" style={{ borderRadius: '14px', border: '1px solid #e2e8f0' }} bodyStyle={{ padding: 16 }}>
          <Spin spinning={loading}>
            <Table
              columns={columns}
              dataSource={records}
              rowKey="reviewId"
              bordered={false}
              pagination={{
            current: pagination.current,
            pageSize: pagination.pageSize,
            total: pagination.total,
            onChange: (page, pageSize) => loadRecords(searchKey, resultFilter, page, pageSize),
                showSizeChanger: true,
                showTotal: (total) => `共 ${total} 条记录`,
                style: { marginTop: '24px' },
                size: 'default'
              }}
              className="min-h-[400px]"
              scroll={{ x: 1600 }}
              rowClassName={(record) => {
                if (record.reviewResult === 'PASS') return 'bg-green-50';
                if (record.reviewResult === 'FAIL') return 'bg-red-50';
                return '';
              }}
              style={{ marginTop: '16px' }}
            />
          </Spin>
        </Card>

        <Modal
          title={editingRecord ? '编辑复核记录' : '新增质检复核记录'}
          open={modalVisible}
          onCancel={() => setModalVisible(false)}
          onOk={() => form.submit()}
          width={600}
          style={{ borderRadius: '12px' }}
        >
          <Form form={form} layout="vertical" onFinish={handleSubmit}>
            <Row gutter={16}>
              <Col span={12}>
                <Form.Item
                  name="reviewId"
                  label="复核编号"
                  rules={[{ required: true, message: '请输入复核编号' }]}
                >
                  <Input placeholder="请输入复核编号" style={{ borderRadius: '8px' }} disabled={!editingRecord} />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item
                  name="taskId"
                  label="任务编号"
                  rules={[{ required: true, message: '请选择任务编号' }]}
                >
                  <Select placeholder="请选择任务编号" style={{ borderRadius: '8px', width: '100%' }}>
                    {sortingTasks.map((task) => (
                      <Option key={task.taskId} value={task.taskId}>
                        {task.taskId} {task.taskName ? `- ${task.taskName}` : ''}
                      </Option>
                    ))}
                  </Select>
                </Form.Item>
              </Col>
            </Row>
            <Row gutter={16}>
              <Col span={12}>
                <Form.Item
                  name="gradeId"
                  label="等级编号"
                  rules={[{ required: true, message: '请选择等级编号' }]}
                >
                  <Select placeholder="请选择等级编号" style={{ borderRadius: '8px', width: '100%' }}>
                    {gradeConfigs.map((config) => (
                      <Option key={config.gradeId} value={config.gradeId}>
                        {config.gradeId} {config.gradeName ? `- ${config.gradeName}` : ''}
                      </Option>
                    ))}
                  </Select>
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item
                  name="reviewerUserId"
                  label="复核人"
                  rules={[{ required: true, message: '请选择复核人' }]}
                >
                  <Select placeholder="请选择复核人" style={{ borderRadius: '8px', width: '100%' }}>
                    {reviewers.length > 0 ? (
                      reviewers.map((reviewer) => (
                        <Option key={reviewer.userId} value={reviewer.userId}>
                          {reviewer.userName} ({reviewer.userId})
                        </Option>
                      ))
                    ) : (
                      <Option value="" disabled>
                        暂无复核人数据
                      </Option>
                    )}
                  </Select>
                </Form.Item>
              </Col>
            </Row>
            <Row gutter={16}>
              <Col span={12}>
                <Form.Item
                  name="reviewResult"
                  label="复核结果"
                  rules={[{ required: true, message: '请选择复核结果' }]}
                >
                  <Select placeholder="请选择复核结果" style={{ borderRadius: '8px' }}>
                    {Object.entries(resultConfig).map(([key, config]) => (
                      <Option key={key} value={key}>
                        {config.text}
                      </Option>
                    ))}
                  </Select>
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item
                  name="reviewTime"
                  label="复核时间"
                  rules={[{ required: true, message: '请选择复核时间' }]}
                >
                  <DatePicker
                    style={{ borderRadius: '8px', width: '100%' }}
                    format="YYYY-MM-DD HH:mm:ss"
                    showTime={{ format: 'HH:mm:ss' }}
                  />
                </Form.Item>
              </Col>
            </Row>
            <Form.Item
              name="issueDesc"
              label="问题描述"
            >
              <Input.TextArea placeholder="请输入问题描述" rows={3} style={{ borderRadius: '8px' }} />
            </Form.Item>
            <Form.Item
              name="remark"
              label="备注"
            >
              <Input.TextArea placeholder="请输入备注" rows={3} style={{ borderRadius: '8px' }} />
            </Form.Item>
          </Form>
        </Modal>

        <Modal
          title="质检复核详情"
          open={detailVisible}
          onCancel={() => setDetailVisible(false)}
          footer={null}
          width={700}
          style={{ borderRadius: '12px' }}
        >
          {viewingRecord && (
            <div className="space-y-6">
              <Card style={{ borderRadius: '12px' }}>
                <Descriptions title="基本信息" column={2} bordered size="small">
                  <Descriptions.Item label="复核编号"><Text strong>{viewingRecord.reviewId}</Text></Descriptions.Item>
                  <Descriptions.Item label="任务编号"><span className="px-2 py-1 bg-blue-50 text-blue-600 rounded text-sm">{viewingRecord.taskId}</span></Descriptions.Item>
                  <Descriptions.Item label="等级编号"><span className="px-2 py-1 bg-purple-50 text-purple-600 rounded text-sm">{viewingRecord.gradeId}</span></Descriptions.Item>
                  <Descriptions.Item label="复核结果">
                    {(() => {
                      const config = resultConfig[viewingRecord.reviewResult as keyof typeof resultConfig] || { color: '#d9d9d9', bgColor: '#fafafa', icon: ClockCircleOutlined, text: viewingRecord.reviewResult };
                      const Icon = config.icon;
                      return (
                        <span className="inline-flex items-center px-3 py-1 rounded-full text-sm" style={{ backgroundColor: config.bgColor }}>
                          <Icon style={{ color: config.color, marginRight: '6px' }} size={14} />
                          <Text style={{ color: config.color }}>{config.text}</Text>
                        </span>
                      );
                    })()}
                  </Descriptions.Item>
                </Descriptions>
              </Card>

              <Card style={{ borderRadius: '12px' }}>
                <Divider orientation="left" style={{ marginBottom: '16px' }}><Text strong>人员信息</Text></Divider>
                <Descriptions column={2} bordered size="small">
                  <Descriptions.Item label="复核人">
                    <Space align="center">
                      <UserOutlined size={14} />
                      <span>
                        {(() => {
                          const reviewer = reviewers.find(r => r.userId === viewingRecord.reviewerUserId);
                          return reviewer?.userName || viewingRecord.reviewerUserId;
                        })()}
                      </span>
                    </Space>
                  </Descriptions.Item>
                  <Descriptions.Item label="创建人">{viewingRecord.createBy || '-'}</Descriptions.Item>
                  <Descriptions.Item label="更新人" span={2}>{viewingRecord.updateBy || '-'}</Descriptions.Item>
                </Descriptions>
              </Card>

              <Card style={{ borderRadius: '12px' }}>
                <Divider orientation="left" style={{ marginBottom: '16px' }}><Text strong>时间信息</Text></Divider>
                <Descriptions column={2} bordered size="small">
                  <Descriptions.Item label="复核时间"><Space align="center"><CalendarOutlined size={14} /><span>{viewingRecord.reviewTime}</span></Space></Descriptions.Item>
                  <Descriptions.Item label="创建时间">{viewingRecord.createTime}</Descriptions.Item>
                  <Descriptions.Item label="更新时间" span={2}>{viewingRecord.updateTime || '-'}</Descriptions.Item>
                </Descriptions>
              </Card>

              <Card style={{ borderRadius: '12px' }}>
                <Divider orientation="left" style={{ marginBottom: '16px' }}><Text strong>其他信息</Text></Divider>
                <Descriptions column={1} bordered size="small">
                  <Descriptions.Item label="问题描述" labelStyle={{ width: '100px' }}>{viewingRecord.issueDesc || '-'}</Descriptions.Item>
                  <Descriptions.Item label="备注" labelStyle={{ width: '100px' }}>{viewingRecord.remark || '-'}</Descriptions.Item>
                </Descriptions>
              </Card>
            </div>
          )}
        </Modal>
      </div>
    </div>
  );
};

export default ReviewTask;