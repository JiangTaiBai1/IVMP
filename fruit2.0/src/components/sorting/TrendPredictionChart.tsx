import React, { useState } from 'react';
import { Card, Collapse, Tooltip, Typography, Space } from 'antd';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, Legend, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { RiseOutlined, BarChartOutlined } from '@ant-design/icons';
import './TrendPredictionChart.css';

const { Panel } = Collapse;
const { Title, Text } = Typography;

interface TrendPredictionChartProps {
  historicalData: Array<{
    date: string;
    actual: number;
    predicted: number;
  }>;
  currentProgress: number;
  estimatedCompletionTime: string;
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div style={{
        backgroundColor: 'rgba(255, 255, 255, 0.95)',
        padding: '12px 16px',
        borderRadius: '8px',
        boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
        border: '1px solid #f0f0f0'
      }}>
        <Text strong style={{ display: 'block', marginBottom: 8 }}>{label}</Text>
        {payload.map((entry: any, index: number) => (
          <div key={index} style={{ marginBottom: 4 }}>
            <span style={{ color: entry.color, fontWeight: 'bold' }}>
              {entry.name}: {entry.value.toFixed(2)} kg
            </span>
          </div>
        ))}
      </div>
    );
  }
  return null;
};

const TrendPredictionChart: React.FC<TrendPredictionChartProps> = ({
  historicalData,
  currentProgress,
  estimatedCompletionTime,
}) => {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <Card
      className="trend-prediction-card"
      title={
        <Space>
          <RiseOutlined style={{ color: '#722ed1' }} />
          <span>趋势预测</span>
        </Space>
      }
      extra={
        <Tooltip title="基于历史数据预测">
          <BarChartOutlined style={{ color: '#999' }} />
        </Tooltip>
      }
    >
      <Collapse
        activeKey={collapsed ? [] : ['1']}
        onChange={() => setCollapsed(!collapsed)}
        className="trend-collapse"
        bordered={false}
      >
        <Panel
          header={
            <div className="panel-header" style={{ padding: '8px 0' }}>
              <Space>
                <Text type="secondary" style={{ fontSize: '13px' }}>
                  当前进度: <Text strong style={{ color: '#1890ff' }}>{currentProgress}%</Text>
                </Text>
                <Text type="secondary" style={{ fontSize: '13px' }}>
                  预计完成: <Text strong style={{ color: '#722ed1' }}>{estimatedCompletionTime}</Text>
                </Text>
              </Space>
            </div>
          }
          key="1"
        >
          <div className="chart-container">
            {historicalData.length > 0 ? (
              <ResponsiveContainer width="100%" height={280}>
                <AreaChart
                  data={historicalData}
                  margin={{ top: 20, right: 30, left: 20, bottom: 10 }}
                >
                  <defs>
                    <linearGradient id="colorActual" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#1890ff" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#1890ff" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="colorPredicted" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#722ed1" stopOpacity={0.2} />
                      <stop offset="95%" stopColor="#722ed1" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis
                    dataKey="date"
                    stroke="#8c8c8c"
                    tick={{ fontSize: 12 }}
                  />
                  <YAxis
                    stroke="#8c8c8c"
                    tick={{ fontSize: 12 }}
                    label={{ value: '重量 (kg)', angle: -90, position: 'insideLeft', style: { fill: '#8c8c8c' } }}
                  />
                  <RechartsTooltip content={<CustomTooltip />} />
                  <Legend
                    wrapperStyle={{ paddingTop: 10, fontSize: '13px' }}
                    iconType="circle"
                  />
                  <Area
                    type="monotone"
                    dataKey="actual"
                    name="实际分拣"
                    stroke="#1890ff"
                    strokeWidth={3}
                    fillOpacity={1}
                    fill="url(#colorActual)"
                    dot={{ r: 5, fill: '#1890ff', strokeWidth: 2 }}
                    activeDot={{ r: 7 }}
                  />
                  <Area
                    type="monotone"
                    dataKey="predicted"
                    name="预测趋势"
                    stroke="#722ed1"
                    strokeWidth={3}
                    strokeDasharray="5 5"
                    fillOpacity={1}
                    fill="url(#colorPredicted)"
                    dot={{ r: 5, fill: '#722ed1', strokeWidth: 2 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div style={{
                textAlign: 'center',
                padding: '60px 20px',
                color: '#999'
              }}>
                <BarChartOutlined style={{ fontSize: '48px', marginBottom: 16, color: '#d9d9d9' }} />
                <div>暂无趋势数据</div>
                <div style={{ fontSize: '12px', marginTop: 8 }}>请等待分果结果数据积累</div>
              </div>
            )}
          </div>
          {historicalData.length > 0 && (
            <div className="chart-description" style={{
              marginTop: 16,
              padding: '12px 16px',
              background: '#fafafa',
              borderRadius: 8,
              border: '1px solid #f0f0f0'
            }}>
              <Space direction="vertical" size="small">
                <Text style={{ fontSize: '13px', color: '#666' }}>
                  <span style={{ color: '#1890ff', fontWeight: 'bold' }}>● 实际分拣</span>：每日实际完成的分拣重量
                </Text>
                <Text style={{ fontSize: '13px', color: '#666' }}>
                  <span style={{ color: '#722ed1', fontWeight: 'bold' }}>--- 预测趋势</span>：基于前一日数据的简单预测
                </Text>
              </Space>
            </div>
          )}
        </Panel>
      </Collapse>
    </Card>
  );
};

export default TrendPredictionChart;
