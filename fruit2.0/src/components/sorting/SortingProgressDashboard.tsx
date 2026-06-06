import React, { useEffect, useRef } from 'react';
import { Card, Tooltip, Space, Typography, Row, Col, Statistic } from 'antd';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip as RechartsTooltip } from 'recharts';
import { CheckCircleOutlined, ClockCircleOutlined, InboxOutlined } from '@ant-design/icons';
import './SortingProgressDashboard.css';

const { Title, Text } = Typography;

interface SortingProgressDashboardProps {
  totalWeight: number;
  sortedWeight: number;
  gradeDistribution: {
    GRADE_A: number;
    GRADE_B: number;
    GRADE_C: number;
    GRADE_D: number;
    SUBSTANDARD: number;
  };
}

const SortingProgressDashboard: React.FC<SortingProgressDashboardProps> = ({
  totalWeight,
  sortedWeight,
  gradeDistribution,
}) => {
  const progressRef = useRef<HTMLDivElement>(null);
  const progress = totalWeight > 0 ? (sortedWeight / totalWeight) * 100 : 0;

  const mainData = [
    { name: '已完成', value: sortedWeight },
    { name: '剩余', value: totalWeight - sortedWeight },
  ];

  const gradeData = Object.entries(gradeDistribution).map(([grade, value]) => ({
    name: getGradeName(grade),
    value,
    grade,
  })).filter(item => item.value > 0);

  const mainColors = ['#1890ff', '#e6f7ff'];
  const gradeColors = ['#52c41a', '#faad14', '#fa8c16', '#fa541c', '#ff4d4f'];

  useEffect(() => {
    if (progressRef.current) {
      const circle = progressRef.current.querySelector('.progress-ring-circle') as SVGPathElement;
      if (circle) {
        const radius = circle.r.baseVal.value;
        const circumference = radius * 2 * Math.PI;
        const offset = circumference - (progress / 100) * circumference;
        circle.style.strokeDasharray = `${circumference} ${circumference}`;
        circle.style.strokeDashoffset = offset.toString();
      }
    }
  }, [progress]);

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      return (
        <div style={{ 
          backgroundColor: 'rgba(255, 255, 255, 0.95)', 
          padding: '12px 16px', 
          borderRadius: '8px', 
          boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
          border: '1px solid #f0f0f0'
        }}>
          <Text strong>{payload[0].name}</Text>
          <br />
          <Text style={{ color: '#1890ff', fontWeight: 'bold' }}>
            {payload[0].value.toFixed(2)} kg
          </Text>
          {totalWeight > 0 && (
            <Text style={{ color: '#666', marginLeft: 8 }}>
              ({((payload[0].value / totalWeight) * 100).toFixed(1)}%)
            </Text>
          )}
        </div>
      );
    }
    return null;
  };

  const GradeLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent, index, name, value }: any) => {
    const RADIAN = Math.PI / 180;
    const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
    const x = cx + radius * Math.cos(-midAngle * RADIAN);
    const y = cy + radius * Math.sin(-midAngle * RADIAN);

    if (value < totalWeight * 0.05) return null;

    return (
      <text 
        x={x} 
        y={y} 
        fill="#fff" 
        textAnchor="middle" 
        dominantBaseline="central"
        fontSize="12"
        fontWeight="bold"
      >
        {`${(percent * 100).toFixed(0)}%`}
      </text>
    );
  };

  return (
    <Card 
      className="sorting-progress-dashboard" 
      title={
        <Space>
          <CheckCircleOutlined style={{ color: '#1890ff' }} />
          <span>分果进度</span>
        </Space>
      }
      extra={
        <Tooltip title="数据实时更新">
          <ClockCircleOutlined style={{ color: '#999' }} />
        </Tooltip>
      }
    >
      <Row gutter={[32, 32]} align="middle">
        <Col xs={24} md={12} className="main-chart">
          <div className="progress-container">
            <div className="progress-ring" ref={progressRef}>
              <svg width="220" height="220" className="progress-ring-svg">
                <circle
                  className="progress-ring-circle"
                  stroke="url(#gradient-main)"
                  strokeWidth="14"
                  fill="transparent"
                  r="90"
                  cx="110"
                  cy="110"
                />
                <defs>
                  <linearGradient id="gradient-main" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#1890ff" />
                    <stop offset="50%" stopColor="#52c41a" />
                    <stop offset="100%" stopColor="#722ed1" />
                  </linearGradient>
                </defs>
              </svg>
              <div className="progress-text">
                <Text style={{ fontSize: '36px', fontWeight: 'bold', background: 'linear-gradient(135deg, #1890ff, #722ed1)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                  {Math.round(progress)}%
                </Text>
                <div className="progress-subtext">
                  <Text type="secondary" style={{ fontSize: '13px' }}>分拣进度</Text>
                </div>
              </div>
            </div>
          </div>
        </Col>

        <Col xs={24} md={12} className="grade-chart">
          <Title level={5} style={{ marginBottom: 16 }}>
            <Space>
              <InboxOutlined />
              <span>等级分布</span>
            </Space>
          </Title>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie
                data={gradeData}
                cx="50%"
                cy="50%"
                innerRadius={50}
                outerRadius={90}
                paddingAngle={3}
                dataKey="value"
                labelLine={false}
                label={GradeLabel}
              >
                {gradeData.map((entry, index) => (
                  <Cell 
                    key={`cell-${index}`} 
                    fill={gradeColors[index % gradeColors.length]} 
                  />
                ))}
              </Pie>
              <RechartsTooltip content={<CustomTooltip />} />
              <Legend 
                layout="vertical" 
                verticalAlign="middle" 
                align="right"
                iconType="circle"
                formatter={(value) => (
                  <span style={{ fontSize: '13px' }}>{value}</span>
                )}
              />
            </PieChart>
          </ResponsiveContainer>
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: 28 }}>
        <Col xs={24} sm={8}>
          <Card size="small" style={{ background: 'linear-gradient(135deg, #e6f7ff 0%, #f0f5ff 100%)', border: 'none' }}>
            <Statistic
              title={<Space><CheckCircleOutlined style={{ color: '#1890ff' }} /><span>已分拣</span></Space>}
              value={sortedWeight}
              precision={2}
              suffix="kg"
              valueStyle={{ color: '#1890ff', fontWeight: 'bold' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card size="small" style={{ background: 'linear-gradient(135deg, #f9f0ff 0%, #f5f0ff 100%)', border: 'none' }}>
            <Statistic
              title={<Space><InboxOutlined style={{ color: '#722ed1' }} /><span>总任务量</span></Space>}
              value={totalWeight}
              precision={2}
              suffix="kg"
              valueStyle={{ color: '#722ed1', fontWeight: 'bold' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card size="small" style={{ background: 'linear-gradient(135deg, #fff7e6 0%, #fff1e6 100%)', border: 'none' }}>
            <Statistic
              title={<Space><ClockCircleOutlined style={{ color: '#fa8c16' }} /><span>剩余任务</span></Space>}
              value={totalWeight - sortedWeight}
              precision={2}
              suffix="kg"
              valueStyle={{ color: '#fa8c16', fontWeight: 'bold' }}
            />
          </Card>
        </Col>
      </Row>
    </Card>
  );
};

function getGradeName(grade: string): string {
  const gradeMap: Record<string, string> = {
    GRADE_A: '特级',
    GRADE_B: '一级',
    GRADE_C: '二级',
    GRADE_D: '三级',
    SUBSTANDARD: '次果',
    GRADE001: '特级',
    GRADE002: '一级',
    GRADE003: '二级',
    GRADE004: '三级',
    GRADE005: '次果',
  };
  return gradeMap[grade] || grade;
}

export default SortingProgressDashboard;
