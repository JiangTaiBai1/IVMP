import React, { useState } from 'react';
import { Form, Input, Button, Card, Select, DatePicker, InputNumber, Space, message } from 'antd';
import { RobotOutlined } from '@ant-design/icons';

const { Option } = Select;
const { TextArea } = Input;

export interface SmartPredictionFormProps {
  onSubmit?: (values: any) => void;
  loading?: boolean;
}

export const SmartPredictionForm: React.FC<SmartPredictionFormProps> = ({ 
  onSubmit, 
  loading = false 
}) => {
  const [form] = Form.useForm();

  const handleSubmit = (values: any) => {
    console.log('Smart prediction form values:', values);
    message.success('智能预测表单提交成功');
    onSubmit?.(values);
  };

  return (
    <Card 
      title={
        <Space>
          <RobotOutlined />
          智能预测表单
        </Space>
      }
    >
      <Form
        form={form}
        layout="vertical"
        onFinish={handleSubmit}
      >
        <Form.Item
          name="cropType"
          label="作物类型"
          rules={[{ required: true, message: '请选择作物类型' }]}
        >
          <Select placeholder="请选择作物类型">
            <Option value="apple">苹果</Option>
            <Option value="orange">橙子</Option>
            <Option value="grape">葡萄</Option>
            <Option value="banana">香蕉</Option>
          </Select>
        </Form.Item>

        <Form.Item
          name="harvestDate"
          label="预计采摘日期"
          rules={[{ required: true, message: '请选择采摘日期' }]}
        >
          <DatePicker style={{ width: '100%' }} />
        </Form.Item>

        <Form.Item
          name="expectedYield"
          label="预期产量 (吨)"
          rules={[{ required: true, message: '请输入预期产量' }]}
        >
          <InputNumber 
            min={0} 
            style={{ width: '100%' }} 
            placeholder="请输入预期产量"
          />
        </Form.Item>

        <Form.Item
          name="weatherCondition"
          label="天气条件"
        >
          <Select placeholder="请选择天气条件">
            <Option value="sunny">晴天</Option>
            <Option value="cloudy">多云</Option>
            <Option value="rainy">雨天</Option>
          </Select>
        </Form.Item>

        <Form.Item
          name="notes"
          label="备注"
        >
          <TextArea 
            rows={3} 
            placeholder="请输入备注信息"
          />
        </Form.Item>

        <Form.Item>
          <Button 
            type="primary" 
            htmlType="submit" 
            loading={loading}
            icon={<RobotOutlined />}
            block
          >
            开始智能预测
          </Button>
        </Form.Item>
      </Form>
    </Card>
  );
};