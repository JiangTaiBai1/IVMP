import React from 'react';
import { Form, InputNumber, Select, DatePicker, Button } from 'antd';
import { CalculatorOutlined } from '@ant-design/icons';

const { RangePicker } = DatePicker;
const { Option } = Select;

interface ReversePredictionFormProps {
  form: any;
  onFinish: (values: any) => void;
  loading: boolean;
  theme?: any;
}

export const ReversePredictionForm: React.FC<ReversePredictionFormProps> = ({
  form,
  onFinish,
  loading,
  theme
}) => {
  return (
    <Form
      form={form}
      layout="vertical"
      onFinish={onFinish}
      scrollToFirstError
    >
      <Form.Item
        label="预测场景"
        name="scenario"
        initialValue="targetYield"
        rules={[{ required: true, message: '请选择预测场景' }]}
      >
        <Select style={{ width: '100%' }} size="large">
          <Option value="targetYield">目标产量</Option>
          <Option value="fixedBudget">固定预算</Option>
          <Option value="minimumCost">最小成本</Option>
        </Select>
      </Form.Item>

      <Form.Item
        label="目标产量(斤)"
        name="targetQuantity"
        rules={[{ required: true, message: '请输入目标产量' }]}
      >
        <InputNumber
          placeholder="请输入目标产量"
          style={{ width: '100%' }}
          min={0}
          suffix="斤"
          size="large"
        />
      </Form.Item>

      <Form.Item
        label="总预算(元)"
        name="budget"
        rules={[{ required: true, message: '请输入总预算' }]}
      >
        <InputNumber
          placeholder="请输入总预算"
          style={{ width: '100%' }}
          min={0}
          prefix="¥"
          precision={2}
          size="large"
        />
      </Form.Item>

      <Form.Item
        label="计划日期"
        name="dateRange"
        rules={[{ required: true, message: '请选择计划日期范围' }]}
      >
        <RangePicker
          style={{ width: '100%' }}
          size="large"
        />
      </Form.Item>

      <Form.Item
        label="坏果率(%)"
        name="badFruitRate"
        initialValue={5}
      >
        <InputNumber
          placeholder="请输入坏果率"
          style={{ width: '100%' }}
          min={0}
          max={100}
          suffix="%"
          size="large"
        />
      </Form.Item>

      <Button
        type="primary"
        htmlType="submit"
        block
        size="large"
        icon={<CalculatorOutlined />}
        loading={loading}
      >
        开始逆向预测
      </Button>
    </Form>
  );
};