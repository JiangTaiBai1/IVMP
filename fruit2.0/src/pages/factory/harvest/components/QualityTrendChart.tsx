import React from 'react';
import { Card, Typography, Tag } from 'antd';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
  ResponsiveContainer,
} from 'recharts';
import { RiseOutlined, FallOutlined } from '@ant-design/icons';
import './QualityTrendChart.css';

const { Text } = Typography;

interface QualityData {
  batch: string;
  score: number;
  temperature: number;
  appearance: number;
  loss: number;
}

interface QualityTrendChartProps {
  data: QualityData[];
}

const QualityTrendChart: React.FC<QualityTrendChartProps> = ({ data }) => {
  const latestScore = data[data.length - 1]?.score || 0;
  const previousScore = data[data.length - 2]?.score || 0;
  const trend = latestScore - previousScore;

  const getQualityLevel = (score: number) => {
    if (score >= 90) return { label: '优良', color: 'success' };
    if (score >= 75) return { label: '合格', color: 'warning' };
    return { label: '不合格', color: 'error' };
  };

  const qualityLevel = getQualityLevel(latestScore);

  return (
    <Card
      title={
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <span>实时质量趋势</span>
          <div>
            <Text type="secondary">最新评分: </Text>
            <Text strong style={{ fontSize: 20, color: trend >= 0 ? '#52c41a' : '#ff4d4f' }}>
              {latestScore}
            </Text>
            <Tag color={qualityLevel.color as any} style={{ marginLeft: 8 }}>
              {qualityLevel.label}
            </Tag>
            {trend >= 0 ? (
              <RiseOutlined style={{ color: '#52c41a', marginLeft: 8 }} />
            ) : (
              <FallOutlined style={{ color: '#ff4d4f', marginLeft: 8 }} />
            )}
          </div>
        </div>
      }
      className="glass-card"
      style={{ marginBottom: 16 }}
    >
      <div style={{ height: 250 }}>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="batch" />
            <YAxis domain={[0, 100]} />
            <Tooltip
              content={({ active, payload, label }) => {
                if (active && payload && payload.length) {
                  const data = payload[0].payload;
                  return (
                    <div className="quality-tooltip">
                      <div className="tooltip-title">批次: {label}</div>
                      <div className="tooltip-item">
                        <span className="label">综合评分:</span>
                        <span className="value">{data.score}</span>
                      </div>
                      <div className="tooltip-item">
                        <span className="label">温度控制:</span>
                        <span className="value">{data.temperature}</span>
                      </div>
                      <div className="tooltip-item">
                        <span className="label">外观质量:</span>
                        <span className="value">{data.appearance}</span>
                      </div>
                      <div className="tooltip-item">
                        <span className="label">损耗率:</span>
                        <span className="value">{data.loss}%</span>
                      </div>
                    </div>
                  );
                }
                return null;
              }}
            />
            {/* 合格线 */}
            <ReferenceLine y={75} stroke="#faad14" strokeDasharray="5 5" label="合格线" />
            {/* 优良线 */}
            <ReferenceLine y={90} stroke="#52c41a" strokeDasharray="5 5" label="优良线" />
            <Line
              type="monotone"
              dataKey="score"
              stroke="#1890ff"
              strokeWidth={3}
              dot={{ fill: '#1890ff', strokeWidth: 2, r: 4 }}
              activeDot={{ r: 6, stroke: '#1890ff', strokeWidth: 2 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* 异常点标注 */}
      <div style={{ marginTop: 16 }}>
        <Text type="secondary">异常批次:</Text>
        <div style={{ marginTop: 8 }}>
          {data
            .filter((d) => d.score < 75)
            .map((d) => (
              <Tag color="error" key={d.batch} style={{ marginRight: 8 }}>
                {d.batch}: {d.score}分
                {d.temperature < 80 && ' (温度)'}
                {d.appearance < 80 && ' (外观)'}
                {d.loss > 10 && ' (损耗)'}
              </Tag>
            ))}
        </div>
      </div>
    </Card>
  );
};

export default QualityTrendChart;