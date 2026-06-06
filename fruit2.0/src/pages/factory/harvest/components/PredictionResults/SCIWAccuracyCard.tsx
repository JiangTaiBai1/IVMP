import React from 'react';
import { Card, Row, Col, Statistic, Typography, Space, Tag, Progress, Divider } from 'antd';
import { AimOutlined, AlertOutlined, RiseOutlined, FallOutlined, MinusOutlined, HistoryOutlined, CheckCircleOutlined, CloseCircleOutlined } from '@ant-design/icons';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, AreaChart } from 'recharts';
import { SCIWAccuracyStats, AccuracyRecord } from '../hooks/useSCIWAccuracy';

const { Text } = Typography;

interface SCIWAccuracyCardProps {
  accuracyStats: SCIWAccuracyStats;
  accuracyHistory: Array<{ timestamp: number; accuracy: number; driftDetected?: boolean }>;
  visible?: boolean;
  theme: any;
}

export const SCIWAccuracyCard: React.FC<SCIWAccuracyCardProps> = ({
  accuracyStats,
  accuracyHistory,
  visible = true,
  theme
}) => {
  if (!visible) return null;

  const getTrendIcon = (trend: 'up' | 'down' | 'stable') => {
    switch (trend) {
      case 'up': return <RiseOutlined style={{ color: '#52c41a' }} />;
      case 'down': return <FallOutlined style={{ color: '#ff4d4f' }} />;
      default: return <MinusOutlined style={{ color: '#faad14' }} />;
    }
  };

  const getTrendText = (trend: 'up' | 'down' | 'stable') => {
    switch (trend) {
      case 'up': return '上升中';
      case 'down': return '下降中';
      default: return '稳定';
    }
  };

  const getAccuracyColor = (accuracy: number) => {
    if (accuracy >= 0.9) return '#52c41a';
    if (accuracy >= 0.7) return '#faad14';
    return '#ff4d4f';
  };

  const chartData = accuracyHistory.slice(-20).map((record, index) => ({
    index,
    accuracy: record.accuracy * 100,
    timestamp: new Date(record.timestamp).toLocaleTimeString()
  }));

  return (
    <Card
      title={
        <Space>
          <AimOutlined style={{ fontSize: 18, color: '#722ed1' }} />
          <span style={{ color: theme.textPrimary }}>SCIW模型准确率监控</span>
          <Tag color={accuracyStats.driftCount > 0 ? 'orange' : 'green'}>
            {accuracyStats.driftCount > 0 ? `检测到${accuracyStats.driftCount}次漂移` : '运行稳定'}
          </Tag>
        </Space>
      }
      style={{
        boxShadow: theme.shadow,
        borderRadius: 12,
        background: theme.cardBackground,
        marginBottom: 24
      }}
    >
      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} md={6}>
          <Card
            style={{
              background: 'linear-gradient(135deg, rgba(114, 46, 209, 0.1) 0%, rgba(83, 29, 171, 0.1) 100%)',
              borderRadius: 12,
              border: '1px solid rgba(114, 46, 209, 0.3)'
            }}
          >
            <Statistic
              title="当前准确率"
              value={accuracyStats.currentAccuracy * 100}
              precision={1}
              suffix="%"
              valueStyle={{ color: getAccuracyColor(accuracyStats.currentAccuracy), fontSize: 28, fontWeight: 'bold' }}
              prefix={getTrendIcon(accuracyStats.accuracyTrend)}
            />
            <div style={{ marginTop: 8, display: 'flex', alignItems: 'center', gap: 8 }}>
              {getTrendIcon(accuracyStats.accuracyTrend)}
              <Text style={{ fontSize: 12, color: theme.textSecondary }}>
                趋势: {getTrendText(accuracyStats.accuracyTrend)}
              </Text>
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
              title="平均准确率"
              value={accuracyStats.averageAccuracy * 100}
              precision={1}
              suffix="%"
              valueStyle={{ color: '#1890ff', fontSize: 24, fontWeight: 'bold' }}
              prefix={<HistoryOutlined />}
            />
            <Text style={{ fontSize: 12, color: theme.textSecondary, marginTop: 8, display: 'block' }}>
              基于{accuracyStats.totalPredictions}次预测
            </Text>
          </Card>
        </Col>

        <Col xs={24} sm={12} md={6}>
          <Card
            style={{
              background: 'linear-gradient(135deg, rgba(82, 196, 26, 0.1) 0%, rgba(56, 158, 13, 0.1) 100%)',
              borderRadius: 12,
              border: '1px solid rgba(82, 196, 26, 0.3)'
            }}
          >
            <Statistic
              title="正确预测"
              value={accuracyStats.totalCorrect}
              valueStyle={{ color: '#52c41a', fontSize: 24, fontWeight: 'bold' }}
              prefix={<CheckCircleOutlined />}
            />
            <div style={{ marginTop: 8 }}>
              <Text style={{ fontSize: 12, color: theme.textSecondary }}>
                错误: {accuracyStats.totalErrors} 次
              </Text>
            </div>
          </Card>
        </Col>

        <Col xs={24} sm={12} md={6}>
          <Card
            style={{
              background: accuracyStats.driftCount > 0
                ? 'linear-gradient(135deg, rgba(250, 173, 20, 0.1) 0%, rgba(250, 173, 20, 0.1) 100%)'
                : 'linear-gradient(135deg, rgba(82, 196, 26, 0.1) 0%, rgba(56, 158, 13, 0.1) 100%)',
              borderRadius: 12,
              border: accuracyStats.driftCount > 0
                ? '1px solid rgba(250, 173, 20, 0.3)'
                : '1px solid rgba(82, 196, 26, 0.3)'
            }}
          >
            <Statistic
              title="概念漂移"
              value={accuracyStats.driftCount}
              valueStyle={{ color: accuracyStats.driftCount > 0 ? '#faad14' : '#52c41a', fontSize: 24, fontWeight: 'bold' }}
              prefix={<AlertOutlined />}
            />
            <Text style={{ fontSize: 12, color: theme.textSecondary, marginTop: 8, display: 'block' }}>
              {accuracyStats.driftCount === 0 ? '模型稳定运行中' : '检测到数据分布变化'}
            </Text>
          </Card>
        </Col>
      </Row>

      <Divider style={{ margin: '20px 0' }} />

      <Row gutter={[16, 16]}>
        <Col span={24}>
          <Text strong style={{ color: theme.textPrimary, marginBottom: 16, display: 'block' }}>
            准确率历史趋势
          </Text>
          {chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={chartData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorAccuracy" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#722ed1" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#722ed1" stopOpacity={0.1}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={theme.borderColor || '#f0f0f0'} />
                <XAxis
                  dataKey="timestamp"
                  tick={{ fontSize: 10, fill: theme.textSecondary }}
                  interval="preserveStartEnd"
                />
                <YAxis
                  domain={[0, 100]}
                  tick={{ fontSize: 10, fill: theme.textSecondary }}
                  tickFormatter={(value) => `${value}%`}
                />
                <Tooltip
                  formatter={(value: any) => [`${value.toFixed(1)}%`, '准确率']}
                  labelFormatter={(label) => `时间: ${label}`}
                  contentStyle={{
                    backgroundColor: theme.cardBackground,
                    border: `1px solid ${theme.borderColor || '#f0f0f0'}`,
                    borderRadius: 8
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="accuracy"
                  stroke="#722ed1"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#colorAccuracy)"
                />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div style={{ textAlign: 'center', padding: 40, color: theme.textSecondary }}>
              暂无历史数据，继续进行预测以积累数据
            </div>
          )}
        </Col>
      </Row>

      <Divider style={{ margin: '20px 0' }} />

      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12}>
          <Card
            title="预测样本统计"
            style={{ borderRadius: 12 }}
            size="small"
          >
            <Row gutter={[16, 16]}>
              <Col span={12}>
                <Statistic
                  title="总预测次数"
                  value={accuracyStats.totalPredictions}
                  valueStyle={{ fontSize: 20 }}
                />
              </Col>
              <Col span={12}>
                <Statistic
                  title="正确次数"
                  value={accuracyStats.totalCorrect}
                  valueStyle={{ color: '#52c41a', fontSize: 20 }}
                />
              </Col>
            </Row>
            <Progress
              percent={accuracyStats.totalPredictions > 0
                ? (accuracyStats.totalCorrect / accuracyStats.totalPredictions * 100)
                : 0}
              strokeColor="#722ed1"
              trailColor={theme.borderColor || '#f0f0f0'}
              style={{ marginTop: 16 }}
            />
          </Card>
        </Col>

        <Col xs={24} sm={12}>
          <Card
            title="模型健康状态"
            style={{ borderRadius: 12 }}
            size="small"
          >
            <Space direction="vertical" style={{ width: '100%' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Text>模型准确率</Text>
                <Tag color={accuracyStats.currentAccuracy >= 0.9 ? 'green' : accuracyStats.currentAccuracy >= 0.7 ? 'orange' : 'red'}>
                  {accuracyStats.currentAccuracy >= 0.9 ? '优秀' : accuracyStats.currentAccuracy >= 0.7 ? '良好' : '需改进'}
                </Tag>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Text>漂移状态</Text>
                <Tag color={accuracyStats.driftCount === 0 ? 'green' : 'orange'}>
                  {accuracyStats.driftCount === 0 ? '稳定' : `${accuracyStats.driftCount}次漂移`}
                </Tag>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Text>数据样本</Text>
                <Tag color="blue">
                  {accuracyStats.totalPredictions < 10 ? '数据不足' :
                   accuracyStats.totalPredictions < 50 ? '数据较少' : '数据充足'}
                </Tag>
              </div>
            </Space>
          </Card>
        </Col>
      </Row>
    </Card>
  );
};

export default SCIWAccuracyCard;