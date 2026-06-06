/**
 * 采摘总负责人 - 任务收件箱
 * 接收厂长下发的采摘规划，确认后进入地块人员分配流程
 */
import React, { useState, useEffect, useCallback } from 'react';
import {
  Card, Table, Button, Tag, Space, Modal, Descriptions, Badge,
  Alert, message, Typography, Statistic, Row, Col, Tabs, Form,
  Input, Select, DatePicker, Divider, Tooltip, notification,
} from 'antd';
import {
  BellOutlined, CheckCircleOutlined, ClockCircleOutlined,
  EyeOutlined, TeamOutlined, EnvironmentOutlined, ReloadOutlined,
  SendOutlined, UserOutlined, CarOutlined, RocketOutlined,
} from '@ant-design/icons';
import harvestingApi from '@/services/xm/harvestingApi';
import userApi from '@/services/xm/userApi';
import dayjs from 'dayjs';

const { Text, Title } = Typography;
const { TextArea } = Input;
const { Option } = Select;

// ─── 类型 ─────────────────────────────────────────────────────────────────
interface HarvestPlan {
  planId: string;
  planName: string;
  planStatus: string;
  estimatedWeight: number;
  fruitType?: string;
  harvestArea?: string;
  principalId?: string;
  principalName?: string;
  startTime?: string;
  endTime?: string;
  remark?: string;
  createTime?: string;
  // 预测资源
  recommendWorkers?: number;
  recommendDrones?: number;
  recommendTrucks?: number;
}

interface LandPlot {
  plotId: string;
  plotName: string;
  fruitType?: string;
  area?: string;
  pickableWeight?: number;
}

interface UserOption {
  value: string;
  label: string;
  role?: string;
}

// ─── 状态颜色 ─────────────────────────────────────────────────────────────
const planStatusConfig: Record<string, { color: string; text: string }> = {
  '已下达': { color: 'orange', text: '待接收' },
  '已接收': { color: 'blue', text: '已接收' },
  '执行中': { color: 'processing', text: '执行中' },
  '已完成': { color: 'success', text: '已完成' },
};

