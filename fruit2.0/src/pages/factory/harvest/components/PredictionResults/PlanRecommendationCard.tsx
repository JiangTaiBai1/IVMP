import React from 'react';
import { Row, Col, Typography, InputNumber, Button, Space, Tag, Divider } from 'antd';
import {
  ArrowUpOutlined, ThunderboltOutlined, WifiOutlined,
  ScheduleOutlined, SendOutlined, TeamOutlined,
  CarOutlined, InboxOutlined, FieldTimeOutlined,
} from '@ant-design/icons';

const { Text } = Typography;

interface Plan {
  workers?: number;
  drones?: number;
  trucks?: number;
  boxes?: number;
  packers?: number;
  shippers?: number;
  days?: number;
  weight?: number | string;
  targetQuantity?: number;
  remainingBudget?: number;
  totalCost?: number;
  requiredHarvestQuantity?: number;
  [key: string]: any;
}

interface EnvFactor { key: string; coefficient?: number; }

interface PlanRecommendationCardProps {
  planResult: { f: Plan; r: Plan; b: Plan } | null;
  selectedKey: string;
  editablePlan: Plan;
  editingPlanId: string | null;
  form: any;
  envFactors: { terrain: EnvFactor[]; weather: EnvFactor[] };
  theme: any;
  loading: boolean;
  onSelectPlan: (key: string) => void;
  onUpdateEditablePlan: (plan: Plan) => void;
  onUpdatePlanResult: (plans: any) => void;
  onGenerateSchedule: () => void;
  onSendPlan: () => void;
  onExecutePlan: () => void;
}

const PLANS = [
  { k: 'f', label: '精简效能', desc: '高效率·少人力', icon: <ArrowUpOutlined />, color: '#1890ff', bg: '#e6f7ff' },
  { k: 'r', label: '智慧推荐', desc: '均衡·最优解', icon: <ThunderboltOutlined />, color: '#52c41a', bg: '#f6ffed' },
  { k: 'b', label: '稳健防漂', desc: '保守·抗风险', icon: <WifiOutlined />, color: '#fa8c16', bg: '#fff7e6' },
];

const FIELD_CONFIG: Record<string, { label: string; icon: React.ReactNode; unit: string }> = {
  workers:  { label: '人力投入', icon: <TeamOutlined />,    unit: '人' },
  drones:   { label: '无人机',   icon: <SendOutlined />,    unit: '架' },
  trucks:   { label: '物流车辆', icon: <CarOutlined />,     unit: '辆' },
  boxes:    { label: '包材数量', icon: <InboxOutlined />,   unit: '个' },
  packers:  { label: '包装人员', icon: <TeamOutlined />,    unit: '人' },
  shippers: { label: '运输人员', icon: <TeamOutlined />,    unit: '人' },
  days:     { label: '计划工期', icon: <FieldTimeOutlined />, unit: '天' },
};

