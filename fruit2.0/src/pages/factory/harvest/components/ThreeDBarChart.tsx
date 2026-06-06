import React, { useState, useMemo } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  Cell,
  LabelList,
} from 'recharts';
import { Card, Select, Space, Typography } from 'antd';
import { BarChartOutlined } from '@ant-design/icons';

const { Text, Title } = Typography;
const { Option } = Select;

interface ThreeDBarChartProps {
  tasks: any[];
}

const ThreeDBarChart: React.FC<ThreeDBarChartProps> = ({ tasks }) => {
  const [dimension, setDimension] = useState<'project' | 'department' | 'priority'>('project');

  const chartData = useMemo(() => {
    const data: any[] = [];

    if (dimension === 'project') {
      const areas = [...new Set(tasks.map((task) => task.area || '未知区域'))];
      areas.forEach((area) => {
        const areaTasks = tasks.filter((task) => task.area === area);
        data.push({
          name: area,
          待执行: areaTasks.filter((t) => (t.status || t.task_status) === '待执行').length,
          执行中: areaTasks.filter((t) => (t.status || t.task_status) === '执行中').length,
          已归档: areaTasks.filter((t) => (t.status || t.task_status) === '已归档').length,
        });
      });
    } else if (dimension === 'department') {
      const managers = [...new Set(tasks.map((task) => task.manager || '未分配'))];
      managers.forEach((manager) => {
        const managerTasks = tasks.filter((task) => task.manager === manager);
        data.push({
          name: manager,
          待执行: managerTasks.filter((t) => (t.status || t.task_status) === '待执行').length,
          执行中: managerTasks.filter((t) => (t.status || t.task_status) === '执行中').length,
          已归档: managerTasks.filter((t) => (t.status || t.task_status) === '已归档').length,
        });
      });
    } else {
      const priorities = ['高', '中', '低'];
      priorities.forEach((priority) => {
        const priorityTasks = tasks.filter((task) => task.priority === priority);
        data.push({
          name: priority,
          待执行: priorityTasks.filter((t) => (t.status || t.task_status) === '待执行').length,
          执行中: priorityTasks.filter((t) => (t.status || t.task_status) === '执行中').length,
          已归档: priorityTasks.filter((t) => (t.status || t.task_status) === '已归档').length,
        });
      });
    }

    return data;
  }, [tasks, dimension]);

  const COLORS = {
    待执行: 'linear-gradient(135deg, #ffecd2 0%, #fcb69f 100%)',
    执行中: 'linear-gradient(135deg, #a1c4fd 0%, #c2e9fb 100%)',
    已归档: 'linear-gradient(135deg, #d4fc79 0%, #96e6a1 100%)',
  };

  const SOLID_COLORS = {
    待执行: '#faad14',
    执行中: '#1890ff',
    已归档: '#52c41a',
  };

  const customTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div style={{
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          padding: '16px 20px',
          borderRadius: '12px',
          boxShadow: '0 8px 32px rgba(0,0,0,0.2)',
          border: '1px solid rgba(255,255,255,0.2)',
        }}>
          <Title level={5} style={{ marginBottom: 12, color: '#fff', textShadow: '0 2px 4px rgba(0,0,0,0.2)' }}>{label}</Title>
          {payload.map((entry: any, index: number) => (
            <Space key={index} style={{ marginBottom: 6 }}>
              <div
                style={{
                  width: 14,
                  height: 14,
                  background: SOLID_COLORS[entry.name as keyof typeof SOLID_COLORS],
                  borderRadius: '50%',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.2)',
                }}
              />
              <Text style={{ color: '#fff', fontSize: 13, fontWeight: 500 }}>
                {entry.name}: <span style={{ fontWeight: 700, fontSize: 15 }}>{entry.value}</span>
              </Text>
            </Space>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <Card 
      title={
        <Space>
          <BarChartOutlined style={{ fontSize: 20 }} />
          <span style={{ fontSize: 18, fontWeight: 700, background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            3D数据对比
          </span>
        </Space>
      } 
      style={{ 
        marginBottom: 24, 
        borderRadius: 16,
        boxShadow: '0 8px 32px rgba(0,0,0,0.08)',
        border: '1px solid rgba(0,0,0,0.05)',
        overflow: 'hidden'
      }}
      headStyle={{
        background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)',
        borderBottom: 'none',
      }}
    >
      <Space style={{ marginBottom: 24, flexWrap: 'wrap' }}>
        <div style={{ 
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          padding: '12px 20px',
          borderRadius: 20,
          fontWeight: 600,
          color: '#fff',
          boxShadow: '0 4px 15px rgba(102,126,234,0.3)',
        }}>
          📊 分组维度
        </div>
        <Select
          value={dimension}
          onChange={setDimension}
          style={{ width: 160, borderRadius: 12 }}
          size="large"
        >
          <Option value="project">🏠 按项目区域</Option>
          <Option value="department">👤 按负责人</Option>
          <Option value="priority">⭐ 按优先级</Option>
        </Select>
      </Space>
      
      <div style={{
        background: 'linear-gradient(135deg, #fdfbfb 0%, #ebedee 100%)',
        padding: 20,
        borderRadius: 16,
        boxShadow: 'inset 0 2px 10px rgba(0,0,0,0.05)',
      }}>
        <ResponsiveContainer width="100%" height={450}>
          <BarChart 
            data={chartData} 
            layout="vertical"
            margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
          >
            <defs>
              <linearGradient id="colorPending" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#ffecd2" />
                <stop offset="100%" stopColor="#fcb69f" />
              </linearGradient>
              <linearGradient id="colorInProgress" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#a1c4fd" />
                <stop offset="100%" stopColor="#c2e9fb" />
              </linearGradient>
              <linearGradient id="colorArchived" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#d4fc79" />
                <stop offset="100%" stopColor="#96e6a1" />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
            <XAxis 
              type="number" 
              tick={{ fontSize: 12, fontWeight: 500, fill: '#666' }}
              axisLine={{ stroke: '#ddd' }}
              tickLine={{ stroke: '#ddd' }}
            />
            <YAxis 
              dataKey="name" 
              type="category" 
              tick={{ fontSize: 13, fontWeight: 600, fill: '#333' }}
              width={100}
              axisLine={{ stroke: '#ddd' }}
              tickLine={{ stroke: '#ddd' }}
            />
            <Tooltip content={customTooltip} cursor={{ fill: 'rgba(102,126,234,0.05)' }} />
            <Legend 
              wrapperStyle={{ paddingTop: 24, fontSize: 14, fontWeight: 600 }}
              iconType="rect"
              iconSize={12}
            />
            <Bar dataKey="待执行" stackId="a" fill="url(#colorPending)" radius={[0, 8, 8, 0]} barSize={32}>
              <LabelList dataKey="待执行" position="right" fill="#666" fontSize={12} fontWeight={600} formatter={(value: number) => value > 0 ? value : ''} />
            </Bar>
            <Bar dataKey="执行中" stackId="a" fill="url(#colorInProgress)" radius={[0, 8, 8, 0]} barSize={32}>
              <LabelList dataKey="执行中" position="right" fill="#666" fontSize={12} fontWeight={600} formatter={(value: number) => value > 0 ? value : ''} />
            </Bar>
            <Bar dataKey="已归档" stackId="a" fill="url(#colorArchived)" radius={[0, 8, 8, 0]} barSize={32}>
              <LabelList dataKey="已归档" position="right" fill="#666" fontSize={12} fontWeight={600} formatter={(value: number) => value > 0 ? value : ''} />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
      <Text type="secondary" style={{ display: 'block', marginTop: 20, textAlign: 'center', fontSize: 13, color: '#888' }}>
        💡 点击图例可切换显示/隐藏数据系列，鼠标悬停查看详细数据
      </Text>
    </Card>
  );
};

export default ThreeDBarChart;
