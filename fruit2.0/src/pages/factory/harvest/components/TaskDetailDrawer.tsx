import React from 'react';
import { Drawer, Descriptions, Tag, Space, Typography } from 'antd';
import { PersistPlan } from '../types';
import { PRIORITY_CONFIG, STATUS_CONFIG } from '../constants';

const { Text } = Typography;

interface TaskDetailDrawerProps {
    visible: boolean;
    task: PersistPlan | null;
    onClose: () => void;
}

const TaskDetailDrawer: React.FC<TaskDetailDrawerProps> = ({ visible, task, onClose }) => {
    if (!task) return null;

    const statusConfig = STATUS_CONFIG[task.taskStatus];
    const priorityConfig = PRIORITY_CONFIG[task.priority as keyof typeof PRIORITY_CONFIG];

    return (
        <Drawer
            title="任务详情"
            placement="right"
            onClose={onClose}
            open={visible}
            width={500}
            styles={{
                body: {
                    paddingBottom: 80,
                },
            }}
        >
            <Descriptions bordered column={1}>
                <Descriptions.Item label="任务ID">{task.taskId}</Descriptions.Item>
                <Descriptions.Item label="规划ID">{task.planId}</Descriptions.Item>
                <Descriptions.Item label="任务名称">{task.taskName}</Descriptions.Item>
                <Descriptions.Item label="作业区域">{task.harvest_area}</Descriptions.Item>
                {task.harvest_route && (
                    <Descriptions.Item label="采摘路线">{task.harvest_route}</Descriptions.Item>
                )}
                {task.drone_id && (
                    <Descriptions.Item label="无人机ID">{task.drone_id}</Descriptions.Item>
                )}
                {task.operator_id && (
                    <Descriptions.Item label="操作员ID">{task.operator_id}</Descriptions.Item>
                )}
                <Descriptions.Item label="薪资标准">{task.salary_standard}元</Descriptions.Item>
                {task.labor_fee && (
                    <Descriptions.Item label="劳务费">{task.labor_fee}元</Descriptions.Item>
                )}
                <Descriptions.Item label="负责人">{task.manager}</Descriptions.Item>
                <Descriptions.Item label="优先级">
                    <Tag color={priorityConfig?.color || 'blue'}>{task.priority}</Tag>
                </Descriptions.Item>
                <Descriptions.Item label="状态">
                    <Tag color={statusConfig?.color}>{task.status}</Tag>
                </Descriptions.Item>
                <Descriptions.Item label="上报人ID">{task.reportUserId}</Descriptions.Item>
                <Descriptions.Item label="上报时间">{task.reportTime}</Descriptions.Item>
                <Descriptions.Item label="预期产出">{parseFloat((task.estimatedWeight || 0).toFixed(2))} kg</Descriptions.Item>
                <Descriptions.Item label="创建时间">{task.createTime}</Descriptions.Item>
                {task.startTime && (
                    <Descriptions.Item label="开始时间">{task.startTime}</Descriptions.Item>
                )}
                {task.endTime && (
                    <Descriptions.Item label="结束时间">{task.endTime}</Descriptions.Item>
                )}
                {task.archiveTime && (
                    <Descriptions.Item label="归档时间">{task.archiveTime}</Descriptions.Item>
                )}
                <Descriptions.Item label="任务日期">{task.date || task.createTime?.split(' ')[0]}</Descriptions.Item>
                <Descriptions.Item label="执行备注">{task.remark || '无'}</Descriptions.Item>
                <Descriptions.Item label="果实分布">
                    <Space>
                        <Text>大果: {task.inputData?.large ?? 0}</Text>
                        <Text>中果: {task.inputData?.mid ?? 0}</Text>
                        <Text>小果: {task.inputData?.small ?? 0}</Text>
                    </Space>
                </Descriptions.Item>
                <Descriptions.Item label="推荐方案">
                    <Space direction="vertical" style={{ width: '100%' }}>
                        <Text>人力: {task.schemes?.recommended?.workers ?? 0}人</Text>
                        <Text>无人机: {task.schemes?.recommended?.drones ?? 0}台</Text>
                        <Text>车辆: {task.schemes?.recommended?.trucks ?? 0}辆</Text>
                        <Text>包材: {task.schemes?.recommended?.boxes ?? 0}个</Text>
                        <Text>工期: {task.schemes?.recommended?.days ?? 0}天</Text>
                    </Space>
                </Descriptions.Item>
                {task.actualData && (
                    <Descriptions.Item label="实际执行数据">
                        <Space direction="vertical" style={{ width: '100%' }}>
                            <Text>实际人力: {task.actualData.usedWorkers}人</Text>
                            <Text>实际无人机: {task.actualData.usedDrones}台</Text>
                            <Text>实际车辆: {task.actualData.usedTrucks}辆</Text>
                            <Text>实际包材: {task.actualData.usedBoxes}个</Text>
                            <Text>实际工期: {task.actualData.usedDays}天</Text>
                            <Text>实际耗时: {task.actualData.usedTime}小时</Text>
                            {task.actualData.driftReason && (
                                <Text>偏差原因: {task.actualData.driftReason}</Text>
                            )}
                        </Space>
                    </Descriptions.Item>
                )}
            </Descriptions>
        </Drawer>
    );
};

export default TaskDetailDrawer;