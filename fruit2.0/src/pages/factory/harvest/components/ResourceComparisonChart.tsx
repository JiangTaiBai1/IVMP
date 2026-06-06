import React from 'react';
import { Card, Row, Col, Typography, Badge } from 'antd';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';
import { TeamOutlined, RocketOutlined, CarOutlined } from '@ant-design/icons';

const { Text, Title } = Typography;

interface ResourceComparisonChartProps {
  plan: any;
}

const ResourceComparisonChart: React.FC<ResourceComparisonChartProps> = ({ plan }) => {
  const recommended = plan.schemes?.recommended || {};
  const actual = plan.actualData || {};

  const resources = [
    {
      name: '人力',
      icon: <TeamOutlined />,
      planned: recommended.workers || 0,
      actual: actual.usedWorkers || 0,
      color: '#1890ff',
    },
    {
      name: '无人机',
      icon: <RocketOutlined />,
      planned: recommended.drones || 0,
      actual: actual.usedDrones || 0,
      color: '#52c41a',
    },
    {
      name: '车辆',
      icon: <CarOutlined />,
      planned: recommended.trucks || 0,
      actual: actual.usedTrucks || 0,
      color: '#faad14',
    },
  ];

  const calculateDeviation = (planned: number, actual: number) => {
    if (planned === 0) return 0;
    return ((actual - planned) / planned) * 100;
  };

  return (
    <Card title="资源对比分析" className="glass-card" style={{ marginBottom: 16 }}>
      <Row gutter={[16, 16]}>
        {resources.map((resource) => {
          const deviation = calculateDeviation(resource.planned, resource.actual);
          const isHighDeviation = Math.abs(deviation) > 20;

          const pieData = [
            { name: '实际使用', value: resource.actual },
            { name: '规划剩余', value: Math.max(0, resource.planned - resource.actual) },
          ];

          return (
            <Col xs={24} sm={8} key={resource.name}>
              <div style={{ textAlign: 'center' }}>
                <Badge
                  count={isHighDeviation ? '!' : 0}
                  style={{ backgroundColor: '#ff4d4f' }}
                >
                  <Title level={5} style={{ color: resource.color }}>
                    {resource.icon} {resource.name}
                  </Title>
                </Badge>
                <ResponsiveContainer width="100%" height={150}>
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={40}
                      outerRadius={60}
                      dataKey="value"
                      animationBegin={0}
                      animationDuration={1000}
                    >
                      <Cell fill={resource.color} />
                      <Cell fill="#f0f0f0" />
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
                <div style={{ marginTop: 8 }}>
                  <Text type="secondary">规划: {resource.planned}</Text>
                  <br />
                  <Text strong style={{ color: resource.color }}>
                    实际: {resource.actual}
                  </Text>
                  <br />
                  <Text
                    type={deviation > 0 ? 'danger' : deviation < 0 ? 'warning' : 'success'}
                    style={{ fontSize: 12 }}
                  >
                    偏差: {deviation > 0 ? '+' : ''}{deviation.toFixed(1)}%
                  </Text>
                </div>
              </div>
            </Col>
          );
        })}
      </Row>
    </Card>
  );
};

export default ResourceComparisonChart;