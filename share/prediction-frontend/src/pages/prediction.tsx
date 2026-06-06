import React, { useEffect, useMemo, useState } from 'react';
import {
  Button, Card, Form, Input, InputNumber, Select, Space, Table, Tag,
  Typography, message, Row, Col, Empty, Tooltip, Modal,
  Descriptions, Progress, Alert,
} from 'antd';
import {
  DeleteOutlined, PlusOutlined, HomeOutlined, EyeOutlined,
  SaveOutlined, ReloadOutlined, SendOutlined, EditOutlined,
  CheckCircleFilled, QuestionCircleOutlined, FormOutlined,
  CheckOutlined, ArrowRightOutlined,
} from '@ant-design/icons';
import { Link } from 'umi';
import request from '../utils/request';

const { Title, Text } = Typography;

interface FruitDemand { fruit_type: string; weight: number; }

interface Prediction {
  prediction_id: string; prediction_no: string; prediction_name: string;
  prediction_mode: 'target' | 'budget' | 'demand'; size_demands?: FruitDemand[];
  fruit_type: string; predicted_harvest_weight: number; predicted_workers: number;
  predicted_work_days: number; total_cost: number; prediction_status: string;
  actual_harvest_weight?: number; actual_workers?: number;
  actual_work_days?: number; actual_cost?: number; feedback_remark?: string;
  weather_condition?: string;
}

const FRUIT_OPTIONS = [
  { label: '🍎 苹果', value: 'apple' },
  { label: '🍐 梨', value: 'pear' },
  { label: '🍇 葡萄', value: 'grape' },
  { label: '🍊 橙子', value: 'orange' },
  { label: '🍓 草莓', value: 'strawberry' },
];

const ORANGE_SIZE_OPTIONS = [
  { label: '大果', value: 'large' },
  { label: '中果', value: 'medium' },
  { label: '小果', value: 'small' },
];

const ORANGE_SIZE_LABEL: Record<string, string> = {
  large: '大果',
  medium: '中果',
  small: '小果',
};

const FRUIT_LABEL: Record<string, string> = {
  apple: '🍎 苹果', pear: '🍐 梨', grape: '🍇 葡萄', orange: '🍊 橙子', strawberry: '🍓 草莓',
};

const STATUS_MAP: Record<string, { text: string; color: string }> = {
  draft: { text: '草稿', color: 'blue' },
  published: { text: '已发布', color: 'cyan' },
  approved: { text: '已批准', color: 'green' },
  rejected: { text: '已拒绝', color: 'red' },
  issued: { text: '已下达', color: 'orange' },
  completed: { text: '已完成', color: 'green' },
};

const MODE_MAP: Record<string, string> = {
  target: '🎯 目标重量', budget: '💰 预算', demand: '📦 规格需求',
};

const cardStyle: React.CSSProperties = {
  borderRadius: 12, border: 'none', boxShadow: '0 2px 12px rgba(0,0,0,0.08)',
};

