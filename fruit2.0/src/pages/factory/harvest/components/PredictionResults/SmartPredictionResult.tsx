import React from 'react';
import { Row, Col, Statistic, Typography, Space, Tag, Divider, Progress } from 'antd';
import {
  DollarOutlined, TeamOutlined, FieldTimeOutlined, RiseOutlined,
  RobotOutlined, SafetyCertificateOutlined, ThunderboltOutlined,
} from '@ant-design/icons';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell, Legend,
} from 'recharts';

const { Text, Title } = Typography;

const COLORS = ['#667eea', '#52c41a', '#faad14', '#ff7875'];

interface SmartPredictionResultProps {
  smartPredictionResult: any;
  theme: any;
}

const MetricCard: React.FC<{ icon: React.ReactNode; label: string; value: any; unit?: string; color: string; bg: string }> = ({
  icon, label, value, unit, color, bg,
}) => (
  <div style={{
    background: bg,
    borderRadius: 12,
    padding: '16px 20px',
    display: 'flex',
    alignItems: 'center',
    gap: 16,
    border: `1px solid ${color}30`,
  }}>
    <div style={{
      width: 48, height: 48, borderRadius: 12,
      background: `${color}18`,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontSize: 22, color,
    }}>
      {icon}
    </div>
    <div>
      <div style={{ fontSize: 12, color: '#8c8c8c', marginBottom: 2 }}>{label}</div>
      <div style={{ fontSize: 22, fontWeight: 700, color, lineHeight: 1.2 }}>
        {value}<span style={{ fontSize: 13, fontWeight: 400, marginLeft: 4, color: '#595959' }}>{unit}</span>
      </div>
    </div>
  </div>
);

