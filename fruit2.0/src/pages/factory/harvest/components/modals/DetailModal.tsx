import React from 'react';
import {
  Modal,
  Row,
  Col,
  Descriptions,
  Badge,
  Typography,
  Divider,
  Progress,
  Statistic,
} from 'antd';
import { BarChartOutlined, ArrowUpOutlined } from '@ant-design/icons';
const { Text } = Typography;
import { CompareBar } from '../common';
import { HarvestingTask } from '@/types/harvesting';

interface DetailModalProps {
  visible: boolean;
  currentHistory: HarvestingTask | null;
  onCancel: () => void;
}

export const DetailModal: React.FC<DetailModalProps> = ({
  visible,
  currentHistory,
  onCancel,
}) => {
  return (
    <Modal
      title={
        currentHistory ? `执行效能分析 - ${currentHistory.taskName}` : ''
      }
      open={visible}
      onCancel={onCancel}
      footer={null}
      width={800}
    >
      {currentHistory && (
        <Row gutter={24}>
          <Col span={14}>
            <Descriptions bordered column={1} size="small">
              <Descriptions.Item label="任务ID">
                {currentHistory.taskId}
              </Descriptions.Item>
              <Descriptions.Item label="任务类型">
                {currentHistory.taskType === 'pred' ? '预测任务' : '实际任务'}
              </Descriptions.Item>
              <Descriptions.Item label="创建时间">
                {currentHistory.createTime}
              </Descriptions.Item>
              {currentHistory.startTime && (
                <Descriptions.Item label="开始执行时间">
                  {currentHistory.startTime}
                </Descriptions.Item>
              )}
              {currentHistory.archiveTime && (
                <Descriptions.Item label="归档时间">
                  {currentHistory.archiveTime}
                </Descriptions.Item>
              )}
              <Descriptions.Item label="当前状态">
                <Badge
                  status={
                    currentHistory.status === '待处理'
                      ? 'warning'
                      : currentHistory.status === '执行中'
                        ? 'processing'
                        : 'success'
                  }
                  text={currentHistory.status}
                />
              </Descriptions.Item>
              <Descriptions.Item label="估算总载荷">
                {currentHistory.estimatedWeight} kg
              </Descriptions.Item>
              <Descriptions.Item label="地理因子">
                {currentHistory.area}
              </Descriptions.Item>
              <Descriptions.Item label="负责人">
                {currentHistory.manager}
              </Descriptions.Item>
              <Descriptions.Item label="优先级">
                {currentHistory.priority}
              </Descriptions.Item>
              <Descriptions.Item label="算法版本">
                vAdaptive-3.2
              </Descriptions.Item>
            </Descriptions>
            {currentHistory.actualData?.feedbackStatus && (
              <div style={{ marginTop: 20 }}>
                <Text strong>
                  <BarChartOutlined /> 预估 vs 实际对比
                </Text>
                <Divider style={{ margin: '10px 0' }} />
                <CompareBar
                  label="采摘人力"
                  pred={currentHistory.planSchemes?.recommended?.workers || 0}
                  actual={currentHistory.actualData.usedWorkers}
                  unit="人"
                />
                <CompareBar
                  label="无人机队"
                  pred={currentHistory.planSchemes?.recommended?.drones || 0}
                  actual={currentHistory.actualData.usedDrones}
                  unit="架"
                />
                <CompareBar
                  label="物流车辆"
                  pred={currentHistory.planSchemes?.recommended?.trucks || 0}
                  actual={currentHistory.actualData.usedTrucks}
                  unit="辆"
                />
                <CompareBar
                  label="包材"
                  pred={currentHistory.planSchemes?.recommended?.boxes || 0}
                  actual={currentHistory.actualData.usedBoxes}
                  unit="个"
                />
                <CompareBar
                  label="工期"
                  pred={currentHistory.planSchemes?.recommended?.days || 0}
                  actual={currentHistory.actualData.usedDays}
                  unit="天"
                />
                <CompareBar
                  label="总用时"
                  pred={(currentHistory.planSchemes?.recommended?.days || 0) * 8}
                  actual={currentHistory.actualData.usedTime}
                  unit="小时"
                />
              </div>
            )}
          </Col>
          <Col
            span={10}
            style={{
              textAlign: 'center',
              borderLeft: '1px solid #f0f0f0',
            }}
          >
            <Statistic
              title="综合漂移偏差"
              value={8.4}
              precision={1}
              prefix={<ArrowUpOutlined />}
              suffix="%"
              styles={{ content: { color: '#cf1322' } }}
            />
            <Divider />
            <Progress
              type="dashboard"
              percent={
                currentHistory.status === '待处理'
                  ? 0
                  : currentHistory.status === '执行中'
                    ? 50
                    : 100
              }
              strokeColor={
                currentHistory.status === '待处理'
                  ? '#faad14'
                  : currentHistory.status === '执行中'
                    ? '#1890ff'
                    : '#52c41a'
              }
            />
            <p>
              {currentHistory.status === '待处理'
                ? '等待执行'
                : currentHistory.status === '执行中'
                  ? '执行中'
                  : '已完成'}
            </p>
            <Divider />
            <div style={{ textAlign: 'left', padding: '0 20px' }}>
              <Text strong style={{ fontSize: 'small' }}>
                规划资源明细：
              </Text>
              <ul style={{ fontSize: '12px', paddingLeft: '20px' }}>
                <li>
                  人力：{currentHistory.planSchemes?.recommended?.workers || 0} 人
                </li>
                <li>
                  无人机：{currentHistory.planSchemes?.recommended?.drones || 0} 架
                </li>
                <li>
                  物流车：{currentHistory.planSchemes?.recommended?.trucks || 0} 辆
                </li>
                <li>
                  包材：{currentHistory.planSchemes?.recommended?.boxes || 0} 个
                </li>
                <li>
                  工期：{currentHistory.planSchemes?.recommended?.days || 0} 天
                </li>
              </ul>
            </div>
          </Col>
        </Row>
      )}
    </Modal>
  );
};
