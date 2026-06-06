import React, { useMemo } from 'react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  LabelList,
} from 'recharts';
import { Card, Space, Typography, Progress, Tag, Alert, Row, Col, Divider, Empty } from 'antd';
import { UserOutlined, WarningOutlined, CheckCircleOutlined, ClockCircleOutlined, TrophyOutlined } from '@ant-design/icons';

const { Text } = Typography;

interface ResourceDashboardProps {
  tasks: any[];
}

const ResourceDashboard: React.FC<ResourceDashboardProps> = ({ tasks }) => {
  const resourceData = useMemo(() => {
    const managerTasks: Record<string, any[]> = {};

    tasks.forEach((task) => {
      const manager = task.manager || '未分配';
      if (!managerTasks[manager]) {
        managerTasks[manager] = [];
      }
      managerTasks[manager].push(task);
    });

    const managers = Object.keys(managerTasks).map((manager) => {
      const managerTaskList = managerTasks[manager];
      const totalTasks = managerTaskList.length;
      const pendingTasks = managerTaskList.filter((t) => (t.task_status || t.status) === '待执行').length;
      const inProgressTasks = managerTaskList.filter((t) => (t.task_status || t.status) === '执行中').length;
      const archivedTasks = managerTaskList.filter((t) => (t.task_status || t.status) === '已归档').length;

      // 动态计算最大任务容量：基于历史任务数据和团队规模
      const managerCount = Object.keys(managerTasks).length;
      const totalCapacity = Math.max(5, Math.ceil(tasks.length / managerCount) || 10); // 动态计算容量
      const load = parseFloat(Math.min(100, ((pendingTasks + inProgressTasks) / totalCapacity) * 100).toFixed(2)); // 保留两位小数

      return {
        name: manager,
        total: totalTasks,
        pending: pendingTasks,
        inProgress: inProgressTasks,
        archived: archivedTasks,
        load,
      };
    });

    return managers.sort((a, b) => b.load - a.load);
  }, [tasks]);

  const overallStats = useMemo(() => {
    const totalTasks = tasks.length;
    const pending = tasks.filter((t) => (t.task_status || t.status) === '待执行').length;
    const inProgress = tasks.filter((t) => (t.task_status || t.status) === '执行中').length;
    const archived = tasks.filter((t) => (t.task_status || t.status) === '已归档').length;

    return { totalTasks, pending, inProgress, archived };
  }, [tasks]);

  const suggestions = useMemo(() => {
    // 只选择负载最高的一个人作为过载建议
    const overloaded = resourceData.filter((r) => r.load > 80);
    const topOverloaded = overloaded.length > 0 ? [overloaded[0]] : [];
    
    // 只选择负载最低的一个人作为低负载建议
    const underloaded = resourceData.filter((r) => r.load < 30 && r.total > 0);
    const topUnderloaded = underloaded.length > 0 ? [underloaded[0]] : [];

    const suggestionsList: string[] = [];

    if (topOverloaded.length > 0) {
      suggestionsList.push(`⚠️ 建议将 ${topOverloaded.map((r) => r.name).join('、')} 的部分任务分配给其他成员`);
    }

    if (topUnderloaded.length > 0) {
      suggestionsList.push(`💪 ${topUnderloaded.map((r) => r.name).join('、')} 负载较低，可以承担更多任务`);
    }

    return suggestionsList;
  }, [resourceData]);

  const PIE_COLORS = ['#faad14', '#1890ff', '#52c41a'];

  const pieData = [
    { name: '待执行', value: overallStats.pending },
    { name: '执行中', value: overallStats.inProgress },
    { name: '已归档', value: overallStats.archived },
  ];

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
          <div style={{ marginBottom: 12, color: '#fff', fontWeight: 700, fontSize: 14, textShadow: '0 2px 4px rgba(0,0,0,0.2)' }}>{label}</div>
          {payload.map((entry: any, index: number) => (
            <Space key={index} style={{ marginBottom: 6 }}>
              <div
                style={{
                  width: 14,
                  height: 14,
                  background: entry.color,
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

  const getLoadStatus = (load: number) => {
    if (load > 80) return { status: 'exception', color: '#ff4d4f', icon: <WarningOutlined /> };
    if (load > 60) return { status: 'normal', color: '#faad14', icon: <ClockCircleOutlined /> };
    return { status: 'normal', color: '#52c41a', icon: <CheckCircleOutlined /> };
  };

  return (
    <Card
      title={
        <Space>
          <TrophyOutlined style={{ fontSize: 20 }} />
          <span style={{ fontSize: 18, fontWeight: 700, background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            资源负载仪表盘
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

      <Row gutter={[24, 24]} style={{ marginBottom: 24, alignItems: 'stretch' }}>
        <Col xs={24} lg={8}>
          <div style={{
            background: 'linear-gradient(135deg, #fdfbfb 0%, #ebedee 100%)',
            padding: 20,
            borderRadius: 16,
            boxShadow: 'inset 0 2px 10px rgba(0,0,0,0.05)',
            height: '100%',
            display: 'flex',
            flexDirection: 'column'
          }}>
            <div style={{ textAlign: 'center', marginBottom: 16, fontSize: 16, fontWeight: 700, color: '#333' }}>
              📊 总体任务分布
            </div>
            <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <defs>
                    <linearGradient id="pieColorPending" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="#ffecd2" />
                      <stop offset="100%" stopColor="#fcb69f" />
                    </linearGradient>
                    <linearGradient id="pieColorInProgress" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="#a1c4fd" />
                      <stop offset="100%" stopColor="#c2e9fb" />
                    </linearGradient>
                    <linearGradient id="pieColorArchived" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="#d4fc79" />
                      <stop offset="100%" stopColor="#96e6a1" />
                    </linearGradient>
                  </defs>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    labelPosition="inner"
                    label={({ name, percent }) => `${(percent * 100).toFixed(0)}%`}
                    outerRadius={70}
                    innerRadius={30}
                    dataKey="value"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={index === 0 ? 'url(#pieColorPending)' : index === 1 ? 'url(#pieColorInProgress)' : 'url(#pieColorArchived)'} />
                    ))}
                  </Pie>
                  <Tooltip content={customTooltip} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </Col>
        <Col xs={24} lg={16}>
          <div style={{
            background: 'linear-gradient(135deg, #fdfbfb 0%, #ebedee 100%)',
            padding: 20,
            borderRadius: 16,
            boxShadow: 'inset 0 2px 10px rgba(0,0,0,0.05)',
            height: '100%',
            display: 'flex',
            flexDirection: 'column'
          }}>
            <div style={{ textAlign: 'center', marginBottom: 16, fontSize: 16, fontWeight: 700, color: '#333' }}>
              👥 团队成员负载
            </div>
            <div style={{ flex: 1, overflowY: 'auto', paddingRight: 8 }}>
              {resourceData.map((resource, index) => {
                const loadStatus = getLoadStatus(resource.load);
                return (
                  <div key={index} style={{ marginBottom: 16, paddingBottom: 12, borderBottom: '1px solid rgba(0,0,0,0.05)' }}>
                    <Space style={{ width: '100%', alignItems: 'center' }}>
                      <Tag icon={loadStatus.icon} color={loadStatus.color} style={{ width: 100, flexShrink: 0, fontSize: 13, fontWeight: 600, textAlign: 'center' }}>
                        {resource.name}
                      </Tag>
                      <Progress
                        percent={resource.load}
                        status={loadStatus.status}
                        strokeColor={loadStatus.color}
                        style={{ flex: 1, margin: '0 16px' }}
                        strokeWidth={14}
                        showInfo={false}
                      />
                      <Space size="small" wrap style={{ flexShrink: 0, minWidth: 180 }}>
                        <Tag color="default" style={{ fontSize: 12, fontWeight: 600 }}>总计: {resource.total}</Tag>
                        <Tag color="warning" style={{ fontSize: 12, fontWeight: 600 }}>待: {resource.pending}</Tag>
                        <Tag color="processing" style={{ fontSize: 12, fontWeight: 600 }}>中: {resource.inProgress}</Tag>
                        <Tag color="success" style={{ fontSize: 12, fontWeight: 600 }}>完: {resource.archived}</Tag>
                      </Space>
                      <div style={{ flexShrink: 0, width: 80, textAlign: 'right' }}>
                        <span style={{
                          fontSize: 18,
                          fontWeight: 800,
                          color: loadStatus.color,
                          textShadow: '0 2px 8px rgba(0,0,0,0.1)'
                        }}>
                          {resource.load}%
                        </span>
                      </div>
                    </Space>
                  </div>
                );
              })}
            </div>
          </div>
        </Col>
      </Row>

      {suggestions.length > 0 && (
        <>
          <Divider />
          <Alert
            message="💡 资源分配建议"
            description={
              <ul style={{ margin: 0, paddingLeft: 20 }}>
                {suggestions.map((suggestion, index) => (
                  <li key={index} style={{ marginBottom: 6, fontSize: 14, color: '#555' }}>{suggestion}</li>
                ))}
              </ul>
            }
            type="info"
            showIcon
            style={{
              marginBottom: 24,
              borderRadius: 12,
              background: 'linear-gradient(135deg, #e0c3fc 0%, #8ec5fc 100%)',
              border: 'none',
              boxShadow: '0 4px 20px rgba(142, 197, 252, 0.3)'
            }}
          />
        </>
      )}

      <Divider />

      <div style={{
        background: 'linear-gradient(135deg, #fdfbfb 0%, #ebedee 100%)',
        padding: 20,
        borderRadius: 16,
        boxShadow: 'inset 0 2px 10px rgba(0,0,0,0.05)',
      }}>
        <div style={{ textAlign: 'center', marginBottom: 16, fontSize: 16, fontWeight: 700, color: '#333' }}>
          📈 任务状态分布
        </div>
        <ResponsiveContainer width="100%" height={320}>
          <BarChart data={resourceData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
            <defs>
              <linearGradient id="barColorPending" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#ffecd2" />
                <stop offset="100%" stopColor="#fcb69f" />
              </linearGradient>
              <linearGradient id="barColorInProgress" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#a1c4fd" />
                <stop offset="100%" stopColor="#c2e9fb" />
              </linearGradient>
              <linearGradient id="barColorArchived" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#d4fc79" />
                <stop offset="100%" stopColor="#96e6a1" />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
            <XAxis
              dataKey="name"
              tick={{ fontSize: 12, fontWeight: 500, fill: '#666' }}
              axisLine={{ stroke: '#ddd' }}
              tickLine={{ stroke: '#ddd' }}
            />
            <YAxis
              tick={{ fontSize: 12, fontWeight: 500, fill: '#666' }}
              axisLine={{ stroke: '#ddd' }}
              tickLine={{ stroke: '#ddd' }}
            />
            <Tooltip content={customTooltip} cursor={{ fill: 'rgba(102,126,234,0.05)' }} />
            <Legend
              wrapperStyle={{ paddingTop: 20, fontSize: 14, fontWeight: 600 }}
              iconType="rect"
              iconSize={12}
            />
            <Bar dataKey="pending" name="待执行" fill="url(#barColorPending)" radius={[8, 8, 0, 0]} barSize={28}>
              <LabelList dataKey="pending" position="top" fill="#666" fontSize={11} fontWeight={600} />
            </Bar>
            <Bar dataKey="inProgress" name="执行中" fill="url(#barColorInProgress)" radius={[8, 8, 0, 0]} barSize={28}>
              <LabelList dataKey="inProgress" position="top" fill="#666" fontSize={11} fontWeight={600} />
            </Bar>
            <Bar dataKey="archived" name="已归档" fill="url(#barColorArchived)" radius={[8, 8, 0, 0]} barSize={28}>
              <LabelList dataKey="archived" position="top" fill="#666" fontSize={11} fontWeight={600} />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
};

export default ResourceDashboard;
