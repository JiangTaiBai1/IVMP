import React, { useState, useEffect, useCallback } from 'react';
import {
  Card,
  Row,
  Col,
  Button,
  Tag,
  Space,
  Modal,
  message,
  Descriptions,
  Statistic,
  Table,
  Form,
  Input,
  Select,
  DatePicker,
  Badge,
  Tooltip,
  Alert,
  Typography,
  Divider,
  InputNumber,
  Popconfirm,
} from 'antd';
import {
  PlusOutlined,
  ExportOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  ExclamationCircleOutlined,
  EyeOutlined,
  EditOutlined,
  SendOutlined,
  ReloadOutlined,
  WarningOutlined,
} from '@ant-design/icons';
import { sortingFactoryApi } from '@/services/xm/sortingFactory';
import { exportSortingTasks } from '@/services/sorting';
import { partnerApi } from '@/services/xm/partnerApi';
import dayjs from 'dayjs';

const { Text } = Typography;
const { TextArea } = Input;
const { Option } = Select;

// ─── 状态机定义（说明书 §1）───────────────────────────────────────────────
// 待分配 → 进行中 → 待确认 → 已完成
// 状态值与后端数字字符串对齐（说明书 §1）
const SORT_STATUS = {
  PENDING: '0',
  IN_PROGRESS: '1',
  PENDING_CONFIRM: '2',
  COMPLETED: '3',
  OVERDUE: '4',
} as const;

type SortStatus = typeof SORT_STATUS[keyof typeof SORT_STATUS];

// 显示标签映射
const statusLabel: Record<string, string> = {
  '0': '待分配',
  '1': '进行中',
  '2': '待确认',
  '3': '已完成',
  '4': '逾期',
};

const statusColor: Record<string, string> = {
  '0': 'default',
  '1': 'processing',
  '2': 'warning',
  '3': 'success',
  '4': 'error',
};

const statusIcon: Record<string, React.ReactNode> = {
  '0': <ClockCircleOutlined />,
  '1': <ExclamationCircleOutlined />,
  '2': <WarningOutlined />,
  '3': <CheckCircleOutlined />,
  '4': <ClockCircleOutlined />,
};

interface SortingTask {
  taskId: string;
  fruitType: string;
  batchNo: string;
  sortStatus: SortStatus;
  partnerId?: string;
  partnerName?: string;
  assignUserId?: string;
  expectedFinishTime?: string;
  startTime?: string;
  endTime?: string;
  remark?: string;
  createTime?: string;
  // 上报结果字段
  largeWeight?: number;
  mediumWeight?: number;
  smallWeight?: number;
  premiumWeight?: number;
  firstGradeWeight?: number;
  secondGradeWeight?: number;
  wasteWeight?: number;
  reportTime?: string;
  reportUserId?: string;
}

interface Partner {
  partnerId: string;
  partnerName: string;
}

const getCurrentTimestamp = () => {
  const d = new Date();
  return `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}_${String(d.getHours()).padStart(2, '0')}${String(d.getMinutes()).padStart(2, '0')}${String(d.getSeconds()).padStart(2, '0')}`;
};

