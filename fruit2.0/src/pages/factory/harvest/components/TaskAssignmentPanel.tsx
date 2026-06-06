// components/TaskAssignmentPanel.tsx
import React from 'react';
import { Card, List, Avatar, Tag, Space, Button, Tooltip } from 'antd';
import { UserOutlined, CheckCircleOutlined, ClockCircleOutlined } from '@ant-design/icons';

interface Task {
    id: string;
    name: string;
    assignee: string;
    status: 'pending' | 'processing' | 'completed';
    priority: 'high' | 'medium' | 'low';
    deadline: string;
}

interface Props {
    tasks: Task[];
    onAssign?: (taskId: string) => void;
    onView?: (taskId: string) => void;
}

const TaskAssignmentPanel: React.FC<Props> = ({ tasks, onAssign, onView }) => {
    const getPriorityColor = (priority: string) => {
        switch (priority) {
            case 'high': return 'red';
            case 'medium': return 'orange';
            case 'low': return 'green';
            default: return 'blue';
        }
    };

    const getStatusIcon = (status: string) => {
        switch (status) {
            case 'completed': return <CheckCircleOutlined style={{ color: '#52c41a' }} />;
            case 'processing': return <ClockCircleOutlined style={{ color: '#1890ff' }} />;
            default: return <ClockCircleOutlined style={{ color: '#faad14' }} />;
        }
    };

    return (
        <Card title="待分配任务" className="glass-card">
            <List
                dataSource={tasks}
                renderItem={task => (
                    <List.Item
                        actions={[
                            <Button type="link" size="small" onClick={() => onAssign?.(task.id)}>
                                分配
                            </Button>,
                            <Button type="link" size="small" onClick={() => onView?.(task.id)}>
                                查看
                            </Button>
                        ]}
                    >
                        <List.Item.Meta
                            avatar={<Avatar icon={<UserOutlined />} />}
                            title={
                                <Space>
                                    {task.name}
                                    <Tag color={getPriorityColor(task.priority)}>
                                        {task.priority === 'high' ? '高' : task.priority === 'medium' ? '中' : '低'}
                                    </Tag>
                                </Space>
                            }
                            description={
                                <Space direction="vertical" size={2}>
                                    <Space>
                                        {getStatusIcon(task.status)}
                                        <span>
                                            {task.status === 'pending' ? '待处理' :
                                                task.status === 'processing' ? '执行中' : '已完成'}
                                        </span>
                                    </Space>
                                    <span>负责人: {task.assignee || '未分配'}</span>
                                    <span>截止: {task.deadline}</span>
                                </Space>
                            }
                        />
                    </List.Item>
                )}
            />
        </Card>
    );
};

export default TaskAssignmentPanel;