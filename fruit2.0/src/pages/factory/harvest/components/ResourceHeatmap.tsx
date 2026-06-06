import React, { useMemo } from 'react';
import { Card, Tooltip, Typography, Badge } from 'antd';
import { TeamOutlined, RocketOutlined, CarOutlined } from '@ant-design/icons';

const { Text, Title } = Typography;

interface ResourceHeatmapProps {
  plans: any[];
}

const ResourceHeatmap: React.FC<ResourceHeatmapProps> = ({ plans }) => {
  // Generate last 7 days data
  const days = useMemo(() => {
    const result = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      result.push({
        date: date.toLocaleDateString('zh-CN', { month: 'short', day: 'numeric' }),
        fullDate: date.toISOString().split('T')[0],
      });
    }
    return result;
  }, []);

  const resources = [
    { key: 'workers', label: '人力', icon: <TeamOutlined />, color: '#1890ff' },
    { key: 'drones', label: '无人机', icon: <RocketOutlined />, color: '#52c41a' },
    { key: 'trucks', label: '车辆', icon: <CarOutlined />, color: '#faad14' },
  ];

  const getResourceLoad = (resourceKey: string, dateStr: string) => {
    // Calculate resource usage for this day
    const dayPlans = plans.filter((plan) => {
      const planDate = plan.date || plan.create_time?.split('T')[0];
      return planDate === dateStr;
    });

    let total = 0;
    dayPlans.forEach((plan) => {
      if (plan.task_status === '执行中' || plan.task_status === '已完成' || plan.task_status === '已归档') {
        const actual = plan.actualData || {};
        const recommended = plan.schemes?.recommended || {};
        total +=
          actual[`used${resourceKey.charAt(0).toUpperCase() + resourceKey.slice(1)}`] ||
          recommended[resourceKey] ||
          0;
      }
    });

    return total;
  };

  const getIntensity = (value: number) => {
    const max = 20; // Assume max 20 units
    const intensity = Math.min(value / max, 1);
    return intensity;
  };

  const getHeatmapColor = (intensity: number) => {
    // Gradient from light to dark
    const opacity = 0.2 + intensity * 0.8;
    return opacity;
  };

  return (
    <Card title="资源负载热力图" className="glass-card" style={{ marginBottom: 16 }}>
      <div style={{ overflowX: 'auto' }}>
        <div style={{ minWidth: 400 }}>
          {/* Header - Days */}
          <div style={{ display: 'flex', marginBottom: 8 }}>
            <div style={{ width: 80 }}></div>
            {days.map((day) => (
              <div
                key={day.fullDate}
                style={{
                  flex: 1,
                  textAlign: 'center',
                  fontSize: 12,
                  color: '#666',
                }}
              >
                {day.date}
              </div>
            ))}
          </div>

          {/* Resource Rows */}
          {resources.map((resource) => (
            <div key={resource.key} style={{ display: 'flex', alignItems: 'center', marginBottom: 8 }}>
              <div style={{ width: 80, display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ color: resource.color }}>{resource.icon}</span>
                <Text style={{ fontSize: 12 }}>{resource.label}</Text>
              </div>
              {days.map((day) => {
                const load = getResourceLoad(resource.key, day.fullDate);
                const intensity = getIntensity(load);
                const opacity = getHeatmapColor(intensity);

                return (
                  <Tooltip
                    key={day.fullDate}
                    title={`${day.date} ${resource.label}: ${load} 单位`}
                  >
                    <div
                      style={{
                        flex: 1,
                        height: 32,
                        backgroundColor: resource.color,
                        opacity,
                        margin: '0 2px',
                        borderRadius: 4,
                        cursor: 'pointer',
                        transition: 'all 0.3s ease',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                      className="heatmap-cell"
                    >
                      {load > 0 && (
                        <Text style={{ fontSize: 10, color: intensity > 0.5 ? '#fff' : '#333' }}>
                          {load}
                        </Text>
                      )}
                    </div>
                  </Tooltip>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      {/* Legend */}
      <div style={{ marginTop: 16, display: 'flex', alignItems: 'center', gap: 16, fontSize: 12 }}>
        <Text type="secondary">负载强度:</Text>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span>低</span>
          <div
            style={{
              width: 100,
              height: 12,
              background: 'linear-gradient(to right, rgba(24,144,255,0.2), rgba(24,144,255,1))',
              borderRadius: 6,
            }}
          />
          <span>高</span>
        </div>
      </div>
    </Card>
  );
};

export default ResourceHeatmap;