import React from 'react';
import { Row, Col, Statistic, Tooltip } from 'antd';
import {
  UserOutlined,
  ScheduleOutlined,
  CheckCircleOutlined,
  ThunderboltOutlined,
  DatabaseOutlined,
} from '@ant-design/icons';

interface Stats {
  availableCapacity: number;
  pendingPlans: number;
  activePlans: number;
  archivedPlans: number;
  avgPrecision: number;
}

interface StatsCardsProps {
  stats: Stats;
  theme: any;
  darkMode: boolean;
}

const StatItem: React.FC<{
  title: string;
  value: number;
  suffix?: string;
  icon: React.ReactNode;
  gradient: string;
  tooltip: string;
  darkMode: boolean;
}> = ({ title, value, suffix, icon, gradient, tooltip, darkMode }) => (
  <Tooltip title={tooltip}>
    <div
      style={{
        background: darkMode ? 'rgba(255,255,255,0.06)' : '#fff',
        borderRadius: 16,
        padding: '20px 24px',
        boxShadow: darkMode
          ? '0 4px 20px rgba(0,0,0,0.25)'
          : '0 2px 16px rgba(0,0,0,0.07)',
        border: darkMode ? '1px solid rgba(255,255,255,0.08)' : '1px solid #f0f0f0',
        cursor: 'default',
        transition: 'all 0.25s ease',
        position: 'relative',
        overflow: 'hidden',
      }}
      onMouseEnter={(e) => {
        (e.currentTarget as HTMLDivElement).style.transform = 'translateY(-3px)';
        (e.currentTarget as HTMLDivElement).style.boxShadow = darkMode
          ? '0 8px 28px rgba(0,0,0,0.4)'
          : '0 8px 28px rgba(0,0,0,0.12)';
      }}
      onMouseLeave={(e) => {
        (e.currentTarget as HTMLDivElement).style.transform = 'translateY(0)';
        (e.currentTarget as HTMLDivElement).style.boxShadow = darkMode
          ? '0 4px 20px rgba(0,0,0,0.25)'
          : '0 2px 16px rgba(0,0,0,0.07)';
      }}
    >
      {/* 背景装饰 */}
      <div
        style={{
          position: 'absolute',
          top: -20,
          right: -20,
          width: 80,
          height: 80,
          borderRadius: '50%',
          background: gradient,
          opacity: 0.12,
        }}
      />
      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        <div
          style={{
            width: 48,
            height: 48,
            borderRadius: 12,
            background: gradient,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
            boxShadow: `0 4px 12px rgba(0,0,0,0.15)`,
          }}
        >
          <span style={{ color: '#fff', fontSize: 20 }}>{icon}</span>
        </div>
        <div>
          <div style={{ fontSize: 12, color: darkMode ? 'rgba(255,255,255,0.5)' : '#8c8c8c', marginBottom: 4 }}>
            {title}
          </div>
          <div style={{ fontSize: 28, fontWeight: 700, color: darkMode ? '#fff' : '#1f2937', lineHeight: 1 }}>
            {value.toLocaleString()}
            {suffix && <span style={{ fontSize: 14, fontWeight: 400, marginLeft: 4, color: darkMode ? 'rgba(255,255,255,0.6)' : '#8c8c8c' }}>{suffix}</span>}
          </div>
        </div>
      </div>
    </div>
  </Tooltip>
);

export const StatsCards: React.FC<StatsCardsProps> = ({ stats, darkMode }) => {
  const items = [
    {
      title: '今日可用运力',
      value: stats.availableCapacity,
      suffix: '人',
      icon: <UserOutlined />,
      gradient: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      tooltip: '当前待处理和执行中任务的推荐人力总和',
    },
    {
      title: '待处理任务',
      value: stats.pendingPlans,
      suffix: '个',
      icon: <ScheduleOutlined />,
      gradient: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
      tooltip: '等待执行的采摘规划数量',
    },
    {
      title: '执行中任务',
      value: stats.activePlans,
      suffix: '个',
      icon: <ThunderboltOutlined />,
      gradient: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
      tooltip: '当前正在执行的采摘任务数量',
    },
    {
      title: '已归档任务',
      value: stats.archivedPlans,
      suffix: '个',
      icon: <CheckCircleOutlined />,
      gradient: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
      tooltip: '已完成并归档的采摘任务数量',
    },
    {
      title: '模型预测精度',
      value: Math.round(stats.avgPrecision * (stats.avgPrecision <= 1 ? 100 : 1)),
      suffix: '%',
      icon: <DatabaseOutlined />,
      gradient:
        stats.avgPrecision * (stats.avgPrecision <= 1 ? 100 : 1) > 90
          ? 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)'
          : stats.avgPrecision * (stats.avgPrecision <= 1 ? 100 : 1) > 70
          ? 'linear-gradient(135deg, #f6d365 0%, #fda085 100%)'
          : 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
      tooltip: '基于历史归档数据计算的预测精度',
    },
  ];

  return (
    <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
      {items.map((item, idx) => (
        <div key={idx} style={{ flex: '1 1 180px', minWidth: 160 }}>
          <StatItem {...item} darkMode={darkMode} />
        </div>
      ))}
    </div>
  );
};
