import React, { useState, useEffect, useCallback } from 'react';
import { Table, Button, Modal, Form, Input, Select, message, Popconfirm, Row, Col, InputNumber, Card, Typography, Space, Spin, Statistic } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, SearchOutlined, BarChartOutlined, ReloadOutlined } from '@ant-design/icons';
import { sortingFactoryApi } from '@/services/xm/sortingFactory';
import userApi from '@/services/xm/userApi';

const { Option } = Select;
const { Title, Text } = Typography;

interface SortingResult {
  resultId: string;
  taskId: string;
  gradeId: string;
  quantity: number;
  weight: number;
  badWeight: number;
  recordUserId: string;
  recordTime: string;
  remark: string;
  createTime: string;
  updateTime: string;
}

const ResultReport: React.FC = () => {
  const [results, setResults] = useState<SortingResult[]>([]);
  const [tasks, setTasks] = useState<{value: string; label: string}[]>([]);
  const [operators, setOperators] = useState<{value: string; label: string}[]>([]);
  const [loading, setLoading] = useState(false);
  const [tasksLoading, setTasksLoading] = useState(false);
  const [operatorsLoading, setOperatorsLoading] = useState(false);
  const [visible, setVisible] = useState(false);
  const [editingResult, setEditingResult] = useState<SortingResult | null>(null);
  const [form] = Form.useForm();
  const [searchKey, setSearchKey] = useState('');

  const gradeConfig = {
    'GRADE001': '特级果',
    'GRADE002': '一级果',
    'GRADE003': '二级果',
  };

  const columns = [
    {
      title: '记录编号',
      dataIndex: 'resultId',
      key: 'resultId',
      width: 160,
    },
    {
      title: '关联任务',
      dataIndex: 'taskId',
      key: 'taskId',
      width: 120,
    },
    {
      title: '等级',
      dataIndex: 'gradeId',
      key: 'gradeId',
      width: 100,
      render: (gradeId: string) => gradeConfig[gradeId as keyof typeof gradeConfig] || gradeId,
    },
    {
      title: '数量',
      dataIndex: 'quantity',
      key: 'quantity',
      width: 100,
      align: 'right',
      render: (quantity: number) => quantity.toFixed(2),
    },
    {
      title: '重量(kg)',
      dataIndex: 'weight',
      key: 'weight',
      width: 100,
      align: 'right',
      render: (weight: number) => weight.toFixed(2),
    },
    {
      title: '坏果重量(kg)',
      dataIndex: 'badWeight',
      key: 'badWeight',
      width: 100,
      align: 'right',
      render: (weight: number) => weight.toFixed(2),
    },
    {
      title: '操作员',
      dataIndex: 'recordUserId',
      key: 'recordUserId',
      width: 120,
    },
    {
      title: '记录时间',
      dataIndex: 'recordTime',
      key: 'recordTime',
      width: 180,
    },
    {
      title: '备注',
      dataIndex: 'remark',
      key: 'remark',
      ellipsis: true,
      width: 100
    },
    {
      title: '操作',
      key: 'action',
      width: 170,
      render: (_, record: SortingResult) => (
        <Space size="small">
          <Button
            type="link"
            icon={<EditOutlined />}
            onClick={() => handleEdit(record)}
          >
            编辑
          </Button>
          <Popconfirm
            title="确定删除此记录？"
            onConfirm={() => handleDelete(record.resultId)}
            okText="确定"
            cancelText="取消"
          >
            <Button
              type="link"
              danger
              icon={<DeleteOutlined />}
            >
              删除
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  const loadTasks = async () => {
    setTasksLoading(true);
    try {
      const res = await sortingFactoryApi.getSortingTaskList({ pageNum: 1, pageSize: 100 });
      const taskList = res.list || res.data?.list || res.data || [];
      const taskOptions = taskList.map((task: any) => ({
        value: task.taskId || task.task_id || '',
        label: task.taskId || task.task_id || ''
      })).filter((task: {value: string}) => task.value);
      setTasks(taskOptions);
    } catch (error) {
      console.error('加载任务列表失败:', error);
    } finally {
      setTasksLoading(false);
    }
  };

  const loadOperators = async () => {
    setOperatorsLoading(true);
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
      
      // 只保留分果员角色的用户
      const operatorOptions = userList
        .filter((user: any) => {
          const roleName = user.roleName || '';
          return roleName.includes('分果') || roleName.includes('FGY');
        })
        .map((user: any) => ({
          value: user.userId || user.id || '',
          label: `${user.userName || user.name || ''} (${user.userId || user.id || ''})`
        }))
        .filter((operator: {value: string; label: string}) => operator.value && operator.label);
      
      setOperators(operatorOptions);
    } catch (error) {
      console.error('加载操作员列表失败:', error);
    } finally {
      setOperatorsLoading(false);
    }
  };

  const loadResults = async (searchKeyword?: string) => {
    setLoading(true);
    try {
      const params: any = { pageNum: 1, pageSize: 1000 };
      if (searchKeyword) params.taskId = searchKeyword;

      const res = await sortingFactoryApi.getSortingResultList(params);
      const data = res.list || res.data?.list || res.data || [];
      setResults(data.map((item: any) => ({
        resultId: item.resultId || '',
        taskId: item.taskId || '',
        gradeId: item.gradeId || '',
        quantity: item.quantity || 0,
        weight: item.weight || 0,
        badWeight: item.badWeight || 0,
        recordUserId: item.recordUserId || '',
        recordTime: item.recordTime || '',
        remark: item.remark || '',
        createTime: item.createTime || '',
        updateTime: item.updateTime || '',
      })));
    } catch (error) {
      message.error('加载分果结果失败');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = () => {
    loadResults(searchKey);
  };

  const handleReset = () => {
    setSearchKey('');
    loadResults();
  };

  const handleAdd = async () => {
    setEditingResult(null);
    await loadOperators();
    form.resetFields();
    setVisible(true);
  };

  const handleEdit = async (result: SortingResult) => {
    setEditingResult(result);
    await loadOperators();
    form.setFieldsValue(result);
    setVisible(true);
  };

  const handleDelete = async (resultId: string) => {
    try {
      await sortingFactoryApi.deleteSortingResult(resultId);
      message.success('删除成功');
      loadResults();
    } catch (error) {
      message.error('删除失败');
      console.error(error);
    }
  };

  // 生成唯一ID（较短版本）
  const generateId = (prefix: string) => {
    const timestamp = Date.now().toString().slice(-6);
    const random = Math.floor(Math.random() * 100).toString().padStart(2, '0');
    return `${prefix}${timestamp}${random}`;
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      
      const data = {
        resultId: editingResult?.resultId || generateId('RSLT'),
        taskId: values.taskId,
        gradeId: values.gradeId,
        quantity: values.quantity,
        weight: values.weight,
        badWeight: values.badWeight,
        recordUserId: values.recordUserId, // 使用表单中的操作员
        recordTime: new Date().toISOString().replace('T', ' ').substring(0, 19),
        remark: values.remark || '',
      };

      if (editingResult) {
        await sortingFactoryApi.updateSortingResult(data);
        message.success('修改成功');
      } else {
        await sortingFactoryApi.createSortingResult(data);
        message.success('上报成功');
      }
      setVisible(false);
      loadResults();
    } catch (error) {
      message.error('操作失败');
      console.error(error);
    }
  };

  const getStatistics = () => {
    const totalWeight = results.reduce((sum, r) => sum + r.weight, 0);
    const totalBadWeight = results.reduce((sum, r) => sum + r.badWeight, 0);
    const totalQuantity = results.reduce((sum, r) => sum + r.quantity, 0);
    const avgBadRate = totalWeight > 0 ? (totalBadWeight / totalWeight) * 100 : 0;
    return { totalWeight, totalBadWeight, totalQuantity, avgBadRate };
  };

  const stats = getStatistics();

  useEffect(() => {
    loadResults();
    loadTasks();
  }, []);

  return (
    <div className="p-6" style={{ minHeight: '100vh' }}>
      {/* 页面标题 */}
      <div className="mb-8">
        <Title level={3} style={{ marginBottom: '12px' }}>分果结果上报</Title>
        <Text type="secondary">上报和管理分果结果记录</Text>
      </div>

      {/* 统计卡片 */}
      <Row gutter={32} className="mb-8">
        <Col xs={24} sm={12} md={8} lg={6}>
          <Card hoverable className="shadow-sm p-6" style={{ height: '140px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Statistic
              title="总重量(kg)"
              value={stats.totalWeight}
              precision={2}
              prefix={<BarChartOutlined className="text-blue-500" />}
              valueStyle={{ color: '#1890ff', fontSize: '24px' }}
              titleStyle={{ marginBottom: '8px' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={8} lg={6}>
          <Card hoverable className="shadow-sm p-6" style={{ height: '140px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Statistic
              title="总数量"
              value={stats.totalQuantity}
              precision={2}
              valueStyle={{ color: '#52c41a', fontSize: '24px' }}
              titleStyle={{ marginBottom: '8px' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={8} lg={6}>
          <Card hoverable className="shadow-sm p-6" style={{ height: '140px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Statistic
              title="坏果重量(kg)"
              value={stats.totalBadWeight}
              precision={2}
              valueStyle={{ color: '#ff4d4f', fontSize: '24px' }}
              titleStyle={{ marginBottom: '8px' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={8} lg={6}>
          <Card hoverable className="shadow-sm p-6" style={{ height: '140px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Statistic
              title="坏果率"
              value={stats.avgBadRate}
              precision={2}
              suffix="%"
              valueStyle={{ color: '#fa8c16', fontSize: '24px' }}
              titleStyle={{ marginBottom: '8px' }}
            />
          </Card>
        </Col>
      </Row>

      {/* 操作栏 */}
      <Card className="mb-6 shadow-sm" style={{ margin: '24px 0', padding: '16px 24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>
              上报结果
            </Button>
            <Button icon={<ReloadOutlined />} onClick={loadResults}>
              刷新
            </Button>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Input
              placeholder="搜索任务编号"
              prefix={<SearchOutlined />}
              value={searchKey}
              onChange={(e) => setSearchKey(e.target.value)}
              onPressEnter={handleSearch}
              style={{ width: 220 }}
            />
            <Button type="primary" icon={<SearchOutlined />} onClick={handleSearch}>
              查询
            </Button>
            <Button onClick={handleReset}>
              重置
            </Button>
          </div>
        </div>
      </Card>

      {/* 分果结果列表 */}
      <Card className="shadow-sm p-6">
        <Spin spinning={loading}>
          <Table
            columns={columns}
            dataSource={results}
            rowKey="resultId"
            bordered
            pagination={{
              pageSize: 10,
              showSizeChanger: true,
              showTotal: (total) => `共 ${total} 条记录`,
              style: { marginTop: '20px' }
            }}
            className="min-h-[400px]"
            scroll={{ x: 1400 }}
          />
        </Spin>
      </Card>

      {/* 上报分果结果模态框 */}
      <Modal
        title={editingResult ? '编辑分果结果' : '上报分果结果'}
        open={visible}
        onCancel={() => setVisible(false)}
        onOk={handleSubmit}
        width={800}
      >
        <Form form={form} layout="vertical">
          <Row gutter={24}>
            <Col span={12}>
              <Form.Item
                name="taskId"
                label="任务编号"
                rules={[{ required: true, message: '请选择任务编号' }]}
              >
                <Select placeholder="请选择任务编号" loading={tasksLoading}>
                  {tasks.map(task => (
                    <Option key={task.value} value={task.value}>
                      {task.label}
                    </Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="recordUserId"
                label="操作员"
                rules={[{ required: true, message: '请选择操作员' }]}
              >
                <Select placeholder="请选择操作员" loading={operatorsLoading}>
                  {operators.length > 0 ? (
                    operators.map(operator => (
                      <Option key={operator.value} value={operator.value}>
                        {operator.label}
                      </Option>
                    ))
                  ) : (
                    <Option value="" disabled>
                      暂无操作员数据
                    </Option>
                  )}
                </Select>
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={24}>
            <Col span={12}>
              <Form.Item
                name="gradeId"
                label="水果等级"
                rules={[{ required: true, message: '请选择水果等级' }]}
              >
                <Select placeholder="请选择水果等级">
                  <Option value="GRADE001">特级果</Option>
                  <Option value="GRADE002">一级果</Option>
                  <Option value="GRADE003">二级果</Option>
                </Select>
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={24}>
            <Col span={8}>
              <Form.Item
                name="quantity"
                label="数量"
                rules={[{ required: true, message: '请输入数量' }]}
              >
                <InputNumber style={{ width: '100%' }} placeholder="数量" />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                name="weight"
                label="重量(kg)"
                rules={[{ required: true, message: '请输入重量' }]}
              >
                <InputNumber style={{ width: '100%' }} placeholder="重量" />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                name="badWeight"
                label="坏果重量(kg)"
              >
                <InputNumber style={{ width: '100%' }} placeholder="坏果重量" />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={24}>
            <Col span={24}>
              <Form.Item
                name="remark"
                label="备注"
              >
                <Input placeholder="请输入备注" />
              </Form.Item>
            </Col>
          </Row>
        </Form>
      </Modal>
    </div>
  );
};

export default ResultReport;
