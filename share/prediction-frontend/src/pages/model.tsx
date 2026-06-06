import React, { useEffect, useState } from 'react';
import {
  Button, Card, Form, Input, Progress, Select, Table, Tag,
  Typography, message, Row, Col, Space, Tooltip, Statistic, Divider, Empty, Badge,
} from 'antd';
import {
  CheckCircleOutlined, PlusOutlined, HomeOutlined,
  ExperimentOutlined, DatabaseOutlined, ThunderboltOutlined,
  InfoCircleOutlined, ReloadOutlined, RiseOutlined, FallOutlined,
  MinusOutlined, TrophyOutlined,
} from '@ant-design/icons';
import { Link } from 'umi';
import request from '../utils/request';

const { Title, Text } = Typography;

interface ModelRecord {
  version_id: string; version_code: string; version_name: string;
  model_type: string; r2_score?: number; train_rmse?: number; test_rmse?: number;
  train_data_count: number; test_data_count: number; is_active: boolean;
  create_time: string; remark?: string;
}

interface TrendPoint {
  version_code: string;
  model_type: string;
  r2_score: number;
  train_rmse?: number;
  test_rmse?: number;
  train_data_count: number;
  create_time: string;
  is_active: boolean;
  r2_improvement?: number;
}

const cardStyle: React.CSSProperties = {
  borderRadius: 12, border: 'none', boxShadow: '0 2px 12px rgba(0,0,0,0.08)',
};

// R² 分数颜色
const r2Color = (v?: number) => {
  if (v === undefined || v === null) return '#999';
  if (v >= 0.8) return '#52c41a';
  if (v >= 0.6) return '#1890ff';
  if (v >= 0.4) return '#faad14';
  return '#ff4d4f';
};

const r2Label = (v?: number) => {
  if (v === undefined || v === null) return '-';
  if (v >= 0.8) return '优秀';
  if (v >= 0.6) return '良好';
  if (v >= 0.4) return '一般';
  return '较差';
};

