import React, { useMemo, useState } from 'react';
import {
  Card,
  Space,
  Typography,
  Tag,
  Progress,
  Select,
  DatePicker,
  Tooltip,
  Badge,
  Row,
  Col,
  Statistic,
  Divider,
  Empty
} from 'antd';
import {
  BarChartOutlined,
  UserOutlined,
  CalendarOutlined,
  FilterOutlined,
  ClockCircleOutlined
} from '@ant-design/icons';
import dayjs from 'dayjs';

const { Text, Title } = Typography;
const { Option } = Select;
const { RangePicker } = DatePicker;

const getStatusColor = (status: string) => {
  switch (status) {
    case '待执行':
      return '#faad14';
    case '执行中':
      return '#1890ff';
    case '已归档':
      return '#52c41a';
    default:
      return '#8c8c8c';
  }
};

const getStatusBadge = (status: string) => {
  const colors: Record<string, string> = {
    '待执行': 'warning',
    '执行中': 'processing',
    '已归档': 'success',
  };
  return <Tag color={colors[status] || 'default'}>{status}</Tag>;
};

interface GanttChartProps {
  tasks: any[];
}

const GanttChart: React.FC<GanttChartProps> = ({ tasks }) => {
  const [timeRange, setTimeRange] = useState<[dayjs.Dayjs, dayjs.Dayjs] | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>('all');

  const statistics = useMemo(() => {
    const total = tasks.length;
    const pending = tasks.filter((t) => (t.status || t.task_status) === '待执行').length;
    const inProgress = tasks.filter((t) => (t.status || t.task_status) === '执行中').length;
    const archived = tasks.filter((t) => (t.status || t.task_status) === '已归档').length;
    const totalOutput = parseFloat(tasks.reduce((sum, t) => sum + (t.estimated_output || t.estimatedWeight || 0), 0).toFixed(2));

    return { total, pending, inProgress, archived, totalOutput };
  }, [tasks]);

  const ganttData = useMemo(() => {
    const data: any[] = [];
    const now = dayjs();

    const filteredTasks = tasks.filter((task) => {
      const taskDate = dayjs(task.create_time || task.createTime);

      if (timeRange) {
        const [start, end] = timeRange;
        if (taskDate.isBefore(start) || taskDate.isAfter(end)) {
          return false;
        }
      }

      if (statusFilter !== 'all' && (task.task_status || task.status) !== statusFilter) {
        return false;
      }

      return true;
    });

    filteredTasks.forEach((task, index) => {
      const createDate = dayjs(task.create_time || task.createTime);
      let startDate = task.start_time || task.startTime ? dayjs(task.start_time || task.startTime) : createDate;
      let archiveDate = task.complete_time || task.archiveTime ? dayjs(task.complete_time || task.archiveTime) : null;

      const taskName = task.task_name || task.taskName || task.name || '未命名任务';
      const taskStatus = task.task_status || task.status;
      const manager = task.manager || '未分配';
      const taskId = task.taskId || task.id || task.planId;
      const estimatedOutput = parseFloat((task.estimated_output || task.estimatedWeight || 0).toFixed(2));
      const priority = task.priority || '中';

      let duration: number;
      let endDate: dayjs.Dayjs;

      if (archiveDate) {
        endDate = archiveDate;
        duration = Math.max(1, archiveDate.diff(startDate, 'day') + 1);
      } else {
        endDate = now.isAfter(startDate) ? now : startDate.add(30, 'day');
        duration = Math.max(1, endDate.diff(startDate, 'day') + 1);
      }

      let progress = 0;
      if (taskStatus === '已归档') {
        progress = 100;
      } else if (taskStatus === '执行中') {
        const daysElapsed = now.diff(startDate, 'day');
        const totalDays = endDate.diff(startDate, 'day') || 1;
        progress = Math.min(100, Math.max(0, (daysElapsed / totalDays) * 100));
      }

      data.push({
        id: taskId,
        name: taskName,
        startDate,
        endDate,
        duration,
        progress: Math.round(progress),
        status: taskStatus,
        manager,
        estimatedOutput,
        priority,
        index,
      });
    });

    return data.sort((a, b) => a.startDate.valueOf() - b.startDate.valueOf());
  }, [tasks, timeRange, statusFilter]);

  const displayRange = useMemo(() => {
    if (ganttData.length === 0) {
      const start = dayjs().startOf('month');
      const end = dayjs().endOf('month').add(1, 'month');
      return { start, end, totalDays: end.diff(start, 'day') + 1 };
    }

    const allDates = ganttData.flatMap(task => [task.startDate, task.endDate]);
    const minDate = allDates.reduce((min, date) => date.isBefore(min) ? date : min, allDates[0]);
    const maxDate = allDates.reduce((max, date) => date.isAfter(max) ? date : max, allDates[0]);

    const start = minDate.startOf('week');
    const end = maxDate.endOf('week').add(1, 'week');

    return { start, end, totalDays: end.diff(start, 'day') + 1 };
  }, [ganttData]);

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case '高': return 'red';
      case '中': return 'blue';
      case '低': return 'green';
      default: return 'default';
    }
  };

  return (
    <Card
      title={
        <Space>
          <BarChartOutlined />
          任务甘特图
          <Badge count={ganttData.length} style={{ backgroundColor: '#52c41a' }} />
        </Space>
      }
      style={{ marginBottom: 24 }}
    >
      <Row gutter={16} style={{ marginBottom: 20 }}>
        <Col span={4}>
          <Statistic
            title="总任务"
            value={statistics.total}
            prefix={<BarChartOutlined />}
            valueStyle={{ color: '#1890ff' }}
          />
        </Col>
        <Col span={4}>
          <Statistic
            title="待执行"
            value={statistics.pending}
            prefix={<ClockCircleOutlined />}
            valueStyle={{ color: '#faad14' }}
          />
        </Col>
        <Col span={4}>
          <Statistic
            title="执行中"
            value={statistics.inProgress}
            prefix={<UserOutlined />}
            valueStyle={{ color: '#1890ff' }}
          />
        </Col>
        <Col span={4}>
          <Statistic
            title="已归档"
            value={statistics.archived}
            prefix={<BarChartOutlined />}
            valueStyle={{ color: '#52c41a' }}
          />
        </Col>
        <Col span={8}>
          <Statistic
            title="总预估产量"
            value={statistics.totalOutput}
            suffix="kg"
            valueStyle={{ color: '#722ed1' }}
          />
        </Col>
      </Row>

      <Divider />

      <Space style={{ marginBottom: 20, width: '100%', justifyContent: 'space-between', flexWrap: 'wrap' }}>
        <Space>
          <Text strong><FilterOutlined /> 时间范围：</Text>
          <RangePicker
            onChange={setTimeRange}
            style={{ width: 300 }}
          />
        </Space>
        <Space>
          <Text strong><FilterOutlined /> 任务状态：</Text>
          <Select
            value={statusFilter}
            onChange={setStatusFilter}
            style={{ width: 120 }}
          >
            <Option value="all">全部状态</Option>
            <Option value="待执行">待执行</Option>
            <Option value="执行中">执行中</Option>
            <Option value="已归档">已归档</Option>
          </Select>
        </Space>
      </Space>

      {ganttData.length > 0 ? (
        <div>
          <div style={{ display: 'flex', marginBottom: 8, borderBottom: '2px solid #f0f0f0', paddingBottom: 8 }}>
            <div style={{ width: 280, flexShrink: 0, fontWeight: 600 }}>任务信息</div>
            <div style={{ flex: 1, minWidth: 400 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                {Array.from({ length: Math.min(12, Math.ceil(displayRange.totalDays / 7)) }).map((_, i) => {
                  const weekStart = displayRange.start.add(i * 7, 'day');
                  return (
                    <div key={i} style={{ flex: 1, textAlign: 'center', fontSize: 12, color: '#666', fontWeight: 500 }}>
                      {weekStart.format('MM-DD')}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <div style={{ maxHeight: 550, overflowY: 'auto' }}>
            {ganttData.map((task) => {
              const leftOffset = task.startDate.diff(displayRange.start, 'day');
              const widthPercent = (task.duration / displayRange.totalDays) * 100;
              const leftPercent = (leftOffset / displayRange.totalDays) * 100;

              return (
                <div
                  key={task.id}
                  style={{
                    display: 'flex',
                    marginBottom: 12,
                    alignItems: 'center',
                    padding: '12px 0',
                    borderBottom: '1px solid #f5f5f5',
                    transition: 'background 0.3s',
                    '&:hover': { background: '#fafafa' }
                  }}
                >
                  <div style={{ width: 280, flexShrink: 0, paddingRight: 16 }}>
                    <Tooltip title={task.name}>
                      <Text strong ellipsis style={{ display: 'block', marginBottom: 6, fontSize: 14 }}>
                        {task.name}
                      </Text>
                    </Tooltip>
                    <Space size="small" wrap>
                      <Tag icon={<UserOutlined />} size="small" color="blue">{task.manager}</Tag>
                      {getStatusBadge(task.status)}
                      <Tag color={getPriorityColor(task.priority)} size="small">优先级: {task.priority}</Tag>
                      {task.estimatedOutput > 0 && <Tag color="purple" size="small">{task.estimatedOutput} kg</Tag>}
                    </Space>
                  </div>

                  <div style={{
                    flex: 1,
                    minWidth: 400,
                    height: 56,
                    position: 'relative',
                    background: '#fafafa',
                    borderRadius: 6,
                    overflow: 'hidden'
                  }}>
                    <Tooltip
                      title={
                        <div style={{ padding: 4 }}>
                          <div><strong>任务：</strong>{task.name}</div>
                          <div><strong>开始时间：</strong>{task.startDate.format('YYYY-MM-DD')}</div>
                          <div><strong>结束时间：</strong>{task.endDate.format('YYYY-MM-DD')}</div>
                          <div><strong>持续时间：</strong>{task.duration} 天</div>
                          <div><strong>进度：</strong>{task.progress}%</div>
                          <div><strong>负责人：</strong>{task.manager}</div>
                          {task.estimatedOutput > 0 && <div><strong>预估产量：</strong>{task.estimatedOutput} kg</div>}
                        </div>
                      }
                      placement="top"
                    >
                      <div
                        style={{
                          position: 'absolute',
                          left: `${leftPercent}%`,
                          width: `${widthPercent}%`,
                          top: 8,
                          bottom: 8,
                          background: getStatusColor(task.status),
                          borderRadius: 6,
                          opacity: 0.85,
                          cursor: 'pointer',
                          transition: 'all 0.3s',
                          boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.opacity = '1';
                          e.currentTarget.style.transform = 'scaleY(1.05)';
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.opacity = '0.85';
                          e.currentTarget.style.transform = 'scaleY(1)';
                        }}
                      >
                        {task.progress > 0 && task.progress < 100 && (
                          <div
                            style={{
                              position: 'absolute',
                              left: 0,
                              top: 0,
                              bottom: 0,
                              width: `${task.progress}%`,
                              background: 'rgba(255,255,255,0.35)',
                              borderRadius: '6px 0 0 6px'
                            }}
                          />
                        )}
                        {task.progress > 0 && (
                          <div style={{
                            position: 'absolute',
                            top: '50%',
                            left: '50%',
                            transform: 'translate(-50%, -50%)',
                            color: '#fff',
                            fontSize: 11,
                            fontWeight: 600,
                            textShadow: '0 1px 2px rgba(0,0,0,0.3)'
                          }}>
                            {task.progress}%
                          </div>
                        )}
                      </div>
                    </Tooltip>
                  </div>
                </div>
              );
            })}
          </div>

          <Divider />

          <div style={{ marginTop: 16, paddingTop: 16 }}>
            <Row gutter={[16, 16]}>
              <Col span={6}>
                <Space>
                  <Text strong>进度说明：</Text>
                </Space>
              </Col>
              <Col span={18}>
                <Space wrap>
                  <Tag color="warning">待执行</Tag>
                  <Tag color="processing">执行中</Tag>
                  <Tag color="success">已归档</Tag>
                </Space>
              </Col>
            </Row>
            <Row gutter={[16, 16]} style={{ marginTop: 12 }}>
              <Col span={24}>
                <Space direction="vertical" size="small" style={{ width: '100%' }}>
                  {ganttData.slice(0, 4).map(task => (
                    <div key={task.id} style={{ display: 'flex', alignItems: 'center' }}>
                      <Text style={{ width: 220, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {task.name}
                      </Text>
                      <Progress
                        percent={task.progress}
                        size="small"
                        strokeColor={getStatusColor(task.status)}
                        style={{ flex: 1, maxWidth: 350, marginLeft: 16 }}
                      />
                      <Space style={{ width: 120, justifyContent: 'flex-end', marginLeft: 16 }}>
                        <Text type="secondary" style={{ fontSize: 12 }}>{task.duration} 天</Text>
                        {getStatusBadge(task.status)}
                      </Space>
                    </div>
                  ))}
                </Space>
              </Col>
            </Row>
          </div>
        </div>
      ) : (
        <Empty
          image={Empty.PRESENTED_IMAGE_SIMPLE}
          description={
            <div>
              <div>暂无甘特图数据</div>
              <Text type="secondary" style={{ display: 'block', marginTop: 8 }}>
                请尝试调整筛选条件或添加新任务
              </Text>
            </div>
          }
        >
        </Empty>
      )}
    </Card>
  );
};

export default GanttChart;
