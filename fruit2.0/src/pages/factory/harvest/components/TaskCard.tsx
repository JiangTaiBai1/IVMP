import React from 'react';
import { Card, Tag, Progress, Space, Avatar, Tooltip, Divider, Checkbox, Typography, Button } from 'antd';
import { EditOutlined, DeleteOutlined, CheckCircleOutlined, UserOutlined, EyeOutlined, SendOutlined, ThunderboltOutlined } from '@ant-design/icons';
import { PersistPlan } from '../types';
import { PRIORITY_CONFIG } from '../constants';

const { Text } = Typography;

interface TaskCardProps {
    plan: any;
    color: string;
    onEdit: (plan: any) => void;
    onDelete: (task_id: string) => void;
    onStatusUpdate: (plan: any) => void;
    onSelect: (plan: any, checked: boolean) => void;
    onDetail: (plan: any) => void;
    onSendToHarvestManager?: (planId: string) => void;
    onRepredict?: (plan: any) => void;
    isSelected: boolean;
}

const TaskCard: React.FC<TaskCardProps> = ({
    plan,
    color,
    onEdit,
    onDelete,
    onStatusUpdate,
    onSelect,
    onDetail,
    onSendToHarvestManager,
    onRepredict,
    isSelected
}) => {
    return (
        <Card
            key={`task-${plan.taskId || plan.task_id}`}
            hoverable
            size="small"
            style={{ marginBottom: 12, borderLeft: `4px solid ${color}`, cursor: 'pointer' }}
            onClick={() => onDetail(plan)}
            actions={[
                plan.taskStatus === '待执行' && onSendToHarvestManager && (
                    <Tooltip key="send" title="下发任务">
                        <Button
                            type="text"
                            size="small"
                            icon={<SendOutlined />}
                            onClick={(e) => {
                                e.stopPropagation();
                                onSendToHarvestManager(plan.planId || plan.taskId || plan.task_id);
                            }}
                        />
                    </Tooltip>
                ),
                plan.taskStatus === '待执行' && onRepredict && (
                    <Tooltip key="repredict" title="重新预测">
                        <Button
                            type="text"
                            size="small"
                            icon={<ThunderboltOutlined />}
                            onClick={(e) => {
                                e.stopPropagation();
                                onRepredict(plan);
                            }}
                        />
                    </Tooltip>
                ),
                <Tooltip key="edit" title="编辑任务">
                    <EditOutlined
                        onClick={(e) => {
                            e.stopPropagation();
                            onEdit(plan);
                        }}
                    />
                </Tooltip>,
                <Tooltip key="delete" title="删除任务">
                    <DeleteOutlined
                        onClick={(e) => {
                            e.stopPropagation();
                            onDelete(plan.taskId || plan.task_id);
                        }}
                        style={{ color: '#f43f5e' }}
                    />
                </Tooltip>,
                <Tooltip key="status" title={plan.taskStatus === '已归档' ? '已完成' : '更新状态'}>
                    <CheckCircleOutlined
                        onClick={(e) => {
                            e.stopPropagation();
                            onStatusUpdate(plan);
                        }}
                        style={{
                            color: plan.taskStatus === '已归档' ? '#10b981' : color,
                        }}
                    />
                </Tooltip>,
                <Tooltip key="detail" title="查看详情">
                    <EyeOutlined
                        onClick={(e) => {
                            e.stopPropagation();
                            onDetail(plan);
                        }}
                    />
                </Tooltip>,
            ].filter(Boolean)}
        >
            <div style={{ display: 'flex', alignItems: 'center', marginBottom: 8 }}>
                <Checkbox
                    checked={isSelected}
                    onClick={(e) => {
                        e.stopPropagation();
                        onSelect(plan, e.target.checked);
                    }}
                    style={{ marginRight: 8 }}
                />
                <Text strong style={{ fontSize: 14, flex: 1 }}>{plan.taskName}</Text>
                <Space>
                    <Tag
                        color={
                            PRIORITY_CONFIG[plan.priority as keyof typeof PRIORITY_CONFIG]?.color || 'blue'
                        }
                        size="small"
                    >
                        {plan.priority}
                    </Tag>
                    <Tag color={color} size="small">
                        {plan.taskStatus || plan.status}
                    </Tag>
                </Space>
            </div>
            <Progress
                percent={
                    (plan.taskStatus || plan.status) === '待执行'
                        ? 0
                        : (plan.taskStatus || plan.status) === '执行中'
                            ? 50
                            : 100
                }
                size="small"
                strokeColor={color}
                style={{ margin: '8px 0' }}
            />
            <div style={{ fontSize: 12, marginBottom: 4 }}>
                <Text type="secondary">作业区域：{plan.harvest_area || plan.area}</Text>
            </div>
            <div
                style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    fontSize: 12,
                }}
            >
                <Space>
                    <Avatar size="small" icon={<UserOutlined />} />
                    {plan.manager}
                </Space>
                <Text type="secondary">
                    {parseFloat((plan.estimated_output || plan.estimatedWeight || 0).toFixed(2))}kg |{' '}
                    {plan.date || plan.createTime}
                </Text>
            </div>
            <div style={{ fontSize: 11, marginTop: 4, color: '#666' }}>
                <Space split={<Divider type="vertical" />}>
                    <span>人力：{(plan.schemes?.recommended?.workers || plan.planSchemes?.recommended?.workers || 0)}人</span>
                    <span>工期：{(plan.schemes?.recommended?.days || plan.planSchemes?.recommended?.days || 0)}天</span>
                    <span>无人机：{(plan.schemes?.recommended?.drones || plan.planSchemes?.recommended?.drones || 0)}台</span>
                </Space>
            </div>
            {plan.remark && (
                <div style={{ fontSize: 11, marginTop: 4, color: '#999' }}>
                    备注：{plan.remark}
                </div>
            )}
        </Card>
    );
};

export default TaskCard;
