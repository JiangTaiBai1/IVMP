import React from 'react';
import { Card, Statistic, Row, Col, Divider, Button, Form, Slider, Alert, Space } from 'antd';
import { BarChartOutlined, CheckOutlined, BookOutlined, UndoOutlined } from '@ant-design/icons';

interface ModelParameters {
  learningRate: number;
  confidence: number;
  driftThreshold: number;
  windowSize: number;
  maxEnsembleSize: number;
  minEnsembleSize: number;
}

interface ModelPerformanceMonitorProps {
  driftCounter: number;
  modelParameters: ModelParameters;
  originalParameters: ModelParameters;
  applyingParameters: boolean;
  theme: any;
  onParameterChange: (key: keyof ModelParameters, value: number) => void;
  onParameterAfterChange: (key: keyof ModelParameters, value: number) => void;
  onApplyParameters: () => void;
  onResetParameters: () => void;
  onOpenLearningCenter: () => void;
}

export const ModelPerformanceMonitor: React.FC<ModelPerformanceMonitorProps> = ({
  driftCounter,
  modelParameters,
  originalParameters,
  applyingParameters,
  theme,
  onParameterChange,
  onParameterAfterChange,
  onApplyParameters,
  onResetParameters,
  onOpenLearningCenter
}) => {
  return (
    <Card
      title={
        <Space>
          <BarChartOutlined style={{ fontSize: 18, color: '#1890ff' }} />
          <span style={{ color: theme.textPrimary }}>机器学习模型性能</span>
        </Space>
      }
      style={{
        boxShadow: theme.shadow,
        borderRadius: 12,
        background: theme.cardBackground,
        transition: 'all 0.3s cubic-bezier(0.4, 0, 0, 1)'
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 20 }}>
        <div style={{ flex: 1, textAlign: 'center', padding: '0 8px' }}>
          <Statistic
            title="概念漂移检测"
            value={driftCounter}
            suffix="次"
            valueStyle={{ color: '#1890ff' }}
          />
        </div>
        <div style={{ flex: 1, textAlign: 'center', padding: '0 8px' }}>
          <Statistic
            title="集成权重"
            value={5}
            suffix="个"
            valueStyle={{ color: '#faad14' }}
          />
        </div>
        <div style={{ flex: 1, textAlign: 'center', padding: '0 8px' }}>
          <Statistic
            title="预测速度"
            value={12}
            suffix="ms"
            valueStyle={{ color: '#722ed1' }}
          />
        </div>
      </div>

      {/* 参数配置界面 */}
      <Divider style={{ margin: '20px 0' }}>
        <span style={{ color: theme.textPrimary }}>模型参数配置</span>
      </Divider>

      {/* 学习中心按钮 */}
      <div style={{ marginBottom: 24, textAlign: 'center' }}>
        <Button
          type="primary"
          icon={<BookOutlined />}
          onClick={onOpenLearningCenter}
          style={{ marginRight: 8 }}
        >
          📋 学习中心
        </Button>
        <Button
          type="default"
          icon={<UndoOutlined />}
          onClick={onResetParameters}
        >
          恢复默认参数
        </Button>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div>
          <Form.Item label="学习率 (β)" name="learningRate">
            <Slider
              min={0.5}
              max={0.99}
              step={0.01}
              defaultValue={0.9}
              tooltip={{
                formatter: (value) => `当前值: ${value}`,
                overlayStyle: { backgroundColor: '#1890ff', color: '#fff' }
              }}
              onChange={(value) => onParameterChange('learningRate', value)}
              onAfterChange={(value) => onParameterAfterChange('learningRate', value)}
              style={{
                marginBottom: 8
              }}
            />
            <div style={{ fontSize: 12, color: '#666', textAlign: 'center' }}>
              当前值: {modelParameters.learningRate} (默认: 0.9)
            </div>
            {Math.abs((modelParameters.learningRate - originalParameters.learningRate) / originalParameters.learningRate) > 0.2 && (
              <Alert
                message="调整幅度超过20%"
                description="建议小幅度调整以避免性能波动"
                type="warning"
                showIcon
                size="small"
              />
            )}
          </Form.Item>
        </div>
        <div>
          <Form.Item label="置信度 (δ)" name="confidence">
            <Slider
              min={0.01}
              max={0.5}
              step={0.01}
              defaultValue={0.1}
              tooltip={{
                formatter: (value) => `当前值: ${value}`,
                overlayStyle: { backgroundColor: '#1890ff', color: '#fff' }
              }}
              onChange={(value) => onParameterChange('confidence', value)}
              onAfterChange={(value) => onParameterAfterChange('confidence', value)}
              style={{
                marginBottom: 8
              }}
            />
            <div style={{ fontSize: 12, color: '#666', textAlign: 'center' }}>
              当前值: {modelParameters.confidence} (默认: 0.1)
            </div>
            {Math.abs((modelParameters.confidence - originalParameters.confidence) / originalParameters.confidence) > 0.2 && (
              <Alert
                message="调整幅度超过20%"
                description="建议小幅度调整以避免性能波动"
                type="warning"
                showIcon
                size="small"
              />
            )}
          </Form.Item>
        </div>
        <div>
          <Form.Item label="漂移阈值 (τ)" name="driftThreshold">
            <Slider
              min={0.01}
              max={0.3}
              step={0.01}
              defaultValue={0.05}
              tooltip={{
                formatter: (value) => `当前值: ${value}`,
                overlayStyle: { backgroundColor: '#1890ff', color: '#fff' }
              }}
              onChange={(value) => onParameterChange('driftThreshold', value)}
              onAfterChange={(value) => onParameterAfterChange('driftThreshold', value)}
              style={{
                marginBottom: 8
              }}
            />
            <div style={{ fontSize: 12, color: '#666', textAlign: 'center' }}>
              当前值: {modelParameters.driftThreshold} (默认: 0.05)
            </div>
            {Math.abs((modelParameters.driftThreshold - originalParameters.driftThreshold) / originalParameters.driftThreshold) > 0.2 && (
              <Alert
                message="调整幅度超过20%"
                description="建议小幅度调整以避免性能波动"
                type="warning"
                showIcon
                size="small"
              />
            )}
          </Form.Item>
        </div>
        <div>
          <Form.Item label="窗口大小 (π)" name="windowSize">
            <Slider
              min={50}
              max={200}
              step={10}
              defaultValue={100}
              tooltip={{
                formatter: (value) => `当前值: ${value}`,
                overlayStyle: { backgroundColor: '#1890ff', color: '#fff' }
              }}
              onChange={(value) => onParameterChange('windowSize', value)}
              onAfterChange={(value) => onParameterAfterChange('windowSize', value)}
              style={{
                marginBottom: 8
              }}
            />
            <div style={{ fontSize: 12, color: '#666', textAlign: 'center' }}>
              当前值: {modelParameters.windowSize} (默认: 100)
            </div>
            {Math.abs((modelParameters.windowSize - originalParameters.windowSize) / originalParameters.windowSize) > 0.2 && (
              <Alert
                message="调整幅度超过20%"
                description="建议小幅度调整以避免性能波动"
                type="warning"
                showIcon
                size="small"
              />
            )}
          </Form.Item>
        </div>
        <div>
          <Form.Item label="最大集成大小" name="maxEnsembleSize">
            <Slider
              min={3}
              max={15}
              step={1}
              defaultValue={10}
              tooltip={{
                formatter: (value) => `当前值: ${value}`,
                overlayStyle: { backgroundColor: '#1890ff', color: '#fff' }
              }}
              onChange={(value) => onParameterChange('maxEnsembleSize', value)}
              onAfterChange={(value) => onParameterAfterChange('maxEnsembleSize', value)}
              style={{
                marginBottom: 8
              }}
            />
            <div style={{ fontSize: 12, color: '#666', textAlign: 'center' }}>
              当前值: {modelParameters.maxEnsembleSize} (默认: 10)
            </div>
            {Math.abs((modelParameters.maxEnsembleSize - originalParameters.maxEnsembleSize) / originalParameters.maxEnsembleSize) > 0.2 && (
              <Alert
                message="调整幅度超过20%"
                description="建议小幅度调整以避免性能波动"
                type="warning"
                showIcon
                size="small"
              />
            )}
          </Form.Item>
        </div>
        <div>
          <Form.Item label="最小集成大小" name="minEnsembleSize">
            <Slider
              min={1}
              max={5}
              step={1}
              defaultValue={3}
              tooltip={{
                formatter: (value) => `当前值: ${value}`,
                overlayStyle: { backgroundColor: '#1890ff', color: '#fff' }
              }}
              onChange={(value) => onParameterChange('minEnsembleSize', value)}
              onAfterChange={(value) => onParameterAfterChange('minEnsembleSize', value)}
              style={{
                marginBottom: 8
              }}
            />
            <div style={{ fontSize: 12, color: '#666', textAlign: 'center' }}>
              当前值: {modelParameters.minEnsembleSize} (默认: 3)
            </div>
            {Math.abs((modelParameters.minEnsembleSize - originalParameters.minEnsembleSize) / originalParameters.minEnsembleSize) > 0.2 && (
              <Alert
                message="调整幅度超过20%"
                description="建议小幅度调整以避免性能波动"
                type="warning"
                showIcon
                size="small"
              />
            )}
          </Form.Item>
        </div>
      </div>

      <div style={{ marginTop: 24, textAlign: 'center' }}>
        <Button
          type="primary"
          size="large"
          icon={<CheckOutlined />}
          onClick={onApplyParameters}
          loading={applyingParameters}
          disabled={applyingParameters}
          style={{ padding: '12px 24px', fontSize: 16 }}
        >
          {applyingParameters ? '应用中...' : '应用参数'}
        </Button>
      </div>
    </Card>
  );
};