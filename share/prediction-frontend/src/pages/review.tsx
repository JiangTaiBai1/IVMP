import React, { useEffect, useState } from 'react';
import {
  Button, Card, Col, Empty, Row, Space, Statistic, Table, Tag,
  Tooltip, Typography, message, Progress, Divider, Badge,
} from 'antd';
import {
  HomeOutlined, ReloadOutlined, CheckCircleOutlined,
  WarningOutlined, CloseCircleOutlined, TrophyOutlined,
  ArrowUpOutlined, ArrowDownOutlined, MinusOutlined,
} from '@ant-design/icons';
import { Link } from 'umi';
import request from '../utils/request';

const { Title, Text } = Typography;

interface ReviewRecord {
  prediction_id: string;
  prediction_no: string;
  prediction_name: string;
  fruit_type: string;
  create_time: string;
  predicted_weight: number;
  actual_weight: number;
  weight_error: number;
  weight_error_pct: number;
  predicted_workers?: number;
  actual_workers?: number;
  predicted_days?: number;
  actual_days?: number;
  predicted_cost: number;
  actual_cost: number;
  cost_error_pct?: number;
  feedback_remark?: string;
  accuracy_level: '优秀' | '良好' | '一般' | '较差';
}

interface Summary {
  total_reviewed: number;
  avg_error_pct: number;
  excellent_count: number;
  good_count: number;
  fair_count: number;
  poor_count: number;
}

const FRUIT_LABEL: Record<string, string> = {
  apple: '🍎 苹果', pear: '🍐 梨', grape: '🍇 葡萄',
  orange: '🍊 橙子', strawberry: '🍓 草莓',
};

const LEVEL_CONFIG = {
  优秀: { color: '#52c41a', bg: '#f6ffed', border: '#b7eb8f', icon: <TrophyOutlined />, rangeDesc: '误差 ≤5%' },
  良好: { color: '#1890ff', bg: '#e6f7ff', border: '#91d5ff', icon: <CheckCircleOutlined />, rangeDesc: '误差 ≤10%' },
  一般: { color: '#faad14', bg: '#fffbe6', border: '#ffe58f', icon: <WarningOutlined />, rangeDesc: '误差 ≤20%' },
  较差: { color: '#ff4d4f', bg: '#fff1f0', border: '#ffa39e', icon: <CloseCircleOutlined />, rangeDesc: '误差 >20%' },
};

const cardStyle: React.CSSProperties = {
  borderRadius: 12, border: 'none', boxShadow: '0 2px 12px rgba(0,0,0,0.08)',
};

// 误差方向箭头
const ErrorArrow = ({ error }: { error: number }) => {
  if (Math.abs(error) < 0.01) return <MinusOutlined style={{ color: '#52c41a' }} />;
  if (error > 0) return <ArrowUpOutlined style={{ color: '#52c41a' }} />;
  return <ArrowDownOutlined style={{ color: '#ff4d4f' }} />;
};

// 对比行组件
const CompareRow = ({ label, pred, actual, unit, errPct }: {
  label: string; pred?: number; actual?: number; unit: string; errPct?: number;
}) => {
  if (pred == null || actual == null) return null;
  const err = actual - pred;
  const color = errPct != null
    ? (errPct <= 10 ? '#52c41a' : errPct <= 20 ? '#faad14' : '#ff4d4f')
    : '#666';
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center',
      padding: '6px 0', borderBottom: '1px solid #f0f0f0' }}>
      <Text type="secondary" style={{ fontSize: 12, width: 60 }}>{label}</Text>
      <Text style={{ fontSize: 12 }}>预测 {pred}{unit}</Text>
      <Text style={{ fontSize: 12, color }}>
        实际 {actual}{unit}
        {errPct != null && <span style={{ marginLeft: 4 }}>({errPct.toFixed(1)}%)</span>}
      </Text>
    </div>
  );
};

