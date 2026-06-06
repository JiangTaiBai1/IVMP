import React, { useState, useMemo } from 'react';
import {
  Card,
  Space,
  Typography,
  Select,
  DatePicker,
  Tag,
  Timeline,
  Badge,
  Descriptions,
  Row,
  Col,
  Statistic,
  Divider,
  Empty
} from 'antd';
import {
  ClockCircleOutlined,
  PlayCircleOutlined,
  CheckCircleOutlined,
  UserOutlined,
  CalendarOutlined,
  FilterOutlined
} from '@ant-design/icons';
import dayjs from 'dayjs';

const { Text } = Typography;
const { Option } = Select;
const { RangePicker } = DatePicker;

interface TaskTimelineProps {
  tasks: any[];
}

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

const TaskTimeline: React.FC<TaskTimelineProps> = ({ tasks }) => {
  const [timeRange, setTimeRange] = useState<[dayjs.Dayjs, dayjs.Dayjs] | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>('all');

  const statistics = useMemo(() => {
    const total = tasks.length;
    const pending = tasks.filter((t) => (t.status || t.task_status) === '待执行').length;
    const inProgress = tasks.filter((t) => (t.status || t.task_status) === '执行中').length;
    const archived = tasks.filter((t) => (t.status || t.task_status) === '已归档').length;

    return { total, pending, inProgress, archived };
  }, [tasks]);

  const timelineData = useMemo(() => {
    const data: any[] = [];

    const filteredTasks = tasks.filter((task) => {
      const taskDate = dayjs(task.createTime || task.create_time);

      if (timeRange) {
        const [start, end] = timeRange;
        if (taskDate.isBefore(start) || taskDate.isAfter(end)) {
          return false;
        }
      }

      if (statusFilter !== 'all' && (task.status || task.task_status) !== statusFilter) {
        return false;
      }

      return true;
    });

    filteredTasks.forEach((task) => {
      const createDate = dayjs(task.createTime || task.create_time);
      const startDate = task.startTime || task.start_time ? dayjs(task.startTime || task.start_time) : null;
      const archiveDate = task.archiveTime || task.archive_time ? dayjs(task.archiveTime || task.archive_time) : null;
      const taskName = task.taskName || task.task_name || task.name || '未命名任务';
      const taskStatus = task.status || task.task_status;
      const manager = task.manager || '未分配';
      const taskId = task.taskId || task.id || task.planId;
      const estimatedOutput = parseFloat((task.estimated_output || task.estimatedWeight || 0).toFixed(2));
      const priority = task.priority || '中';

      data.push({
        key: `create-${taskId}`,
        date: createDate,
        color: getStatusColor(taskStatus),
        dot: <ClockCircleOutlined />,
        taskId,
        taskName,
        event: '创建任务',
        status: taskStatus,
        manager,
        estimatedOutput,
        priority,
        details: {
          任务ID: taskId,
          创建时间: createDate.format('YYYY-MM-DD HH:mm:ss'),
        }
      });

      if (startDate) {
        data.push({
          key: `start-${taskId}`,
          date: startDate,
          color: '#1890ff',
          dot: <PlayCircleOutlined />,
          taskId,
          taskName,
          event: '开始执行',
          status: '执行中',
          manager,
          estimatedOutput,
          priority,
          details: {
            任务ID: taskId,
            开始时间: startDate.format('YYYY-MM-DD HH:mm:ss'),
          }
        });
      }

      if (archiveDate) {
        data.push({
          key: `complete-${taskId}`,
          date: archiveDate,
          color: '#52c41a',
          dot: <CheckCircleOutlined />,
          taskId,
          taskName,
          event: '任务归档',
          status: '已归档',
          manager,
          estimatedOutput,
          priority,
          details: {
            任务ID: taskId,
            归档时间: archiveDate.format('YYYY-MM-DD HH:mm:ss'),
          }
        });
      }
    });

    return data.sort((a, b) => b.date.valueOf() - a.date.valueOf());
  }, [tasks, timeRange, statusFilter]);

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
          <CalendarOutlined />
          任务时间轴
          <Badge count={timelineData.length} style={{ backgroundColor: '#1890ff' }} />
        </Space>
      }
      style={{ marginBottom: 24 }}
    >
      <Row gutter={16} style={{ marginBottom: 20 }}>
        <Col span={6}>
          <Statistic
            title="总事件"
            value={statistics.total}
            prefix={<CalendarOutlined />}
            valueStyle={{ color: '#1890ff' }}
          />
        </Col>
        <Col span={6}>
          <Statistic
            title="待执行"
            value={statistics.pending}
            prefix={<ClockCircleOutlined />}
            valueStyle={{ color: '#faad14' }}
          />
        </Col>
        <Col span={6}>
          <Statistic
            title="执行中"
            value={statistics.inProgress}
            prefix={<PlayCircleOutlined />}
            valueStyle={{ color: '#1890ff' }}
          />
        </Col>
        <Col span={6}>
          <Statistic
            title="已归档"
            value={statistics.archived}
            prefix={<CheckCircleOutlined />}
            valueStyle={{ color: '#52c41a' }}
          />
        </Col>
      </Row>

      <Divider />

      <Space style={{ marginBottom: 20, width: '100%', justifyContent: 'space-between', flexWrap: 'wrap' }}>
        <Space>
          <Text strong><FilterOutlined /> 时间范围：</Text>
          <RangePicker
            onChange={setTimeRange}
            showTime
            style={{ width: 400 }}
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

      {timelineData.length > 0 ? (
        <div style={{ maxHeight: 650, overflowY: 'auto', padding: '16px 0' }}>
          <Timeline
            mode="left"
            items={timelineData.map((item) => ({
              key: item.key,
              color: item.color,
              dot: item.dot,
              children: (
                <div>
                  <div style={{ marginBottom: 10 }}>
                    <Space wrap>
                      <Text strong style={{ fontSize: 16 }}>{item.taskName}</Text>
                      {getStatusBadge(item.status)}
                      <Tag icon={<UserOutlined />} color="blue">{item.manager}</Tag>
                      <Tag color={getPriorityColor(item.priority)}>优先级: {item.priority}</Tag>
                      {item.estimatedOutput > 0 && <Tag color="purple">预估: {item.estimatedOutput} kg</Tag>}
                    </Space>
                  </div>
                  <div style={{ marginBottom: 10 }}>
                    <Space>
                      <Tag color={item.color}>{item.event}</Tag>
                      <Text type="secondary" style={{ fontSize: 12 }}>
                        {item.date.format('YYYY-MM-DD HH:mm:ss')}
                      </Text>
                    </Space>
                  </div>
                  <Descriptions size="small" column={2} bordered style={{ background: '#fafafa', borderRadius: 4 }}>
                    {Object.entries(item.details).map(([key, value]) => (
                      <Descriptions.Item key={key} label={key}>{value}</Descriptions.Item>
                    ))}
                  </Descriptions>
                </div>
              ),
            }))}
          />
        </div>
      ) : (
        <Empty
          image={Empty.PRESENTED_IMAGE_SIMPLE}
          description={
            <div>
              <div>暂无任务时间轴数据</div>
              <Text type="secondary" style={{ display: 'block', marginTop: 8 }}>
                请尝试调整筛选条件或添加新任务
              </Text>
            </div>
          }
        />
      )}
    </Card>
  );
};

export default TaskTimeline;
