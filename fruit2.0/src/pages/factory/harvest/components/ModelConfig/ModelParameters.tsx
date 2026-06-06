import React from 'react';
import { Card, Slider, Switch, Form, Row, Col, Button, Space, Tooltip } from 'antd';

interface ModelParametersProps {
  form: any;
  onParamsChange?: (params: any) => void;
}

export const ModelParameters: React.FC<ModelParametersProps> = ({ form, onParamsChange }) => {
  const handleChange = (key: string, value: any) => {
    if (onParamsChange) {
      onParamsChange({ [key]: value });
    }
  };

  return (
    <Card title="模型参数配置" size="small">
      <Row gutter={16}>
        <Col span={12}>
          <Form.Item label="霍夫丁树最大深度" name="maxDepth" initialValue={5}>
            <Slider
              min={1}
              max={10}
              marks={{ 1: '1', 5: '5', 10: '10' }}
              onChange={(value) => handleChange('maxDepth', value)}
            />
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item label="置信度参数(δ)" name="delta" initialValue={0.1}>
            <Slider
              min={0.01}
              max={1}
              step={0.01}
              onChange={(value) => handleChange('delta', value)}
            />
          </Form.Item>
        </Col>
      </Row>
      <Row gutter={16}>
        <Col span={12}>
          <Form.Item label="分裂阈值(τ)" name="tau" initialValue={0.05}>
            <Slider
              min={0.01}
              max={0.5}
              step={0.01}
              onChange={(value) => handleChange('tau', value)}
            />
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item label="β权重衰减" name="beta" initialValue={0.9}>
            <Slider
              min={0.1}
              max={0.99}
              step={0.01}
              onChange={(value) => handleChange('beta', value)}
            />
          </Form.Item>
        </Col>
      </Row>
      <Row gutter={16}>
        <Col span={8}>
          <Form.Item label="启用漂移检测" name="driftDetection" initialValue={true}>
            <Switch defaultChecked onChange={(checked) => handleChange('driftDetection', checked)} />
          </Form.Item>
        </Col>
        <Col span={8}>
          <Form.Item label="启用自适应" name="adaptive" initialValue={true}>
            <Switch defaultChecked onChange={(checked) => handleChange('adaptive', checked)} />
          </Form.Item>
        </Col>
        <Col span={8}>
          <Form.Item label="启用在线学习" name="onlineLearning" initialValue={true}>
            <Switch defaultChecked onChange={(checked) => handleChange('onlineLearning', checked)} />
          </Form.Item>
        </Col>
      </Row>
    </Card>
  );
};