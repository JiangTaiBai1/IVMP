import React, { useState } from 'react';
import { Card, Radio, Space, Typography, Tag, List } from 'antd';
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';
import './FruitGradePieChart.css';

const { Text } = Typography;

interface GradeData {
  name: string;
  quantity: number;
  weight: number;
  destinations: { name: string; quantity: number }[];
}

interface FruitGradePieChartProps {
  data: GradeData[];
}

const FruitGradePieChart: React.FC<FruitGradePieChartProps> = ({ data }) => {
  const [viewMode, setViewMode] = useState<'quantity' | 'weight'>('quantity');
  const [selectedGrade, setSelectedGrade] = useState<string | null>(null);

  const colors = ['#ff6b6b', '#ffd93d', '#6bcf7f', '#4ecdc4', '#95e1d3'];

  const chartData = data.map((item) => ({
    name: item.name,
    value: viewMode === 'quantity' ? item.quantity : item.weight,
    ...item,
  }));

  const total = chartData.reduce((sum, item) => sum + item.value, 0);

  const handleSliceClick = (entry: any) => {
    setSelectedGrade(selectedGrade === entry.name ? null : entry.name);
  };

  const selectedData = data.find((d) => d.name === selectedGrade);

  return (
    <Card
      title="果品等级分布"
      className="glass-card"
      style={{ marginBottom: 16 }}
      extra={
        <Radio.Group
          value={viewMode}
          onChange={(e) => setViewMode(e.target.value)}
          size="small"
        >
          <Radio.Button value="quantity">数量</Radio.Button>
          <Radio.Button value="weight">重量</Radio.Button>
        </Radio.Group>
      }
    >
      <div style={{ height: 250 }}>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={chartData}
              cx="50%"
              cy="50%"
              innerRadius={60}
              outerRadius={80}
              paddingAngle={5}
              dataKey="value"
              onClick={handleSliceClick}
            >
              {chartData.map((entry, index) => (
                <Cell
                  key={`cell-${index}`}
                  fill={colors[index % colors.length]}
                  stroke={selectedGrade === entry.name ? '#1890ff' : 'none'}
                  strokeWidth={selectedGrade === entry.name ? 3 : 0}
                />
              ))}
            </Pie>
            <Tooltip
              formatter={(value: number, name: string, props: any) => {
                const percent = ((value / total) * 100).toFixed(1);
                return [`${value}${viewMode === 'quantity' ? '个' : 'kg'} (${percent}%)`, name];
              }}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>

      {/* Legend */}
      <div className="grade-legend">
        <Space wrap>
          {chartData.map((item, index) => (
            <Tag
              key={item.name}
              color={colors[index % colors.length]}
              style={{ cursor: 'pointer' }}
              onClick={() => handleSliceClick(item)}
            >
              {item.name}: {item.value}
              {viewMode === 'quantity' ? '个' : 'kg'}
            </Tag>
          ))}
        </Space>
      </div>

      {/* Selected grade details */}
      {selectedData && (
        <div className="grade-details">
          <Text strong>{selectedData.name} 分配去向:</Text>
          <List
            size="small"
            dataSource={selectedData.destinations}
            renderItem={(dest) => (
              <List.Item>
                <Space>
                  <Text>{dest.name}</Text>
                  <Tag>{dest.quantity}箱</Tag>
                </Space>
              </List.Item>
            )}
          />
        </div>
      )}
    </Card>
  );
};

export default FruitGradePieChart;