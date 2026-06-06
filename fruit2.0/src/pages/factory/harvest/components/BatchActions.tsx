import React from 'react';
import { Space, Button, message, Modal } from 'antd';
import { DeleteOutlined, CheckCircleOutlined } from '@ant-design/icons';
import { PersistPlan } from '../types';

interface BatchActionsProps {
    selectedTasks: PersistPlan[];
    onBatchDelete: (ids: string[]) => void;
    onBatchStatusUpdate: (tasks: PersistPlan[]) => void;
    onClearSelection: () => void;
}

const BatchActions: React.FC<BatchActionsProps> = ({
    selectedTasks,
    onBatchDelete,
    onBatchStatusUpdate,
    onClearSelection,
}) => {
    const handleBatchDelete = () => {
        Modal.confirm({
            title: '确认批量删除',
            content: `是否确定删除选中的 ${selectedTasks.length} 个任务？删除后无法恢复`,
            okText: '删除',
            cancelText: '取消',
            onOk: () => {
                const ids = selectedTasks.map(task => task.taskId);
                onBatchDelete(ids);
                onClearSelection();
                message.success('批量删除成功');
            },
        });
    };

    const handleBatchStatusUpdate = () => {
        Modal.confirm({
            title: '确认批量更新状态',
            content: `是否确定将选中的 ${selectedTasks.length} 个任务更新状态？`,
            okText: '确认',
            cancelText: '取消',
            onOk: () => {
                onBatchStatusUpdate(selectedTasks);
                onClearSelection();
                message.success('批量更新状态成功');
            },
        });
    };

    if (selectedTasks.length === 0) return null;

    return (
        <div style={{ marginBottom: 16, padding: 12, background: '#f0f2f5', borderRadius: 8 }}>
            <Space>
                <span>已选择 {selectedTasks.length} 个任务</span>
                <Button
                    danger
                    icon={<DeleteOutlined />}
                    onClick={handleBatchDelete}
                >
                    批量删除
                </Button>
                <Button
                    type="primary"
                    icon={<CheckCircleOutlined />}
                    onClick={handleBatchStatusUpdate}
                >
                    批量更新状态
                </Button>
                <Button onClick={onClearSelection}>
                    清空选择
                </Button>
            </Space>
        </div>
    );
};

export default BatchActions;