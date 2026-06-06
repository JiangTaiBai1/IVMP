import React from 'react';
import { Card, Radio, Space } from 'antd';
import {
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import './CapacityRadarChart.css';

interface CapacityData {
  metric: string;
  today: number;
  yesterday: number;
  lastWeek: number;
}

interface CapacityRadarChartProps {
  data: CapacityData[];
}

const CapacityRadarChart: React.FC<CapacityRadarChartProps> = ({ data }) => {
  const [compareMode, setCompareMode] = React.useState<'yesterday' | 'lastWeek'>('yesterday');

  const compareData = data.map((item) => ({
    ...item,
    compare: compareMode === 'yesterday' ? item.yesterday : item.lastWeek,
  }));

  return (
    <Card
      title="产能对比雷达图"
      className="glass-card"
      style={{ marginBottom: 16 }}
      extra={
        <Radio.Group
          value={compareMode}
          onChange={(e) => setCompareMode(e.target.value)}
          size="small"
        >
          <Radio.Button value="yesterday">昨日</Radio.Button>
          <Radio.Button value="lastWeek">上周</Radio.Button>
        </Radio.Group>
      }
    >
      <div style={{ height: 300 }}>
        <ResponsiveContainer width="100%" height="100%">
          <RadarChart data={compareData}>
            <PolarGrid />
            <PolarAngleAxis dataKey="metric" />
            <PolarRadiusAxis angle={30} domain={[0, 100]} />
            <Radar
              name="今日"
              dataKey="today"
              stroke="#1890ff"
              fill="#1890ff"
              fillOpacity={0.3}
              strokeWidth={2}
            />
            <Radar
              name={compareMode === 'yesterday' ? '昨日' : '上周同期'}
              dataKey="compare"
              stroke="#52c41a"
              fill="#52c41a"
              fillOpacity={0.3}
              strokeWidth={2}
            />
            <Legend />
          </RadarChart>
        </ResponsiveContainer>
      </div>

      {/* 指标说明 */}
      <div className="metrics-legend">
        <Space direction="vertical" size="small">
          <div className="metric-item">
            <span className="metric-dot" style={{ background: '#1890ff' }}></span>
            <span>验收效率: 批次验收速度</span>
          </div>
          <div className="metric-item">
            <span className="metric-dot" style={{ background: '#1890ff' }}></span>
            <span>分果速度: 每小时处理量</span>
          </div>
          <div className="metric-item">
            <span className="metric-dot" style={{ background: '#1890ff' }}></span>
            <span>打包产量: 每小时打包量</span>
          </div>
          <div className="metric-item">
            <span className="metric-dot" style={{ background: '#1890ff' }}></span>
            <span>质量分: 综合质量评分</span>
          </div>
          <div className="metric-item">
            <span className="metric-dot" style={{ background: '#1890ff' }}></span>
            <span>设备利用率: 设备运行效率</span>
          </div>
        </Space>
      </div>
    </Card>
  );
};

export default CapacityRadarChart;