export const SmartPredictionResult: React.FC<SmartPredictionResultProps> = ({ smartPredictionResult, theme }) => {
  if (!smartPredictionResult) return null;

  const r = smartPredictionResult;
  const totalCost = Number(r.cost?.totalCost || 0);
  const laborCost = Number(r.cost?.laborCost || r.cost?.costBreakdown?.laborCost || 0);
  const materialCost = Number(r.cost?.materialCost || r.cost?.costBreakdown?.lossCost || 0);
  const transportCost = Number(r.cost?.transportCost || r.cost?.costBreakdown?.energyCost || 0);
  const workers = r.resources?.workers || 0;
  const weight = Number(r.weight || 0);
  const days = r.time?.days || 0;
  const confLower = Number(r.confidence?.lower || weight * 0.9);
  const confUpper = Number(r.confidence?.upper || weight * 1.1);
  const ensembleSize = r.algorithm?.ensemble_size || r.sciwParams?.ensembleSize || 0;
  const driftDetected = r.algorithm?.drift_detected || r.sciwParams?.driftDetected || false;
  const efficiency = Number(r.algorithm?.adaptive_efficiency || r.sciwParams?.efficiency || 0);

  const costPieData = [
    { name: '人工成本', value: laborCost },
    { name: '物料成本', value: materialCost },
    { name: '运输成本', value: transportCost },
  ].filter(d => d.value > 0);

  const resourceBarData = [
    { name: '采摘工', value: r.resources?.pickers || Math.round(workers * 0.68) },
    { name: '分拣工', value: r.resources?.sorters || Math.round(workers * 0.2) },
    { name: '打包工', value: r.resources?.packers || Math.max(1, workers - Math.round(workers * 0.88)) },
    { name: '运输车', value: r.resources?.trucks || Math.ceil(weight / 500) },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

      {/* ── 核心指标 4格 ── */}
      <Row gutter={[12, 12]}>
        <Col span={12}>
          <MetricCard icon={<DollarOutlined />} label="预估总成本" value={`¥${totalCost.toLocaleString()}`} color="#667eea" bg="linear-gradient(135deg,#f0f0ff,#fafaff)" />
        </Col>
        <Col span={12}>
          <MetricCard icon={<TeamOutlined />} label="建议投入人数" value={workers} unit="人" color="#1890ff" bg="linear-gradient(135deg,#e6f7ff,#f0faff)" />
        </Col>
        <Col span={12}>
          <MetricCard icon={<RiseOutlined />} label="预计采收重量" value={weight.toLocaleString()} unit="kg" color="#52c41a" bg="linear-gradient(135deg,#f6ffed,#f0fff4)" />
        </Col>
        <Col span={12}>
          <MetricCard icon={<FieldTimeOutlined />} label="预计工作天数" value={days} unit="天" color="#fa8c16" bg="linear-gradient(135deg,#fff7e6,#fffbf0)" />
        </Col>
      </Row>

      {/* ── 置信区间 ── */}
      <div style={{ background: '#fafafa', borderRadius: 10, padding: '12px 16px', border: '1px solid #f0f0f0' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
          <Text style={{ fontSize: 12, color: '#8c8c8c' }}>
            <SafetyCertificateOutlined style={{ marginRight: 4, color: '#52c41a' }} />
            置信区间（90%）
          </Text>
          <Space size={4}>
            <Tag color={driftDetected ? 'orange' : 'green'} style={{ fontSize: 11 }}>
              {driftDetected ? '⚠ 检测到概念漂移' : '✓ 数据流稳定'}
            </Tag>
            <Tag color="blue" style={{ fontSize: 11 }}>
              <RobotOutlined style={{ marginRight: 2 }} />集成器 {ensembleSize} 个
            </Tag>
          </Space>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Text style={{ fontSize: 12, color: '#595959', minWidth: 60 }}>{confLower.toFixed(0)} kg</Text>
          <div style={{ flex: 1 }}>
            <Progress
              percent={100}
              success={{ percent: Math.round(((weight - confLower) / (confUpper - confLower)) * 100) }}
              strokeColor="#d9d9d9"
              showInfo={false}
              size="small"
            />
          </div>
          <Text style={{ fontSize: 12, color: '#595959', minWidth: 60, textAlign: 'right' }}>{confUpper.toFixed(0)} kg</Text>
        </div>
        <div style={{ textAlign: 'center', marginTop: 4 }}>
          <Text style={{ fontSize: 11, color: '#1890ff' }}>预测值 {weight.toFixed(0)} kg · 效率 {efficiency.toFixed(1)} kg/人·天</Text>
        </div>
      </div>

      {/* ── 图表区 ── */}
      <Row gutter={[12, 12]}>
        <Col span={12}>
          <div style={{ background: '#fff', borderRadius: 10, padding: '12px 16px', border: '1px solid #f0f0f0' }}>
            <Text strong style={{ fontSize: 13, display: 'block', marginBottom: 12 }}>成本构成</Text>
            <ResponsiveContainer width="100%" height={180}>
              <PieChart>
                <Pie data={costPieData} cx="50%" cy="50%" innerRadius={45} outerRadius={75}
                  dataKey="value" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  labelLine={false} fontSize={11}>
                  {costPieData.map((_, i) => <Cell key={i} fill={COLORS[i]} />)}
                </Pie>
                <Tooltip formatter={(v: any) => `¥${Number(v).toLocaleString()}`} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </Col>
        <Col span={12}>
          <div style={{ background: '#fff', borderRadius: 10, padding: '12px 16px', border: '1px solid #f0f0f0' }}>
            <Text strong style={{ fontSize: 13, display: 'block', marginBottom: 12 }}>人力分配</Text>
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={resourceBarData} barSize={20}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="value" name="人数/辆" radius={[4, 4, 0, 0]}>
                  {resourceBarData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Col>
      </Row>

      {/* ── 成本明细 ── */}
      <div style={{ background: '#fff', borderRadius: 10, padding: '12px 16px', border: '1px solid #f0f0f0' }}>
        <Text strong style={{ fontSize: 13, display: 'block', marginBottom: 10 }}>成本明细</Text>
        <Row gutter={[8, 8]}>
          {[
            { label: '人工成本', value: laborCost, color: '#667eea' },
            { label: '物料成本', value: materialCost, color: '#52c41a' },
            { label: '运输成本', value: transportCost, color: '#faad14' },
          ].map(item => (
            <Col span={8} key={item.label}>
              <div style={{ textAlign: 'center', padding: '8px 0' }}>
                <div style={{ fontSize: 11, color: '#8c8c8c', marginBottom: 4 }}>{item.label}</div>
                <div style={{ fontSize: 16, fontWeight: 600, color: item.color }}>
                  ¥{item.value.toLocaleString()}
                </div>
                <div style={{ fontSize: 10, color: '#bfbfbf', marginTop: 2 }}>
                  {totalCost > 0 ? ((item.value / totalCost) * 100).toFixed(1) : 0}%
                </div>
              </div>
            </Col>
          ))}
        </Row>
      </div>

    </div>
  );
};
