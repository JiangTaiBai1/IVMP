import React from 'react';
import { Card, Form, InputNumber, Select, Input, Button, Row, Col, Typography, Space, Tag } from 'antd';
import { CalculatorOutlined, ThunderboltOutlined } from '@ant-design/icons';

const { Text } = Typography;

interface FruitQuantityResult {
  total: number;
  large: number;
  mid: number;
  small: number;
}

interface EnvFactor {
  key: string;
  label: string;
}

interface Manager {
  userId?: string;
  id?: string;
  userName?: string;
  name?: string;
}

interface ForwardPredictionFormProps {
  form: any;
  theme: any;
  fruitQuantityResult: FruitQuantityResult | null;
  envFactors: { terrain: EnvFactor[]; weather: EnvFactor[] };
  harvestingManagers: Manager[];
  onRunPrediction: (values: any) => void;
  submitting: boolean;
  message: any;
}

export const ForwardPredictionForm: React.FC<ForwardPredictionFormProps> = ({
  form,
  theme,
  fruitQuantityResult,
  envFactors,
  harvestingManagers,
  onRunPrediction,
  submitting,
  message
}) => {
  return (
    <Card
      title={
        <Space>
          <CalculatorOutlined style={{ fontSize: 18, color: '#1890ff' }} />
          <span style={{ color: theme.textPrimary }}>智能建模中心</span>
        </Space>
      }
      extra={<Tag color="processing">算法 v3.2</Tag>}
      style={{
        boxShadow: theme.shadow,
        borderRadius: 12,
        background: theme.cardBackground,
        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        height: '100%'
      }}
    >
      <Form
        form={form}
        layout="vertical"
        onFinish={onRunPrediction}
        initialValues={{
          terrain: 'plain',
          weather: 'sunny',
          priority: '中',
          workers: 5,
          drones: 2
        }}
      >
        <Text strong style={{ marginBottom: 8, display: 'block' }}>
          分级产量录入 (单位：斤)
        </Text>
        {fruitQuantityResult && (
          <div style={{ marginBottom: 16, padding: 12, background: '#f0f9ff', borderRadius: 8, border: '1px solid #91d5ff' }}>
            <Text type="info">逆向预测结果：总果子数 {fruitQuantityResult.total} 个</Text>
            <Button
              type="primary"
              size="small"
              style={{ marginLeft: 12 }}
              onClick={() => {
                form.setFieldsValue({
                  large: fruitQuantityResult.large,
                  mid: fruitQuantityResult.mid,
                  small: fruitQuantityResult.small
                });
                message.success('已从逆向预测结果填充果子数量');
              }}
            >
              从逆向预测填充
            </Button>
          </div>
        )}
        <Row gutter={8}>
          <Col span={8}>
            <Form.Item
              name="large"
              rules={[{ required: true, message: '请输入大果数量' }]}
            >
              <InputNumber
                placeholder="大果"
                style={{ width: '100%' }}
                min={0}
                onChange={() => {
                  const values = form.getFieldsValue();
                  if (values.large !== undefined && values.mid !== undefined && values.small !== undefined) {
                    onRunPrediction(values);
                  }
                }}
              />
            </Form.Item>
          </Col>
          <Col span={8}>
            <Form.Item
              name="mid"
              rules={[{ required: true, message: '请输入中果数量' }]}
            >
              <InputNumber
                placeholder="中果"
                style={{ width: '100%' }}
                min={0}
                onChange={() => {
                  const values = form.getFieldsValue();
                  if (values.large !== undefined && values.mid !== undefined && values.small !== undefined) {
                    onRunPrediction(values);
                  }
                }}
              />
            </Form.Item>
          </Col>
          <Col span={8}>
            <Form.Item
              name="small"
              rules={[{ required: true, message: '请输入小果数量' }]}
            >
              <InputNumber
                placeholder="小果"
                style={{ width: '100%' }}
                min={0}
                onChange={() => {
                  const values = form.getFieldsValue();
                  if (values.large !== undefined && values.mid !== undefined && values.small !== undefined) {
                    onRunPrediction(values);
                  }
                }}
              />
            </Form.Item>
          </Col>
        </Row>

        <Form.Item label="地理因子" name="terrain">
          <Select
            options={envFactors.terrain.map((i) => ({
              value: i.key,
              label: i.label,
            }))}
            onChange={() => {
              const values = form.getFieldsValue();
              if (values.large !== undefined && values.mid !== undefined && values.small !== undefined) {
                onRunPrediction(values);
              }
            }}
          />
        </Form.Item>
        <Form.Item label="气象预测" name="weather">
          <Select
            options={envFactors.weather.map((i) => ({
              value: i.key,
              label: i.label,
            }))}
            onChange={() => {
              const values = form.getFieldsValue();
              if (values.large !== undefined && values.mid !== undefined && values.small !== undefined) {
                onRunPrediction(values);
              }
            }}
          />
        </Form.Item>
        <Form.Item label="优先级" name="priority">
          <Select
            options={[
              { value: '高', label: '高优先级' },
              { value: '中', label: '中优先级' },
              { value: '低', label: '低优先级' },
            ]}
          />
        </Form.Item>
        <Form.Item label="负责人" name="managerId">
          <Select
            placeholder="选择负责人"
            options={harvestingManagers.map((manager) => ({
              value: manager.userId || manager.id,
              label: manager.userName || manager.name,
            }))}
            onChange={(value, option) => {
              if (option && option.label) {
                form.setFieldsValue({ manager: option.label });
              }
            }}
          />
        </Form.Item>
        <Form.Item name="manager" hidden>
          <Input />
        </Form.Item>

        <Button
          type="primary"
          htmlType="submit"
          block
          size="large"
          icon={<ThunderboltOutlined />}
          loading={submitting}
          disabled={submitting}
          style={{ height: 50, borderRadius: 8, marginBottom: 12 }}
        >
          {submitting ? '生成中...' : '生成全维度规划'}
        </Button>
      </Form>
    </Card>
  );
};