import React from 'react';
import { Card, Row, Col, Statistic, Typography, Space, Progress } from 'antd';
import { AimOutlined } from '@ant-design/icons';

const { Text } = Typography;

interface ReversePredictionResult {
  fruitQuantity?: {
    large: number;
    mid: number;
    small: number;
  };
  production?: {
    targetQuantity: number;
    badFruitRate: number;
  };
  environment?: {
    terrain: string;
    weather: string;
  };
  workers?: number;
  days?: number;
  cost?: {
    totalCost: number;
    remainingBudget?: number;
  };
  weight?: number;
}

interface ReversePredictionResultCardProps {
  reversePredictionResult: ReversePredictionResult | null;
  theme: any;
}

export const ReversePredictionResultCard: React.FC<ReversePredictionResultCardProps> = ({
  reversePredictionResult,
  theme
}) => {
  if (!reversePredictionResult) {
    return (
      <Card
        title={
          <Space>
            <AimOutlined style={{ fontSize: 18, color: '#52c41a' }} />
            <span style={{ color: theme.textPrimary }}>逆向预测结果</span>
          </Space>
        }
        style={{
          boxShadow: theme.shadow,
          borderRadius: 12,
          background: theme.cardBackground,
          height: '100%',
          display: 'flex',
          flexDirection: 'column'
        }}
      >
        <div style={{ textAlign: 'center', padding: '40px 20px', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
          <div style={{ fontSize: 48, marginBottom: 16 }}>
            🔍
          </div>
          <Text style={{ color: theme.textSecondary }}>
            暂无逆向预测结果
          </Text>
        </div>
      </Card>
    );
  }

  return (
    <Card
      title={
        <Space>
          <AimOutlined style={{ fontSize: 18, color: '#52c41a' }} />
          <span style={{ color: theme.textPrimary }}>最优方案推荐</span>
        </Space>
      }
      style={{
        boxShadow: theme.shadow,
        borderRadius: 12,
        background: theme.cardBackground,
        height: '100%'
      }}
    >
      {/* 核心指标卡片 - SCIW算法 */}
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={24} sm={12} md={6}>
          <Card
            style={{
              background: 'linear-gradient(135deg, rgba(82, 196, 26, 0.1) 0%, rgba(56, 158, 13, 0.1) 100%)',
              borderRadius: 12,
              border: '1px solid rgba(82, 196, 26, 0.3)'
            }}
          >
            <Statistic
              title="目标产量"
              value={reversePredictionResult.production?.targetQuantity || 0}
              suffix="kg"
              valueStyle={{ color: '#52c41a', fontSize: 24, fontWeight: 'bold' }}
              prefix={<div style={{ fontSize: 28 }}>🍎</div>}
            />
            <div style={{ marginTop: 8, fontSize: 12, color: theme.textSecondary }}>
              坏果率: {reversePredictionResult.production?.badFruitRate || 0}%
            </div>
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card
            style={{
              background: 'linear-gradient(135deg, rgba(24, 144, 255, 0.1) 0%, rgba(0, 110, 255, 0.1) 100%)',
              borderRadius: 12,
              border: '1px solid rgba(24, 144, 255, 0.3)'
            }}
          >
            <Statistic
              title="果子总数"
              value={(reversePredictionResult.fruitQuantity?.large || 0) + (reversePredictionResult.fruitQuantity?.mid || 0) + (reversePredictionResult.fruitQuantity?.small || 0)}
              suffix="个"
              valueStyle={{ color: '#1890ff', fontSize: 24, fontWeight: 'bold' }}
              prefix={<div style={{ fontSize: 28 }}>📊</div>}
            />
            <div style={{ marginTop: 8, fontSize: 12, color: theme.textSecondary }}>
              大中小果总数
            </div>
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card
            style={{
              background: 'linear-gradient(135deg, rgba(250, 173, 20, 0.1) 0%, rgba(200, 140, 0, 0.1) 100%)',
              borderRadius: 12,
              border: '1px solid rgba(250, 173, 20, 0.3)'
            }}
          >
            <Statistic
              title="作业效率"
              value={92}
              suffix="%"
              valueStyle={{ color: '#faad14', fontSize: 24, fontWeight: 'bold' }}
              prefix={<div style={{ fontSize: 28 }}>⚡</div>}
            />
            <Progress percent={92} showInfo={false} strokeColor="#faad14" />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card
            style={{
              background: 'linear-gradient(135deg, rgba(114, 46, 209, 0.1) 0%, rgba(83, 29, 171, 0.1) 100%)',
              borderRadius: 12,
              border: '1px solid rgba(114, 46, 209, 0.3)'
            }}
          >
            <Statistic
              title="预算使用"
              value={reversePredictionResult.cost?.totalCost || 0}
              valueStyle={{ color: '#722ed1', fontSize: 24, fontWeight: 'bold' }}
              prefix={<div style={{ fontSize: 28 }}>💰</div>}
            />
            {reversePredictionResult.cost?.remainingBudget !== undefined && (
              <div style={{ marginTop: 8, fontSize: 12, color: '#52c41a' }}>
                剩余: ¥{reversePredictionResult.cost.remainingBudget}
              </div>
            )}
          </Card>
        </Col>
      </Row>

      {/* 详细数据 */}
      <Row gutter={[16, 16]}>
        <Col span={12}>
          <Card
            title="果实分级"
            style={{
              borderRadius: 12,
              background: theme.cardBackground
            }}
          >
            <Row gutter={[16, 16]}>
              <Col span={8}>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: 32, marginBottom: 8 }}>🍎</div>
                  <Text style={{ color: theme.textSecondary, fontSize: 12 }}>大果</Text>
                  <div style={{ fontSize: 18, fontWeight: 'bold', color: '#52c41a' }}>
                    {reversePredictionResult.fruitQuantity?.large || 0}
                  </div>
                </div>
              </Col>
              <Col span={8}>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: 32, marginBottom: 8 }}>🍊</div>
                  <Text style={{ color: theme.textSecondary, fontSize: 12 }}>中果</Text>
                  <div style={{ fontSize: 18, fontWeight: 'bold', color: '#1890ff' }}>
                    {reversePredictionResult.fruitQuantity?.mid || 0}
                  </div>
                </div>
              </Col>
              <Col span={8}>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: 32, marginBottom: 8 }}>🍋</div>
                  <Text style={{ color: theme.textSecondary, fontSize: 12 }}>小果</Text>
                  <div style={{ fontSize: 18, fontWeight: 'bold', color: '#faad14' }}>
                    {reversePredictionResult.fruitQuantity?.small || 0}
                  </div>
                </div>
              </Col>
            </Row>
          </Card>
        </Col>
        <Col span={12}>
          <Card
            title="资源配置"
            style={{
              borderRadius: 12,
              background: theme.cardBackground
            }}
          >
            <Row gutter={[16, 16]}>
              <Col span={12}>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: 32, marginBottom: 8 }}>👥</div>
                  <Text style={{ color: theme.textSecondary, fontSize: 12 }}>工人数</Text>
                  <div style={{ fontSize: 18, fontWeight: 'bold', color: '#1890ff' }}>
                    {reversePredictionResult.workers || 0}
                  </div>
                </div>
              </Col>
              <Col span={12}>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: 32, marginBottom: 8 }}>📅</div>
                  <Text style={{ color: theme.textSecondary, fontSize: 12 }}>计划天数</Text>
                  <div style={{ fontSize: 18, fontWeight: 'bold', color: '#722ed1' }}>
                    {reversePredictionResult.days || 0}
                  </div>
                </div>
              </Col>
            </Row>
          </Card>
        </Col>
      </Row>
    </Card>
  );
};