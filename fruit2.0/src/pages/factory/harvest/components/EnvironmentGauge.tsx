import React from 'react';
import { Card, Typography, Badge, Alert } from 'antd';
import {
  SunOutlined,
  CloudOutlined,
  CloudCloudRainOutlined,
  ThunderboltOutlined,
} from '@ant-design/icons';

const { Text, Title } = Typography;

interface EnvironmentGaugeProps {
  envFactors?: {
    weather?: Array<{ coefficient: number; label?: string }>;
    terrain?: Array<{ coefficient: number; label?: string }>;
  };
}

const EnvironmentGauge: React.FC<EnvironmentGaugeProps> = ({ envFactors }) => {
  const weatherData = envFactors?.weather?.[0];
  const terrainData = envFactors?.terrain?.[0];

  const getWeatherIcon = (coefficient: number) => {
    if (coefficient >= 0.9) return <SunOutlined style={{ color: '#faad14', fontSize: 32 }} />;
    if (coefficient >= 0.7) return <CloudOutlined style={{ color: '#8c8c8c', fontSize: 32 }} />;
    if (coefficient >= 0.5) return <CloudRainOutlined style={{ color: '#1890ff', fontSize: 32 }} />;
    return <ThunderboltOutlined style={{ color: '#722ed1', fontSize: 32 }} />;
  };

  const getWeatherLabel = (coefficient: number) => {
    if (coefficient >= 0.9) return '晴朗';
    if (coefficient >= 0.7) return '多云';
    if (coefficient >= 0.5) return '小雨';
    return '恶劣天气';
  };

  const getEfficiencyImpact = (coefficient: number) => {
    const impact = Math.round((coefficient - 1) * 100);
    return impact;
  };

  const circumference = 2 * Math.PI * 40;

  if (!weatherData && !terrainData) {
    return (
      <Card title="环境实况" className="glass-card" style={{ marginBottom: 16 }}>
        <Alert
          message="未配置环境参数"
          description="建议前往规划页面配置天气和地形系数，以获得更准确的资源估算"
          type="info"
          showIcon
        />
      </Card>
    );
  }

  return (
    <Card title="环境实况" className="glass-card" style={{ marginBottom: 16 }}>
      <div style={{ display: 'flex', justifyContent: 'space-around', alignItems: 'center' }}>
        {/* Weather Gauge */}
        {weatherData && (
          <div style={{ textAlign: 'center' }}>
            <Title level={5}>天气系数</Title>
            <div style={{ position: 'relative', width: 100, height: 100, margin: '0 auto' }}>
              <svg width="100" height="100" viewBox="0 0 100 100">
                <circle
                  cx="50"
                  cy="50"
                  r="40"
                  fill="none"
                  stroke="#f0f0f0"
                  strokeWidth="8"
                />
                <circle
                  cx="50"
                  cy="50"
                  r="40"
                  fill="none"
                  stroke="#1890ff"
                  strokeWidth="8"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={circumference * (1 - weatherData.coefficient)}
                  transform="rotate(-90 50 50)"
                  style={{ transition: 'stroke-dashoffset 1s ease' }}
                />
              </svg>
              <div
                style={{
                  position: 'absolute',
                  top: '50%',
                  left: '50%',
                  transform: 'translate(-50%, -50%)',
                }}
              >
                {getWeatherIcon(weatherData.coefficient)}
              </div>
            </div>
            <Text strong>{getWeatherLabel(weatherData.coefficient)}</Text>
            <br />
            <Text
              type={getEfficiencyImpact(weatherData.coefficient) >= 0 ? 'success' : 'warning'}
              style={{ fontSize: 12 }}
            >
              效率影响: {getEfficiencyImpact(weatherData.coefficient) > 0 ? '+' : ''}
              {getEfficiencyImpact(weatherData.coefficient)}%
            </Text>
          </div>
        )}

        {/* Terrain Gauge */}
        {terrainData && (
          <div style={{ textAlign: 'center' }}>
            <Title level={5}>地形系数</Title>
            <div style={{ position: 'relative', width: 100, height: 100, margin: '0 auto' }}>
              <svg width="100" height="100" viewBox="0 0 100 100">
                <circle
                  cx="50"
                  cy="50"
                  r="40"
                  fill="none"
                  stroke="#f0f0f0"
                  strokeWidth="8"
                />
                <circle
                  cx="50"
                  cy="50"
                  r="40"
                  fill="none"
                  stroke="#52c41a"
                  strokeWidth="8"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={circumference * (1 - terrainData.coefficient)}
                  transform="rotate(-90 50 50)"
                  style={{ transition: 'stroke-dashoffset 1s ease' }}
                />
              </svg>
              <div
                style={{
                  position: 'absolute',
                  top: '50%',
                  left: '50%',
                  transform: 'translate(-50%, -50%)',
                  fontSize: 24,
                  fontWeight: 'bold',
                  color: '#52c41a',
                }}
              >
                {Math.round(terrainData.coefficient * 100)}%
              </div>
            </div>
            <Text strong>{terrainData.label || '标准地形'}</Text>
            <br />
            <Text
              type={getEfficiencyImpact(terrainData.coefficient) >= 0 ? 'success' : 'warning'}
              style={{ fontSize: 12 }}
            >
              效率影响: {getEfficiencyImpact(terrainData.coefficient) > 0 ? '+' : ''}
              {getEfficiencyImpact(terrainData.coefficient)}%
            </Text>
          </div>
        )}
      </div>
    </Card>
  );
};

export default EnvironmentGauge;