export const PlanRecommendationCard: React.FC<PlanRecommendationCardProps> = ({
  planResult, selectedKey, editablePlan, editingPlanId,
  form, envFactors, theme, loading,
  onSelectPlan, onUpdateEditablePlan, onUpdatePlanResult,
  onGenerateSchedule, onSendPlan, onExecutePlan,
}) => {
  if (!planResult) return null;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

      {/* ── 三方案选择 ── */}
      <Row gutter={[10, 10]}>
        {PLANS.map(p => {
          const plan = planResult[p.k];
          const active = selectedKey === p.k;
          return (
            <Col span={8} key={p.k}>
              <div
                onClick={() => { onSelectPlan(p.k); onUpdateEditablePlan({ ...plan }); }}
                style={{
                  borderRadius: 12,
                  padding: '14px 12px',
                  cursor: 'pointer',
                  border: active ? `2px solid ${p.color}` : '2px solid transparent',
                  background: active ? p.bg : '#fafafa',
                  boxShadow: active ? `0 4px 16px ${p.color}30` : '0 1px 4px rgba(0,0,0,0.06)',
                  transition: 'all 0.2s',
                  textAlign: 'center',
                }}
              >
                <div style={{ fontSize: 22, color: p.color, marginBottom: 6 }}>{p.icon}</div>
                <div style={{ fontWeight: 600, fontSize: 14, color: active ? p.color : '#262626' }}>{p.label}</div>
                <div style={{ fontSize: 11, color: '#8c8c8c', marginBottom: 8 }}>{p.desc}</div>
                <div style={{ fontSize: 12, color: '#595959' }}>
                  <div>👥 {plan?.workers || 0} 人</div>
                  <div>📦 {Number(plan?.weight || 0).toFixed(1)} kg</div>
                  <div>📅 {plan?.days || 0} 天</div>
                </div>
                {active && <Tag color={p.color} style={{ marginTop: 8, fontSize: 10 }}>当前选中</Tag>}
              </div>
            </Col>
          );
        })}
      </Row>

      {/* ── 当前方案详情 ── */}
      <div style={{ background: '#fafafa', borderRadius: 12, padding: '14px 16px', border: '1px solid #f0f0f0' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <Text strong style={{ fontSize: 13 }}>方案参数调整</Text>
          <Space size={4}>
            <Tag style={{ fontSize: 11 }}>
              载荷 {Number(planResult[selectedKey]?.weight || 0).toFixed(1)} kg
            </Tag>
            {editingPlanId && <Tag color="blue" style={{ fontSize: 11 }}>重新预测 #{editingPlanId}</Tag>}
          </Space>
        </div>
        <Row gutter={[10, 10]}>
          {Object.entries(editablePlan).map(([field, value]) => {
            if (typeof value !== 'number') return null;
            const cfg = FIELD_CONFIG[field];
            if (!cfg) return null;
            return (
              <Col span={12} key={field}>
                <div style={{ background: '#fff', borderRadius: 8, padding: '10px 12px', border: '1px solid #f0f0f0' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6, color: '#8c8c8c', fontSize: 12 }}>
                    {cfg.icon} {cfg.label}
                  </div>
                  <InputNumber
                    min={1}
                    value={value as number}
                    suffix={cfg.unit}
                    size="small"
                    style={{ width: '100%' }}
                    onChange={(v) => {
                      if (field === 'days' && v) {
                        const totalWeight = parseFloat(String(planResult[selectedKey].weight));
                        const formValues = form.getFieldsValue();
                        const tCoef = envFactors.terrain.find((t: any) => t.key === formValues.terrain)?.coefficient || 1;
                        const wCoef = envFactors.weather.find((w: any) => w.key === formValues.weather)?.coefficient || 1;
                        const envCoef = tCoef * wCoef;
                        const updated = { ...planResult };
                        Object.keys(updated).forEach(key => {
                          const phys = Math.ceil(totalWeight / (v * 100 * envCoef));
                          const ef = key === 'f' ? 1.2 : key === 'b' ? 0.8 : 1.0;
                          updated[key] = { ...updated[key], days: v, workers: Math.ceil(phys * ef), drones: Math.max(1, Math.ceil(phys * ef / 3)) };
                        });
                        onUpdatePlanResult(updated);
                        onUpdateEditablePlan(updated[selectedKey]);
                      } else {
                        onUpdateEditablePlan((p: any) => ({ ...p, [field]: v }));
                      }
                    }}
                  />
                </div>
              </Col>
            );
          })}
        </Row>
      </div>

      {/* ── 逆向预测摘要（有时才显示） ── */}
      {editablePlan?.remainingBudget !== undefined && (
        <div style={{ background: '#f6ffed', borderRadius: 10, padding: '12px 16px', border: '1px solid #b7eb8f' }}>
          <Text strong style={{ color: '#52c41a', fontSize: 13 }}>逆向预测摘要</Text>
          <Row gutter={16} style={{ marginTop: 8 }}>
            {[
              { label: '目标产量', value: `${editablePlan.targetQuantity} kg` },
              { label: '需采摘量', value: `${editablePlan.requiredHarvestQuantity} kg` },
              { label: '总成本',   value: `¥${editablePlan.totalCost}` },
              { label: '剩余预算', value: `¥${editablePlan.remainingBudget}` },
            ].map(item => (
              <Col span={12} key={item.label}>
                <div style={{ fontSize: 12, color: '#8c8c8c' }}>{item.label}</div>
                <div style={{ fontSize: 14, fontWeight: 600, color: '#262626' }}>{item.value}</div>
              </Col>
            ))}
          </Row>
        </div>
      )}

      {/* ── 操作按钮 ── */}
      <Row gutter={[10, 10]}>
        <Col span={12}>
          <Button block icon={<ScheduleOutlined />} onClick={onGenerateSchedule} style={{ borderRadius: 8 }}>
            生成排班
          </Button>
        </Col>
        <Col span={12}>
          <Button block icon={<SendOutlined />} onClick={onSendPlan} style={{ borderRadius: 8 }}>
            下发规划
          </Button>
        </Col>
        <Col span={24}>
          <Button
            type="primary" block size="large" icon={<SendOutlined />}
            onClick={onExecutePlan} loading={loading} disabled={loading}
            style={{ borderRadius: 8, background: 'linear-gradient(135deg,#667eea,#764ba2)', border: 'none' }}
          >
            {loading ? '处理中...' : editingPlanId ? '更新规划' : '保存规划'}
          </Button>
        </Col>
      </Row>

    </div>
  );
};