export default function PredictionPage() {
  const [predictions, setPredictions] = useState<Prediction[]>([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [current, setCurrent] = useState<Prediction | null>(null);
  const [fruitDemands, setFruitDemands] = useState<FruitDemand[]>([]);
  const [form] = Form.useForm();
  const mode = Form.useWatch('prediction_mode', form);
  const isEdit = useMemo(() => Boolean(current), [current]);

  const [feedbackTarget, setFeedbackTarget] = useState<Prediction | null>(null);
  const [feedbackSubmitting, setFeedbackSubmitting] = useState(false);
  const [feedbackForm] = Form.useForm();
  const selectedFruitType = Form.useWatch('fruit_type', form);
  const isOrangeSizeDemand = mode === 'demand' && selectedFruitType === 'orange';

  useEffect(() => { loadList(); }, []);

  const loadList = async () => {
    setLoading(true);
    try {
      const res = await request.get('/api/prediction/list');
      setPredictions(res.data.data || []);
    } catch { message.error('加载失败'); }
    finally { setLoading(false); }
  };

  const resetForm = () => {
    setCurrent(null); setFruitDemands([]);
    form.resetFields();
    form.setFieldsValue({ prediction_mode: 'target', fruit_type: 'apple', season: 'autumn', terrain_type: 'plain', worker_skill_level: 'medium', urgency: 'normal', weather_condition: 'sunny' });
  };

  const handleEdit = (record: Prediction) => {
    setCurrent(record); setFruitDemands(record.size_demands || []);
    form.setFieldsValue({ ...record });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      const payload = { ...values, size_demands: mode === 'demand' ? fruitDemands.filter(d => d.fruit_type && d.weight > 0) : [] };
      setSubmitting(true);
      if (isEdit && current) {
        await request.put(`/api/prediction/update/${current.prediction_id}`, payload);
        message.success('预测已更新');
      } else {
        await request.post('/api/prediction/predict', payload);
        message.success('预测已创建');
      }
      resetForm(); loadList();
    } catch (e: any) {
      if (e?.errorFields) return;
      message.error(e?.response?.data?.detail || '提交失败');
    } finally { setSubmitting(false); }
  };

  const handleIssue = async (record: Prediction) => {
    try {
      await request.post(`/api/prediction/issue/${record.prediction_id}`, { issued_to: 'harvest_manager', issued_remark: '' });
      message.success('任务已下达');
      loadList();
    } catch { message.error('下达失败'); }
  };

  const openFeedback = (record: Prediction) => {
    setFeedbackTarget(record);
    feedbackForm.setFieldsValue({
      actual_harvest_weight: record.actual_harvest_weight ?? undefined,
      actual_workers: record.actual_workers ?? undefined,
      actual_work_days: record.actual_work_days ?? undefined,
      actual_cost: record.actual_cost ?? undefined,
      feedback_remark: record.feedback_remark ?? undefined,
    });
  };

  const handleFeedbackSubmit = async () => {
    if (!feedbackTarget) return;
    try {
      const values = await feedbackForm.validateFields();
      setFeedbackSubmitting(true);
      const res = await request.post(`/api/prediction/feedback/${feedbackTarget.prediction_id}`, {
        ...values,
        prediction_id: feedbackTarget.prediction_id,
      });
      const autoMsg = res.data?.data?.auto_retrain_msg;
      const autoRetrained = res.data?.data?.auto_retrained;
      if (autoRetrained) {
        message.success(`反馈已提交，${autoMsg}`, 5);
      } else {
        message.success(`反馈已提交。${autoMsg || '模型将从此次数据中学习'}`);
      }
      setFeedbackTarget(null);
      feedbackForm.resetFields();
      loadList();
    } catch (e: any) {
      if (e?.errorFields) return;
      message.error(e?.response?.data?.detail || '提交反馈失败');
    } finally { setFeedbackSubmitting(false); }
  };

  const columns = [
    { title: '编号', dataIndex: 'prediction_no', width: 130, render: (v: string) => <Text code style={{ fontSize: 12 }}>{v}</Text> },
    { title: '名称', dataIndex: 'prediction_name', width: 150 },
    { title: '模式', dataIndex: 'prediction_mode', width: 100, render: (v: string) => MODE_MAP[v] || v },
    { title: '水果', dataIndex: 'fruit_type', width: 80, render: (v: string) => FRUIT_LABEL[v] || v },
    {
      title: '预测 / 实际产量', width: 180,
      render: (_: any, r: Prediction) => {
        const pred = r.predicted_harvest_weight;
        const actual = r.actual_harvest_weight;
        if (!actual) return <Text style={{ fontSize: 12 }}>{pred ? `${pred} kg` : '-'}</Text>;
        const errPct = Math.abs(actual - pred) / Math.max(actual, 1) * 100;
        const color = errPct <= 10 ? '#52c41a' : errPct <= 20 ? '#faad14' : '#ff4d4f';
        return (
          <Space direction="vertical" size={0}>
            <Text style={{ fontSize: 12 }}>预测：{pred} kg</Text>
            <Text style={{ fontSize: 12, color }}>实际：{actual} kg（误差 {errPct.toFixed(1)}%）</Text>
          </Space>
        );
      },
    },
    { title: '工人数', dataIndex: 'predicted_workers', width: 70 },
    { title: '天数', dataIndex: 'predicted_work_days', width: 60 },
    { title: '总成本', dataIndex: 'total_cost', width: 90, render: (v: number) => v ? `¥${v}` : '-' },
    {
      title: '状态', dataIndex: 'prediction_status', width: 90,
      render: (s: string) => <Tag color={STATUS_MAP[s]?.color}>{STATUS_MAP[s]?.text || s}</Tag>,
    },
    {
      title: '操作', width: 160, fixed: 'right' as const,
      render: (_: any, r: Prediction) => (
        <Space size={4}>
          {r.prediction_status === 'draft' && (
            <>
              <Button size="small" icon={<EditOutlined />} onClick={() => handleEdit(r)}>编辑</Button>
              <Button size="small" type="primary" icon={<SendOutlined />} onClick={() => handleIssue(r)}>下达</Button>
            </>
          )}
          {r.prediction_status === 'issued' && (
            <Button size="small" type="primary" icon={<FormOutlined />} onClick={() => openFeedback(r)}
              style={{ background: '#52c41a', borderColor: '#52c41a' }}>
              填写反馈
            </Button>
          )}
          {r.prediction_status === 'completed' && (
            <Link to="/review">
              <Button size="small" icon={<EyeOutlined />}>查看复盘</Button>
            </Link>
          )}
        </Space>
      ),
    },
  ];

  return (
    <div style={{ minHeight: '100vh', background: '#f0f2f5', padding: '20px 24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <div>
          <Title level={3} style={{ margin: 0 }}>📊 预测管理</Title>
          <Text type="secondary" style={{ fontSize: 13 }}>创建采摘预测，智能估算产量与成本</Text>
        </div>
        <Link to="/"><Button icon={<HomeOutlined />}>返回首页</Button></Link>
      </div>

      {/* 流程说明 */}
      <Card style={{ ...cardStyle, marginBottom: 20, background: 'linear-gradient(135deg, #667eea22 0%, #764ba222 100%)', border: '1px solid #d9d9ff' }}>
        <Row align="middle" justify="center">
          {[
            { icon: '📝', label: '新建预测', desc: '填写参数，AI估算产量', color: '#1890ff' },
            { icon: '→', label: '', desc: '', color: '#ccc' },
            { icon: '📤', label: '下达任务', desc: '发送给采摘负责人', color: '#722ed1' },
            { icon: '→', label: '', desc: '', color: '#ccc' },
            { icon: '🌾', label: '实际采摘', desc: '按计划执行采摘', color: '#52c41a' },
            { icon: '→', label: '', desc: '', color: '#ccc' },
            { icon: '📊', label: '填写反馈', desc: '录入真实产量数据', color: '#fa8c16' },
            { icon: '→', label: '', desc: '', color: '#ccc' },
            { icon: '🤖', label: '模型学习', desc: '重新训练，提升准确率', color: '#eb2f96' },
          ].map((step, i) => (
            step.icon === '→'
              ? <Col key={i} style={{ color: '#bbb', fontSize: 18, padding: '0 4px' }}>→</Col>
              : (
                <Col key={i} style={{ textAlign: 'center', padding: '0 12px' }}>
                  <div style={{ fontSize: 22 }}>{step.icon}</div>
                  <div style={{ fontSize: 12, fontWeight: 600, color: step.color, marginTop: 2 }}>{step.label}</div>
                  <div style={{ fontSize: 11, color: '#888', marginTop: 1 }}>{step.desc}</div>
                </Col>
              )
          ))}
        </Row>
      </Card>

      {/* 表单卡片 */}
      <Card style={{ ...cardStyle, marginBottom: 20 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 4, height: 20, background: '#1890ff', borderRadius: 2 }} />
            <Title level={4} style={{ margin: 0 }}>{isEdit ? '编辑预测' : '新建预测'}</Title>
            {isEdit && <Tag color="blue">编辑中：{current?.prediction_name}</Tag>}
          </div>
          {isEdit && <Button icon={<ReloadOutlined />} onClick={resetForm}>新建</Button>}
        </div>

        <Form form={form} layout="vertical" requiredMark={false}>
          {/* 基本信息 */}
          <div style={{ background: '#fafafa', borderRadius: 8, padding: '16px 20px', marginBottom: 16 }}>
            <Text strong style={{ color: '#555', fontSize: 13, display: 'block', marginBottom: 14 }}>📋 基本信息</Text>
            <Row gutter={[16, 0]}>
              <Col xs={24} sm={12} lg={8}>
                <Form.Item name="prediction_name" label="预测名称" rules={[{ required: true, message: '请输入名称' }]}>
                  <Input placeholder="例：2024秋季苹果采摘" maxLength={50} showCount />
                </Form.Item>
              </Col>
              <Col xs={24} sm={12} lg={8}>
                <Form.Item name="prediction_mode" label="预测模式" rules={[{ required: true }]}>
                  <Select placeholder="选择模式" options={[
                    { label: '🎯 目标重量 — 按产量规划', value: 'target' },
                    { label: '💰 预算模式 — 按费用规划', value: 'budget' },
                    { label: '📦 规格需求 — 按脐橙大小规划', value: 'demand' },
                  ]} />
                </Form.Item>
              </Col>
              <Col xs={24} sm={12} lg={8}>
                <Form.Item name="fruit_type" label="主要水果" rules={[{ required: true }]}>
                  <Select placeholder="选择水果" options={FRUIT_OPTIONS} />
                </Form.Item>
              </Col>
            </Row>
          </div>

          {/* 目标参数 */}
          <div style={{ background: '#fafafa', borderRadius: 8, padding: '16px 20px', marginBottom: 16 }}>
            <Text strong style={{ color: '#555', fontSize: 13, display: 'block', marginBottom: 14 }}>🎯 目标参数</Text>
            <Row gutter={[16, 0]}>
              {mode === 'target' && (
                <Col xs={24} sm={12} lg={6}>
                  <Form.Item name="target_weight" label={<span>目标重量 <Text type="secondary">(kg)</Text></span>} rules={[{ required: true, message: '请输入目标重量' }]}>
                    <InputNumber style={{ width: '100%' }} min={1} max={999999} placeholder="例：5000" formatter={v => `${v}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')} />
                  </Form.Item>
                </Col>
              )}
              {mode === 'budget' && (
                <Col xs={24} sm={12} lg={6}>
                  <Form.Item name="budget" label={<span>预算金额 <Text type="secondary">(¥)</Text></span>} rules={[{ required: true, message: '请输入预算' }]}>
                    <InputNumber style={{ width: '100%' }} min={1} placeholder="例：50000" prefix="¥" formatter={v => `${v}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')} />
                  </Form.Item>
                </Col>
              )}
              <Col xs={24} sm={12} lg={6}>
                <Form.Item name="urgency" label="紧急程度">
                  <Select options={[
                    { label: '🟢 低 — 宽松排期', value: 'low' },
                    { label: '🔵 正常', value: 'normal' },
                    { label: '🟡 高 — 加快进度', value: 'high' },
                    { label: '🔴 紧急 — 全力以赴', value: 'urgent' },
                  ]} />
                </Form.Item>
              </Col>
            </Row>

            {mode === 'demand' && (
              <div style={{ marginTop: 8 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                  <Text strong style={{ fontSize: 13 }}>{isOrangeSizeDemand ? '脐橙大小需求明细' : '品类需求明细'}</Text>
                  <Button size="small" type="dashed" icon={<PlusOutlined />} onClick={() => setFruitDemands(p => [...p, { fruit_type: isOrangeSizeDemand ? 'medium' : 'apple', weight: 100 }])}>
                    {isOrangeSizeDemand ? '添加规格' : '添加品类'}
                  </Button>
                </div>
                {fruitDemands.length === 0
                  ? <Empty description={isOrangeSizeDemand ? '点击「添加规格」添加脐橙大小需求' : '点击「添加品类」添加需求'} image={Empty.PRESENTED_IMAGE_SIMPLE} style={{ margin: '12px 0' }} />
                  : fruitDemands.map((item, i) => (
                    <div key={i} style={{ display: 'flex', gap: 8, marginBottom: 8, alignItems: 'center', background: '#fff', padding: '8px 12px', borderRadius: 8, border: '1px solid #f0f0f0' }}>
                      <Select style={{ width: 140 }} value={item.fruit_type} options={isOrangeSizeDemand ? ORANGE_SIZE_OPTIONS : FRUIT_OPTIONS}
                        onChange={v => setFruitDemands(p => p.map((x, j) => j === i ? { ...x, fruit_type: v } : x))} />
                      <InputNumber style={{ flex: 1 }} min={1} value={item.weight} addonAfter="kg"
                        onChange={v => setFruitDemands(p => p.map((x, j) => j === i ? { ...x, weight: Number(v || 0) } : x))} />
                      <Button danger type="text" icon={<DeleteOutlined />} onClick={() => setFruitDemands(p => p.filter((_, j) => j !== i))} />
                    </div>
                  ))
                }
              </div>
            )}
          </div>

          {/* 环境参数 */}
          <div style={{ background: '#fafafa', borderRadius: 8, padding: '16px 20px', marginBottom: 20 }}>
            <Text strong style={{ color: '#555', fontSize: 13, display: 'block', marginBottom: 14 }}>🌿 环境参数</Text>
            <Row gutter={[16, 0]}>
              <Col xs={24} sm={8} lg={6}>
                <Form.Item name="season" label="季节">
                  <Select options={[
                    { label: '🌱 春季', value: 'spring' },
                    { label: '☀️ 夏季', value: 'summer' },
                    { label: '🍂 秋季', value: 'autumn' },
                    { label: '❄️ 冬季', value: 'winter' },
                  ]} />
                </Form.Item>
              </Col>
              <Col xs={24} sm={8} lg={6}>
                <Form.Item name="terrain_type" label="地形条件">
                  <Select options={[
                    { label: '🏞️ 平原 — 效率最高', value: 'plain' },
                    { label: '⛰️ 丘陵 — 效率中等', value: 'hilly' },
                    { label: '🏔️ 山地 — 效率较低', value: 'mountain' },
                  ]} />
                </Form.Item>
              </Col>
              <Col xs={24} sm={8} lg={6}>
                <Form.Item name="worker_skill_level" label={
                  <span>工人技能 <Tooltip title="技能等级影响采摘效率"><QuestionCircleOutlined style={{ color: '#aaa' }} /></Tooltip></span>
                }>
                  <Select options={[
                    { label: '🔰 低 — 新手工人', value: 'low' },
                    { label: '⭐ 中 — 普通工人', value: 'medium' },
                    { label: '🌟 高 — 熟练工人', value: 'high' },
                  ]} />
                </Form.Item>
              </Col>
              <Col xs={24} sm={8} lg={6}>
                <Form.Item name="weather_condition" label={
                  <span>天气情况 <Tooltip title="天气影响采摘效率与成本，雨天效率下降、成本上升"><QuestionCircleOutlined style={{ color: '#aaa' }} /></Tooltip></span>
                }>
                  <Select options={[
                    { label: '☀️ 晴天 — 最佳工况', value: 'sunny' },
                    { label: '⛅ 多云 — 较好', value: 'cloudy' },
                    { label: '🌧️ 雨天 — 效率下降', value: 'rainy' },
                    { label: '🌫️ 雾天 — 轻度影响', value: 'foggy' },
                    { label: '⛈️ 暴风雨 — 严重影响', value: 'stormy' },
                  ]} />
                </Form.Item>
              </Col>
            </Row>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <Button type="primary" size="large" icon={<SaveOutlined />} onClick={handleSubmit} loading={submitting}>
              {isEdit ? '保存更新' : '立即预测'}
            </Button>
          </div>
        </Form>
      </Card>

      {/* 列表卡片 */}
      <Card style={cardStyle}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 4, height: 20, background: '#1890ff', borderRadius: 2 }} />
            <Title level={4} style={{ margin: 0 }}>预测列表</Title>
            <Tag>{predictions.length} 条</Tag>
          </div>
          <Button type="primary" icon={<PlusOutlined />} onClick={resetForm}>新建预测</Button>
        </div>
        <Table
          columns={columns} dataSource={predictions} rowKey="prediction_id"
          loading={loading} size="middle" scroll={{ x: 1100 }}
          pagination={{ pageSize: 10, showSizeChanger: true, showTotal: t => `共 ${t} 条` }}
          rowClassName={(r) => r.prediction_id === current?.prediction_id ? 'ant-table-row-selected' : ''}
        />
      </Card>

      {/* 反馈弹窗（仅 issued 状态） */}
      <Modal
        title={
          <Space>
            <FormOutlined style={{ color: '#52c41a' }} />
            <span>填写实际采摘反馈</span>
            {feedbackTarget && <Tag color="blue">{feedbackTarget.prediction_name}</Tag>}
          </Space>
        }
        open={Boolean(feedbackTarget)}
        onCancel={() => { setFeedbackTarget(null); feedbackForm.resetFields(); }}
        onOk={handleFeedbackSubmit}
        confirmLoading={feedbackSubmitting}
        okText="提交反馈"
        cancelText="取消"
        width={680}
        okButtonProps={{ icon: <CheckOutlined /> }}
      >
        {feedbackTarget && (
          <>
            <div style={{ background: '#f0f5ff', borderRadius: 8, padding: '12px 16px', marginBottom: 20 }}>
              <Text strong style={{ fontSize: 13, color: '#1890ff', display: 'block', marginBottom: 10 }}>
                📊 原始预测值（供参考）
              </Text>
              <Row gutter={[16, 8]}>
                <Col span={6}><Text type="secondary" style={{ fontSize: 12 }}>预测产量</Text><br /><Text strong>{feedbackTarget.predicted_harvest_weight} kg</Text></Col>
                <Col span={6}><Text type="secondary" style={{ fontSize: 12 }}>预测工人</Text><br /><Text strong>{feedbackTarget.predicted_workers} 人</Text></Col>
                <Col span={6}><Text type="secondary" style={{ fontSize: 12 }}>预测天数</Text><br /><Text strong>{feedbackTarget.predicted_work_days} 天</Text></Col>
                <Col span={6}><Text type="secondary" style={{ fontSize: 12 }}>预测成本</Text><br /><Text strong>¥{feedbackTarget.total_cost}</Text></Col>
              </Row>
            </div>

            {feedbackTarget.fruit_type === 'orange' && feedbackTarget.size_demands?.length ? (
              <Alert
                message="本次需求按脐橙大小规格录入"
                description={feedbackTarget.size_demands.map(item => `${ORANGE_SIZE_LABEL[item.fruit_type] || item.fruit_type} ${item.weight} kg`).join('，')}
                type="info"
                showIcon
                style={{ marginBottom: 20, borderRadius: 8 }}
              />
            ) : null}

            <Alert
              message="填写真实数据后，系统将自动学习并提升下次预测准确率"
              type="info" showIcon style={{ marginBottom: 20, borderRadius: 8 }}
            />

            <Form form={feedbackForm} layout="vertical" requiredMark={false}>
              <Row gutter={16}>
                <Col span={12}>
                  <Form.Item
                    name="actual_harvest_weight"
                    label={<span>实际采摘重量 <Text type="secondary">(kg)</Text> <Text type="danger">*</Text></span>}
                    rules={[{ required: true, message: '请输入实际采摘重量' }, { type: 'number', min: 0.1, message: '必须大于0' }]}
                  >
                    <InputNumber style={{ width: '100%' }} min={0.1} step={0.1}
                      placeholder={`参考预测值：${feedbackTarget.predicted_harvest_weight} kg`}
                      addonAfter="kg" />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item name="actual_cost" label={<span>实际总成本 <Text type="secondary">(¥)</Text></span>}>
                    <InputNumber style={{ width: '100%' }} min={0} step={1}
                      placeholder={`参考预测值：¥${feedbackTarget.total_cost}`} prefix="¥" />
                  </Form.Item>
                </Col>
              </Row>
              <Row gutter={16}>
                <Col span={12}>
                  <Form.Item name="actual_workers" label={<span>实际使用工人数 <Text type="secondary">(人)</Text></span>}>
                    <InputNumber style={{ width: '100%' }} min={1} step={1}
                      placeholder={`参考预测值：${feedbackTarget.predicted_workers} 人`} addonAfter="人" />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item name="actual_work_days" label={<span>实际工作天数 <Text type="secondary">(天)</Text></span>}>
                    <InputNumber style={{ width: '100%' }} min={1} step={1}
                      placeholder={`参考预测值：${feedbackTarget.predicted_work_days} 天`} addonAfter="天" />
                  </Form.Item>
                </Col>
              </Row>
              <Form.Item name="feedback_remark" label="备注说明">
                <Input.TextArea rows={3} placeholder="例：天气影响导致产量偏低；工人效率超出预期..." maxLength={500} showCount />
              </Form.Item>
            </Form>
          </>
        )}
      </Modal>
    </div>
  );
}
