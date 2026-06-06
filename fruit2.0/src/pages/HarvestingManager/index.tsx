import React, { useState, useEffect } from 'react';
import { Card, Row, Col, Typography, Layout, Badge, Statistic, Tag, Spin } from 'antd';
import { Link, Outlet, useLocation } from '@umijs/max';
import {
  CheckCircleOutlined,
  TeamOutlined,
  FileTextOutlined,
  HistoryOutlined,
  ArrowRightOutlined,
  BarChartOutlined,
  CalendarOutlined,
  UserOutlined,
  EnvironmentOutlined,
  DashboardOutlined,
  ScheduleOutlined,
  AppstoreOutlined,
  AlertOutlined,
  ExclamationCircleOutlined,
  ReloadOutlined,
  CarOutlined,
  UnorderedListOutlined,
  ClockCircleOutlined,
  PlusOutlined,
  EditOutlined,
  SearchOutlined,
  WarningOutlined,
  TagOutlined,
  ApiOutlined,
} from '@ant-design/icons';
import service from '@/utils/request';

const { Title, Text, Paragraph } = Typography;
const { Content } = Layout;

const HarvestingManager: React.FC = () => {
  const location = useLocation();
  const isRootPath = location.pathname === '/harvesting-manager';
  const [hoveredCard, setHoveredCard] = useState<string | null>(null);
  const [summaryLoading, setSummaryLoading] = useState(false);
  const [summaryData, setSummaryData] = useState({
    todayPickWeight: '--',
    activeTaskCount: '--',
    pendingExceptionCount: '--',
    deviceUtilRate: '--',
  });

  useEffect(() => {
    if (!isRootPath) return;
    const fetchSummary = async () => {
      setSummaryLoading(true);
      try {
        const [taskRes, exceptionRes]: [any, any] = await Promise.all([
          service.get('/xm/task/list', { params: { pageNum: 1, pageSize: 200 } }).catch(() => ({})),
          service.get('/xm/exception/list', { params: { pageNum: 1, pageSize: 200 } }).catch(() => ({})),
        ]);
        const tasks: any[] = taskRes?.list || taskRes?.rows || [];
        const exceptions: any[] = exceptionRes?.list || exceptionRes?.rows || [];
        const activeTasks = tasks.filter((t: any) => ['进行中', '执行中'].includes(t.taskStatus || t.status));
        const pendingExceptions = exceptions.filter((e: any) => ['待处理', '未处理'].includes(e.exceptionStatus || e.status));
        const todayWeight = tasks
          .filter((t: any) => {
            const d = t.createTime || t.taskDate || '';
            return d.startsWith(new Date().toISOString().slice(0, 10));
          })
          .reduce((sum: number, t: any) => sum + Number(t.pickWeight || t.weight || 0), 0);

        setSummaryData({
          todayPickWeight: todayWeight > 0 ? todayWeight.toFixed(1) : '--',
          activeTaskCount: String(activeTasks.length),
          pendingExceptionCount: String(pendingExceptions.length),
          deviceUtilRate: '--',
        });
      } catch {
        // 静默失败，保持默认值
      } finally {
        setSummaryLoading(false);
      }
    };
    fetchSummary();
  }, [isRootPath]);

  // 导航项配置
  const navItems = [
    {
      id: 'tasks',
      title: '任务管理',
      icon: <CheckCircleOutlined style={{ fontSize: 32 }} />,
      description: '采摘任务分配与进度跟踪',
      link: '/harvesting-manager/tasks',
      gradient: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      accentColor: '#667eea',
      stats: [
        { label: '待处理', value: '12', icon: <CalendarOutlined />, trend: '+3' },
        { label: '进行中', value: '8', icon: <BarChartOutlined />, trend: '-2' },
        { label: '已完成', value: '25', icon: <CheckCircleOutlined />, trend: '+5' },
      ],
      badge: { count: 3, color: 'red' },
    },
    {
      id: 'resource-dispatch',
      title: '资源调度',
      icon: <TeamOutlined style={{ fontSize: 32 }} />,
      description: '人员、设备资源调度管理',
      link: '/harvesting-manager/resource-dispatch',
      gradient: 'linear-gradient(135deg, #11998e 0%, #38ef7d 100%)',
      accentColor: '#11998e',
      stats: [
        { label: '人员', value: '45', icon: <UserOutlined />, trend: '+2' },
        { label: '设备', value: '12', icon: <EnvironmentOutlined />, trend: '0' },
        { label: '地块', value: '8', icon: <EnvironmentOutlined />, trend: '+1' },
      ],
      badge: null,
    },
    {
      id: 'resource',
      title: '资源管理',
      icon: <EnvironmentOutlined style={{ fontSize: 32 }} />,
      description: '车辆和无人机资源管理',
      link: '/harvesting-manager/resource',
      gradient: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
      accentColor: '#f5576c',
      stats: [
        { label: '车辆', value: '8', icon: <CarOutlined />, trend: '+1' },
        { label: '无人机', value: '6', icon: <PlusOutlined />, trend: '0' },
        { label: '设备总数', value: '14', icon: <AppstoreOutlined />, trend: '+1' },
      ],
      badge: null,
    },
    {
      id: 'exception',
      title: '异常管理',
      icon: <AlertOutlined style={{ fontSize: 32 }} />,
      description: '接收和处理员工上报的异常',
      link: '/harvesting-manager/exception',
      gradient: 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
      accentColor: '#fa709a',
      stats: [
        { label: '待处理', value: '5', icon: <ExclamationCircleOutlined />, trend: '+2' },
        { label: '处理中', value: '2', icon: <ReloadOutlined />, trend: '0' },
        { label: '已解决', value: '15', icon: <CheckCircleOutlined />, trend: '+3' },
      ],
      badge: { count: 5, color: 'orange' },
    },
    {
      id: 'report',
      title: '报告管理',
      icon: <FileTextOutlined style={{ fontSize: 32 }} />,
      description: '采摘报告生成与查看',
      link: '/harvesting-manager/report',
      gradient: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
      accentColor: '#4facfe',
      stats: [
        { label: '今日', value: '5', icon: <CalendarOutlined />, trend: '+2' },
        { label: '本周', value: '28', icon: <FileTextOutlined />, trend: '+8' },
        { label: '本月', value: '120', icon: <BarChartOutlined />, trend: '+35' },
      ],
      badge: null,
    },
    {
      id: 'history',
      title: '历史记录',
      icon: <HistoryOutlined style={{ fontSize: 32 }} />,
      description: '历史采摘任务记录查询',
      link: '/harvesting-manager/history',
      gradient: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
      accentColor: '#43e97b',
      stats: [
        { label: '总任务', value: '450', icon: <TagOutlined />, trend: '+20' },
        { label: '完成率', value: '95%', icon: <WarningOutlined />, trend: '+2%' },
        { label: '平均产量', value: '1.2t', icon: <BarChartOutlined />, trend: '+0.1t' },
      ],
      badge: null,
    },
  ];

  // 顶部统计卡片数据
  const summaryStats = [
    {
      title: '今日采摘量',
      value: summaryData.todayPickWeight,
      unit: '吨',
      icon: <TagOutlined style={{ fontSize: 24 }} />,
      color: '#10b981',
      trend: '',
      trendType: 'up',
    },
    {
      title: '进行中任务',
      value: summaryData.activeTaskCount,
      unit: '个',
      icon: <ClockCircleOutlined style={{ fontSize: 24 }} />,
      color: '#3b82f6',
      trend: '',
      trendType: 'up',
    },
    {
      title: '待处理异常',
      value: summaryData.pendingExceptionCount,
      unit: '条',
      icon: <AlertOutlined style={{ fontSize: 24 }} />,
      color: '#f59e0b',
      trend: '',
      trendType: 'up',
    },
    {
      title: '设备利用率',
      value: summaryData.deviceUtilRate,
      unit: '%',
      icon: <ApiOutlined style={{ fontSize: 24 }} />,
      color: '#8b5cf6',
      trend: '',
      trendType: 'up',
    },
  ];

  if (!isRootPath) {
    return (
      <Layout style={{ minHeight: '100vh', background: '#f1f5f9' }}>
        <Content style={{ padding: '24px' }}>
          <Outlet />
        </Content>
      </Layout>
    );
  }

  return (
    <Layout style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)' }}>
      <Content style={{ padding: '32px' }}>
        {/* 页面标题 */}
        <div style={{ marginBottom: '32px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
            <DashboardOutlined style={{ fontSize: 32, color: '#667eea' }} />
            <Title level={2} style={{ margin: 0, fontWeight: 700, color: '#1e293b' }}>
              采摘管理中心
            </Title>
          </div>
          <Text style={{ fontSize: '14px', color: '#64748b' }}>
            实时监控采摘任务、资源调度与异常处理
          </Text>
        </div>

        {/* 顶部统计卡片 */}
        <Row gutter={20} style={{ marginBottom: '32px' }}>
          {summaryStats.map((stat, index) => (
            <Col span={6} key={index}>
              <Card
                style={{
                  background: 'white',
                  borderRadius: '16px',
                  border: 'none',
                  boxShadow: '0 4px 20px rgba(0, 0, 0, 0.08)',
                  transition: 'all 0.3s ease',
                  overflow: 'hidden',
                }}
                hoverable
                onMouseEnter={() => setHoveredCard(`summary-${index}`)}
                onMouseLeave={() => setHoveredCard(null)}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div>
                    <Text style={{ fontSize: '13px', color: '#94a3b8', marginBottom: '8px', display: 'block' }}>
                      {stat.title}
                    </Text>
                    <div style={{ display: 'flex', alignItems: 'baseline', gap: '4px' }}>
                      {summaryLoading ? (
                        <Spin size="small" />
                      ) : (
                        <>
                          <Text style={{ fontSize: '32px', fontWeight: 700, color: '#1e293b' }}>
                            {stat.value}
                          </Text>
                          {stat.value !== '--' && (
                            <Text style={{ fontSize: '14px', color: '#64748b' }}>{stat.unit}</Text>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                  <div
                    style={{
                      width: '64px',
                      height: '64px',
                      borderRadius: '16px',
                      background: `linear-gradient(135deg, ${stat.color}20 0%, ${stat.color}10 100%)`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: stat.color,
                      transform: hoveredCard === `summary-${index}` ? 'scale(1.1)' : 'scale(1)',
                      transition: 'transform 0.3s ease',
                    }}
                  >
                    {stat.icon}
                  </div>
                </div>
              </Card>
            </Col>
          ))}
        </Row>

        {/* 功能模块卡片 */}
        <Row gutter={20}>
          {navItems.map((item, index) => (
            <Col span={12} key={item.id}>
              <Link to={item.link}>
                <Card
                  style={{
                    background: 'white',
                    borderRadius: '20px',
                    border: 'none',
                    boxShadow: hoveredCard === item.id
                      ? '0 12px 40px rgba(0, 0, 0, 0.15)'
                      : '0 4px 20px rgba(0, 0, 0, 0.08)',
                    transition: 'all 0.35s cubic-bezier(0.4, 0, 0.2, 1)',
                    overflow: 'hidden',
                    transform: hoveredCard === item.id ? 'translateY(-4px)' : 'translateY(0)',
                    cursor: 'pointer',
                  }}
                  hoverable
                  onMouseEnter={() => setHoveredCard(item.id)}
                  onMouseLeave={() => setHoveredCard(null)}
                >
                  {/* 卡片头部 */}
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
                    <div
                      style={{
                        width: '72px',
                        height: '72px',
                        borderRadius: '20px',
                        background: item.gradient,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: 'white',
                        boxShadow: `0 8px 24px ${item.accentColor}30`,
                        transform: hoveredCard === item.id ? 'scale(1.05) rotate(2deg)' : 'scale(1) rotate(0deg)',
                        transition: 'all 0.35s cubic-bezier(0.4, 0, 0.2, 1)',
                      }}
                    >
                      {item.icon}
                    </div>
                    {item.badge && (
                      <Badge
                        count={item.badge.count}
                        color={item.badge.color}
                        style={{
                          transform: hoveredCard === item.id ? 'scale(1.1)' : 'scale(1)',
                          transition: 'transform 0.3s ease',
                        }}
                      >
                        <div style={{ width: '20px', height: '20px' }} />
                      </Badge>
                    )}
                  </div>

                  {/* 卡片内容 */}
                  <div style={{ marginBottom: '20px' }}>
                    <Title level={3} style={{ margin: 0, fontWeight: 600, color: '#1e293b', fontSize: '20px' }}>
                      {item.title}
                    </Title>
                    <Paragraph style={{ margin: '8px 0 0 0', fontSize: '14px', color: '#64748b', lineHeight: 1.5 }}>
                      {item.description}
                    </Paragraph>
                  </div>

                  {/* 统计数据 */}
                  <div style={{ display: 'flex', gap: '16px' }}>
                    {item.stats.map((stat, statIndex) => (
                      <div key={statIndex} style={{ flex: 1, textAlign: 'center', padding: '12px 8px', background: '#f8fafc', borderRadius: '12px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px', marginBottom: '4px' }}>
                          {stat.icon}
                          <Text style={{ fontSize: '11px', color: '#94a3b8' }}>{stat.label}</Text>
                        </div>
                        <Text style={{ fontSize: '18px', fontWeight: 600, color: item.accentColor }}>
                          {stat.value}
                        </Text>
                        {stat.trend && (
                          <Text
                            style={{
                              fontSize: '10px',
                              marginLeft: '4px',
                              color: stat.trend.startsWith('+') ? '#10b981' : stat.trend === '0' ? '#64748b' : '#ef4444',
                            }}
                          >
                            ({stat.trend})
                          </Text>
                        )}
                      </div>
                    ))}
                  </div>

                  {/* 箭头指示 */}
                  <div
                    style={{
                      marginTop: '20px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'flex-end',
                      gap: '8px',
                      color: item.accentColor,
                      opacity: hoveredCard === item.id ? 1 : 0.6,
                      transform: hoveredCard === item.id ? 'translateX(4px)' : 'translateX(0)',
                      transition: 'all 0.3s ease',
                    }}
                  >
                    <Text style={{ fontSize: '13px', fontWeight: 500 }}>查看详情</Text>
                    <ArrowRightOutlined style={{ fontSize: '16px' }} />
                  </div>
                </Card>
              </Link>
            </Col>
          ))}
        </Row>

        {/* 底部装饰 */}
        <div style={{ marginTop: '40px', textAlign: 'center' }}>
          <Text style={{ fontSize: '13px', color: '#94a3b8' }}>
            果蔬产销一体化系统 v2.0 | 采摘管理模块
          </Text>
        </div>
      </Content>
    </Layout>
  );
};

export default HarvestingManager;
