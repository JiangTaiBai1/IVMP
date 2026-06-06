import React from 'react';
import { Timeline, Card, Tag, Typography, Space } from 'antd';
import {
  ClockCircleOutlined,
  PlayCircleOutlined,
  CheckCircleOutlined,
  FileTextOutlined,
} from '@ant-design/icons';
import dayjs from 'dayjs';

const { Text, Title } = Typography;

interface TimelineEvent {
  time: string;
  title: string;
  description?: string;
  status: 'pending' | 'processing' | 'success' | 'default';
}

interface TimelineViewProps {
  plan: any;
}

const TimelineView: React.FC<TimelineViewProps> = ({ plan }) => {
  const events: TimelineEvent[] = [];

  // Create event
  if (plan.createTime) {
    events.push({
      time: plan.createTime,
      title: '任务创建',
      description: `创建人: ${plan.manager || '系统'}`,
      status: 'success',
    });
  }

  // Start event
  if (plan.startTime) {
    events.push({
      time: plan.startTime,
      title: '任务开始',
      description: '任务进入执行阶段',
      status: 'processing',
    });
  }

  // Archive event
  if (plan.archiveTime) {
    events.push({
      time: plan.archiveTime,
      title: '任务归档',
      description: '任务已完成并归档',
      status: 'success',
    });
  }

  // Current status
  if (plan.status === '待处理' && !plan.startTime) {
    events.push({
      time: dayjs().format('YYYY-MM-DD HH:mm:ss'),
      title: '等待执行',
      description: '任务等待开始执行',
      status: 'pending',
    });
  } else if (plan.status === '执行中' && !plan.archiveTime) {
    events.push({
      time: dayjs().format('YYYY-MM-DD HH:mm:ss'),
      title: '执行中',
      description: '任务正在进行中',
      status: 'processing',
    });
  }

  const getIcon = (status: string) => {
    switch (status) {
      case 'success':
        return <CheckCircleOutlined style={{ color: '#52c41a' }} />;
      case 'processing':
        return <PlayCircleOutlined style={{ color: '#1890ff' }} />;
      case 'pending':
        return <ClockCircleOutlined style={{ color: '#faad14' }} />;
      default:
        return <FileTextOutlined />;
    }
  };

  const getColor = (status: string) => {
    switch (status) {
      case 'success':
        return 'green';
      case 'processing':
        return 'blue';
      case 'pending':
        return 'orange';
      default:
        return 'gray';
    }
  };

  return (
    <Card title="任务时间轴" style={{ marginTop: 16 }}>
      <Timeline mode="left">
        {events.map((event, index) => (
          <Timeline.Item
            key={index}
            dot={getIcon(event.status)}
            color={getColor(event.status)}
            label={
              <Text type="secondary" style={{ fontSize: 12 }}>
                {dayjs(event.time).format('YYYY-MM-DD HH:mm')}
              </Text>
            }
          >
            <Space direction="vertical" size={4}>
              <Text strong>{event.title}</Text>
              {event.description && (
                <Text type="secondary" style={{ fontSize: 12 }}>
                  {event.description}
                </Text>
              )}
            </Space>
          </Timeline.Item>
        ))}
      </Timeline>
    </Card>
  );
};

export default TimelineView;