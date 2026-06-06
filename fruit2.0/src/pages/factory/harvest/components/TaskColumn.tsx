import React from 'react';
import { Card, Col, Empty, Pagination, Space, Badge, Tag, Typography } from 'antd';
import TaskCard from './TaskCard';
import { PersistPlan, StatusKey } from '../types';

const { Text } = Typography;

interface TaskColumnProps {
    title: string;
    status: '待执行' | '执行中' | '已完成' | '已归档';
    color: string;
    statusKey: StatusKey;
    plans: PersistPlan[];
    pagination: {
        current: number;
        pageSize: number;
    };
    onPaginationChange: (statusKey: StatusKey, page: number) => void;
    onEdit: (plan: PersistPlan) => void;
    onDelete: (task_id: string) => void;
    onStatusUpdate: (plan: PersistPlan) => void;
    onSelect: (plan: PersistPlan, checked: boolean) => void;
    onDetail: (plan: PersistPlan) => void;
    selectedTasks: PersistPlan[];
}

const TaskColumn: React.FC<TaskColumnProps> = ({
    title,
    status,
    color,
    statusKey,
    plans,
    pagination,
    onPaginationChange,
    onEdit,
    onDelete,
    onStatusUpdate,
    onSelect,
    onDetail,
    selectedTasks,
}) => {
    const { current, pageSize } = pagination;
    const start = (current - 1) * pageSize;
    const end = start + pageSize;
    const pagedList = plans.slice(start, end);

    return (
        <Col span={8}>
            <Card
                title={
                    <Space>
                        <Badge color={color} />
                        <Text strong>{title}</Text>
                        <Tag color={color}>{plans.length}</Tag>
                    </Space>
                }
                styles={{
                    body: {
                        minHeight: '75vh',
                        background: '#f8fafc',
                        borderRadius: 20,
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'space-between',
                    },
                }}
            >
                {/* 任务列表区域 */}
                <div style={{ flex: 1, overflow: 'auto', marginBottom: 16 }}>
                    {plans.length === 0 ? (
                        <Empty />
                    ) : (
                        pagedList.map((plan) => (
                            <TaskCard
                                key={plan.id}
                                plan={plan}
                                color={color}
                                onEdit={onEdit}
                                onDelete={onDelete}
                                onStatusUpdate={onStatusUpdate}
                                onSelect={onSelect}
                                onDetail={onDetail}
                                isSelected={selectedTasks.some(task => task.id === plan.id)}
                            />
                        ))
                    )}
                </div>

                {/* 分页组件 - 只有数据超过一页时显示 */}
                {plans.length > pageSize && (
                    <div style={{ textAlign: 'center' }}>
                        <Pagination
                            current={current}
                            pageSize={pageSize}
                            total={plans.length}
                            onChange={(page) => onPaginationChange(statusKey, page)}
                            showSizeChanger={false}
                            showQuickJumper
                            simple
                        />
                    </div>
                )}
            </Card>
        </Col>
    );
};

export default TaskColumn;