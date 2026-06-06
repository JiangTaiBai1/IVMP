import React from 'react';
import { Card, Typography, Tooltip, Space } from 'antd';
import { RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, ResponsiveContainer, Legend } from 'recharts';
import { AlertOutlined, CheckCircleOutlined } from '@ant-design/icons';
import './QualityDistributionRadar.css';

const { Title, Text } = Typography;

interface QualityData {
  sizeUniformity: number; // 大小均匀度
  colorScore: number; // 色泽评分
  damageRate: number; // 损伤率（越低越好）
  shapeRegularity: number; // 形状规整度
  ripeness: number; // 成熟度
}

interface QualityDistributionRadarProps {
  currentTaskQuality: QualityData;
  historicalAverage: QualityData;
  taskName: string;
}

const QualityDistributionRadar: React.FC<QualityDistributionRadarProps> = ({
  currentTaskQuality,
  historicalAverage,
  taskName,
}) => {
  // 转换数据格式以适应雷达图
  const radarData = [
    {
      subject: '大小均匀度',
      current: currentTaskQuality.sizeUniformity,
      average: historicalAverage.sizeUniformity,
      fullMark: 100,
    },
    {
      subject: '色泽评分',
      current: currentTaskQuality.colorScore,
      average: historicalAverage.colorScore,
      fullMark: 100,
    },
    {
      subject: '形状规整度',
      current: currentTaskQuality.shapeRegularity,
      average: historicalAverage.shapeRegularity,
      fullMark: 100,
    },
    {
      subject: '成熟度',
      current: currentTaskQuality.ripeness,
      average: historicalAverage.ripeness,
      fullMark: 100,
    },
    {
      subject: '损伤率',
      current: 100 - currentTaskQuality.damageRate, // 转换为越高越好
      average: 100 - historicalAverage.damageRate,
      fullMark: 100,
    },
  ];

  // 计算整体质量得分
  const calculateOverallScore = (data: QualityData) => {
    // 损伤率权重更高，且越低越好
    const score = (
      data.sizeUniformity * 0.2 +
      data.colorScore * 0.25 +
      (100 - data.damageRate) * 0.3 +
      data.shapeRegularity * 0.15 +
      data.ripeness * 0.1
    );
    return Math.round(score);
  };

  const currentScore = calculateOverallScore(currentTaskQuality);
  const averageScore = calculateOverallScore(historicalAverage);

  const isBelowAverage = (current: number, average: number, isLowerBetter: boolean = false) => {
    if (isLowerBetter) {
      return current > average;
    }
    return current < average;
  };

  return (
    <Card className="quality-distribution-radar" title="质量分布分析">
      <Space direction="vertical" style={{ width: '100%' }}>
        {/* 整体质量得分 */}
        <div className="overall-score">
          <Space direction="vertical" align="center">
            <Text strong>整体质量得分</Text>
            <Text style={{ fontSize: '24px', color: currentScore >= 80 ? '#52c41a' : currentScore >= 60 ? '#faad14' : '#ff4d4f' }}>
              {currentScore}
            </Text>
            <Space size={8}>
              <Text type="secondary">历史平均: {averageScore}</Text>
              {currentScore > averageScore ? (
                <Text style={{ color: '#52c41a' }}>
                  <CheckCircleOutlined /> 高于平均
                </Text>
              ) : currentScore < averageScore ? (
                <Text style={{ color: '#ff4d4f' }}>
                  <AlertOutlined /> 低于平均
                </Text>
              ) : (
                <Text style={{ color: '#1890ff' }}>与平均持平</Text>
              )}
            </Space>
          </Space>
        </div>

        {/* 雷达图 */}
        <div className="radar-chart-container">
          <ResponsiveContainer width="100%" height={300}>
            <RadarChart outerRadius={90} data={radarData}>
              <PolarGrid stroke="#e0e0e0" />
              <PolarAngleAxis dataKey="subject" tick={{ fontSize: 12 }} />
              <PolarRadiusAxis angle={30} domain={[0, 100]} />
              <Radar
                name="当前任务"
                dataKey="current"
                stroke="#1890ff"
                fill="#1890ff"
                fillOpacity={0.3}
              />
              <Radar
                name="历史平均"
                dataKey="average"
                stroke="#8884d8"
                fill="#8884d8"
                fillOpacity={0.2}
                strokeDasharray="3 3"
              />
              <Legend />
            </RadarChart>
          </ResponsiveContainer>
        </div>

        {/* 详细指标 */}
        <div className="quality-indicators">
          <Title level={5}>详细指标</Title>
          <div className="indicator-grid">
            {Object.entries(currentTaskQuality).map(([key, value]) => {
              const indicatorName = getIndicatorName(key);
              const historicalValue = (historicalAverage as any)[key];
              const isLowerBetter = key === 'damageRate';
              const isBelow = isBelowAverage(value, historicalValue, isLowerBetter);
              
              return (
                <div key={key} className="indicator-item">
                  <div className="indicator-header">
                    <Text strong>{indicatorName}</Text>
                    {isBelow && (
                      <Tooltip title="低于历史平均水平">
                        <AlertOutlined style={{ color: '#ff4d4f', marginLeft: 4 }} />
                      </Tooltip>
                    )}
                  </div>
                  <div className="indicator-values">
                    <Text>{formatValue(key, value)}</Text>
                    <Text type="secondary" style={{ fontSize: '12px' }}>
                      平均: {formatValue(key, historicalValue)}
                    </Text>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </Space>
    </Card>
  );
};

// 指标名称映射
function getIndicatorName(key: string): string {
  const nameMap: Record<string, string> = {
    sizeUniformity: '大小均匀度',
    colorScore: '色泽评分',
    damageRate: '损伤率',
    shapeRegularity: '形状规整度',
    ripeness: '成熟度',
  };
  return nameMap[key] || key;
}

// 格式化数值
function formatValue(key: string, value: number): string {
  if (key === 'damageRate') {
    return `${value}%`;
  }
  return `${value}`;
}

export default QualityDistributionRadar;