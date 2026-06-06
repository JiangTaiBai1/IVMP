import React from 'react';
import { Card, Statistic, Row, Col, Divider, Button, Space, Typography } from 'antd';
const { Text } = Typography;
import { MonitorOutlined, CloseOutlined, UndoOutlined, CheckCircleOutlined } from '@ant-design/icons';

interface EffectMonitoringCardProps {
  visible: boolean;
  accuracyChange: number;
  driftDetectionChange: number;
  speedChange: number;
  parameterImpact: string;
  parameterSuggestion: string;
  theme: any;
  onClose: () => void;
  onResetParameters: () => void;
  onConfirmChanges: () => void;
  style?: React.CSSProperties;
}

export const EffectMonitoringCard: React.FC<EffectMonitoringCardProps> = ({
  visible,
  accuracyChange,
  driftDetectionChange,
  speedChange,
  parameterImpact,
  parameterSuggestion,
  theme,
  onClose,
  onResetParameters,
  onConfirmChanges,
  style
}) => {
  if (!visible) return null;

  return (
    <Card
      title={
        <Space>
          <MonitorOutlined style={{ fontSize: 18, color: '#1890ff' }} />
          <span style={{ color: theme.textPrimary }}>参数效果监控</span>
          <Button
            type="text"
            icon={<CloseOutlined />}
            onClick={onClose}
          />
        </Space>
      }
      style={{
        boxShadow: '0 4px 20px rgba(24, 144, 255, 0.2)',
        borderRadius: 12,
        background: theme.cardBackground,
        border: '1px solid #e6f7ff',
        ...style
      }}
    >
      <Row gutter={16}>
        <Col span={8}>
          <Statistic
            title="准确率变化"
            value={((accuracyChange || 0) > 0 ? '+' : '') + (accuracyChange || 0).toFixed(2)}
            suffix="%"
            valueStyle={{ color: (accuracyChange || 0) >= 0 ? '#52c41a' : '#ff4d4f' }}
          />
        </Col>
        <Col span={8}>
          <Statistic
            title="漂移检测"
            value={driftDetectionChange || 0}
            suffix="次"
            valueStyle={{ color: (driftDetectionChange || 0) === 0 ? '#52c41a' : '#faad14' }}
          />
        </Col>
        <Col span={8}>
          <Statistic
            title="预测速度"
            value={((speedChange || 0) > 0 ? '+' : '') + (speedChange || 0).toFixed(2)}
            suffix="ms"
            valueStyle={{ color: (speedChange || 0) <= 0 ? '#52c41a' : '#faad14' }}
          />
        </Col>
      </Row>

      <Divider style={{ margin: '20px 0' }} />

      <div style={{ marginBottom: 16 }}>
        <Text strong style={{ color: theme.textPrimary }}>参数修改影响分析：</Text>
        <div style={{ marginTop: 8, lineHeight: '1.6' }}>
          <p>• {parameterImpact}</p>
          <p>• 建议：{parameterSuggestion}</p>
        </div>
      </div>

      <Row gutter={16} style={{ marginTop: 16 }}>
        <Col span={12}>
          <Button
            type="default"
            block
            icon={<UndoOutlined />}
            onClick={onResetParameters}
          >
            恢复默认参数
          </Button>
        </Col>
        <Col span={12}>
          <Button
            type="primary"
            block
            icon={<CheckCircleOutlined />}
            onClick={onConfirmChanges}
          >
            确认修改
          </Button>
        </Col>
      </Row>
    </Card>
  );
};