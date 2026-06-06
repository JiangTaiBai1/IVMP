import React from 'react';
import { Card, Tooltip, Space, Typography } from 'antd';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, Legend, ResponsiveContainer, Cell } from 'recharts';
import { FileTextOutlined, ClockCircleOutlined, CheckCircleOutlined, BarChartOutlined } from '@ant-design/icons';
import './TaskStatusChart.css';

const { Text } = Typography;

interface TaskStatusChartProps {
  total: number;
  completed: number;
  inProgress: number;
  pending: number;
}

const TaskStatusChart: React.FC<TaskStatusChartProps> = ({
  total,
  completed,
  inProgress,
  pending,
}) => {
  const colorfulColors = [
    '#f5222d', '#fa541c', '#faad14', '#fadb14', '#a0d911',
    '#52c41a', '#13c2c2', '#1890ff', '#2f54eb', '#722ed1',
    '#eb2f96', '#fa8c16', '#a0d911', '#13c2c2', '#faad14'
  ];

  const data = [
    { name: '待分配', value: pending, color: colorfulColors[0] },
    { name: '进行中', value: inProgress, color: colorfulColors[3] },
    { name: '已完成', value: completed, color: colorfulColors[5] },
  ].filter(item => item.value > 0);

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
          <Text style={{ color: payload[0].color, fontWeight: 'bold' }}>
            {payload[0].value} 个
          </Text>
          {total > 0 && (
            <Text style={{ color: '#666', marginLeft: 8 }}>
              ({((payload[0].value / total) * 100).toFixed(1)}%)
            </Text>
          )}
        </div>
      );
    }
    return null;
  };

  return (
    <Card
      className="task-status-chart"
      style={{ minHeight: '360px' }}
      title={
        <Space>
          <BarChartOutlined style={{ color: '#1890ff' }} />
          <span>任务状态分布</span>
        </Space>
      }
      extra={
        <Tooltip title="按任务状态统计">
          <FileTextOutlined style={{ color: '#999' }} />
        </Tooltip>
      }
    >
      {data.length > 0 ? (
        <ResponsiveContainer width="100%" height={280}>
          <BarChart
            data={data}
            margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis
              dataKey="name"
              stroke="#8c8c8c"
              tick={{ fontSize: 14 }}
            />
            <YAxis
              stroke="#8c8c8c"
              tick={{ fontSize: 12 }}
              allowDecimals={false}
            />
            <RechartsTooltip content={<CustomTooltip />} />
            <Legend
              wrapperStyle={{ paddingTop: 10, fontSize: '14px' }}
              iconType="rect"
            />
            <Bar
              dataKey="value"
              name="任务数量"
              radius={[8, 8, 0, 0]}
            >
              {data.map((entry, index) => (
                <Cell
                  key={`cell-${index}`}
                  fill={entry.color}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      ) : (
        <div style={{
          textAlign: 'center',
          padding: '80px 20px',
          color: '#999'
        }}>
          <BarChartOutlined style={{ fontSize: '48px', marginBottom: 16, color: '#d9d9d9' }} />
          <div>暂无任务数据</div>
        </div>
      )}
    </Card>
  );
};

export default TaskStatusChart;