const TaskInbox: React.FC = () => {
  const [plans, setPlans] = useState<HarvestPlan[]>([]);
  const [loading, setLoading] = useState(false);
  const [detailVisible, setDetailVisible] = useState(false);
  const [assignVisible, setAssignVisible] = useState(false);
  const [currentPlan, setCurrentPlan] = useState<HarvestPlan | null>(null);
  const [plots, setPlots] = useState<LandPlot[]>([]);
  const [pickers, setPickers] = useState<UserOption[]>([]);
  const [porters, setPorters] = useState<UserOption[]>([]);
  const [drivers, setDrivers] = useState<UserOption[]>([]);
  const [droneOps, setDroneOps] = useState<UserOption[]>([]);
  const [assignForm] = Form.useForm();
  const [submitting, setSubmitting] = useState(false);

  // ─── 加载规划列表 ────────────────────────────────────────────────────────
  const loadPlans = useCallback(async () => {
    setLoading(true);
    try {
      const res = await harvestingApi.getPlanList({ pageNum: 1, pageSize: 100 });
      const list: any[] = res.list || res.rows || res.data?.list || [];
      const mapped: HarvestPlan[] = list.map((item: any) => ({
        planId: item.planId,
        planName: item.planName || item.demandContent || `规划_${item.planId}`,
        planStatus: item.planStatus || '已下达',
        estimatedWeight: item.estimatedWeight || 0,
        fruitType: item.fruitType,
        harvestArea: item.harvestArea,
        principalId: item.principalId,
        principalName: item.principalName,
        startTime: item.startTime,
        endTime: item.endTime,
        remark: item.remark,
        createTime: item.planCreateTime || item.createTime,
        recommendWorkers: item.recommendWorkers,
        recommendDrones: item.recommendDrones,
        recommendTrucks: item.recommendTrucks,
      }));
      setPlans(mapped);
    } catch (err) {
      console.error('加载规划失败:', err);
      message.error('加载规划失败');
    } finally {
      setLoading(false);
    }
  }, []);

  // ─── 加载地块和人员 ──────────────────────────────────────────────────────
  const loadResources = useCallback(async () => {
    try {
      // 地块
      const plotRes = await harvestingApi.getLandPlotList({ pageNum: 1, pageSize: 100 });
      const plotList: any[] = plotRes.list || plotRes.rows || plotRes.data?.rows || [];
      setPlots(plotList.map((p: any) => ({
        plotId: p.plotId,
        plotName: p.plotName,
        fruitType: p.fruitType,
        area: p.area,
        pickableWeight: p.pickableWeight,
      })));

      // 人员
      const userRes = await userApi.getUserListDetail({ pageNum: 1, pageSize: 500 });
      const users: any[] = userRes.list || userRes.rows || [];
      const toOption = (u: any): UserOption => ({
        value: u.userId || '',
        label: u.userName || '',
        role: u.roleName || '',
      });
      setPickers(users.filter(u => (u.roleName || '').includes('采摘')).map(toOption));
      setPorters(users.filter(u => (u.roleName || '').includes('搬运')).map(toOption));
      setDrivers(users.filter(u => (u.roleName || '').includes('司机')).map(toOption));
      setDroneOps(users.filter(u => (u.roleName || '').includes('无人机')).map(toOption));
    } catch (err) {
      console.error('加载资源失败:', err);
    }
  }, []);

  useEffect(() => {
    loadPlans();
    loadResources();
  }, [loadPlans, loadResources]);

  // ─── 接收规划 ────────────────────────────────────────────────────────────
  const handleAccept = async (plan: HarvestPlan) => {
    try {
      await harvestingApi.updatePlan({
        planId: plan.planId,
        planStatus: '已接收',
      });
      message.success(`已接收规划「${plan.planName}」`);
      notification.success({
        message: '任务已接收',
        description: `规划「${plan.planName}」已接收，请尽快完成人员分配。`,
        duration: 5,
      });
      loadPlans();
    } catch (err) {
      message.error('接收失败');
    }
  };

  // ─── 打开分配弹窗 ────────────────────────────────────────────────────────
  const handleOpenAssign = (plan: HarvestPlan) => {
    setCurrentPlan(plan);
    assignForm.resetFields();
    setAssignVisible(true);
  };

  // ─── 提交人员分配 ────────────────────────────────────────────────────────
  const handleAssignSubmit = async () => {
    if (!currentPlan) return;
    setSubmitting(true);
    try {
      const values = await assignForm.validateFields();

      // 批量创建员工-任务关系
      const allUserIds: string[] = [
        ...(values.pickerIds || []),
        ...(values.porterIds || []),
        ...(values.driverIds || []),
        ...(values.droneOpIds || []),
      ];

      if (allUserIds.length > 0) {
        await harvestingApi.assignResourcesToTask({
          planId: currentPlan.planId,
          userIds: allUserIds,
          droneIds: values.droneIds || [],
          vehicleIds: values.vehicleIds || [],
          remark: values.remark,
        });
      }

      // 更新规划状态为执行中
      await harvestingApi.updatePlan({
        planId: currentPlan.planId,
        planStatus: '执行中',
      });

      message.success('人员分配完成，任务已进入执行中');
      setAssignVisible(false);
      loadPlans();
    } catch (err) {
      console.error('分配失败:', err);
      message.error('分配失败，请检查表单');
    } finally {
      setSubmitting(false);
    }
  };

  // ─── 统计 ─────────────────────────────────────────────────────────────────
  const pendingCount = plans.filter(p => p.planStatus === '已下达').length;
  const acceptedCount = plans.filter(p => p.planStatus === '已接收').length;
  const inProgressCount = plans.filter(p => p.planStatus === '执行中').length;

  // ─── 表格列 ───────────────────────────────────────────────────────────────
  const columns = [
    {
      title: '规划编号',
      dataIndex: 'planId',
      width: 160,
      render: (id: string) => <Text code>{id}</Text>,
    },
    {
      title: '规划名称',
      dataIndex: 'planName',
      width: 200,
    },
    {
      title: '水果品类',
      dataIndex: 'fruitType',
      width: 100,
      render: (v: string) => v || '-',
    },
    {
      title: '预计产量',
      dataIndex: 'estimatedWeight',
      width: 110,
      render: (v: number) => `${v || 0} kg`,
    },
    {
      title: '状态',
      dataIndex: 'planStatus',
      width: 110,
      render: (status: string) => {
        const cfg = planStatusConfig[status] || { color: 'default', text: status };
        return <Tag color={cfg.color}>{cfg.text}</Tag>;
      },
    },
    {
      title: '下发时间',
      dataIndex: 'createTime',
      width: 160,
      render: (t: string) => t ? dayjs(t).format('YYYY-MM-DD HH:mm') : '-',
    },
    {
      title: '操作',
      width: 220,
      render: (_: any, record: HarvestPlan) => (
        <Space size="small">
          <Button
            size="small"
            icon={<EyeOutlined />}
            onClick={() => { setCurrentPlan(record); setDetailVisible(true); }}
          >
            详情
          </Button>
          {record.planStatus === '已下达' && (
            <Button
              size="small"
              type="primary"
              icon={<CheckCircleOutlined />}
              onClick={() => handleAccept(record)}
            >
              接收
            </Button>
          )}
          {record.planStatus === '已接收' && (
            <Button
              size="small"
              type="primary"
              icon={<TeamOutlined />}
              onClick={() => handleOpenAssign(record)}
            >
              分配人员
            </Button>
          )}
        </Space>
      ),
    },
  ];

  return (
    <div style={{ padding: '0 0 24px 0' }}>
      {/* 待接收提醒 */}
      {pendingCount > 0 && (
        <Alert
          type="warning"
          showIcon
          icon={<BellOutlined />}
          message={
            <span>
              厂长下发了 <Text strong style={{ color: '#d46b08' }}>{pendingCount}</Text> 个采摘规划，请及时接收并安排人员。
            </span>
          }
          style={{ marginBottom: 16, borderRadius: 8 }}
        />
      )}

      {/* 统计 */}
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        {[
          { title: '待接收', value: pendingCount, color: '#fa8c16', icon: <BellOutlined /> },
          { title: '已接收待分配', value: acceptedCount, color: '#1890ff', icon: <ClockCircleOutlined /> },
          { title: '执行中', value: inProgressCount, color: '#52c41a', icon: <CheckCircleOutlined /> },
        ].map(item => (
          <Col xs={8} key={item.title}>
            <Card size="small" style={{ borderRadius: 8, boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
              <Statistic
                title={item.title}
                value={item.value}
                prefix={item.icon}
                valueStyle={{ color: item.color, fontWeight: 'bold' }}
              />
            </Card>
          </Col>
        ))}
      </Row>

      {/* 规划列表 */}
      <Card
        title={
          <Space>
            <BellOutlined style={{ color: '#fa8c16' }} />
            <span>采摘规划任务</span>
          </Space>
        }
        extra={<Button icon={<ReloadOutlined />} onClick={loadPlans}>刷新</Button>}
        style={{ borderRadius: 8, boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}
      >
        <Table
          columns={columns}
          dataSource={plans}
          rowKey="planId"
          loading={loading}
          scroll={{ x: 1000 }}
          pagination={{ pageSize: 10, showTotal: t => `共 ${t} 条` }}
          rowClassName={(r) => r.planStatus === '已下达' ? 'ant-table-row-warning' : ''}
        />
      </Card>

      {/* ─── 规划详情弹窗 ─────────────────────────────────────────────────── */}
      <Modal
        title="规划详情"
        open={detailVisible}
        onCancel={() => setDetailVisible(false)}
        footer={
          currentPlan?.planStatus === '已下达'
            ? [
                <Button key="close" onClick={() => setDetailVisible(false)}>关闭</Button>,
                <Button
                  key="accept"
                  type="primary"
                  icon={<CheckCircleOutlined />}
                  onClick={() => { setDetailVisible(false); handleAccept(currentPlan!); }}
                >
                  接收规划
                </Button>,
              ]
            : currentPlan?.planStatus === '已接收'
            ? [
                <Button key="close" onClick={() => setDetailVisible(false)}>关闭</Button>,
                <Button
                  key="assign"
                  type="primary"
                  icon={<TeamOutlined />}
                  onClick={() => { setDetailVisible(false); handleOpenAssign(currentPlan!); }}
                >
                  分配人员
                </Button>,
              ]
            : [<Button key="close" onClick={() => setDetailVisible(false)}>关闭</Button>]
        }
        width={640}
      >
        {currentPlan && (
          <Descriptions bordered column={2} size="small">
            <Descriptions.Item label="规划编号">{currentPlan.planId}</Descriptions.Item>
            <Descriptions.Item label="规划名称">{currentPlan.planName}</Descriptions.Item>
            <Descriptions.Item label="水果品类">{currentPlan.fruitType || '-'}</Descriptions.Item>
            <Descriptions.Item label="采摘区域">{currentPlan.harvestArea || '-'}</Descriptions.Item>
            <Descriptions.Item label="预计产量">{currentPlan.estimatedWeight} kg</Descriptions.Item>
            <Descriptions.Item label="状态">
              <Tag color={planStatusConfig[currentPlan.planStatus]?.color || 'default'}>
                {planStatusConfig[currentPlan.planStatus]?.text || currentPlan.planStatus}
              </Tag>
            </Descriptions.Item>
            <Descriptions.Item label="开始时间">
              {currentPlan.startTime ? dayjs(currentPlan.startTime).format('YYYY-MM-DD') : '-'}
            </Descriptions.Item>
            <Descriptions.Item label="结束时间">
              {currentPlan.endTime ? dayjs(currentPlan.endTime).format('YYYY-MM-DD') : '-'}
            </Descriptions.Item>
            {currentPlan.recommendWorkers && (
              <>
                <Descriptions.Item label="建议采摘工">{currentPlan.recommendWorkers} 人</Descriptions.Item>
                <Descriptions.Item label="建议无人机">{currentPlan.recommendDrones || 0} 架</Descriptions.Item>
                <Descriptions.Item label="建议车辆">{currentPlan.recommendTrucks || 0} 辆</Descriptions.Item>
              </>
            )}
            <Descriptions.Item label="备注" span={2}>{currentPlan.remark || '-'}</Descriptions.Item>
          </Descriptions>
        )}
      </Modal>

      {/* ─── 人员分配弹窗 ─────────────────────────────────────────────────── */}
      <Modal
        title={
          <Space>
            <TeamOutlined style={{ color: '#1890ff' }} />
            人员分配 - {currentPlan?.planName}
          </Space>
        }
        open={assignVisible}
        onCancel={() => setAssignVisible(false)}
        onOk={handleAssignSubmit}
        okText="确认分配并下发"
        okButtonProps={{ loading: submitting, icon: <SendOutlined /> }}
        width={700}
        destroyOnClose
      >
        {currentPlan && (
          <>
            <Alert
              type="info"
              showIcon
              message={`规划预计产量 ${currentPlan.estimatedWeight} kg，建议安排 ${currentPlan.recommendWorkers || '若干'} 名采摘工。`}
              style={{ marginBottom: 16 }}
            />
            <Form form={assignForm} layout="vertical">
              <Row gutter={16}>
                <Col span={12}>
                  <Form.Item name="plotIds" label={<Space><EnvironmentOutlined />分配地块</Space>}>
                    <Select
                      mode="multiple"
                      placeholder="选择采摘地块"
                      optionFilterProp="children"
                      showSearch
                    >
                      {plots.map(p => (
                        <Option key={p.plotId} value={p.plotId}>
                          {p.plotName}{p.fruitType ? ` (${p.fruitType})` : ''}
                        </Option>
                      ))}
                    </Select>
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item
                    name="pickerIds"
                    label={<Space><UserOutlined />采摘工</Space>}
                    rules={[{ required: true, message: '请至少分配一名采摘工' }]}
                  >
                    <Select mode="multiple" placeholder="选择采摘工" optionFilterProp="children" showSearch>
                      {pickers.map(u => <Option key={u.value} value={u.value}>{u.label}</Option>)}
                    </Select>
                  </Form.Item>
                </Col>
              </Row>
              <Row gutter={16}>
                <Col span={12}>
                  <Form.Item name="porterIds" label={<Space><UserOutlined />搬运工</Space>}>
                    <Select mode="multiple" placeholder="选择搬运工" optionFilterProp="children" showSearch>
                      {porters.map(u => <Option key={u.value} value={u.value}>{u.label}</Option>)}
                    </Select>
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item name="driverIds" label={<Space><CarOutlined />司机</Space>}>
                    <Select mode="multiple" placeholder="选择司机" optionFilterProp="children" showSearch>
                      {drivers.map(u => <Option key={u.value} value={u.value}>{u.label}</Option>)}
                    </Select>
                  </Form.Item>
                </Col>
              </Row>
              <Row gutter={16}>
                <Col span={12}>
                  <Form.Item name="droneOpIds" label={<Space><RocketOutlined />无人机操作员</Space>}>
                    <Select mode="multiple" placeholder="选择无人机操作员" optionFilterProp="children" showSearch>
                      {droneOps.map(u => <Option key={u.value} value={u.value}>{u.label}</Option>)}
                    </Select>
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item name="startDate" label="计划开始日期">
                    <DatePicker style={{ width: '100%' }} />
                  </Form.Item>
                </Col>
              </Row>
              <Form.Item name="remark" label="分配备注">
                <TextArea rows={2} placeholder="分配说明、注意事项等" />
              </Form.Item>
            </Form>
          </>
        )}
      </Modal>

      <style>{`
        .ant-table-row-warning td { background-color: #fffbe6 !important; }
      `}</style>
    </div>
  );
};

export default TaskInbox;
