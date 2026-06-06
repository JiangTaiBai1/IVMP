import React, { useState } from 'react';
import { Card, Tabs, List, Avatar, Badge, Input, Button, Space, Typography } from 'antd';
import {
  TeamOutlined,
  CheckCircleOutlined,
  MessageOutlined,
  SendOutlined,
  UserOutlined,
} from '@ant-design/icons';
import './CollaborationPanel.css';

const { Text, TextArea } = Typography;
const { TabPane } = Tabs;

interface Activity {
  id: string;
  user: string;
  action: string;
  time: string;
  avatar?: string;
}

interface TodoItem {
  id: string;
  title: string;
  assignee: string;
  priority: 'high' | 'medium' | 'low';
  deadline: string;
}

interface TaskBoardItem {
  id: string;
  task: string;
  worker: string;
  progress: number;
  status: 'pending' | 'doing' | 'done';
}

interface CollaborationPanelProps {
  activities: Activity[];
  todos: TodoItem[];
  taskBoard: TaskBoardItem[];
  onMention: (user: string) => void;
}

const CollaborationPanel: React.FC<CollaborationPanelProps> = ({
  activities,
  todos,
  taskBoard,
  onMention,
}) => {
  const [message, setMessage] = useState('');
  const [activeTab, setActiveTab] = useState('activities');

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

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return 'default';
      case 'doing':
        return 'processing';
      case 'done':
        return 'success';
      default:
        return 'default';
    }
  };

  return (
    <Card
      title={
        <Space>
          <TeamOutlined />
          <span>协同工作台</span>
        </Space>
      }
      className="glass-card collaboration-panel"
      style={{ marginBottom: 16 }}
    >
      <Tabs activeKey={activeTab} onChange={setActiveTab} size="small">
        <TabPane
          tab={
            <span>
              <CheckCircleOutlined />
              质检记录
            </span>
          }
          key="activities"
        >
          <List
            dataSource={activities}
            renderItem={(item) => (
              <List.Item>
                <List.Item.Meta
                  avatar={<Avatar icon={<UserOutlined />} src={item.avatar} />}
                  title={<Text strong>{item.user}</Text>}
                  description={
                    <div>
                      <Text>{item.action}</Text>
                      <br />
                      <Text type="secondary" style={{ fontSize: 12 }}>
                        {item.time}
                      </Text>
                    </div>
                  }
                />
              </List.Item>
            )}
          />
        </TabPane>

        <TabPane
          tab={
            <span>
              <Badge count={todos.length} size="small">
                <CheckCircleOutlined />
              </Badge>
              待处理事项
            </span>
          }
          key="todos"
        >
          <List
            dataSource={todos}
            renderItem={(item) => (
              <List.Item
                actions={[
                  <Button
                    type="link"
                    size="small"
                    onClick={() => onMention(item.assignee)}
                  >
                    @提醒
                  </Button>,
                ]}
              >
                <List.Item.Meta
                  title={
                    <Space>
                      <Text strong>{item.title}</Text>
                      <Badge
                        status={getPriorityColor(item.priority) as any}
                        text={
                          item.priority === 'high'
                            ? '高'
                            : item.priority === 'medium'
                            ? '中'
                            : '低'
                        }
                      />
                    </Space>
                  }
                  description={
                    <div>
                      <Text type="secondary">负责人: {item.assignee}</Text>
                      <br />
                      <Text type="secondary" style={{ fontSize: 12 }}>
                        截止: {item.deadline}
                      </Text>
                    </div>
                  }
                />
              </List.Item>
            )}
          />
        </TabPane>

        <TabPane
          tab={
            <span>
              <TeamOutlined />
              任务看板
            </span>
          }
          key="tasks"
        >
          <List
            dataSource={taskBoard}
            renderItem={(item) => (
              <List.Item>
                <List.Item.Meta
                  title={<Text strong>{item.task}</Text>}
                  description={
                    <div>
                      <Text type="secondary">工人: {item.worker}</Text>
                      <br />
                      <Badge
                        status={getStatusColor(item.status) as any}
                        text={`进度: ${item.progress}%`}
                      />
                    </div>
                  }
                />
              </List.Item>
            )}
          />
        </TabPane>
      </Tabs>

      {/* Quick message input */}
      <div className="quick-message-input">
        <Input
          placeholder="输入 @用户名 快速沟通..."
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          prefix={<MessageOutlined />}
          suffix={
            <Button
              type="primary"
              icon={<SendOutlined />}
              size="small"
              onClick={() => {
                if (message.trim()) {
                  // Handle send message
                  setMessage('');
                }
              }}
            />
          }
        />
      </div>
    </Card>
  );
};

export default CollaborationPanel;