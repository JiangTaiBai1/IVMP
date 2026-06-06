import React, { useState, useMemo } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  Area,
} from 'recharts';
import { Card, Select, Space, Typography } from 'antd';

const { Text, Title } = Typography;
const { Option } = Select;

interface TaskHeatmapProps {
  tasks: any[];
}

const TaskHeatmap: React.FC<TaskHeatmapProps> = ({ tasks }) => {
  const [timeGranularity, setTimeGranularity] = useState<'day' | 'week' | 'month'>('day');

  // Process task data for heatmap
  const heatmapData = useMemo(() => {
    const now = new Date();
    const data: any[] = [];

    // Generate time periods based on granularity
    let periods: string[] = [];
    
    if (timeGranularity === 'day') {
      // Last 7 days
      for (let i = 6; i >= 0; i--) {
        const date = new Date(now);
        date.setDate(date.getDate() - i);
        periods.push(date.toISOString().split('T')[0]);
      }
    } else if (timeGranularity === 'week') {
      // Last 4 weeks
      for (let i = 3; i >= 0; i--) {
        const date = new Date(now);
        date.setDate(date.getDate() - i * 7);
        periods.push(`Week ${Math.ceil(date.getDate() / 7)}`);
      }
    } else {
      // Last 3 months
      for (let i = 2; i >= 0; i--) {
        const date = new Date(now);
        date.setMonth(date.getMonth() - i);
        periods.push(`${date.getMonth() + 1}月`);
      }
    }

    // Task types
    const taskTypes = ['采摘', '包装', '运输', '其他'];

    // Create data structure
    periods.forEach((period) => {
      const periodData: any = { name: period };
      
      taskTypes.forEach((type) => {
        // Count tasks for this period and type
        const count = tasks.filter((task) => {
          try {
            const taskDate = new Date(task.createTime);
            if (isNaN(taskDate.getTime())) {
              return false;
            }
            if (timeGranularity === 'day') {
              return taskDate.toISOString().split('T')[0] === period;
            } else if (timeGranularity === 'week') {
              const taskWeek = Math.ceil(taskDate.getDate() / 7);
              const periodWeek = parseInt(period.split(' ')[1]);
              return taskWeek === periodWeek;
            } else {
              return taskDate.getMonth() + 1 === parseInt(period);
            }
          } catch (error) {
            console.error('处理任务日期时出错:', error);
            return false;
          }
        }).length;
        
        periodData[type] = count;
      });
      
      data.push(periodData);
    });

    return data;
  }, [tasks, timeGranularity]);

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042'];

  return (
    <Card title="任务趋势图" style={{ marginBottom: 24 }}>
      <Space style={{ marginBottom: 16 }}>
        <Text>时间粒度：</Text>
        <Select
          value={timeGranularity}
          onChange={setTimeGranularity}
          style={{ width: 120 }}
        >
          <Option value="day">按日</Option>
          <Option value="week">按周</Option>
          <Option value="month">按月</Option>
        </Select>
      </Space>
      
      <ResponsiveContainer width="100%" height={400}>
        <AreaChart data={heatmapData}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="name" />
          <YAxis />
          <Tooltip />
          <Legend />
          {['采摘', '包装', '运输', '其他'].map((type, index) => (
            <Area key={type} dataKey={type} stroke={COLORS[index % COLORS.length]} fill={COLORS[index % COLORS.length]} fillOpacity={0.3} />
          ))}
        </AreaChart>
      </ResponsiveContainer>
    </Card>
  );
};

export default TaskHeatmap;