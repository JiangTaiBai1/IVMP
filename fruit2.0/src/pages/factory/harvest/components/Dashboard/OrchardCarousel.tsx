import React, { useState, useEffect } from 'react';
import { Card, Row, Col, Statistic, Typography, Space, Button, Tag, Progress } from 'antd';
import {
  SwitcherOutlined,
  LeftOutlined,
  RightOutlined,
  AimOutlined,
  ThunderboltOutlined,
  CheckCircleOutlined,
  DollarOutlined
} from '@ant-design/icons';

const { Text, Title } = Typography;

interface Orchard {
  id: string;
  name: string;
  code: string;
  stats: {
    totalWeight: number;
    workers: number;
    completedTasks: number;
    activeTasks: number;
    pendingTasks: number;
    cost: number;
    efficiency: number;
  };
}

interface OrchardCarouselProps {
  theme: any;
  autoPlay?: boolean;
  interval?: number;
}

const orchards: Orchard[] = [
  {
    id: 'A',
    name: '一号脐橙种植园',
    code: 'A',
    stats: {
      totalWeight: 12580,
      workers: 28,
      completedTasks: 15,
      activeTasks: 3,
      pendingTasks: 8,
      cost: 45600,
      efficiency: 94.5
    }
  },
  {
    id: 'B',
    name: '二号柑橘培育地',
    code: 'B',
    stats: {
      totalWeight: 9830,
      workers: 22,
      completedTasks: 12,
      activeTasks: 2,
      pendingTasks: 5,
      cost: 38200,
      efficiency: 91.8
    }
  },
  {
    id: 'C',
    name: '东区果园',
    code: 'C',
    stats: {
      totalWeight: 15670,
      workers: 35,
      completedTasks: 18,
      activeTasks: 4,
      pendingTasks: 10,
      cost: 52400,
      efficiency: 96.2
    }
  },
  {
    id: 'D',
    name: '西区果园',
    code: 'D',
    stats: {
      totalWeight: 11240,
      workers: 25,
      completedTasks: 14,
      activeTasks: 2,
      pendingTasks: 6,
      cost: 41800,
      efficiency: 93.7
    }
  }
];

