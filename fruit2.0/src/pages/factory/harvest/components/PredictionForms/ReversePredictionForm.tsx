import React from 'react';
import { Form, Row, Col, InputNumber, Select, DatePicker, Card, Input } from 'antd';

const { RangePicker } = DatePicker;
const { Option } = Select;

interface ReversePredictionFormProps {
  form: any;
}

export const ReversePredictionForm: React.FC<ReversePredictionFormProps> = ({ form }) => {
  return (
    <Card title="逆向预测表单" size="small">
      <Row gutter={16}>
        <Col span={12}>
          <Form.Item name="targetQuantity" label="目标产量">
            <InputNumber min={0} style={{ width: '100%' }} placeholder="请输入目标产量" />
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item name="budget" label="预算">
            <InputNumber min={0} style={{ width: '100%' }} placeholder="请输入预算" />
          </Form.Item>
        </Col>
      </Row>
      <Row gutter={16}>
        <Col span={24}>
          <Form.Item name="dateRange" label="日期范围">
            <RangePicker style={{ width: '100%' }} />
          </Form.Item>
        </Col>
      </Row>
      <Row gutter={16}>
        <Col span={12}>
          <Form.Item name="scenario" label="场景" initialValue="targetYield">
            <Select>
              <Option value="targetYield">目标产量</Option>
              <Option value="fixedBudget">固定预算</Option>
              <Option value="minimumCost">最小成本</Option>
            </Select>
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item name="badFruitRate" label="坏果率(%)" initialValue={5}>
            <InputNumber min={0} max={100} style={{ width: '100%' }} />
          </Form.Item>
        </Col>
      </Row>
    </Card>
  );
};