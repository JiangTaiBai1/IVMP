import { Progress, Tooltip } from 'antd';
import { Typography, Badge } from 'antd';

const { Text } = Typography;

// ===================== 复用组件 =====================
export const CompareBar = ({
  label,
  pred,
  actual,
  unit,
}: {
  label: string;
  pred: number;
  actual: number;
  unit: string;
}) => {
  const diff = actual - pred;
  const percent = pred > 0 ? (Math.abs(diff) / pred) * 100 : 0;
  return (
    <div style={{ marginBottom: 12 }}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          fontSize: 12,
        }}
      >
        <span>{label}</span>
        <span>
          {actual} / {pred} {unit}
        </span>
      </div>
      <Tooltip title={`偏差率: ${percent.toFixed(1)}%`}>
        <Progress
          percent={100}
          success={{ percent: (pred / Math.max(pred, actual)) * 100 }}
          status={diff > 0 ? 'exception' : 'normal'}
          showInfo={false}
          strokeWidth={10}
        />
      </Tooltip>
    </div>
  );
};

export const DeviationRadar = ({ plan }: any) => {
  if (!plan) {
    return (
      <div style={{ padding: '10px', background: '#f9f9f9', borderRadius: '8px', textAlign: 'center' }}>
        <Text type="secondary">暂无计划数据</Text>
      </div>
    );
  }

  return (
    <div style={{ padding: '10px', background: '#f9f9f9', borderRadius: '8px' }}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          marginBottom: 12,
        }}
      >
        <Text strong style={{ fontSize: '12px' }}>
          AI 资源分配饱和度
        </Text>
        <Badge status="processing" text="实时监控" />
      </div>
      {Object.entries(plan).map(([key, value]) => {
        // 跳过非数字值（防止传入 {f,r,b} 结构时渲染对象）
        if (typeof value !== 'number') return null;
        if (key === 'weight' || key === 'days') return null;
        const label = key === 'workers' ? '人力规模'
          : key === 'drones' ? '无人机群'
          : key === 'trucks' ? '物流车辆'
          : key === 'boxes' ? '包材数量'
          : key === 'packers' ? '包装人员'
          : key === 'shippers' ? '运输人员'
          : null;
        if (!label) return null;
        return (
          <div key={key} style={{ marginBottom: 8 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px' }}>
              <span>{label}</span>
              <span>{value} 单位</span>
            </div>
            <Progress
              percent={Math.min((value / 60) * 100, 100)}
              size="small"
              showInfo={false}
              strokeColor={value > 45 ? '#ff4d4f' : '#52c41a'}
            />
          </div>
        );
      })}
    </div>
  );
};