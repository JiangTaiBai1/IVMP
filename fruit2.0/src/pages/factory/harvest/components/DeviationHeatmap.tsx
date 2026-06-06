import React from 'react';
import { Card, Row, Col, Typography, Badge, Tooltip } from 'antd';
import { WarningOutlined, CheckCircleOutlined } from '@ant-design/icons';

const { Text, Title } = Typography;

interface DeviationHeatmapProps {
  plan: any;
}

const DeviationHeatmap: React.FC<DeviationHeatmapProps> = ({ plan }) => {
  const recommended = plan.schemes?.recommended || {};
  const actual = plan.actualData || {};

  const fields = [
    { key: 'workers', label: '人力', planned: recommended.workers, actual: actual.usedWorkers },
    { key: 'drones', label: '无人机', planned: recommended.drones, actual: actual.usedDrones },
    { key: 'trucks', label: '车辆', planned: recommended.trucks, actual: actual.usedTrucks },
    { key: 'boxes', label: '采摘筐', planned: recommended.boxes, actual: actual.usedBoxes },
    { key: 'days', label: '天数', planned: recommended.days, actual: actual.usedDays },
    { key: 'time', label: '工时', planned: null, actual: actual.usedTime },
  ];

  const calculateDeviation = (planned: number | null, actual: number | null) => {
    if (planned === null || actual === null || planned === 0) return null;
    return ((actual - planned) / planned) * 100;
  };

  const getHeatmapColor = (deviation: number | null) => {
    if (deviation === null) return '#f0f0f0';
    const absDeviation = Math.abs(deviation);
    if (absDeviation <= 10) return '#52c41a'; // Green - good
    if (absDeviation <= 20) return '#faad14'; // Yellow - warning
    if (absDeviation <= 30) return '#fa8c16'; // Orange - concern
    return '#ff4d4f'; // Red - critical
  };

  const getIntensity = (deviation: number | null) => {
    if (deviation === null) return 0;
    return Math.min(Math.abs(deviation) / 50, 1); // Max intensity at 50% deviation
  };

  return (
    <Card title="偏差热力图" className="glass-card" style={{ marginBottom: 16 }}>
      <Row gutter={[8, 8]}>
        {fields.map((field) => {
          const deviation = calculateDeviation(field.planned, field.actual);
          const color = getHeatmapColor(deviation);
          const intensity = getIntensity(deviation);
          const isHighDeviation = deviation !== null && Math.abs(deviation) > 20;

          return (
            <Col span={8} key={field.key}>
              <Tooltip
                title={
                  <div>
                    <div>{field.label}</div>
                    <div>规划: {field.planned !== null ? field.planned : 'N/A'}</div>
                    <div>实际: {field.actual !== null ? field.actual : 'N/A'}</div>
                    {deviation !== null && (
                      <div style={{ color }}>
                        偏差: {deviation > 0 ? '+' : ''}{deviation.toFixed(1)}%
                      </div>
                    )}
                  </div>
                }
              >
                <div
                  style={{
                    padding: 16,
                    borderRadius: 8,
                    background: `linear-gradient(135deg, ${color}20 0%, ${color}${Math.round(intensity * 40 + 20).toString(16).padStart(2, '0')} 100%)`,
                    border: `2px solid ${color}`,
                    textAlign: 'center',
                    cursor: 'pointer',
                    transition: 'all 0.3s ease',
                    position: 'relative',
                    overflow: 'hidden',
                  }}
                  className={isHighDeviation ? 'heatmap-cell-warning' : ''}
                >
                  {isHighDeviation && (
                    <div className="warning-ripple">
                      <WarningOutlined style={{ color: '#ff4d4f', fontSize: 20 }} />
                    </div>
                  )}
                  <Text strong style={{ color }}>
                    {field.label}
                  </Text>
                  <br />
                  <Text style={{ fontSize: 12 }}>
                    {deviation !== null ? `${deviation > 0 ? '+' : ''}${deviation.toFixed(0)}%` : 'N/A'}
                  </Text>
                </div>
              </Tooltip>
            </Col>
          );
        })}
      </Row>
      <div style={{ marginTop: 16, display: 'flex', justifyContent: 'space-between', fontSize: 12 }}>
        <span><span style={{ color: '#52c41a' }}>■</span> 正常 (≤10%)</span>
        <span><span style={{ color: '#faad14' }}>■</span> 轻微 (11-20%)</span>
        <span><span style={{ color: '#fa8c16' }}>■</span> 关注 (21-30%)</span>
        <span><span style={{ color: '#ff4d4f' }}>■</span> 严重 (&gt;30%)</span>
      </div>
    </Card>
  );
};

export default DeviationHeatmap;