export const OrchardCarousel: React.FC<OrchardCarouselProps> = ({
  theme,
  autoPlay = true,
  interval = 5000
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);

  const currentOrchard = orchards[currentIndex];

  useEffect(() => {
    if (!autoPlay) return;

    const timer = setInterval(() => {
      goToNext();
    }, interval);

    return () => clearInterval(timer);
  }, [currentIndex, autoPlay, interval]);

  const goToNext = () => {
    if (isAnimating) return;
    setIsAnimating(true);
    setTimeout(() => {
      setCurrentIndex((prev) => (prev + 1) % orchards.length);
      setIsAnimating(false);
    }, 300);
  };

  const goToPrev = () => {
    if (isAnimating) return;
    setIsAnimating(true);
    setTimeout(() => {
      setCurrentIndex((prev) => (prev - 1 + orchards.length) % orchards.length);
      setIsAnimating(false);
    }, 300);
  };

  const goToIndex = (index: number) => {
    if (isAnimating || index === currentIndex) return;
    setIsAnimating(true);
    setTimeout(() => {
      setCurrentIndex(index);
      setIsAnimating(false);
    }, 300);
  };

  return (
    <Card
      style={{
        boxShadow: theme.shadow,
        borderRadius: 12,
        background: theme.cardBackground,
        marginBottom: 20,
        overflow: 'hidden'
      }}
    >
      {/* 标题栏 */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 16,
        padding: '0 8px'
      }}>
        <Space>
          <Tag color="#722ed1" style={{ fontSize: 16, padding: '4px 12px' }}>
            园区 {currentOrchard.code}
          </Tag>
          <Title level={4} style={{ margin: 0, color: theme.textPrimary }}>
            {currentOrchard.name}
          </Title>
        </Space>
        <Space>
          <Button
            icon={<LeftOutlined />}
            onClick={goToPrev}
            disabled={isAnimating}
          />
          <Button
            icon={<RightOutlined />}
            onClick={goToNext}
            disabled={isAnimating}
          />
        </Space>
      </div>

      {/* 统计指标 */}
      <Row gutter={[16, 16]}>
        <Col span={6}>
          <Card
            style={{
              background: 'linear-gradient(135deg, rgba(114, 46, 209, 0.1) 0%, rgba(83, 29, 171, 0.05) 100%)',
              borderRadius: 8,
              border: '1px solid rgba(114, 46, 209, 0.2)'
            }}
          >
            <Statistic
              title={<span style={{ color: theme.textSecondary, fontSize: 12 }}>采收总量</span>}
              value={currentOrchard.stats.totalWeight}
              suffix="斤"
              valueStyle={{ color: '#722ed1', fontSize: 20, fontWeight: 'bold' }}
              prefix={<AimOutlined style={{ fontSize: 16, color: '#722ed1' }} />}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card
            style={{
              background: 'linear-gradient(135deg, rgba(24, 144, 255, 0.1) 0%, rgba(0, 110, 255, 0.05) 100%)',
              borderRadius: 8,
              border: '1px solid rgba(24, 144, 255, 0.2)'
            }}
          >
            <Statistic
              title={<span style={{ color: theme.textSecondary, fontSize: 12 }}>投入人数</span>}
              value={currentOrchard.stats.workers}
              suffix="人"
              valueStyle={{ color: '#1890ff', fontSize: 20, fontWeight: 'bold' }}
              prefix={<SwitcherOutlined style={{ fontSize: 16, color: '#1890ff' }} />}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card
            style={{
              background: 'linear-gradient(135deg, rgba(82, 196, 26, 0.1) 0%, rgba(56, 158, 13, 0.05) 100%)',
              borderRadius: 8,
              border: '1px solid rgba(82, 196, 26, 0.2)'
            }}
          >
            <Statistic
              title={<span style={{ color: theme.textSecondary, fontSize: 12 }}>已完成</span>}
              value={currentOrchard.stats.completedTasks}
              suffix="项"
              valueStyle={{ color: '#52c41a', fontSize: 20, fontWeight: 'bold' }}
              prefix={<CheckCircleOutlined style={{ fontSize: 16, color: '#52c41a' }} />}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card
            style={{
              background: 'linear-gradient(135deg, rgba(250, 173, 20, 0.1) 0%, rgba(200, 140, 0, 0.05) 100%)',
              borderRadius: 8,
              border: '1px solid rgba(250, 173, 20, 0.2)'
            }}
          >
            <Statistic
              title={<span style={{ color: theme.textSecondary, fontSize: 12 }}>执行中</span>}
              value={currentOrchard.stats.activeTasks}
              suffix="项"
              valueStyle={{ color: '#faad14', fontSize: 20, fontWeight: 'bold' }}
              prefix={<ThunderboltOutlined style={{ fontSize: 16, color: '#faad14' }} />}
            />
          </Card>
        </Col>
      </Row>

      {/* 第二行指标 */}
      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        <Col span={8}>
          <Card
            style={{
              background: 'linear-gradient(135deg, rgba(235, 45, 150, 0.1) 0%, rgba(180, 20, 100, 0.05) 100%)',
              borderRadius: 8,
              border: '1px solid rgba(235, 45, 150, 0.2)'
            }}
          >
            <Statistic
              title={<span style={{ color: theme.textSecondary, fontSize: 12 }}>总成本</span>}
              value={currentOrchard.stats.cost}
              valueStyle={{ color: '#eb2f96', fontSize: 20, fontWeight: 'bold' }}
              prefix={<DollarOutlined style={{ fontSize: 16, color: '#eb2f96' }} />}
            />
          </Card>
        </Col>
        <Col span={8}>
          <Card
            style={{
              background: 'linear-gradient(135deg, rgba(82, 196, 26, 0.1) 0%, rgba(56, 158, 13, 0.05) 100%)',
              borderRadius: 8,
              border: '1px solid rgba(82, 196, 26, 0.2)'
            }}
          >
            <div style={{ textAlign: 'center' }}>
              <Text style={{ color: theme.textSecondary, fontSize: 12, display: 'block', marginBottom: 8 }}>
                作业效率
              </Text>
              <Progress
                percent={currentOrchard.stats.efficiency}
                strokeColor={currentOrchard.stats.efficiency >= 95 ? '#52c41a' : currentOrchard.stats.efficiency >= 90 ? '#faad14' : '#ff4d4f'}
                format={(percent) => <span style={{ color: theme.textPrimary, fontWeight: 'bold' }}>{percent}%</span>}
              />
            </div>
          </Card>
        </Col>
        <Col span={8}>
          <Card
            style={{
              background: 'linear-gradient(135deg, rgba(250, 173, 20, 0.1) 0%, rgba(200, 140, 0, 0.05) 100%)',
              borderRadius: 8,
              border: '1px solid rgba(250, 173, 20, 0.2)'
            }}
          >
            <Statistic
              title={<span style={{ color: theme.textSecondary, fontSize: 12 }}>待处理</span>}
              value={currentOrchard.stats.pendingTasks}
              suffix="项"
              valueStyle={{ color: '#faad14', fontSize: 20, fontWeight: 'bold' }}
            />
          </Card>
        </Col>
      </Row>

      {/* 指示器 */}
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 16,
        gap: 8
      }}>
        {orchards.map((orchard, index) => (
          <Tag
            key={orchard.id}
            color={index === currentIndex ? '#722ed1' : 'default'}
            style={{
              cursor: 'pointer',
              padding: '4px 12px',
              fontWeight: index === currentIndex ? 'bold' : 'normal',
              transition: 'all 0.3s ease'
            }}
            onClick={() => goToIndex(index)}
          >
            {orchard.code}
          </Tag>
        ))}
      </div>
    </Card>
  );
};