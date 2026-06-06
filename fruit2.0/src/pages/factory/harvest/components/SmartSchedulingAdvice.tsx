import React from 'react';
import { Card, List, Tag, Button, Typography, Space, Avatar } from 'antd';
import {
  BulbOutlined,
  ThunderboltOutlined,
  ShoppingCartOutlined,
  CloudOutlined,
  CheckCircleOutlined,
  RobotOutlined,
} from '@ant-design/icons';
import './SmartSchedulingAdvice.css';

const { Text, Title } = Typography;

interface AdviceItem {
  id: string;
  type: 'schedule' | 'inventory' | 'weather' | 'efficiency';
  title: string;
  description: string;
  priority: 'high' | 'medium' | 'low';
  action?: {
    label: string;
    onClick: () => void;
  };
}

interface SmartSchedulingAdviceProps {
  advices: AdviceItem[];
  onAction: (adviceId: string) => void;
}

const SmartSchedulingAdvice: React.FC<SmartSchedulingAdviceProps> = ({
  advices,
  onAction,
}) => {
  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'schedule':
        return <ThunderboltOutlined />;
      case 'inventory':
        return <ShoppingCartOutlined />;
      case 'weather':
        return <CloudOutlined />;
      case 'efficiency':
        return <BulbOutlined />;
      default:
        return <BulbOutlined />;
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'schedule':
        return 'blue';
      case 'inventory':
        return 'orange';
      case 'weather':
        return 'cyan';
      case 'efficiency':
        return 'green';
      default:
        return 'default';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high':
        return 'red';
      case 'medium':
        return 'orange';
      case 'low':
        return 'blue';
      default:
        return 'default';
    }
  };

  return (
    <Card
      title={
        <Space>
          <RobotOutlined />
          <span>智能排产建议</span>
        </Space>
      }
      className="glass-card smart-advice-card"
      style={{ marginBottom: 16 }}
    >
      <List
        dataSource={advices}
        renderItem={(item) => (
          <List.Item
            actions={
              item.action
                ? [
                    <Button
                      type="primary"
                      size="small"
                      onClick={() => onAction(item.id)}
                    >
                      {item.action.label}
                    </Button>,
                  ]
                : undefined
            }
          >
            <List.Item.Meta
              avatar={
                <Avatar
                  style={{
                    backgroundColor:
                      item.type === 'schedule'
                        ? '#1890ff'
                        : item.type === 'inventory'
                        ? '#faad14'
                        : item.type === 'weather'
                        ? '#13c2c2'
                        : '#52c41a',
                  }}
                  icon={getTypeIcon(item.type)}
                />
              }
              title={
                <Space>
                  <Text strong>{item.title}</Text>
                  <Tag color={getPriorityColor(item.priority)}>
                    {item.priority === 'high'
                      ? '高优先级'
                      : item.priority === 'medium'
                      ? '中优先级'
                      : '低优先级'}
                  </Tag>
                </Space>
              }
              description={
                <div>
                  <Text type="secondary">{item.description}</Text>
                </div>
              }
            />
          </List.Item>
        )}
      />
    </Card>
  );
};

export default SmartSchedulingAdvice;