export default function ModelPage() {
  const [models, setModels] = useState<ModelRecord[]>([]);
  const [trend, setTrend] = useState<TrendPoint[]>([]);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [training, setTraining] = useState(false);
  const [progress, setProgress] = useState(0);
  const [progressText, setProgressText] = useState('');
  const [form] = Form.useForm();

  useEffect(() => { loadModels(); loadTrend(); }, []);

  const loadModels = async () => {
    setLoading(true);
    try {
      const res = await request.get('/api/prediction/models');
      setModels(res.data.data || []);
    } catch { message.error('加载模型列表失败'); }
    finally { setLoading(false); }
  };

  const loadTrend = async () => {
    try {
      const res = await request.get('/api/prediction/model-trend');
      setTrend(res.data.data || []);
    } catch { /* 静默失败 */ }
  };

  const handleTrain = async () => {
    try {
      const values = await form.validateFields();
      let hyperParams: Record<string, any> = {};
      if (values.hyper_params?.trim()) {
        try { hyperParams = JSON.parse(values.hyper_params); }
        catch { message.error('超参数格式错误，请输入合法的 JSON'); return; }
      }

      setTraining(true); setProgress(10); setProgressText('正在连接数据源...');
      const steps = [
        [30, '正在加载历史数据...'],
        [50, '正在划分训练/测试集...'],
        [70, '正在训练模型...'],
        [85, '正在评估 R² 分数...'],
      ];
      let i = 0;
      const timer = window.setInterval(() => {
        if (i < steps.length) {
          setProgress(steps[i][0] as number);
          setProgressText(steps[i][1] as string);
          i++;
        }
      }, 600);

      await request.post('/api/prediction/train', {
        data_source: values.data_source,
        model_type: values.model_type,
        hyper_params: hyperParams,
      });

      window.clearInterval(timer);
      setProgress(100); setProgressText('训练完成！');
      setTimeout(() => {
        message.success('模型训练成功，R² 已基于真实数据计算');
        setShowForm(false); setTraining(false); setProgress(0); setProgressText('');
        form.resetFields(); loadModels(); loadTrend();
      }, 800);
    } catch (e: any) {
      setTraining(false); setProgress(0); setProgressText('');
      message.error(e?.response?.data?.detail || e?.message || '训练失败');
    }
  };

  const handleActivate = async (versionId: string) => {
    try {
      await request.post(`/api/prediction/models/activate/${versionId}`);
      message.success('模型已激活，后续预测将使用此模型');
      loadModels(); loadTrend();
    } catch { message.error('激活失败'); }
  };

  const activeModel = models.find(m => m.is_active);

  // ── 趋势图（纯 SVG，无需额外依赖） ──────────────────────────────
  const TrendChart = () => {
    if (trend.length < 2) return (
      <Empty
        image={Empty.PRESENTED_IMAGE_SIMPLE}
        description={
          <Text type="secondary" style={{ fontSize: 12 }}>
            至少需要 2 个有 R² 数据的模型版本才能显示趋势图。
            训练更多模型后，这里将展示 R² 随训练次数的提升曲线。
          </Text>
        }
      />
    );

    const W = 600, H = 200, PAD = { top: 20, right: 20, bottom: 40, left: 50 };
    const innerW = W - PAD.left - PAD.right;
    const innerH = H - PAD.top - PAD.bottom;

    const r2Values = trend.map(t => t.r2_score);
    const minR2 = Math.max(0, Math.min(...r2Values) - 0.05);
    const maxR2 = Math.min(1, Math.max(...r2Values) + 0.05);

    const xScale = (i: number) => PAD.left + (i / (trend.length - 1)) * innerW;
    const yScale = (v: number) => PAD.top + innerH - ((v - minR2) / (maxR2 - minR2)) * innerH;

    const points = trend.map((t, i) => `${xScale(i)},${yScale(t.r2_score)}`).join(' ');
    const areaPoints = [
      `${xScale(0)},${PAD.top + innerH}`,
      ...trend.map((t, i) => `${xScale(i)},${yScale(t.r2_score)}`),
      `${xScale(trend.length - 1)},${PAD.top + innerH}`,
    ].join(' ');

    // Y 轴刻度
    const yTicks = [0, 0.2, 0.4, 0.6, 0.8, 1.0].filter(v => v >= minR2 - 0.01 && v <= maxR2 + 0.01);

    return (
      <div style={{ overflowX: 'auto' }}>
        <svg width="100%" viewBox={`0 0 ${W} ${H}`} style={{ minWidth: 400 }}>
          <defs>
            <linearGradient id="r2Gradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1890ff" stopOpacity="0.3" />
              <stop offset="100%" stopColor="#1890ff" stopOpacity="0.02" />
            </linearGradient>
          </defs>

          {/* 网格线 */}
          {yTicks.map(v => (
            <g key={v}>
              <line x1={PAD.left} y1={yScale(v)} x2={PAD.left + innerW} y2={yScale(v)}
                stroke="#f0f0f0" strokeWidth="1" />
              <text x={PAD.left - 6} y={yScale(v) + 4} textAnchor="end"
                fontSize="10" fill="#aaa">{v.toFixed(1)}</text>
            </g>
          ))}

          {/* 0.6 良好线 */}
          {maxR2 >= 0.6 && minR2 <= 0.6 && (
            <line x1={PAD.left} y1={yScale(0.6)} x2={PAD.left + innerW} y2={yScale(0.6)}
              stroke="#52c41a" strokeWidth="1" strokeDasharray="4,3" opacity="0.5" />
          )}
          {/* 0.8 优秀线 */}
          {maxR2 >= 0.8 && minR2 <= 0.8 && (
            <line x1={PAD.left} y1={yScale(0.8)} x2={PAD.left + innerW} y2={yScale(0.8)}
              stroke="#1890ff" strokeWidth="1" strokeDasharray="4,3" opacity="0.5" />
          )}

          {/* 面积填充 */}
          <polygon points={areaPoints} fill="url(#r2Gradient)" />

          {/* 折线 */}
          <polyline points={points} fill="none" stroke="#1890ff" strokeWidth="2.5"
            strokeLinejoin="round" strokeLinecap="round" />

          {/* 数据点 */}
          {trend.map((t, i) => (
            <g key={i}>
              <circle cx={xScale(i)} cy={yScale(t.r2_score)} r="5"
                fill={t.is_active ? '#ff4d4f' : '#1890ff'} stroke="#fff" strokeWidth="2" />
              {/* R² 值标注 */}
              <text x={xScale(i)} y={yScale(t.r2_score) - 10} textAnchor="middle"
                fontSize="10" fill={t.is_active ? '#ff4d4f' : '#1890ff'} fontWeight="600">
                {t.r2_score.toFixed(3)}
              </text>
              {/* 提升标注 */}
              {t.r2_improvement != null && (
                <text x={xScale(i)} y={yScale(t.r2_score) - 22} textAnchor="middle"
                  fontSize="9" fill={t.r2_improvement >= 0 ? '#52c41a' : '#ff4d4f'}>
                  {t.r2_improvement >= 0 ? '▲' : '▼'}{Math.abs(t.r2_improvement).toFixed(1)}%
                </text>
              )}
              {/* X 轴版本号 */}
              <text x={xScale(i)} y={H - 8} textAnchor="middle" fontSize="9" fill="#aaa">
                {t.version_code.slice(0, 6)}
              </text>
            </g>
          ))}

          {/* 坐标轴 */}
          <line x1={PAD.left} y1={PAD.top} x2={PAD.left} y2={PAD.top + innerH}
            stroke="#d9d9d9" strokeWidth="1" />
          <line x1={PAD.left} y1={PAD.top + innerH} x2={PAD.left + innerW} y2={PAD.top + innerH}
            stroke="#d9d9d9" strokeWidth="1" />

          {/* Y 轴标签 */}
          <text x={12} y={PAD.top + innerH / 2} textAnchor="middle" fontSize="10" fill="#888"
            transform={`rotate(-90, 12, ${PAD.top + innerH / 2})`}>R² 分数</text>
        </svg>

        {/* 图例 */}
        <div style={{ display: 'flex', gap: 16, marginTop: 8, flexWrap: 'wrap' }}>
          <Space size={4}>
            <div style={{ width: 10, height: 10, borderRadius: '50%', background: '#ff4d4f', border: '2px solid #fff', boxShadow: '0 0 0 1px #ff4d4f' }} />
            <Text style={{ fontSize: 11 }}>当前激活版本</Text>
          </Space>
          <Space size={4}>
            <div style={{ width: 10, height: 10, borderRadius: '50%', background: '#1890ff', border: '2px solid #fff', boxShadow: '0 0 0 1px #1890ff' }} />
            <Text style={{ fontSize: 11 }}>历史版本</Text>
          </Space>
          <Space size={4}>
            <div style={{ width: 20, height: 2, background: '#52c41a', opacity: 0.5 }} />
            <Text style={{ fontSize: 11 }}>良好线（0.6）</Text>
          </Space>
          <Space size={4}>
            <div style={{ width: 20, height: 2, background: '#1890ff', opacity: 0.5 }} />
            <Text style={{ fontSize: 11 }}>优秀线（0.8）</Text>
          </Space>
        </div>
      </div>
    );
  };

  const columns = [
    {
      title: '版本', dataIndex: 'version_code', width: 130,
      render: (v: string, r: ModelRecord) => (
        <Space direction="vertical" size={2}>
          <Text code style={{ fontSize: 11 }}>{v}</Text>
          {r.is_active && <Tag color="green" style={{ fontSize: 10, padding: '0 4px' }}>当前激活</Tag>}
        </Space>
      ),
    },
    {
      title: '模型类型', dataIndex: 'model_type', width: 140,
      render: (t: string) => {
        const map: Record<string, string> = { sciw: 'SCIW 自适应', random_forest: '随机森林' };
        return <Tag color="blue">{map[t] || t}</Tag>;
      },
    },
    {
      title: <span>R² 分数 <Tooltip title="R²越接近1说明模型拟合越好。必须有真实反馈数据（实际产量+工人数+天数）才能计算，数据越多越准确。"><InfoCircleOutlined style={{ color: '#aaa' }} /></Tooltip></span>,
      dataIndex: 'r2_score', width: 150,
      render: (v?: number) => {
        if (v === undefined || v === null) return (
          <Tooltip title="暂无真实反馈数据，完成预测后填写实际产量即可获得R²">
            <Tag color="default">待反馈数据</Tag>
          </Tooltip>
        );
        return (
          <Space>
            <Text strong style={{ color: r2Color(v), fontSize: 15 }}>{v.toFixed(4)}</Text>
            <Tag color={v >= 0.6 ? 'green' : v >= 0.4 ? 'orange' : 'red'} style={{ fontSize: 10 }}>{r2Label(v)}</Tag>
          </Space>
        );
      },
    },
    {
      title: 'RMSE', dataIndex: 'test_rmse', width: 90,
      render: (v?: number) => v != null ? <Text style={{ fontSize: 13 }}>{v.toFixed(2)}</Text> : '-',
    },
    {
      title: '训练/测试样本', width: 120,
      render: (_: any, r: ModelRecord) => (
        <Space direction="vertical" size={0}>
          <Text style={{ fontSize: 12 }}>训练：{r.train_data_count} 条</Text>
          <Text type="secondary" style={{ fontSize: 12 }}>测试：{r.test_data_count} 条</Text>
        </Space>
      ),
    },
    {
      title: '状态', dataIndex: 'is_active', width: 90,
      render: (v: boolean) => <Tag color={v ? 'green' : 'default'}>{v ? '✅ 已激活' : '未激活'}</Tag>,
    },
    { title: '训练时间', dataIndex: 'create_time', width: 160, render: (v: string) => <Text style={{ fontSize: 12 }}>{v}</Text> },
    {
      title: '操作', width: 100, fixed: 'right' as const,
      render: (_: any, r: ModelRecord) => !r.is_active && (
        <Button type="primary" size="small" icon={<CheckCircleOutlined />} onClick={() => handleActivate(r.version_id)}>
          激活
        </Button>
      ),
    },
  ];

  return (
    <div style={{ minHeight: '100vh', background: '#f0f2f5', padding: '20px 24px' }}>
      {/* 顶栏 */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <div>
          <Title level={3} style={{ margin: 0 }}>🤖 模型管理</Title>
          <Text type="secondary" style={{ fontSize: 13 }}>训练和管理预测模型，R² 基于真实数据计算</Text>
        </div>
        <Link to="/"><Button icon={<HomeOutlined />}>返回首页</Button></Link>
      </div>

      {/* 当前激活模型概览 */}
      {activeModel && (
        <Card style={{ ...cardStyle, marginBottom: 20, background: 'linear-gradient(135deg, #e6f7ff 0%, #f0f5ff 100%)', border: '1px solid #91d5ff' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
            <ThunderboltOutlined style={{ color: '#1890ff', fontSize: 16 }} />
            <Text strong style={{ color: '#1890ff', fontSize: 15 }}>当前激活模型</Text>
          </div>
          <Row gutter={[24, 0]}>
            <Col xs={24} sm={6}>
              <Statistic title="版本号" value={activeModel.version_code} valueStyle={{ fontSize: 14, fontFamily: 'monospace' }} />
            </Col>
            <Col xs={24} sm={6}>
              <Statistic
                title="R² 分数"
                value={activeModel.r2_score != null ? activeModel.r2_score.toFixed(4) : '待反馈数据'}
                valueStyle={{ color: r2Color(activeModel.r2_score ?? undefined), fontSize: 22 }}
                suffix={activeModel.r2_score != null
                  ? <span style={{ fontSize: 13, color: r2Color(activeModel.r2_score) }}>（{r2Label(activeModel.r2_score)}）</span>
                  : <Tooltip title="完成预测后填写实际产量，重新训练即可获得R²"><InfoCircleOutlined style={{ color: '#aaa', fontSize: 13 }} /></Tooltip>
                }
              />
              {activeModel.r2_score != null && (
                <div style={{ marginTop: 8, fontSize: 12, color: '#666', lineHeight: 1.6 }}>
                  {activeModel.r2_score >= 0.8
                    ? '✅ 模型预测非常准确，误差通常在 5% 以内'
                    : activeModel.r2_score >= 0.6
                      ? '🔵 模型预测较准确，误差通常在 10-15% 以内'
                      : activeModel.r2_score >= 0.4
                        ? '⚠️ 模型有一定误差，建议补充更多反馈数据后重新训练'
                        : '❌ 模型误差较大，需要更多真实反馈数据才能提升'}
                </div>
              )}
            </Col>
            <Col xs={24} sm={6}>
              <Statistic title="训练样本" value={activeModel.train_data_count} suffix="条" />
            </Col>
            <Col xs={24} sm={6}>
              <Statistic title="测试样本" value={activeModel.test_data_count} suffix="条" />
            </Col>
          </Row>
          {activeModel.remark && (
            <Text type="secondary" style={{ fontSize: 12, marginTop: 8, display: 'block' }}>
              📝 {activeModel.remark}
            </Text>
          )}
        </Card>
      )}

      {/* 模型提升趋势图 */}
      <Card style={{ ...cardStyle, marginBottom: 20 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 4, height: 20, background: '#722ed1', borderRadius: 2 }} />
            <Title level={4} style={{ margin: 0 }}>📈 模型提升趋势</Title>
            <Tooltip title="每次训练后 R² 的变化曲线，R² 越接近 1 说明模型越准确。需要有真实反馈数据才能计算 R²。">
              <InfoCircleOutlined style={{ color: '#aaa' }} />
            </Tooltip>
          </div>
          <Button size="small" icon={<ReloadOutlined />} onClick={loadTrend}>刷新</Button>
        </div>

        {trend.length > 0 && (
          <Row gutter={[16, 8]} style={{ marginBottom: 16 }}>
            <Col xs={8} sm={6} lg={4}>
              <div style={{ textAlign: 'center', background: '#f6ffed', borderRadius: 8, padding: '10px 8px', border: '1px solid #b7eb8f' }}>
                <div style={{ fontSize: 20, fontWeight: 700, color: '#52c41a' }}>{trend.length}</div>
                <div style={{ fontSize: 11, color: '#888' }}>训练版本</div>
              </div>
            </Col>
            <Col xs={8} sm={6} lg={4}>
              <div style={{ textAlign: 'center', background: '#e6f7ff', borderRadius: 8, padding: '10px 8px', border: '1px solid #91d5ff' }}>
                <div style={{ fontSize: 20, fontWeight: 700, color: '#1890ff' }}>
                  {trend.length > 0 ? trend[trend.length - 1].r2_score.toFixed(3) : '-'}
                </div>
                <div style={{ fontSize: 11, color: '#888' }}>最新 R²</div>
              </div>
            </Col>
            {trend.length >= 2 && (() => {
              const first = trend[0].r2_score;
              const last = trend[trend.length - 1].r2_score;
              const delta = last - first;
              return (
                <Col xs={8} sm={6} lg={4}>
                  <div style={{
                    textAlign: 'center', borderRadius: 8, padding: '10px 8px',
                    background: delta >= 0 ? '#f6ffed' : '#fff1f0',
                    border: `1px solid ${delta >= 0 ? '#b7eb8f' : '#ffa39e'}`,
                  }}>
                    <div style={{ fontSize: 20, fontWeight: 700, color: delta >= 0 ? '#52c41a' : '#ff4d4f' }}>
                      {delta >= 0 ? '+' : ''}{(delta * 100).toFixed(1)}%
                    </div>
                    <div style={{ fontSize: 11, color: '#888' }}>总提升</div>
                  </div>
                </Col>
              );
            })()}
          </Row>
        )}

        <TrendChart />
        <div style={{ marginTop: 16, padding: '12px 16px', background: '#fafafa', borderRadius: 8, fontSize: 12, color: '#666', lineHeight: 1.8 }}>
          <strong>如何让模型越来越准？</strong><br />
          1. 在「预测管理」创建预测并下达任务<br />
          2. 采摘完成后填写实际产量（反馈）<br />
          3. 回到此页面点击「开始训练」，系统会用新的反馈数据重新训练<br />
          4. 训练完成后 R² 分数会更新，折线图会新增一个点 — 如果点在上升，说明模型变准了
        </div>
      </Card>

      {/* 训练表单 */}
      <Card style={{ ...cardStyle, marginBottom: 20 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: showForm ? 20 : 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 4, height: 20, background: '#52c41a', borderRadius: 2 }} />
            <Title level={4} style={{ margin: 0 }}>训练新模型</Title>
          </div>
          {!showForm
            ? <Button type="primary" icon={<PlusOutlined />} onClick={() => setShowForm(true)}>开始训练</Button>
            : <Button icon={<ReloadOutlined />} onClick={() => { setShowForm(false); form.resetFields(); }}>收起</Button>
          }
        </div>

        {showForm && (
          <Form form={form} layout="vertical" requiredMark={false}
            initialValues={{ data_source: 'database', model_type: 'sciw' }}>

            {training ? (
              <div style={{ padding: '24px 0' }}>
                <Progress percent={progress} status={progress === 100 ? 'success' : 'active'} strokeColor={{ '0%': '#108ee9', '100%': '#87d068' }} />
                <Text type="secondary" style={{ marginTop: 12, display: 'block', textAlign: 'center' }}>
                  {progressText}
                </Text>
              </div>
            ) : (
              <>
                <div style={{ background: '#fafafa', borderRadius: 8, padding: '16px 20px', marginBottom: 16 }}>
                  <Text strong style={{ color: '#555', fontSize: 13, display: 'block', marginBottom: 14 }}>
                    <DatabaseOutlined style={{ marginRight: 6 }} />数据与模型配置
                  </Text>
                  <Row gutter={[16, 0]}>
                    <Col xs={24} sm={12} lg={8}>
                      <Form.Item name="data_source" label={
                        <span>数据源 <Tooltip title="输入 database 使用数据库历史记录，或输入 CSV/JSON 文件路径"><InfoCircleOutlined style={{ color: '#aaa' }} /></Tooltip></span>
                      } rules={[{ required: true, message: '必填' }]}>
                        <Select options={[
                          { label: '🗄️ 数据库历史记录', value: 'database' },
                        ]} placeholder="选择数据源" />
                      </Form.Item>
                    </Col>
                    <Col xs={24} sm={12} lg={8}>
                      <Form.Item name="model_type" label="模型算法" rules={[{ required: true }]}>
                        <Select options={[
                          { label: '🧠 SCIW 自适应模型（推荐）', value: 'sciw' },
                          { label: '🌲 随机森林', value: 'random_forest' },
                        ]} />
                      </Form.Item>
                    </Col>
                  </Row>
                </div>

                <div style={{ background: '#fafafa', borderRadius: 8, padding: '16px 20px', marginBottom: 20 }}>
                  <Text strong style={{ color: '#555', fontSize: 13, display: 'block', marginBottom: 6 }}>
                    <ExperimentOutlined style={{ marginRight: 6 }} />超参数配置
                    <Text type="secondary" style={{ fontWeight: 400, marginLeft: 8, fontSize: 12 }}>（可选，留空使用默认值）</Text>
                  </Text>
                  <Form.Item name="hyper_params" style={{ marginBottom: 0 }}>
                    <Input.TextArea
                      rows={3}
                      placeholder={'{\n  "n_estimators": 200,\n  "max_depth": 8\n}'}
                      style={{ fontFamily: 'monospace', fontSize: 13 }}
                    />
                  </Form.Item>
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                  <Button onClick={() => { setShowForm(false); form.resetFields(); }}>取消</Button>
                  <Button type="primary" icon={<ThunderboltOutlined />} onClick={handleTrain} loading={training}>
                    开始训练
                  </Button>
                </div>
              </>
            )}
          </Form>
        )}
      </Card>

      {/* 模型列表 */}
      <Card style={cardStyle}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 4, height: 20, background: '#52c41a', borderRadius: 2 }} />
            <Title level={4} style={{ margin: 0 }}>模型列表</Title>
            <Tag>{models.length} 个版本</Tag>
          </div>
          <Button icon={<ReloadOutlined />} onClick={loadModels} loading={loading}>刷新</Button>
        </div>
        <Table
          columns={columns} dataSource={models} rowKey="version_id"
          loading={loading} size="middle" scroll={{ x: 1000 }}
          pagination={{ pageSize: 10, showSizeChanger: true, showTotal: t => `共 ${t} 个模型` }}
          rowClassName={(r) => r.is_active ? 'ant-table-row-selected' : ''}
        />
      </Card>
    </div>
  );
}