export default function ReviewPage() {
  const [records, setRecords] = useState<ReviewRecord[]>([]);
  const [summary, setSummary] = useState<Summary | null>(null);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);

  useEffect(() => { loadData(1); }, []);

  const loadData = async (p: number) => {
    setLoading(true);
    try {
      const res = await request.get('/api/prediction/review', { params: { page: p, page_size: 20 } });
      setRecords(res.data.data || []);
      setTotal(res.data.total || 0);
      setSummary(res.data.summary || null);
      setPage(p);
    } catch {
      message.error('加载反馈复盘失败');
    } finally {
      setLoading(false);
    }
  };

  const columns = [
    {
      title: '预测编号', dataIndex: 'prediction_no', width: 130,
      render: (v: string) => <Text code style={{ fontSize: 11 }}>{v}</Text>,
    },
    {
      title: '名称 / 水果', width: 160,
      render: (_: any, r: ReviewRecord) => (
        <Space direction="vertical" size={2}>
          <Text style={{ fontSize: 13 }}>{r.prediction_name}</Text>
          <Text type="secondary" style={{ fontSize: 11 }}>{FRUIT_LABEL[r.fruit_type] || r.fruit_type}</Text>
        </Space>
      ),
    },
    {
      title: '产量对比', width: 200,
      render: (_: any, r: ReviewRecord) => {
        const cfg = LEVEL_CONFIG[r.accuracy_level];
        return (
          <div style={{ background: cfg.bg, borderRadius: 8, padding: '8px 12px',
            border: `1px solid ${cfg.border}` }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
              <Text style={{ fontSize: 12 }}>预测：<strong>{r.predicted_weight} kg</strong></Text>
              <Text style={{ fontSize: 12, color: cfg.color }}>
                实际：<strong>{r.actual_weight} kg</strong>
              </Text>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <ErrorArrow error={r.weight_error} />
              <Text style={{ fontSize: 12, color: cfg.color }}>
                误差 {r.weight_error > 0 ? '+' : ''}{r.weight_error} kg（{r.weight_error_pct.toFixed(1)}%）
              </Text>
            </div>
          </div>
        );
      },
    },
    {
      title: '精度等级', dataIndex: 'accuracy_level', width: 100,
      render: (v: keyof typeof LEVEL_CONFIG) => {
        const cfg = LEVEL_CONFIG[v];
        return (
          <Tag color={cfg.color} style={{ borderRadius: 6 }}>
            {cfg.icon} {v}
          </Tag>
        );
      },
    },
    {
      title: '工人 / 天数', width: 130,
      render: (_: any, r: ReviewRecord) => (
        <Space direction="vertical" size={2}>
          {r.predicted_workers != null && r.actual_workers != null && (
            <Text style={{ fontSize: 12 }}>
              工人：{r.predicted_workers}→<strong>{r.actual_workers}</strong>人
            </Text>
          )}
          {r.predicted_days != null && r.actual_days != null && (
            <Text style={{ fontSize: 12 }}>
              天数：{r.predicted_days}→<strong>{r.actual_days}</strong>天
            </Text>
          )}
        </Space>
      ),
    },
    {
      title: '成本对比', width: 150,
      render: (_: any, r: ReviewRecord) => {
        if (!r.actual_cost) return <Text type="secondary">-</Text>;
        const errPct = r.cost_error_pct;
        const color = errPct != null ? (errPct <= 10 ? '#52c41a' : errPct <= 20 ? '#faad14' : '#ff4d4f') : '#666';
        return (
          <Space direction="vertical" size={2}>
            <Text style={{ fontSize: 12 }}>预测：¥{r.predicted_cost}</Text>
            <Text style={{ fontSize: 12, color }}>
              实际：¥{r.actual_cost}
              {errPct != null && <span>（{errPct.toFixed(1)}%）</span>}
            </Text>
          </Space>
        );
      },
    },
    {
      title: '备注', dataIndex: 'feedback_remark', width: 160,
      render: (v?: string) => v
        ? <Tooltip title={v}><Text type="secondary" style={{ fontSize: 12 }} ellipsis>{v}</Text></Tooltip>
        : <Text type="secondary" style={{ fontSize: 12 }}>-</Text>,
    },
    {
      title: '时间', dataIndex: 'create_time', width: 120,
      render: (v: string) => <Text style={{ fontSize: 11 }}>{v?.slice(0, 10)}</Text>,
    },
  ];

  const accuracyRate = summary && summary.total_reviewed > 0
    ? Math.round((summary.excellent_count + summary.good_count) / summary.total_reviewed * 100)
    : 0;

  return (
    <div style={{ minHeight: '100vh', background: '#f0f2f5', padding: '20px 24px' }}>
      {/* 顶栏 */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <div>
          <Title level={3} style={{ margin: 0 }}>📋 反馈复盘</Title>
          <Text type="secondary" style={{ fontSize: 13 }}>查看已完成预测的实际结果，分析预测准确率</Text>
        </div>
        <Space>
          <Button icon={<ReloadOutlined />} onClick={() => loadData(page)} loading={loading}>刷新</Button>
          <Link to="/"><Button icon={<HomeOutlined />}>返回首页</Button></Link>
        </Space>
      </div>

      {/* 说明横幅 */}
      <Card style={{ ...cardStyle, marginBottom: 16, background: '#fffbe6', border: '1px solid #ffe58f' }}>
        <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
          <span style={{ fontSize: 20 }}>💡</span>
          <div style={{ fontSize: 13, color: '#666', lineHeight: 1.8 }}>
            <strong style={{ color: '#333' }}>这里展示的是什么？</strong><br />
            每一行是一次已完成的预测，对比了「AI预测值」和「实际采摘值」。误差越小说明模型越准。<br />
            <strong style={{ color: '#333' }}>如何让误差越来越小？</strong>
            每次采摘完成后填写真实数据 → 去「模型管理」重新训练 → 下次预测就会更准。
          </div>
        </div>
      </Card>

      {/* 汇总统计卡片 */}
      {summary && summary.total_reviewed > 0 ? (
        <Row gutter={[16, 16]} style={{ marginBottom: 20 }}>
          {/* 总体准确率 */}
          <Col xs={24} sm={12} lg={6}>
            <Card style={{ ...cardStyle, background: 'linear-gradient(135deg, #667eea22 0%, #764ba222 100%)', border: '1px solid #d9d9ff' }}>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 13, color: '#888', marginBottom: 8 }}>综合准确率</div>
                <Progress
                  type="circle" percent={accuracyRate} width={80}
                  strokeColor={accuracyRate >= 80 ? '#52c41a' : accuracyRate >= 60 ? '#1890ff' : '#faad14'}
                  format={p => <span style={{ fontSize: 16, fontWeight: 700 }}>{p}%</span>}
                />
                <div style={{ fontSize: 12, color: '#888', marginTop: 8 }}>
                  优秀+良好 / 共{summary.total_reviewed}条
                </div>
              </div>
            </Card>
          </Col>

          {/* 平均误差 */}
          <Col xs={24} sm={12} lg={6}>
            <Card style={cardStyle}>
              <Statistic
                title="平均产量误差"
                value={summary.avg_error_pct}
                suffix="%"
                precision={2}
                valueStyle={{
                  color: summary.avg_error_pct <= 10 ? '#52c41a'
                    : summary.avg_error_pct <= 20 ? '#faad14' : '#ff4d4f',
                  fontSize: 28,
                }}
              />
              <Text type="secondary" style={{ fontSize: 12 }}>
                {summary.avg_error_pct <= 10 ? '✅ 预测精度良好' : summary.avg_error_pct <= 20 ? '⚠️ 有提升空间' : '❌ 需要更多训练数据'}
              </Text>
            </Card>
          </Col>

          {/* 精度分布 */}
          <Col xs={24} sm={24} lg={12}>
            <Card style={cardStyle}>
              <div style={{ fontSize: 13, color: '#888', marginBottom: 12 }}>精度分布</div>
              <Row gutter={[8, 8]}>
                {([
                  { key: '优秀' as const, count: summary.excellent_count, rangeDesc: '≤5%' },
                  { key: '良好' as const, count: summary.good_count,      rangeDesc: '≤10%' },
                  { key: '一般' as const, count: summary.fair_count,      rangeDesc: '≤20%' },
                  { key: '较差' as const, count: summary.poor_count,      rangeDesc: '>20%' },
                ] as const).map(item => {
                  const cfg = LEVEL_CONFIG[item.key];
                  return (
                  <Col span={6} key={item.key}>
                    <div style={{ textAlign: 'center', background: cfg.bg, borderRadius: 8,
                      padding: '10px 4px', border: `1px solid ${cfg.border}` }}>
                      <div style={{ fontSize: 22, fontWeight: 700, color: cfg.color }}>{item.count}</div>
                      <div style={{ fontSize: 12, color: cfg.color }}>{item.key}</div>
                      <div style={{ fontSize: 10, color: '#aaa' }}>{item.rangeDesc}</div>
                    </div>
                  </Col>
                  );
                })}
              </Row>
            </Card>
          </Col>
        </Row>
      ) : !loading && (
        <Card style={{ ...cardStyle, marginBottom: 20 }}>
          <Empty
            image={Empty.PRESENTED_IMAGE_SIMPLE}
            description={
              <div>
                <div style={{ fontSize: 14, marginBottom: 8 }}>暂无反馈数据</div>
                <Text type="secondary" style={{ fontSize: 12 }}>
                  在「预测管理」页面完成预测后，填写实际采摘数据，即可在此查看复盘分析
                </Text>
              </div>
            }
          >
            <Link to="/prediction">
              <Button type="primary">前往填写反馈</Button>
            </Link>
          </Empty>
        </Card>
      )}

      {/* 明细表格 */}
      {(records.length > 0 || loading) && (
        <Card style={cardStyle}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div style={{ width: 4, height: 20, background: '#1890ff', borderRadius: 2 }} />
              <Title level={4} style={{ margin: 0 }}>反馈明细</Title>
              <Tag>{total} 条</Tag>
            </div>
          </div>
          <Table
            columns={columns}
            dataSource={records}
            rowKey="prediction_id"
            loading={loading}
            size="middle"
            scroll={{ x: 1200 }}
            pagination={{
              current: page,
              pageSize: 20,
              total,
              showTotal: t => `共 ${t} 条`,
              onChange: (p) => loadData(p),
            }}
            rowClassName={(r) => {
              if (r.accuracy_level === '优秀') return 'review-row-excellent';
              if (r.accuracy_level === '较差') return 'review-row-poor';
              return '';
            }}
          />
        </Card>
      )}
    </div>
  );
}
