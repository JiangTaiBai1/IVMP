import React from 'react';
import { Card, Row, Col, Statistic, Badge, Progress } from 'antd';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import {
  CheckCircleOutlined,
  SyncOutlined,
  WarningOutlined,
  BoxPlotOutlined,
} from '@ant-design/icons';
import AnimatedNumber from './AnimatedNumber';
import './PackingDashboard.css';

interface PackingDashboardProps {
  todayStats: {
    large: number;
    mid: number;
    small: number;
    total: number;
  };
  equipmentStatus: {
    sorting: { running: number; standby: number; fault: number };
    packing: { running: number; standby: number; fault: number };
  };
}

const PackingDashboard: React.FC<PackingDashboardProps> = ({
  todayStats,
  equipmentStatus,
}) => {
  // 3D柱状图数据
  const fruitData = [
    { name: '大果', value: todayStats.large, color: '#ff6b6b' },
    { name: '中果', value: todayStats.mid, color: '#ffd93d' },
    { name: '小果', value: todayStats.small, color: '#6bcf7f' },
  ];

  // 设备状态数据
  const sortingData = [
    { name: '运行中', value: equipmentStatus.sorting.running, color: '#52c41a' },
    { name: '待机', value: equipmentStatus.sorting.standby, color: '#faad14' },
    { name: '故障', value: equipmentStatus.sorting.fault, color: '#ff4d4f' },
  ];

  const packingData = [
    { name: '运行中', value: equipmentStatus.packing.running, color: '#52c41a' },
    { name: '待机', value: equipmentStatus.packing.standby, color: '#faad14' },
    { name: '故障', value: equipmentStatus.packing.fault, color: '#ff4d4f' },
  ];

  return (
    <Row gutter={16} style={{ marginBottom: 24 }}>
      {/* 左侧：实时生产看板 */}
      <Col xs={24} lg={14}>
        <Card
          title={
            <span>
              <BoxPlotOutlined style={{ marginRight: 8 }} />
              实时生产看板
            </span>
          }
          className="glass-card dashboard-card"
        >
          <Row gutter={16}>
            <Col span={8}>
              <Statistic
                title="大果产量"
                value={todayStats.large}
                valueStyle={{ color: '#ff6b6b' }}
                formatter={(value) => <AnimatedNumber value={value as number} suffix=" kg" />}
              />
            </Col>
            <Col span={8}>
              <Statistic
                title="中果产量"
                value={todayStats.mid}
                valueStyle={{ color: '#faad14' }}
                formatter={(value) => <AnimatedNumber value={value as number} suffix=" kg" />}
              />
            </Col>
            <Col span={8}>
              <Statistic
                title="小果产量"
                value={todayStats.small}
                valueStyle={{ color: '#52c41a' }}
                formatter={(value) => <AnimatedNumber value={value as number} suffix=" kg" />}
              />
            </Col>
          </Row>
          <div style={{ marginTop: 16, height: 200 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={fruitData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="value" radius={[8, 8, 0, 0]}>
                  {fruitData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </Col>

      {/* 右侧：设备状态 */}
      <Col xs={24} lg={10}>
        <Card
          title="设备状态监控"
          className="glass-card dashboard-card"
        >
          <Row gutter={16}>
            <Col span={12}>
              <div style={{ textAlign: 'center', marginBottom: 16 }}>
                <Badge status="processing" text="分果线" />
                <div style={{ height: 150, marginTop: 8 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={sortingData}
                        cx="50%"
                        cy="50%"
                        innerRadius={40}
                        outerRadius={60}
                        dataKey="value"
                      >
                        {sortingData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div style={{ fontSize: 12 }}>
                  <span style={{ color: '#52c41a' }}>● 运行 {equipmentStatus.sorting.running}</span>
                  <span style={{ color: '#faad14', marginLeft: 8 }}>● 待机 {equipmentStatus.sorting.standby}</span>
                  <span style={{ color: '#ff4d4f', marginLeft: 8 }}>● 故障 {equipmentStatus.sorting.fault}</span>
                </div>
              </div>
            </Col>
            <Col span={12}>
              <div style={{ textAlign: 'center', marginBottom: 16 }}>
                <Badge status="processing" text="打包线" />
                <div style={{ height: 150, marginTop: 8 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={packingData}
                        cx="50%"
                        cy="50%"
                        innerRadius={40}
                        outerRadius={60}
                        dataKey="value"
                      >
                        {packingData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div style={{ fontSize: 12 }}>
                  <span style={{ color: '#52c41a' }}>● 运行 {equipmentStatus.packing.running}</span>
                  <span style={{ color: '#faad14', marginLeft: 8 }}>● 待机 {equipmentStatus.packing.standby}</span>
                  <span style={{ color: '#ff4d4f', marginLeft: 8 }}>● 故障 {equipmentStatus.packing.fault}</span>
                </div>
              </div>
            </Col>
          </Row>
        </Card>
      </Col>
    </Row>
  );
};

export default PackingDashboard;