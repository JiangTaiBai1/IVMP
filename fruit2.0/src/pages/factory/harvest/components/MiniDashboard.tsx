import React from 'react';
import { Card, Statistic, Progress } from 'antd';
import {
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  ResponsiveContainer,
} from 'recharts';
import {
  FileTextOutlined,
  ClockCircleOutlined,
  SafetyCertificateOutlined,
  CheckCircleOutlined,
  TeamOutlined,
  LineChartOutlined,
  SafetyOutlined,
} from '@ant-design/icons';
import AnimatedNumber from './AnimatedNumber';
import './MiniDashboard.css';

interface MiniDashboardProps {
  stats: {
    total: number;
    todo: number;
    doing: number;
    done: number;
    availableCapacity: number;
    modelAccuracy: number;
    modelPrecision: number;
  };
}

const MiniDashboard: React.FC<MiniDashboardProps> = ({ stats }) => {
  // Mock trend data for line chart
  const trendData = [
    { day: '周一', value: 8 },
    { day: '周二', value: 12 },
    { day: '周三', value: 10 },
    { day: '周四', value: 15 },
    { day: '周五', value: stats.total },
  ];

  // Pie chart data for todo
  const todoPieData = [
    { name: '待执行', value: stats.todo },
    { name: '其他', value: stats.total - stats.todo },
  ];

  // Bar chart data for done
  const doneBarData = [
    { week: 'W1', completed: 5 },
    { week: 'W2', completed: 8 },
    { week: 'W3', completed: 12 },
    { week: 'W4', completed: stats.done },
  ];

  const COLORS = ['#3b82f6', '#e5e7eb'];

  return (
    <div className="mini-dashboard">
      {/* Total Plans Card */}
      <Card className="dashboard-card glass-card" hoverable>
        <Statistic
          title="总规划数"
          value={stats.total}
          prefix={<FileTextOutlined />}
          formatter={(value) => <AnimatedNumber value={value as number} />}
        />
        <div className="mini-chart">
          <ResponsiveContainer width="100%" height={60}>
            <LineChart data={trendData}>
              <Line
                type="monotone"
                dataKey="value"
                stroke="#1890ff"
                strokeWidth={2}
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </Card>

      {/* Todo Card */}
      <Card className="dashboard-card glass-card" hoverable>
        <Statistic
          title="待执行"
          value={stats.todo}
          valueStyle={{ color: '#3b82f6' }}
          prefix={<ClockCircleOutlined />}
          formatter={(value) => <AnimatedNumber value={value as number} />}
        />
        <div className="progress-ring">
          <Progress
            type="circle"
            percent={stats.total > 0 ? Math.round((stats.todo / stats.total) * 100) : 0}
            width={60}
            strokeColor="#3b82f6"
            format={(percent) => `${percent}%`}
          />
        </div>
      </Card>

      {/* Doing Card */}
      <Card className="dashboard-card glass-card doing-card" hoverable>
        <Statistic
          title="执行中"
          value={stats.doing}
          valueStyle={{ color: '#f59e0b' }}
          prefix={<SafetyCertificateOutlined />}
          formatter={(value) => <AnimatedNumber value={value as number} />}
        />
        <div className="ripple-effect">
          <div className="ripple"></div>
          <div className="ripple"></div>
          <div className="ripple"></div>
        </div>
      </Card>

      {/* Done Card */}
      <Card className="dashboard-card glass-card" hoverable>
        <Statistic
          title="已归档"
          value={stats.done}
          valueStyle={{ color: '#10b981' }}
          prefix={<CheckCircleOutlined />}
          formatter={(value) => <AnimatedNumber value={value as number} />}
        />
        <div className="mini-chart">
          <ResponsiveContainer width="100%" height={60}>
            <BarChart data={doneBarData}>
              <Bar dataKey="completed" fill="#10b981" radius={[2, 2, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>

      {/* 今日可用运力 Card */}
      <Card className="dashboard-card glass-card" hoverable>
        <Statistic
          title="今日可用运力"
          value={stats.availableCapacity}
          valueStyle={{ color: '#722ed1' }}
          prefix={<TeamOutlined />}
          suffix="人"
          formatter={(value) => <AnimatedNumber value={value as number} />}
        />
        <div style={{ marginTop: 8, fontSize: 12, color: '#999' }}>
          待执行和执行中任务推荐人力
        </div>
      </Card>

      {/* 模型准确率 Card */}
      <Card className="dashboard-card glass-card" hoverable>
        <Statistic
          title="模型准确率"
          value={stats.modelAccuracy}
          valueStyle={{ color: '#52c41a' }}
          prefix={<SafetyOutlined />}
          suffix="%"
          formatter={(value) => <AnimatedNumber value={value as number} />}
        />
      </Card>
    </div>
  );
};

export default MiniDashboard;