import React from 'react';
import { Card, Row, Col, Progress, Button, Space, Tag, Avatar, Typography } from 'antd';
import {
  PlayCircleOutlined,
  PauseCircleOutlined,
  SettingOutlined,
  UserOutlined,
  ClockCircleOutlined,
} from '@ant-design/icons';
import './SortingLineMonitor.css';

const { Text } = Typography;

interface SortingLine {
  id: string;
  name: string;
  status: 'running' | 'standby' | 'fault';
  currentBatch?: string;
  progress: number;
  remainingTime: number;
  operator: string;
  speed: number;
}

interface SortingLineMonitorProps {
  lines: SortingLine[];
  onControl: (lineId: string, action: 'start' | 'stop' | 'speed') => void;
}

const SortingLineMonitor: React.FC<SortingLineMonitorProps> = ({
  lines,
  onControl,
}) => {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'running':
        return '#52c41a';
      case 'standby':
        return '#faad14';
      case 'fault':
        return '#ff4d4f';
      default:
        return '#999';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'running':
        return '运行中';
      case 'standby':
        return '待机';
      case 'fault':
        return '故障';
      default:
        return '未知';
    }
  };

  return (
    <Card
      title="分果产线监控"
      className="glass-card"
      style={{ marginBottom: 16 }}
    >
      <Row gutter={16}>
        {lines.map((line) => (
          <Col xs={24} sm={8} key={line.id}>
            <Card
              size="small"
              className={`line-card line-${line.status}`}
              title={
                <Space>
                  <span>{line.name}</span>
                  <Tag color={getStatusColor(line.status)}>
                    {getStatusText(line.status)}
                  </Tag>
                </Space>
              }
              extra={
                <Space>
                  {line.status === 'running' ? (
                    <Button
                      type="text"
                      danger
                      icon={<PauseCircleOutlined />}
                      onClick={() => onControl(line.id, 'stop')}
                    />
                  ) : (
                    <Button
                      type="text"
                      icon={<PlayCircleOutlined />}
                      onClick={() => onControl(line.id, 'start')}
                    />
                  )}
                  <Button
                    type="text"
                    icon={<SettingOutlined />}
                    onClick={() => onControl(line.id, 'speed')}
                  />
                </Space>
              }
            >
              <div style={{ marginBottom: 12 }}>
                <Text type="secondary">当前批次:</Text>
                <br />
                <Text strong>{line.currentBatch || '无'}</Text>
              </div>

              <div style={{ marginBottom: 12 }}>
                <Space>
                  <Avatar size="small" icon={<UserOutlined />} />
                  <Text>{line.operator}</Text>
                </Space>
              </div>

              <div style={{ marginBottom: 8 }}>
                <Progress
                  percent={line.progress}
                  size="small"
                  status={line.status === 'fault' ? 'exception' : 'active'}
                  strokeColor={getStatusColor(line.status)}
                />
              </div>

              <div style={{ fontSize: 12 }}>
                <Space>
                  <ClockCircleOutlined />
                  <Text type="secondary">剩余: {line.remainingTime} 分钟</Text>
                </Space>
                <br />
                <Text type="secondary">速度: {line.speed} kg/h</Text>
              </div>
            </Card>
          </Col>
        ))}
      </Row>
    </Card>
  );
};

export default SortingLineMonitor;