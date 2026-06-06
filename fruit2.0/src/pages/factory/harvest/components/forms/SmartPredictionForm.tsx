import React from 'react';
import { Form, Row, Col, InputNumber, Select, DatePicker, Button, Tag, Space, Spin, Input, Typography, Segmented } from 'antd';
import { RocketOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import { DayWeather } from '@/services/weatherApi';

const { RangePicker } = DatePicker;
const { Option } = Select;
const { Text } = Typography;

interface SmartPredictionFormProps {
  form: any;
  smartPredictionScenario: string;
  onScenarioChange: (scenario: string) => void;
  onFinish: (values: any) => void;
  onValuesChange?: (values: any, allValues: any) => void;
  loading: boolean;
  loadingWeather: boolean;
  weatherForecast: DayWeather[];
  theme?: any;
}

export const SmartPredictionForm: React.FC<SmartPredictionFormProps> = ({
  form,
  smartPredictionScenario,
  onScenarioChange,
  onFinish,
  onValuesChange,
  loading,
  loadingWeather,
  weatherForecast,
  theme
}) => {
  return (
    <Form
      form={form}
      layout="vertical"
      onFinish={onFinish}
      onValuesChange={onValuesChange}
      initialValues={{
        days: 5,
        weather: 'sunny',
        targetQuantity: 1000,
        budget: 10000,
        fruitVarieties: [{ variety: '红富士', weight: 400 }],
        largeFruit: 0,
        mediumFruit: 0,
        smallFruit: 0
      }}
    >
      {/* 场景选择 */}
      <Form.Item label="预测场景">
        <Segmented
          options={[
            { label: '产量反推', value: 'targetYield' },
            { label: '预算反推', value: 'fixedBudget' },
            { label: '品种补全', value: 'varietyCorrelation' }
          ]}
          value={smartPredictionScenario}
          onChange={(value) => {
            onScenarioChange(value);
            form.resetFields();
          }}
          style={{ marginBottom: 16 }}
        />
      </Form.Item>

      {/* 公共项 */}
      <div style={{ marginBottom: 20 }}>
        <Tag color="blue" style={{ marginBottom: 8 }}>公共参数</Tag>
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

        <Form.Item label="天气预报">
          <div style={{ padding: '8px 12px', background: '#f5f5f5', borderRadius: 6, minHeight: 60 }}>
            {loadingWeather ? (
              <Space>
                <Spin size="small" />
                <Text type="secondary">加载天气预报中...</Text>
              </Space>
            ) : weatherForecast.length > 0 ? (
              <div>
                <Space wrap size={[4, 4]}>
                  {weatherForecast.slice(0, form.getFieldValue('dateRange') ?
                    Math.min(dayjs(form.getFieldValue('dateRange')[1]).diff(dayjs(form.getFieldValue('dateRange')[0]), 'day') + 1, weatherForecast.length) : 7
                  ).map((day, index) => (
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

      {/* 场景切换项 */}
      <div style={{ marginBottom: 20 }}>
        <Tag color="purple" style={{ marginBottom: 8 }}>场景参数</Tag>
        {smartPredictionScenario === 'targetYield' && (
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
        )}

        {smartPredictionScenario === 'fixedBudget' && (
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
        )}

        {smartPredictionScenario === 'varietyCorrelation' && (
          <Form.List name="fruitVarieties">
            {(fields, { add, remove }) => (
              <>
                {fields.map((field) => (
                  <Row key={field.key} gutter={8} style={{ marginBottom: 8 }}>
                    <Col span={12}>
                      <Form.Item
                        {...field}
                        name={[field.name, 'variety']}
                        rules={[{ required: true, message: '请输入品种' }]}
                        noStyle
                      >
                        <Input placeholder="品种名称" size="large" />
                      </Form.Item>
                    </Col>
                    <Col span={10}>
                      <Form.Item
                        {...field}
                        name={[field.name, 'weight']}
                        rules={[{ required: true, message: '请输入重量' }]}
                        noStyle
                      >
                        <InputNumber
                          placeholder="重量"
                          style={{ width: '100%' }}
                          min={0}
                          suffix="斤"
                          size="large"
                        />
                      </Form.Item>
                    </Col>
                    <Col span={2}>
                      <Button
                        danger
                        onClick={() => remove(field.name)}
                        style={{ marginTop: 24 }}
                      >
                        删除
                      </Button>
                    </Col>
                  </Row>
                ))}
                <Button
                  type="dashed"
                  onClick={() => add()}
                  style={{ width: '100%' }}
                >
                  添加品种
                </Button>
              </>
            )}
          </Form.List>
        )}
      </div>

      {/* 大中小果输入项（仅产量反推场景） */}
      {smartPredictionScenario === 'targetYield' && (
        <div style={{ marginBottom: 20 }}>
          <Tag color="green" style={{ marginBottom: 8 }}>果实分级</Tag>
          <Row gutter={16}>
            <Col xs={24} sm={8} md={8}>
              <Form.Item
                label="大果（斤）"
                name="largeFruit"
              >
                <InputNumber
                  placeholder="请输入大果重量"
                  style={{ width: '100%' }}
                  min={0}
                  suffix="斤"
                  size="large"
                />
              </Form.Item>
            </Col>
            <Col xs={24} sm={8} md={8}>
              <Form.Item
                label="中果（斤）"
                name="mediumFruit"
              >
                <InputNumber
                  placeholder="请输入中果重量"
                  style={{ width: '100%' }}
                  min={0}
                  suffix="斤"
                  size="large"
                />
              </Form.Item>
            </Col>
            <Col xs={24} sm={8} md={8}>
              <Form.Item
                label="小果（斤）"
                name="smallFruit"
              >
                <InputNumber
                  placeholder="请输入小果重量"
                  style={{ width: '100%' }}
                  min={0}
                  suffix="斤"
                  size="large"
                />
              </Form.Item>
            </Col>
          </Row>
        </div>
      )}

      <Button
        type="primary"
        htmlType="submit"
        block
        size="large"
        icon={<RocketOutlined />}
        loading={loading}
        style={{
          height: 50,
          borderRadius: 8,
          background: 'linear-gradient(135deg, #722ed1 0%, #531dab 100%)',
          border: 'none',
          fontSize: 16,
          fontWeight: '500'
        }}
      >
        执行智能预测
      </Button>
    </Form>
  );
};