import React, { useState } from 'react';
import {
  Form,
  Row,
  Col,
  InputNumber,
  Select,
  DatePicker,
  Card,
  Button,
  Space,
  Divider,
  Tag,
  Alert,
  Spin,
  Table,
  Modal,
} from 'antd';
import {
  DollarOutlined,
  ShoppingOutlined,
  BgColorsOutlined,
  LoadingOutlined,
} from '@ant-design/icons';
import dayjs from 'dayjs';
import {
  predictBudgetReverse,
  predictVarietyCompletion,
  predictYieldReverse,
  checkSCIWBackendHealth,
} from '@/services/harvesting/sciwPrediction';
import { SCIWPredictionResponse } from '@/services/harvesting/sciwPrediction/types';

const { Option } = Select;
const { RangePicker } = DatePicker;

interface SCIWPredictionFormProps {
  form: any;
  onPredictionComplete?: (result: SCIWPredictionResponse) => void;
}

export const SCIWPredictionForm: React.FC<SCIWPredictionFormProps> = ({
  form,
  onPredictionComplete,
}) => {
  const [scenario, setScenario] = useState<'budget_reverse' | 'variety_completion' | 'yield_reverse'>('budget_reverse');
  const [loading, setLoading] = useState(false);
  const [backendHealth, setBackendHealth] = useState<boolean | null>(null);
  const [varieties, setVarieties] = useState<Array<{ variety: string; weight: number }>>([]);
  const [varietyModalVisible, setVarietyModalVisible] = useState(false);
  const [newVariety, setNewVariety] = useState({ variety: '', weight: 0 });

  // 检查后端健康状态
  React.useEffect(() => {
    checkSCIWBackendHealth().then(setBackendHealth);
  }, []);

  // 处理预测
  const handlePredict = async () => {
    try {
      setLoading(true);
      const values = await form.validateFields();

      let result: SCIWPredictionResponse;

      switch (scenario) {
        case 'budget_reverse':
          result = await predictBudgetReverse(
            values.budget,
            values.targetQuantity,
            values.days,
            {
              badFruitRate: values.badFruitRate,
              weatherIndex: values.weatherIndex,
              terrainComplexity: values.terrainComplexity,
              laborUnitPrice: values.laborUnitPrice,
              energyUnitPrice: values.energyUnitPrice,
              lossRate: values.lossRate,
            }
          );
          break;

        case 'variety_completion':
          result = await predictVarietyCompletion(
            varieties,
            values.targetQuantity,
            {
              badFruitRate: values.badFruitRate,
              weatherIndex: values.weatherIndex,
              terrainComplexity: values.terrainComplexity,
            }
          );
          break;

        case 'yield_reverse':
          result = await predictYieldReverse(
            values.budget,
            values.days,
            {
              badFruitRate: values.badFruitRate,
              weatherIndex: values.weatherIndex,
              terrainComplexity: values.terrainComplexity,
            }
          );
          break;

        default:
          throw new Error('未知的预测场景');
      }

      onPredictionComplete?.(result);
    } catch (error) {
      console.error('预测失败:', error);
      Modal.error({
        title: '预测失败',
        content: error instanceof Error ? error.message : '未知错误',
      });
    } finally {
      setLoading(false);
    }
  };

  // 添加品种
  const handleAddVariety = () => {
    if (newVariety.variety && newVariety.weight > 0) {
      setVarieties([...varieties, newVariety]);
      setNewVariety({ variety: '', weight: 0 });
      setVarietyModalVisible(false);
    }
  };

  // 删除品种
  const handleRemoveVariety = (index: number) => {
    setVarieties(varieties.filter((_, i) => i !== index));
  };

  return (
    <Card
      title={
        <Space>
          <BgColorsOutlined />
          <span>SCIW智能预测</span>
          {backendHealth === true && (
            <Tag color="green">后端已连接</Tag>
          )}
          {backendHealth === false && (
            <Tag color="red">后端离线</Tag>
          )}
        </Space>
      }
      size="small"
    >
      {backendHealth === false && (
        <Alert
          message="SCIW后端未连接"
          description="请确保Python后端服务已启动"
          type="error"
          showIcon
          style={{ marginBottom: 16 }}
        />
      )}

      <Form form={form} layout="vertical">
        {/* 场景选择 */}
        <Form.Item label="预测场景" required>
          <Select
            value={scenario}
            onChange={setScenario}
            disabled={loading}
          >
            <Option value="budget_reverse">
              <DollarOutlined /> 预算反推 - 给定预算和产量，推算所需资源
            </Option>
            <Option value="variety_completion">
              <ShoppingOutlined /> 品种补全 - 根据已知品种，补全其他品种
            </Option>
            <Option value="yield_reverse">
              <BgColorsOutlined /> 产量反推 - 给定预算和时间，推算最大产量
            </Option>
          </Select>
        </Form.Item>

        <Divider />

        {/* 场景1: 预算反推 */}
        {scenario === 'budget_reverse' && (
          <>
            <Row gutter={16}>
              <Col span={12}>
                <Form.Item
                  name="budget"
                  label="预算（元）"
                  rules={[{ required: true, message: '请输入预算' }]}
                >
                  <InputNumber
                    min={0}
                    style={{ width: '100%' }}
                    placeholder="请输入预算金额"
                    disabled={loading}
                  />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item
                  name="targetQuantity"
                  label="目标产量（kg）"
                  rules={[{ required: true, message: '请输入目标产量' }]}
                >
                  <InputNumber
                    min={0}
                    style={{ width: '100%' }}
                    placeholder="请输入目标产量"
                    disabled={loading}
                  />
                </Form.Item>
              </Col>
            </Row>
            <Row gutter={16}>
              <Col span={12}>
                <Form.Item
                  name="days"
                  label="时间限制（天）"
                  initialValue={7}
                >
                  <InputNumber
                    min={1}
                    style={{ width: '100%' }}
                    disabled={loading}
                  />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item
                  name="badFruitRate"
                  label="坏果率（%）"
                  initialValue={5}
                >
                  <InputNumber
                    min={0}
                    max={100}
                    style={{ width: '100%' }}
                    disabled={loading}
                  />
                </Form.Item>
              </Col>
            </Row>
          </>
        )}

        {/* 场景2: 品种补全 */}
        {scenario === 'variety_completion' && (
          <>
            <Form.Item
              name="targetQuantity"
              label="目标产量（kg）"
              rules={[{ required: true, message: '请输入目标产量' }]}
            >
              <InputNumber
                min={0}
                style={{ width: '100%' }}
                placeholder="请输入目标产量"
                disabled={loading}
              />
            </Form.Item>

            <Form.Item label="已知品种信息">
              <Space direction="vertical" style={{ width: '100%' }}>
                <Button
                  onClick={() => setVarietyModalVisible(true)}
                  disabled={loading}
                >
                  添加品种
                </Button>
                {varieties.length > 0 && (
                  <Table
                    dataSource={varieties.map((v, i) => ({ ...v, key: i }))}
                    columns={[
                      {
                        title: '品种',
                        dataIndex: 'variety',
                        key: 'variety',
                      },
                      {
                        title: '重量（kg）',
                        dataIndex: 'weight',
                        key: 'weight',
                      },
                      {
                        title: '操作',
                        key: 'action',
                        render: (_, __, index) => (
                          <Button
                            type="link"
                            danger
                            size="small"
                            onClick={() => handleRemoveVariety(index)}
                          >
                            删除
                          </Button>
                        ),
                      },
                    ]}
                    pagination={false}
                    size="small"
                  />
                )}
              </Space>
            </Form.Item>

            <Row gutter={16}>
              <Col span={12}>
                <Form.Item
                  name="badFruitRate"
                  label="坏果率（%）"
                  initialValue={5}
                >
                  <InputNumber
                    min={0}
                    max={100}
                    style={{ width: '100%' }}
                    disabled={loading}
                  />
                </Form.Item>
              </Col>
            </Row>
          </>
        )}

        {/* 场景3: 产量反推 */}
        {scenario === 'yield_reverse' && (
          <>
            <Row gutter={16}>
              <Col span={12}>
                <Form.Item
                  name="budget"
                  label="预算（元）"
                  rules={[{ required: true, message: '请输入预算' }]}
                >
                  <InputNumber
                    min={0}
                    style={{ width: '100%' }}
                    placeholder="请输入预算金额"
                    disabled={loading}
                  />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item
                  name="days"
                  label="时间限制（天）"
                  rules={[{ required: true, message: '请输入时间限制' }]}
                >
                  <InputNumber
                    min={1}
                    style={{ width: '100%' }}
                    placeholder="请输入时间限制"
                    disabled={loading}
                  />
                </Form.Item>
              </Col>
            </Row>
            <Row gutter={16}>
              <Col span={12}>
                <Form.Item
                  name="badFruitRate"
                  label="坏果率（%）"
                  initialValue={5}
                >
                  <InputNumber
                    min={0}
                    max={100}
                    style={{ width: '100%' }}
                    disabled={loading}
                  />
                </Form.Item>
              </Col>
            </Row>
          </>
        )}

        <Divider />

        {/* 环境参数 */}
        <Card size="small" title="环境参数" style={{ marginBottom: 16 }}>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="weatherIndex"
                label="天气指数"
                initialValue={2}
              >
                <Select disabled={loading}>
                  <Option value={0}>极端恶劣</Option>
                  <Option value={1}>恶劣</Option>
                  <Option value={2}>正常</Option>
                  <Option value={3}>优秀</Option>
                </Select>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="terrainComplexity"
                label="地形复杂度"
                initialValue={0.5}
              >
                <InputNumber
                  min={0}
                  max={1}
                  step={0.1}
                  style={{ width: '100%' }}
                  disabled={loading}
                />
              </Form.Item>
            </Col>
          </Row>
        </Card>

        {/* 成本参数 */}
        <Card size="small" title="成本参数" style={{ marginBottom: 16 }}>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="laborUnitPrice"
                label="劳动力单价（元/天）"
                initialValue={150}
              >
                <InputNumber
                  min={0}
                  style={{ width: '100%' }}
                  disabled={loading}
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="energyUnitPrice"
                label="能源单价（元/升）"
                initialValue={8}
              >
                <InputNumber
                  min={0}
                  style={{ width: '100%' }}
                  disabled={loading}
                />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="lossRate"
                label="损耗率（%）"
                initialValue={5}
              >
                <InputNumber
                  min={0}
                  max={100}
                  style={{ width: '100%' }}
                  disabled={loading}
                />
              </Form.Item>
            </Col>
          </Row>
        </Card>

        {/* 操作按钮 */}
        <Form.Item>
          <Button
            type="primary"
            size="large"
            block
            onClick={handlePredict}
            loading={loading}
            disabled={backendHealth === false}
            icon={loading ? <LoadingOutlined /> : undefined}
          >
            {loading ? '预测中...' : '执行SCIW预测'}
          </Button>
        </Form.Item>
      </Form>

      {/* 品种添加模态框 */}
      <Modal
        title="添加品种"
        visible={varietyModalVisible}
        onOk={handleAddVariety}
        onCancel={() => setVarietyModalVisible(false)}
      >
        <Form layout="vertical">
          <Form.Item label="品种名称">
            <Select
              value={newVariety.variety}
              onChange={(value) =>
                setNewVariety({ ...newVariety, variety: value })
              }
              placeholder="选择品种"
            >
              <Option value="红富士">红富士</Option>
              <Option value="嘎啦">嘎啦</Option>
              <Option value="金冠">金冠</Option>
              <Option value="其他">其他</Option>
            </Select>
          </Form.Item>
          <Form.Item label="重量（kg）">
            <InputNumber
              min={0}
              value={newVariety.weight}
              onChange={(value) =>
                setNewVariety({ ...newVariety, weight: value || 0 })
              }
              placeholder="请输入重量"
            />
          </Form.Item>
        </Form>
      </Modal>
    </Card>
  );
};
