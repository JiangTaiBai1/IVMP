import React from 'react';
import { Card, Row, Col, Typography} from 'antd';
import { Link, Outlet, useLocation } from 'umi';
import {
  DashboardOutlined,
  TransactionOutlined,
  FileTextOutlined,
  TeamOutlined,
  WalletOutlined,
  ArrowRightOutlined,
  BarChartOutlined,
  PieChartOutlined,
} from '@ant-design/icons';

const { Title, Text, Paragraph } = Typography;

const FinanceManagement: React.FC = () => {
  const location = useLocation();
  const isRootPath = location.pathname === '/finance';

  // 导航项配置
  const navItems = [
    {
      id: 'dashboard',
      title: '财务概览',
      icon: <DashboardOutlined style={{ fontSize: 32, color: '#1890ff' }} />,
      description: '实时财务数据统计与分析',
      link: '/finance/dashboard',
      color: '#e6f7ff',
      borderColor: '#91d5ff',
    },
    {
      id: 'records',
      title: '收支记录',
      icon: <TransactionOutlined style={{ fontSize: 32, color: '#52c41a' }} />,
      description: '录入非自动归集支出及线下收入',
      link: '/finance/records',
      color: '#f6ffed',
      borderColor: '#b7eb8f',
    },
    {
      id: 'reports',
      title: '财务报表',
      icon: <FileTextOutlined style={{ fontSize: 32, color: '#faad14' }} />,
      description: '生成收支明细表、利润表、环节成本分析表',
      link: '/finance/reports',
      color: '#fffbe6',
      borderColor: '#ffe58f',
    },
    {
      id: 'salary',
      title: '工资管理',
      icon: <TeamOutlined style={{ fontSize: 32, color: '#722ed1' }} />,
      description: '工资核对与驳回、工资明细报表',
      link: '/finance/salary',
      color: '#f9f0ff',
      borderColor: '#d3adf7',
    },
    {
      id: 'partner-settlement',
      title: '合作方结算',
      icon: <WalletOutlined style={{ fontSize: 32, color: '#13c2c2' }} />,
      description: '合作方结算管理与对账',
      link: '/finance/partner-settlement',
      color: '#e6fffb',
      borderColor: '#87e8de',
    },
    {
      id: 'profitAnalysis',
      title: '盈亏分析',
      icon: <BarChartOutlined style={{ fontSize: 32, color: '#eb2f96' }} />,
      description: '全面分析企业收入、支出和利润情况',
      link: '/finance/profitAnalysis',
      color: '#fff0f6',
      borderColor: '#ffadd2',
    },
    {
      id: 'simpleProfitAnalysis',
      title: '简易盈亏分析',
      icon: <PieChartOutlined style={{ fontSize: 32, color: '#fa8c16' }} />,
      description: '基于收支台账数据，无需接口的纯前端盈亏分析',
      link: '/finance/simple-profit-analysis',
      color: '#fff7e6',
      borderColor: '#ffd591',
    },
  ];

  return (
    <div style={{ 
      padding: '24px',
      background: 'linear-gradient(135deg, #f5f7fa 0%, #e4edf5 100%)',
      minHeight: '100vh',
    }}>
      {/* 页面标题 */}
      {/* <Card 
        style={{ 
          marginBottom: 24, 
          borderRadius: 16,
          boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
          border: 'none',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center' }}>
          <WalletOutlined style={{ fontSize: 32, color: '#1890ff', marginRight: 16 }} />
          <div>
            <Title level={2} style={{ margin: 0, color: '#2c3e50' }}>
              财务管理
            </Title>
            <Paragraph type="secondary" style={{ margin: '8px 0 0 0' }}>
              企业财务数据管理与分析平台
            </Paragraph>
          </div>
        </div>
      </Card> */}

      {/* 导航卡片 - 只在根路径显示 */}
      {isRootPath && (
        <Row gutter={[24, 24]}>
          {navItems.map((item) => (
            <Col key={item.id} xs={24} sm={12} lg={6}>
              <Link to={item.link} style={{ textDecoration: 'none' }}>
                <Card 
                  style={{ 
                    borderRadius: 12, 
                    boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
                    border: `2px solid ${item.borderColor}`,
                    background: item.color,
                    transition: 'all 0.3s ease',
                    cursor: 'pointer',
                  }}
                  hoverable
                  bodyStyle={{ padding: '24px' }}
                >
                  <div style={{ 
                    width: 64, 
                    height: 64, 
                    borderRadius: 12, 
                    background: '#ffffff', 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'center',
                    marginBottom: 16,
                    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                  }}>
                    {item.icon}
                  </div>
                  <Title level={4} style={{ margin: 0, marginBottom: 8, color: '#2c3e50' }}>
                    {item.title}
                  </Title>
                  <Text type="secondary" style={{ marginBottom: 16, display: 'block' }}>
                    {item.description}
                  </Text>
                  <div style={{ display: 'flex', alignItems: 'center', color: '#1890ff' }}>
                    <Text strong>查看详情</Text>
                    <ArrowRightOutlined style={{ marginLeft: 4 }} />
                  </div>
                </Card>
              </Link>
            </Col>
          ))}
        </Row>
      )}

      {/* 子路由内容 */}
      <Outlet />
    </div>
  );
};

export default FinanceManagement;