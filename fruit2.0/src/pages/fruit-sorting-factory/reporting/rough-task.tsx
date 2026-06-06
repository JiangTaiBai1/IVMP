import React, { useState, useEffect } from 'react';
import { Table, Button, Modal, Form, Input, Select, message, Row, Col, InputNumber, Card, Typography, Space, Spin, Statistic } from 'antd';
import { PlusOutlined, SearchOutlined, BarChartOutlined, EyeOutlined, ReloadOutlined } from '@ant-design/icons';
import { sortingFactoryApi } from '@/services/xm/sortingFactory';
import userApi from '@/services/xm/userApi';

const { Option } = Select;
const { Title, Text } = Typography;

interface RoughTask {
  roughId: string;
  taskId: string;
  taskName?: string;
  bigWeight: number;
  mediumWeight: number;
  smallWeight: number;
  badWeight: number;
  recordUserId: string;
  recordTime: string;
  remark: string;
}

interface SortingTask {
  taskId: string;
  taskName: string;
}

const RoughTask: React.FC = () => {
  const [tasks, setTasks] = useState<RoughTask[]>([]);
  const [loading, setLoading] = useState(false);
  const [visible, setVisible] = useState(false);
  const [summaryVisible, setSummaryVisible] = useState(false);
  const [selectedTaskId, setSelectedTaskId] = useState('');
  const [summaryData, setSummaryData] = useState<any>(null);
  const [form] = Form.useForm();
  const [searchKey, setSearchKey] = useState('');
  const [sortingTasks, setSortingTasks] = useState<SortingTask[]>([]);
  const [operators, setOperators] = useState<{value: string; label: string}[]>([]);
  const [operatorsLoading, setOperatorsLoading] = useState(false);

  const columns = [
    {
      title: '记录编号',
      dataIndex: 'roughId',
      key: 'roughId',
      width: 140,
    },
    {
      title: '关联任务',
      dataIndex: 'taskId',
      key: 'taskId',
      width: 120,
    },
    {
      title: '大果重量(kg)',
      dataIndex: 'bigWeight',
      key: 'bigWeight',
      width: 120,
      align: 'right',
      render: (weight: number) => weight.toFixed(2),
    },
    {
      title: '中果重量(kg)',
      dataIndex: 'mediumWeight',
      key: 'mediumWeight',
      width: 120,
      align: 'right',
      render: (weight: number) => weight.toFixed(2),
    },
    {
      title: '小果重量(kg)',
      dataIndex: 'smallWeight',
      key: 'smallWeight',
      width: 120,
      align: 'right',
      render: (weight: number) => weight.toFixed(2),
    },
    {
      title: '坏果重量(kg)',
      dataIndex: 'badWeight',
      key: 'badWeight',
      width: 120,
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
    },
    {
      title: '操作',
      key: 'action',
      width: 100,
      render: (_, record: RoughTask) => (
        <Button
          type="link"
          icon={<EyeOutlined />}
          onClick={() => viewSummary(record.taskId)}
        >
          汇总
        </Button>
      ),
    },
  ];

  const loadTasks = async (searchKeyword?: string) => {
    setLoading(true);
    try {
      const params: any = { pageNum: 1, pageSize: 1000 };
      if (searchKeyword) params.taskId = searchKeyword;

      const res = await sortingFactoryApi.getRoughList(params);
      const data = res.list || res.data?.list || res.data || [];
      setTasks(data.map((item: any) => ({
        roughId: item.roughId || item.rough_id || '',
        taskId: item.taskId || '',
        taskName: item.taskName || '',
        bigWeight: item.bigWeight || 0,
        mediumWeight: item.mediumWeight || 0,
        smallWeight: item.smallWeight || 0,
        badWeight: item.badWeight || 0,
        recordUserId: item.recordUserId || '',
        recordTime: item.recordTime || '',
        remark: item.remark || '',
      })));
    } catch (error) {
      message.error('加载粗分任务失败');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const viewSummary = async (taskId: string) => {
    setSelectedTaskId(taskId);
    try {
      const res = await sortingFactoryApi.getRoughSummary(taskId);
      setSummaryData(res.data || res);
      setSummaryVisible(true);
    } catch (error) {
      message.error('获取汇总失败');
      console.error(error);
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

  const handleSearch = () => {
    loadTasks(searchKey);
  };

  const handleReset = () => {
    setSearchKey('');
    loadTasks();
  };

  const handleAdd = async () => {
    await loadSortingTasks();
    await loadOperators();
    form.resetFields();
    setVisible(true);
  };

  // 生成唯一ID（按照 ROUGH001、ROUGH002 规律）
  const generateId = (prefix: string) => {
    // 从现有任务中获取最大的ID
    const maxId = tasks.reduce((max, task) => {
      const match = task.roughId.match(/ROUGH(\d+)/);
      return match ? Math.max(max, parseInt(match[1])) : max;
    }, 0);
    // 生成新ID，保持3位数字格式
    return `ROUGH${String(maxId + 1).padStart(3, '0')}`;
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      
      const data = {
        roughId: generateId('ROUGH'),
        taskId: values.taskId,
        bigWeight: values.bigWeight,
        mediumWeight: values.mediumWeight,
        smallWeight: values.smallWeight,
        badWeight: values.badWeight,
        recordUserId: values.recordUserId, // 使用表单中的操作员
        remark: values.remark || '粗分记录',
      };

      await sortingFactoryApi.createRough(data);
      message.success('记录成功');
      setVisible(false);
      loadTasks();
    } catch (error) {
      message.error('操作失败');
      console.error(error);
    }
  };

  const getStatistics = () => {
    const totalBig = tasks.reduce((sum, t) => sum + t.bigWeight, 0);
    const totalMedium = tasks.reduce((sum, t) => sum + t.mediumWeight, 0);
    const totalSmall = tasks.reduce((sum, t) => sum + t.smallWeight, 0);
    const totalBad = tasks.reduce((sum, t) => sum + t.badWeight, 0);
    const totalInput = totalBig + totalMedium + totalSmall + totalBad;
    const avgBadRate = totalInput > 0 ? (totalBad / totalInput) * 100 : 0;
    return { totalInput, totalBig, totalMedium, totalSmall, totalBad, avgBadRate };
  };

  const stats = getStatistics();

  useEffect(() => {
    loadTasks();
  }, []);

  return (
    <div className="p-6" style={{ minHeight: '100vh'}}>
      {/* 页面标题 */}
      <div className="mb-8" style={{ marginBottom: '20px' }}>
        <Title level={3} style={{ marginBottom: '12px' }}>粗分任务 (机器操作员)</Title>
        <Text type="secondary">记录和管理机器操作员的粗分任务结果</Text>
      </div>

      {/* 统计卡片 */}
      <Row gutter={[16, 16]} className="mb-6">
        <Col xs={12} sm={8} md={6} lg={4}>
          <Card hoverable className="shadow-sm p-4" style={{ height: '100px', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: '8px' }}>
            <Statistic
              title="总投入(kg)"
              value={stats.totalInput}
              precision={2}
              prefix={<BarChartOutlined className="text-blue-500" />}
              valueStyle={{ color: '#1890ff', fontSize: '18px', fontWeight: 600 }}
              titleStyle={{ fontSize: '12px', color: '#666', marginBottom: '4px' }}
            />
          </Card>
        </Col>
        <Col xs={12} sm={8} md={6} lg={4}>
          <Card hoverable className="shadow-sm p-4" style={{ height: '100px', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: '8px' }}>
            <Statistic
              title="大果(kg)"
              value={stats.totalBig}
              precision={2}
              valueStyle={{ color: '#52c41a', fontSize: '18px', fontWeight: 600 }}
              titleStyle={{ fontSize: '12px', color: '#666', marginBottom: '4px' }}
            />
          </Card>
        </Col>
        <Col xs={12} sm={8} md={6} lg={4}>
          <Card hoverable className="shadow-sm p-4" style={{ height: '100px', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: '8px' }}>
            <Statistic
              title="中果(kg)"
              value={stats.totalMedium}
              precision={2}
              valueStyle={{ color: '#fa8c16', fontSize: '18px', fontWeight: 600 }}
              titleStyle={{ fontSize: '12px', color: '#666', marginBottom: '4px' }}
            />
          </Card>
        </Col>
        <Col xs={12} sm={8} md={6} lg={4}>
          <Card hoverable className="shadow-sm p-4" style={{ height: '100px', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: '8px' }}>
            <Statistic
              title="小果(kg)"
              value={stats.totalSmall}
              precision={2}
              valueStyle={{ color: '#722ed1', fontSize: '18px', fontWeight: 600 }}
              titleStyle={{ fontSize: '12px', color: '#666', marginBottom: '4px' }}
            />
          </Card>
        </Col>
        <Col xs={12} sm={8} md={6} lg={4}>
          <Card hoverable className="shadow-sm p-4" style={{ height: '100px', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: '8px' }}>
            <Statistic
              title="坏果(kg)"
              value={stats.totalBad}
              precision={2}
              valueStyle={{ color: '#ff4d4f', fontSize: '18px', fontWeight: 600 }}
              titleStyle={{ fontSize: '12px', color: '#666', marginBottom: '4px' }}
            />
          </Card>
        </Col>
        <Col xs={12} sm={8} md={6} lg={4}>
          <Card hoverable className="shadow-sm p-4" style={{ height: '100px', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: '8px' }}>
            <Statistic
              title="平均坏果率"
              value={stats.avgBadRate}
              precision={2}
              suffix="%"
              valueStyle={{ color: '#1890ff', fontSize: '18px', fontWeight: 600 }}
              titleStyle={{ fontSize: '12px', color: '#666', marginBottom: '4px' }}
            />
          </Card>
        </Col>
      </Row>

      {/* 操作栏 */}
      <Card className="mb-6 shadow-sm" style={{ margin: '24px 0', padding: '16px 24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>
              记录粗分结果
            </Button>
            <Button icon={<ReloadOutlined />} onClick={loadTasks}>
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

      {/* 粗分任务列表 */}
      <Card className="shadow-sm p-6">
        <Spin spinning={loading}>
          <Table
            columns={columns}
            dataSource={tasks}
            rowKey="roughId"
            bordered
            pagination={{
              pageSize: 10,
              showSizeChanger: true,
              showTotal: (total) => `共 ${total} 条记录`,
              style: { marginTop: '20px' }
            }}
            className="min-h-[400px]"
          />
        </Spin>
      </Card>

      {/* 记录粗分结果模态框 */}
      <Modal
        title="记录粗分结果"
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
                <Select placeholder="请选择任务编号" style={{ width: '100%' }}>
                  {sortingTasks.map((task) => (
                    <Option key={task.taskId} value={task.taskId}>
                      {task.taskId} {task.taskName ? `- ${task.taskName}` : ''}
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
                <Select placeholder="请选择操作员" loading={operatorsLoading} style={{ width: '100%' }}>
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
                name="remark"
                label="备注"
              >
                <Input placeholder="请输入备注" />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={24}>
            <Col span={8}>
              <Form.Item
                name="bigWeight"
                label="大果重量(kg)"
                rules={[{ required: true, message: '请输入大果重量' }]}
              >
                <InputNumber style={{ width: '100%' }} placeholder="大果重量" />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                name="mediumWeight"
                label="中果重量(kg)"
                rules={[{ required: true, message: '请输入中果重量' }]}
              >
                <InputNumber style={{ width: '100%' }} placeholder="中果重量" />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                name="smallWeight"
                label="小果重量(kg)"
                rules={[{ required: true, message: '请输入小果重量' }]}
              >
                <InputNumber style={{ width: '100%' }} placeholder="小果重量" />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={24}>
            <Col span={12}>
              <Form.Item
                name="badWeight"
                label="坏果重量(kg)"
                rules={[{ required: true, message: '请输入坏果重量' }]}
              >
                <InputNumber style={{ width: '100%' }} placeholder="坏果重量" />
              </Form.Item>
            </Col>
          </Row>
        </Form>
      </Modal>

      {/* 粗分汇总模态框 */}
      <Modal
        title={`任务 ${selectedTaskId} 粗分汇总`}
        open={summaryVisible}
        onCancel={() => setSummaryVisible(false)}
        footer={null}
        width={600}
      >
        {summaryData && (
          <div className="space-y-6">
            <Card hoverable className="shadow-sm p-6">
              <Statistic title="总投入(kg)" value={summaryData.totalWeight || summaryData.total_input || 0} precision={2} />
            </Card>
            <Card hoverable className="shadow-sm p-6">
              <Statistic title="大果总计(kg)" value={summaryData.bigWeight || summaryData.total_big || 0} precision={2} />
            </Card>
            <Card hoverable className="shadow-sm p-6">
              <Statistic title="中果总计(kg)" value={summaryData.mediumWeight || summaryData.total_medium || 0} precision={2} />
            </Card>
            <Card hoverable className="shadow-sm p-6">
              <Statistic title="小果总计(kg)" value={summaryData.smallWeight || summaryData.total_small || 0} precision={2} />
            </Card>
            <Card hoverable className="shadow-sm p-6">
              <Statistic title="坏果总计(kg)" value={summaryData.badWeight || summaryData.total_bad || 0} precision={2} />
            </Card>
            <Card hoverable className="shadow-sm p-6">
              <Statistic 
                title="坏果率" 
                value={(summaryData.badRate || ((summaryData.badWeight || summaryData.total_bad || 0) / (summaryData.totalWeight || summaryData.total_input || 1) * 100)).toFixed(2)} 
                suffix="%" 
              />
            </Card>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default RoughTask;
