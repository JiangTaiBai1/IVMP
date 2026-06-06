import React from 'react';
import { Button, Card, Row, Col, Typography, Space, Divider } from 'antd';
import { BarChartOutlined, LineChartOutlined, SettingOutlined, ArrowRightOutlined } from '@ant-design/icons';
import { Link } from 'umi';

const { Title, Paragraph, Text } = Typography;

const IndexPage: React.FC = () => {
  return (
    <div style={{ padding: '40px 20px', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', minHeight: '100vh' }}>
      {/* 顶部标题区域 */}
      <div style={{ textAlign: 'center', marginBottom: 60, color: '#fff' }}>
        <Title level={1} style={{ color: '#fff', marginBottom: 8 }}>
          🌾 采摘预测系统
        </Title>
        <Paragraph style={{ color: 'rgba(255,255,255,0.8)', fontSize: 16 }}>
          基于增量加权的概念漂移数据流分类算法，为您提供精准的采摘预测服务
        </Paragraph>
      </div>

      {/* 功能卡片 */}
      <Row gutter={[24, 24]} style={{ marginBottom: 60, maxWidth: 1200, margin: '0 auto 60px' }}>
        <Col xs={24} sm={12} lg={8}>
          <Card
            style={{
              borderRadius: '12px',
              border: 'none',
              boxShadow: '0 8px 24px rgba(0,0,0,0.12)',
              height: '100%',
              transition: 'all 0.3s ease',
              cursor: 'pointer',
              background: '#fff'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-8px)';
              e.currentTarget.style.boxShadow = '0 12px 32px rgba(0,0,0,0.15)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = '0 8px 24px rgba(0,0,0,0.12)';
            }}
          >
            <div style={{ textAlign: 'center', padding: '30px 20px' }}>
              <div style={{ fontSize: 56, marginBottom: 16 }}>📊</div>
              <Title level={4} style={{ marginBottom: 12 }}>预测管理</Title>
              <Paragraph style={{ color: '#666', marginBottom: 24 }}>
                创建和管理预测任务，支持多种预测模式
              </Paragraph>
              <Link to="/prediction">
                <Button
                  type="primary"
                  size="large"
                  style={{ borderRadius: '8px', height: 40 }}
                  icon={<ArrowRightOutlined />}
                >
                  进入预测
                </Button>
              </Link>
            </div>
          </Card>
        </Col>

        <Col xs={24} sm={12} lg={8}>
          <Card
            style={{
              borderRadius: '12px',
              border: 'none',
              boxShadow: '0 8px 24px rgba(0,0,0,0.12)',
              height: '100%',
              transition: 'all 0.3s ease',
              cursor: 'pointer',
              background: '#fff'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-8px)';
              e.currentTarget.style.boxShadow = '0 12px 32px rgba(0,0,0,0.15)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = '0 8px 24px rgba(0,0,0,0.12)';
            }}
          >
            <div style={{ textAlign: 'center', padding: '30px 20px' }}>
              <div style={{ fontSize: 56, marginBottom: 16 }}>🤖</div>
              <Title level={4} style={{ marginBottom: 12 }}>模型管理</Title>
              <Paragraph style={{ color: '#666', marginBottom: 24 }}>
                训练和管理预测模型，提高预测准确性
              </Paragraph>
              <Link to="/model">
                <Button
                  type="primary"
                  size="large"
                  style={{ borderRadius: '8px', height: 40 }}
                  icon={<ArrowRightOutlined />}
                >
                  进入模型
                </Button>
              </Link>
            </div>
          </Card>
        </Col>

        <Col xs={24} sm={12} lg={8}>
          <Card
            style={{
              borderRadius: '12px',
              border: 'none',
              boxShadow: '0 8px 24px rgba(0,0,0,0.12)',
              height: '100%',
              transition: 'all 0.3s ease',
              cursor: 'pointer',
              background: '#fff'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-8px)';
              e.currentTarget.style.boxShadow = '0 12px 32px rgba(0,0,0,0.15)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = '0 8px 24px rgba(0,0,0,0.12)';
            }}
          >
            <div style={{ textAlign: 'center', padding: '30px 20px' }}>
              <div style={{ fontSize: 56, marginBottom: 16 }}>📋</div>
              <Title level={4} style={{ marginBottom: 12 }}>反馈复盘</Title>
              <Paragraph style={{ color: '#666', marginBottom: 24 }}>
                查看预测 vs 实际对比，分析误差，追踪模型提升
              </Paragraph>
              <Link to="/review">
                <Button
                  type="primary"
                  size="large"
                  style={{ borderRadius: '8px', height: 40, background: '#52c41a', borderColor: '#52c41a' }}
                  icon={<ArrowRightOutlined />}
                >
                  查看复盘
                </Button>
              </Link>
            </div>
          </Card>
        </Col>
      </Row>

      {/* 预测模式说明 */}
      <div style={{ maxWidth: 1200, margin: '0 auto', background: '#fff', borderRadius: '12px', padding: '40px', boxShadow: '0 8px 24px rgba(0,0,0,0.12)' }}>
        <Title level={3} style={{ textAlign: 'center', marginBottom: 40 }}>
          📋 预测模式说明
        </Title>
        <Row gutter={[24, 24]}>
          <Col xs={24} sm={12} lg={8}>
            <Card style={{ borderRadius: '8px', border: '2px solid #e6f7ff', background: '#f0f5ff' }}>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 40, marginBottom: 12 }}>🎯</div>
                <Title level={5}>目标产量模式</Title>
                <Paragraph style={{ color: '#666' }}>
                  根据目标产量，预测实际采摘量、所需人数和成本
                </Paragraph>
              </div>
            </Card>
          </Col>
          <Col xs={24} sm={12} lg={8}>
            <Card style={{ borderRadius: '8px', border: '2px solid #f6ffed', background: '#f6ffed' }}>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 40, marginBottom: 12 }}>💰</div>
                <Title level={5}>预算模式</Title>
                <Paragraph style={{ color: '#666' }}>
                  根据预算，预测可采摘的产量、所需人数
                </Paragraph>
              </div>
            </Card>
          </Col>
          <Col xs={24} sm={12} lg={8}>
            <Card style={{ borderRadius: '8px', border: '2px solid #fff7e6', background: '#fffbe6' }}>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 40, marginBottom: 12 }}>📦</div>
                <Title level={5}>规格需求模式</Title>
                <Paragraph style={{ color: '#666' }}>
                  根据脐橙各大小规格需求，预测实际采摘量、所需人数和成本
                </Paragraph>
              </div>
            </Card>
          </Col>
        </Row>
      </div>
    </div>
  );
};

export default IndexPage;