const SortingManagement: React.FC = () => {
  const [tasks, setTasks] = useState<SortingTask[]>([]);
  const [loading, setLoading] = useState(false);
  const [partners, setPartners] = useState<Partner[]>([]);
  const [pagination, setPagination] = useState({ current: 1, pageSize: 10, total: 0 });

  // 弹窗状态
  const [addVisible, setAddVisible] = useState(false);
  const [detailVisible, setDetailVisible] = useState(false);
  const [confirmVisible, setConfirmVisible] = useState(false);
  const [currentTask, setCurrentTask] = useState<SortingTask | null>(null);

  const [addForm] = Form.useForm();
  const [confirmForm] = Form.useForm();

  // ─── 数据加载 ─────────────────────────────────────────────────────────────
  const loadTasks = useCallback(async (page = 1, pageSize = 10) => {
    setLoading(true);
    try {
      const res = await sortingFactoryApi.getSortingTaskList({ pageNum: page, pageSize });
      const list: any[] = res.list || res.rows || res.data?.list || [];
      const mapped: SortingTask[] = list.map((item: any) => ({
        taskId: item.taskId || '',
        fruitType: item.fruitType || '',
        batchNo: item.batchNo || '',
        sortStatus: item.sortStatus || SORT_STATUS.PENDING,
        partnerId: item.partnerId,
        partnerName: item.partnerName,
        assignUserId: item.assignUserId,
        expectedFinishTime: item.expectedFinishTime,
        startTime: item.startTime,
        endTime: item.endTime,
        remark: item.remark,
        createTime: item.createTime,
        largeWeight: item.largeWeight,
        mediumWeight: item.mediumWeight,
        smallWeight: item.smallWeight,
        premiumWeight: item.premiumWeight,
        firstGradeWeight: item.firstGradeWeight,
        secondGradeWeight: item.secondGradeWeight,
        wasteWeight: item.wasteWeight,
        reportTime: item.reportTime,
        reportUserId: item.reportUserId,
      }));
      setTasks(mapped);
      setPagination({ current: page, pageSize, total: res.total || mapped.length });
    } catch (err) {
      console.error('加载分果任务失败:', err);
      message.error('加载分果任务失败');
    } finally {
      setLoading(false);
    }
  }, []);

  const loadPartners = useCallback(async () => {
    try {
      const res = await partnerApi.getPartnerList({ pageNum: 1, pageSize: 100 });
      const list: any[] = res.list || [];
      setPartners(list.map((p: any) => ({
        partnerId: p.partnerId || p.partner_id,
        partnerName: p.partnerName || p.partner_name,
      })));
    } catch (err) {
      console.error('加载合作方失败:', err);
    }
  }, []);

  useEffect(() => {
    loadTasks();
    loadPartners();
  }, [loadTasks, loadPartners]);

  // ─── 统计 ─────────────────────────────────────────────────────────────────
  const stats = {
    total: tasks.length,
    pending: tasks.filter(t => t.sortStatus === '0').length,
    inProgress: tasks.filter(t => t.sortStatus === '1').length,
    pendingConfirm: tasks.filter(t => t.sortStatus === '2').length,
    completed: tasks.filter(t => t.sortStatus === '3').length,
  };

  // ─── 新增任务（厂长下发）─────────────────────────────────────────────────
  const handleAddSubmit = async () => {
    try {
      const values = await addForm.validateFields();
      const taskId = `SORT${Date.now().toString().slice(-8)}`;
      await sortingFactoryApi.createSortingTask({
        taskId,
        fruitType: values.fruitType,
        batchNo: values.batchNo,
        sortStatus: SORT_STATUS.PENDING,
        partnerId: values.partnerId,
        expectedFinishTime: values.expectedFinishTime
          ? dayjs(values.expectedFinishTime).format('YYYY-MM-DD HH:mm:ss')
          : undefined,
        remark: values.remark,
      });
      message.success('分果任务已下发');
      setAddVisible(false);
      addForm.resetFields();
      loadTasks();
    } catch (err) {
      console.error('下发任务失败:', err);
      message.error('下发任务失败');
    }
  };

  // ─── 厂长确认完成（待确认 → 已完成）─────────────────────────────────────
  const handleConfirmComplete = async () => {
    if (!currentTask) return;
    try {
      await confirmForm.validateFields();
      await sortingFactoryApi.confirmSortingTask({
        taskId: currentTask.taskId,
      });
      message.success('已确认完成，库存已更新');
      setConfirmVisible(false);
      confirmForm.resetFields();
      loadTasks();
    } catch (err) {
      console.error('确认失败:', err);
      message.error('确认失败');
    }
  };

  // ─── 导出 ─────────────────────────────────────────────────────────────────
  const handleExport = async () => {
    try {
      const blob = await exportSortingTasks({});
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `分果任务列表_${getCurrentTimestamp()}.xlsx`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
      message.success('导出成功');
    } catch {
      message.error('导出失败');
    }
  };

  // ─── 表格列 ───────────────────────────────────────────────────────────────
  const columns = [
    {
      title: '任务编号',
      dataIndex: 'taskId',
      width: 180,
      fixed: 'left' as const,
    },
    {
      title: '水果品类',
      dataIndex: 'fruitType',
      width: 110,
    },
    {
      title: '批次号',
      dataIndex: 'batchNo',
      width: 140,
    },
    {
      title: '合作方',
      dataIndex: 'partnerName',
      width: 140,
      render: (name: string, record: SortingTask) => name || record.partnerId || '-',
    },
    {
      title: '状态',
      dataIndex: 'sortStatus',
      width: 120,
      render: (status: string) => (
        <Badge
          status={statusColor[status] as any || 'default'}
          text={
            <Tag color={statusColor[status] || 'default'}>
              {statusIcon[status]} {statusLabel[status] || status}
            </Tag>
          }
        />
      ),
    },
    {
      title: '预计完成时间',
      dataIndex: 'expectedFinishTime',
      width: 170,
      render: (t: string) => t ? dayjs(t).format('YYYY-MM-DD HH:mm') : '-',
    },
    {
      title: '创建时间',
      dataIndex: 'createTime',
      width: 170,
      render: (t: string) => t ? dayjs(t).format('YYYY-MM-DD HH:mm') : '-',
    },
    {
      title: '操作',
      width: 200,
      fixed: 'right' as const,
      render: (_: any, record: SortingTask) => (
        <Space size="small">
          <Button
            type="link"
            size="small"
            icon={<EyeOutlined />}
            onClick={() => { setCurrentTask(record); setDetailVisible(true); }}
          >
            详情
          </Button>
          {record.sortStatus === SORT_STATUS.PENDING_CONFIRM && (
            <Button
              type="primary"
              size="small"
              icon={<CheckCircleOutlined />}
              onClick={() => { setCurrentTask(record); setConfirmVisible(true); }}
            >
              确认完成
            </Button>
          )}
        </Space>
      ),
    },
  ];

  // ─── 待确认任务提醒 ───────────────────────────────────────────────────────
  const pendingConfirmTasks = tasks.filter(t => t.sortStatus === '2');

  return (
    <div style={{ padding: '0 0 24px 0' }}>
      {/* 待确认提醒 */}
      {pendingConfirmTasks.length > 0 && (
        <Alert
          type="warning"
          showIcon
          icon={<WarningOutlined />}
          message={
            <span>
              有 <Text strong style={{ color: '#d46b08' }}>{pendingConfirmTasks.length}</Text> 个分果任务已上报结果，等待您确认完成。
              {pendingConfirmTasks.map(t => (
                <Tag
                  key={t.taskId}
                  color="orange"
                  style={{ marginLeft: 8, cursor: 'pointer' }}
                  onClick={() => { setCurrentTask(t); setConfirmVisible(true); }}
                >
                  {t.taskId}
                </Tag>
              ))}
            </span>
          }
          style={{ marginBottom: 16, borderRadius: 8 }}
        />
      )}

      {/* 统计卡片 */}
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        {[
          { title: '总任务数', value: stats.total, color: '#1890ff' },
          { title: '待分配', value: stats.pending, color: '#8c8c8c' },
          { title: '进行中', value: stats.inProgress, color: '#faad14' },
          { title: '待确认', value: stats.pendingConfirm, color: '#fa8c16' },
          { title: '已完成', value: stats.completed, color: '#52c41a' },
        ].map(item => (
          <Col xs={12} sm={8} md={6} lg={4} key={item.title}>
            <Card size="small" style={{ borderRadius: 8, boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
              <Statistic
                title={<span style={{ color: '#666', fontSize: 13 }}>{item.title}</span>}
                value={item.value}
                valueStyle={{ color: item.color, fontWeight: 'bold', fontSize: 24 }}
              />
            </Card>
          </Col>
        ))}
      </Row>

      {/* 任务列表 */}
      <Card
        title={
          <Space>
            <span style={{ fontWeight: 600 }}>分果任务管理</span>
            <Text type="secondary" style={{ fontSize: 12 }}>
              状态流转：待分配 → 进行中 → 待确认 → 已完成
            </Text>
          </Space>
        }
        style={{ borderRadius: 8, boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}
        extra={
          <Space>
            <Button icon={<ReloadOutlined />} onClick={() => loadTasks()}>刷新</Button>
            <Button icon={<ExportOutlined />} onClick={handleExport}>导出</Button>
            <Button type="primary" icon={<PlusOutlined />} onClick={() => setAddVisible(true)}>
              下发分果任务
            </Button>
          </Space>
        }
      >
        <Table
          columns={columns}
          dataSource={tasks}
          rowKey="taskId"
          loading={loading}
          scroll={{ x: 1400 }}
          pagination={{
            current: pagination.current,
            pageSize: pagination.pageSize,
            total: pagination.total,
            showSizeChanger: true,
            showTotal: total => `共 ${total} 条`,
            onChange: (page, size) => loadTasks(page, size),
          }}
          rowClassName={(record) =>
            record.sortStatus === '2' ? 'ant-table-row-warning' : ''
          }
        />
      </Card>

      {/* ─── 新增任务弹窗 ─────────────────────────────────────────────────── */}
      <Modal
        title={
          <Space>
            <SendOutlined style={{ color: '#1890ff' }} />
            下发分果任务
          </Space>
        }
        open={addVisible}
        onCancel={() => { setAddVisible(false); addForm.resetFields(); }}
        onOk={handleAddSubmit}
        okText="确认下发"
        width={600}
        destroyOnClose
      >
        <Form form={addForm} layout="vertical">
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="fruitType" label="水果品类" rules={[{ required: true }]}>
                <Select placeholder="请选择水果品类">
                  {['草莓', '橘子', '枇杷', '李子', '脐橙', '苹果', '葡萄'].map(f => (
                    <Option key={f} value={f}>{f}</Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="batchNo" label="批次号" rules={[{ required: true }]}>
                <Input placeholder="如：BATCH20260423001" />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="partnerId" label="指定分果厂合作方" rules={[{ required: true }]}>
                <Select placeholder="请选择合作方" showSearch optionFilterProp="children">
                  {partners.map(p => (
                    <Option key={p.partnerId} value={p.partnerId}>{p.partnerName}</Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="expectedFinishTime" label="预计完成时间">
                <DatePicker showTime style={{ width: '100%' }} placeholder="请选择预计完成时间" />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item name="remark" label="备注">
            <TextArea rows={3} placeholder="特殊要求、注意事项等" />
          </Form.Item>
        </Form>
      </Modal>

      {/* ─── 任务详情弹窗 ─────────────────────────────────────────────────── */}
      <Modal
        title="分果任务详情"
        open={detailVisible}
        onCancel={() => setDetailVisible(false)}
        footer={
          currentTask?.sortStatus === '2'
            ? [
                <Button key="close" onClick={() => setDetailVisible(false)}>关闭</Button>,
                <Button
                  key="confirm"
                  type="primary"
                  icon={<CheckCircleOutlined />}
                  onClick={() => { setDetailVisible(false); setConfirmVisible(true); }}
                >
                  确认完成
                </Button>,
              ]
            : [<Button key="close" onClick={() => setDetailVisible(false)}>关闭</Button>]
        }
        width={700}
      >
        {currentTask && (
          <>
            <Descriptions bordered column={2} size="small">
              <Descriptions.Item label="任务编号">{currentTask.taskId}</Descriptions.Item>
              <Descriptions.Item label="水果品类">{currentTask.fruitType}</Descriptions.Item>
              <Descriptions.Item label="批次号">{currentTask.batchNo}</Descriptions.Item>
              <Descriptions.Item label="合作方">{currentTask.partnerName || currentTask.partnerId || '-'}</Descriptions.Item>
              <Descriptions.Item label="状态">
                <Tag color={statusColor[currentTask.sortStatus] || 'default'}>
                  {statusLabel[currentTask.sortStatus] || currentTask.sortStatus}
                </Tag>
              </Descriptions.Item>
              <Descriptions.Item label="预计完成时间">
                {currentTask.expectedFinishTime
                  ? dayjs(currentTask.expectedFinishTime).format('YYYY-MM-DD HH:mm')
                  : '-'}
              </Descriptions.Item>
              <Descriptions.Item label="创建时间">
                {currentTask.createTime ? dayjs(currentTask.createTime).format('YYYY-MM-DD HH:mm') : '-'}
              </Descriptions.Item>
              <Descriptions.Item label="备注" span={2}>{currentTask.remark || '-'}</Descriptions.Item>
            </Descriptions>

            {/* 上报结果（待确认/已完成时显示）*/}
            {(currentTask.sortStatus === '2' ||
              currentTask.sortStatus === '3') &&
              currentTask.reportTime && (
              <div>
                <Divider orientation="left">
                  <Space>
                    <CheckCircleOutlined style={{ color: '#52c41a' }} />
                    分果厂上报结果
                  </Space>
                </Divider>
                <Descriptions bordered column={3} size="small">
                  <Descriptions.Item label="大果(kg)">{currentTask.largeWeight ?? '-'}</Descriptions.Item>
                  <Descriptions.Item label="中果(kg)">{currentTask.mediumWeight ?? '-'}</Descriptions.Item>
                  <Descriptions.Item label="小果(kg)">{currentTask.smallWeight ?? '-'}</Descriptions.Item>
                  <Descriptions.Item label="特级果(kg)">{currentTask.premiumWeight ?? '-'}</Descriptions.Item>
                  <Descriptions.Item label="一级果(kg)">{currentTask.firstGradeWeight ?? '-'}</Descriptions.Item>
                  <Descriptions.Item label="二级果(kg)">{currentTask.secondGradeWeight ?? '-'}</Descriptions.Item>
                  <Descriptions.Item label="次果(kg)">{currentTask.wasteWeight ?? '-'}</Descriptions.Item>
                  <Descriptions.Item label="上报时间" span={2}>
                    {currentTask.reportTime ? dayjs(currentTask.reportTime).format('YYYY-MM-DD HH:mm') : '-'}
                  </Descriptions.Item>
                </Descriptions>
              </div>
            )}
          </>
        )}
      </Modal>

      {/* ─── 厂长确认完成弹窗 ─────────────────────────────────────────────── */}
      <Modal
        title={
          <Space>
            <CheckCircleOutlined style={{ color: '#52c41a' }} />
            确认分果任务完成
          </Space>
        }
        open={confirmVisible}
        onCancel={() => { setConfirmVisible(false); confirmForm.resetFields(); }}
        onOk={handleConfirmComplete}
        okText="确认完成"
        okButtonProps={{ type: 'primary' }}
        width={560}
        destroyOnClose
      >
        {currentTask && (
          <>
            <Alert
              type="info"
              showIcon
              message={`任务 ${currentTask.taskId} 已由分果厂上报结果，请核对后确认完成。`}
              style={{ marginBottom: 16 }}
            />
            <Descriptions bordered column={2} size="small" style={{ marginBottom: 16 }}>
              <Descriptions.Item label="任务编号">{currentTask.taskId}</Descriptions.Item>
              <Descriptions.Item label="批次号">{currentTask.batchNo}</Descriptions.Item>
              <Descriptions.Item label="水果品类">{currentTask.fruitType}</Descriptions.Item>
              <Descriptions.Item label="合作方">{currentTask.partnerName || currentTask.partnerId || '-'}</Descriptions.Item>
            </Descriptions>
            {currentTask.reportTime && (
              <Descriptions bordered column={3} size="small" style={{ marginBottom: 16 }}>
                <Descriptions.Item label="大果(kg)">{currentTask.largeWeight ?? '-'}</Descriptions.Item>
                <Descriptions.Item label="中果(kg)">{currentTask.mediumWeight ?? '-'}</Descriptions.Item>
                <Descriptions.Item label="小果(kg)">{currentTask.smallWeight ?? '-'}</Descriptions.Item>
                <Descriptions.Item label="特级果(kg)">{currentTask.premiumWeight ?? '-'}</Descriptions.Item>
                <Descriptions.Item label="一级果(kg)">{currentTask.firstGradeWeight ?? '-'}</Descriptions.Item>
                <Descriptions.Item label="次果(kg)">{currentTask.wasteWeight ?? '-'}</Descriptions.Item>
              </Descriptions>
            )}
            <Form form={confirmForm} layout="vertical">
              <Form.Item name="confirmRemark" label="确认备注（可选）">
                <TextArea rows={2} placeholder="如有问题请填写备注" />
              </Form.Item>
            </Form>
            <Alert
              type="warning"
              showIcon
              message="确认后，系统将自动将分果结果转入成品库存，此操作不可撤销。"
            />
          </>
        )}
      </Modal>

      {/* 行高亮样式 */}
      <style>{`
        .ant-table-row-warning td {
          background-color: #fffbe6 !important;
        }
      `}</style>
    </div>
  );
};

export default SortingManagement;
