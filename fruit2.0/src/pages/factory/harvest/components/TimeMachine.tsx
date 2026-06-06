import React, { useState } from 'react';
import { Card, Slider, Timeline, Tag, Typography, Row, Col, Statistic } from 'antd';
import {
  ClockCircleOutlined,
  PlayCircleOutlined,
  CheckCircleOutlined,
  HistoryOutlined,
} from '@ant-design/icons';
import dayjs from 'dayjs';
import AnimatedNumber from './AnimatedNumber';

const { Text, Title } = Typography;

interface TimeMachineProps {
  plan: any;
}

const TimeMachine: React.FC<TimeMachineProps> = ({ plan }) => {
  const [timePoint, setTimePoint] = useState(100); // 0-100 representing timeline

  const stages = [
    { label: '创建时', value: 0, time: plan.createTime },
            { label: '执行中', value: 50, time: plan.startTime },
            { label: '复盘后', value: 100, time: plan.completeTime },
  ];

  const getCurrentStage = () => {
    if (timePoint < 25) return 'created';
    if (timePoint < 75) return 'executing';
    return 'completed';
  };

  const getStageData = () => {
    const stage = getCurrentStage();
    switch (stage) {
      case 'created':
        return {
          title: '规划创建阶段',
          workers: plan.schemes?.recommended?.workers || 0,
          drones: plan.schemes?.recommended?.drones || 0,
          trucks: plan.schemes?.recommended?.trucks || 0,
          status: '待处理',
          color: 'blue',
        };
      case 'executing':
        return {
          title: '执行阶段',
          workers: plan.actualData?.usedWorkers || plan.schemes?.recommended?.workers || 0,
          drones: plan.actualData?.usedDrones || plan.schemes?.recommended?.drones || 0,
          trucks: plan.actualData?.usedTrucks || plan.schemes?.recommended?.trucks || 0,
          status: '执行中',
          color: 'orange',
        };
      case 'completed':
        return {
          title: '复盘完成阶段',
          workers: plan.actualData?.usedWorkers || 0,
          drones: plan.actualData?.usedDrones || 0,
          trucks: plan.actualData?.usedTrucks || 0,
          status: '已归档',
          color: 'green',
        };
      default:
        return {};
    }
  };

  const currentData = getStageData();

  const timelineItems = [
    {
      dot: <ClockCircleOutlined style={{ color: '#1890ff' }} />,
      label: dayjs(plan.createTime).format('MM-DD HH:mm'),
      children: (
        <div>
          <Text strong>规划创建</Text>
          <br />
          <Text type="secondary" style={{ fontSize: 12 }}>
            预计人力: {plan.schemes?.recommended?.workers || 0}人
          </Text>
        </div>
      ),
    },
    plan.startTime && {
      dot: <ClockCircleOutlined style={{ color: '#faad14' }} />,
      label: dayjs(plan.startTime).format('MM-DD HH:mm'),
      children: (
        <div>
          <Text strong>任务开始</Text>
          <br />
          <Text type="secondary" style={{ fontSize: 12 }}>
            实际开始执行
          </Text>
        </div>
      ),
    },
    plan.completeTime && {
      dot: <CheckCircleOutlined style={{ color: '#52c41a' }} />,
      label: dayjs(plan.completeTime).format('MM-DD HH:mm'),
      children: (
        <div>
          <Text strong>任务归档</Text>
          <br />
          <Text type="secondary" style={{ fontSize: 12 }}>
            实际人力: {plan.actualData?.usedWorkers || 0}人
          </Text>
        </div>
      ),
    },
  ].filter(Boolean);

  return (
    <Card
      title={
        <span>
          <HistoryOutlined style={{ marginRight: 8 }} />
          时光机 - 规划回溯
        </span>
      }
      className="glass-card"
      style={{ marginBottom: 16 }}
    >
      {/* Time Slider */}
      <div style={{ marginBottom: 24 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
          {stages.map((stage) => (
            <Tag
              key={stage.label}
              color={timePoint >= stage.value ? 'blue' : 'default'}
              style={{ cursor: 'pointer' }}
              onClick={() => setTimePoint(stage.value)}
            >
              {stage.label}
            </Tag>
          ))}
        </div>
        <Slider
          value={timePoint}
          onChange={setTimePoint}
          marks={{
            0: '创建',
            50: '执行',
            100: '复盘',
          }}
          tooltip={{
            formatter: (value) => {
              const stage = stages.find((s) => s.value === value);
              return stage?.label || `${value}%`;
            },
          }}
        />
      </div>

      {/* Current Stage Data */}
      <div
        style={{
          padding: 16,
          background: `linear-gradient(135deg, var(--ant-${currentData.color}-1) 0%, var(--ant-${currentData.color}-2) 100%)`,
          borderRadius: 8,
          marginBottom: 16,
        }}
      >
        <Title level={5} style={{ marginBottom: 16 }}>
          <Tag color={currentData.color}>{currentData.taskStatus}</Tag>
          {currentData.title}
        </Title>
        <Row gutter={16}>
          <Col span={8}>
            <Statistic
              title="人力"
              value={currentData.workers}
              formatter={(value) => <AnimatedNumber value={value as number} />}
            />
          </Col>
          <Col span={8}>
            <Statistic
              title="无人机"
              value={currentData.drones}
              formatter={(value) => <AnimatedNumber value={value as number} />}
            />
          </Col>
          <Col span={8}>
            <Statistic
              title="车辆"
              value={currentData.trucks}
              formatter={(value) => <AnimatedNumber value={value as number} />}
            />
          </Col>
        </Row>
      </div>

      {/* Timeline */}
      <Timeline mode="left" items={timelineItems} />
    </Card>
  );
};

export default TimeMachine;