import React from 'react';
import { Card, Form, InputNumber, Space, Button, Statistic, Row, Col, Tag, Alert, Tooltip, DatePicker, Typography } from 'antd';
import { CalculatorOutlined, RocketOutlined, SwapOutlined, AimOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import { DayWeather } from '@/services/weatherApi';

const { RangePicker } = DatePicker;

const { Text } = Typography;

interface FruitQuantityResult {
  total: number;
  large: number;
  mid: number;
  small: number;
}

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

interface ReversePredictionCardProps {
  form: any;
  reversePredictionForm: any;
  theme: any;
  weatherForecast: DayWeather[];
  loadingWeather: boolean;
  reversePredictionResult: ReversePredictionResult | null;
  fruitQuantityResult: FruitQuantityResult | null;
  loading: boolean;
  onCalculateReversePrediction: (values: any) => void;
  onSwitchToForwardPrediction: () => void;
  calculateResult: (values: any, mode?: number) => any;
  setPlanResult: (results: any) => void;
  setEditablePlan: (plan: any) => void;
  setSelectedKey: (key: string) => void;
  message: any;
}

export const ReversePredictionCard: React.FC<ReversePredictionCardProps> = ({
  form,
  reversePredictionForm,
  theme,
  weatherForecast,
  loadingWeather,
  reversePredictionResult,
  fruitQuantityResult,
  loading,
  onCalculateReversePrediction,
  onSwitchToForwardPrediction,
  calculateResult,
  setPlanResult,
  setEditablePlan,
  setSelectedKey,
  message
}) => {
  return (
    <Card
      title={
        <Space>
          <CalculatorOutlined style={{ fontSize: 18, color: '#52c41a' }} />
          <span style={{ color: theme.textPrimary }}>逆向预测中心</span>
        </Space>
      }
      extra={<Tag color="green">逆向算法 v1.0</Tag>}
      style={{
        boxShadow: theme.shadow,
        borderRadius: 12,
        background: theme.cardBackground,
        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        height: '100%'
      }}
    >
      <Form
        form={reversePredictionForm}
        layout="vertical"
        onFinish={onCalculateReversePrediction}
        initialValues={{
          badFruitRate: 5,
          days: 5,
          terrain: 'plain',
          weather: 'sunny',
        }}
      >
        <div style={{ marginBottom: 20 }}>
          <Tag color="green" style={{ marginBottom: 8 }}>目标参数组</Tag>
          <Form.Item
            label="预算金额"
            name="budget"
            rules={[{ required: true, message: '请输入预算金额' }]}
          >
            <InputNumber
              placeholder="请输入预算"
              style={{ width: '100%' }}
              min={0}
              prefix="¥"
              precision={2}
              size="large"
            />
          </Form.Item>

          <Form.Item
            label="目标采摘总量"
            name="targetQuantity"
            rules={[{ required: true, message: '请输入目标采摘总量' }]}
          >
            <InputNumber
              placeholder="请输入目标总量"
              style={{ width: '100%' }}
              min={0}
              suffix="kg"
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
              disabledDate={(current) => current && current < dayjs().startOf('day')}
            />
          </Form.Item>

          <Form.Item label="坏果率"
            name="badFruitRate"
            rules={[{ required: true, message: '请输入坏果率' }]}
          >
            <InputNumber
              placeholder="请输入坏果率"
              style={{ width: '100%' }}
              min={0}
              max={90}
              suffix="%"
              size="large"
            />
          </Form.Item>
        </div>

        <div style={{ marginBottom: 20 }}>
          <Tag color="green" style={{ marginBottom: 8 }}>环境参数组</Tag>
          <Form.Item label="天气预报">
            <div style={{ padding: '8px 12px', background: '#f5f5f5', borderRadius: 6, minHeight: 60 }}>
              {loadingWeather ? (
                <Space>
                  <Tag>加载天气预报中...</Tag>
                </Space>
              ) : weatherForecast.length > 0 ? (
                <div>
                  <Space wrap size={[4, 4]}>
                    {weatherForecast.slice(0, 7).map((day, index) => (
                      <Tag key={index} color={
                        day.weather === 'sunny' ? 'gold' :
                          day.weather === 'cloudy' ? 'blue' :
                            day.weather === 'rainy' ? 'cyan' : 'default'
                      }>
                        {dayjs(day.date).format('MM/DD')} {day.conditionText} {day.temperature}°C
                      </Tag>
                    ))}
                  </Space>
                </div>
              ) : (
                <Text type="secondary">暂无预报数据</Text>
              )}
            </div>
          </Form.Item>
        </div>

        <Button
          type="primary"
          htmlType="submit"
          block
          size="large"
          icon={<RocketOutlined />}
          style={{
            height: 50,
            borderRadius: 8,
            background: 'linear-gradient(135deg, #52c41a 0%, #389e0d 100%)',
            border: 'none',
            marginBottom: 12,
            fontSize: 16,
            fontWeight: '500'
          }}
        >
          开始逆向预测
        </Button>
        {reversePredictionResult && (
          <Button
            type="default"
            block
            size="large"
            icon={<SwapOutlined />}
            onClick={onSwitchToForwardPrediction}
            style={{
              height: 50,
              borderRadius: 8,
              fontSize: 14
            }}
          >
            传递到正向预测
          </Button>
        )}
      </Form>
    </Card>
  );
};