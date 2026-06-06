import React from 'react';
import { Form, Row, Col, InputNumber, Select, Card } from 'antd';
import { initialFormValues } from '../../constants';

const { Option } = Select;

interface ForwardPredictionFormProps {
  form: any;
  envFactors?: any;
}

export const ForwardPredictionForm: React.FC<ForwardPredictionFormProps> = ({ form, envFactors }) => {
  return (
    <Card title="正向预测表单" size="small">
      <Row gutter={16}>
        <Col span={8}>
          <Form.Item name="large" label="大果数量" initialValue={0}>
            <InputNumber min={0} style={{ width: '100%' }} />
          </Form.Item>
        </Col>
        <Col span={8}>
          <Form.Item name="mid" label="中果数量" initialValue={0}>
            <InputNumber min={0} style={{ width: '100%' }} />
          </Form.Item>
        </Col>
        <Col span={8}>
          <Form.Item name="small" label="小果数量" initialValue={0}>
            <InputNumber min={0} style={{ width: '100%' }} />
          </Form.Item>
        </Col>
      </Row>
      <Row gutter={16}>
        <Col span={12}>
          <Form.Item name="terrain" label="地形" initialValue={initialFormValues.terrain}>
            <Select>
              <Option value="plain">平原</Option>
              <Option value="mountain">山地</Option>
              <Option value="hills">丘陵</Option>
            </Select>
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item name="weather" label="天气" initialValue={initialFormValues.weather}>
            <Select>
              <Option value="sunny">晴天</Option>
              <Option value="cloudy">多云</Option>
              <Option value="rainy">雨天</Option>
            </Select>
          </Form.Item>
        </Col>
      </Row>
    </Card>
  );
};