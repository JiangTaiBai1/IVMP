import React from 'react';
import {
  Card,
  Button,
  Row,
  Col,
  Statistic,
  message,
} from 'antd';
import { CloseOutlined, UndoOutlined } from '@ant-design/icons';

interface MonitoringCardProps {
  visible: boolean;
  parameterImpact: string;
  parameterSuggestion: string;
  accuracyChange: number;
  driftDetectionChange: number;
  speedChange: number;
  modelParameters: any;
  originalParameters: any;
  onClose: () => void;
  onReset: () => void;
}

export const MonitoringCard: React.FC<MonitoringCardProps> = ({
  visible,
  parameterImpact,
  parameterSuggestion,
  accuracyChange,
  driftDetectionChange,
  speedChange,
  modelParameters,
  originalParameters,
  onClose,
  onReset,
}) => {
  if (!visible) return null;

  return (
    <Card
      title={
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span>📊 模型效果监控</span>
          <Button
            type="text"
            icon={<CloseOutlined />}
            onClick={onClose}
          />
        </div>
      }
      style={{
        position: 'fixed',
        bottom: 80,
        right: 24,
        width: 400,
        zIndex: 1000,
        boxShadow: '0 4px 16px rgba(0, 0, 0, 0.12)'
      }}
    >
      <div style={{ marginBottom: 16 }}>
        <h4 style={{ marginBottom: 12, color: '#333' }}>参数调整影响</h4>
        <p style={{ fontSize: 14, marginBottom: 8 }}>{parameterImpact}</p>
        <p style={{ fontSize: 12, color: '#666' }}>{parameterSuggestion}</p>
      </div>

      <div style={{ marginBottom: 16 }}>
        <h4 style={{ marginBottom: 12, color: '#333' }}>性能变化</h4>
        <Row gutter={12}>
          <Col span={8}>
            <Statistic
              title="准确率变化"
              value={accuracyChange}
              precision={1}
              suffix="%"
              valueStyle={{
                color: accuracyChange > 0 ? '#52c41a' : accuracyChange < 0 ? '#ff4d4f' : '#1890ff'
              }}
            />
          </Col>
          <Col span={8}>
            <Statistic
              title="漂移检测"
              value={driftDetectionChange}
              suffix={driftDetectionChange > 0 ? '提升' : driftDetectionChange < 0 ? '下降' : '不变'}
              valueStyle={{
                color: driftDetectionChange > 0 ? '#52c41a' : driftDetectionChange < 0 ? '#ff4d4f' : '#1890ff'
              }}
            />
          </Col>
          <Col span={8}>
            <Statistic
              title="速度变化"
              value={speedChange}
              precision={1}
              suffix="%"
              valueStyle={{
                color: speedChange > 0 ? '#52c41a' : speedChange < 0 ? '#ff4d4f' : '#1890ff'
              }}
            />
          </Col>
        </Row>
      </div>

      <div style={{ marginBottom: 16 }}>
        <h4 style={{ marginBottom: 12, color: '#333' }}>监控建议</h4>
        <div style={{ padding: 12, background: '#f6f8fa', borderRadius: 6, fontSize: 12 }}>
          <p>• 观察模型在接下来的5个任务中的表现</p>
          <p>• 如准确率下降超过5%，建议恢复默认参数</p>
          <p>• 定期检查概念漂移检测的准确性</p>
          <p>• 记录参数调整历史，便于回溯分析</p>
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
        <Button
          type="primary"
          icon={<UndoOutlined />}
          onClick={onReset}
        >
          一键恢复
        </Button>
        <Button
          onClick={onClose}
        >
          关闭监控
        </Button>
      </div>
    </Card>
  );
};
