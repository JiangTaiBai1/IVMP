import React, { useState } from 'react';
import {
  Card,
  Button,
  Checkbox,
  Row,
  Col,
  Typography,
  Tag,
  Badge,
  Table,
} from 'antd';
import {
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { SwapOutlined, CloseOutlined, CheckCircleOutlined } from '@ant-design/icons';

const { Text, Title } = Typography;

interface ComparisonModeProps {
  plans: any[];
  onCompare: (selectedPlans: any[]) => void;
  onClose: () => void;
}

const ComparisonMode: React.FC<ComparisonModeProps> = ({ plans, onCompare, onClose }) => {
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [isComparing, setIsComparing] = useState(false);

  const toggleSelection = (id: number) => {
    setSelectedIds((prev) => {
      if (prev.includes(id)) {
        return prev.filter((item) => item !== id);
      }
      if (prev.length >= 3) {
        return prev; // Max 3 items
      }
      return [...prev, id];
    });
  };

  const selectedPlans = plans.filter((plan) => selectedIds.includes(plan.id));

  const getRadarData = () => {
    const metrics = ['人力', '无人机', '车辆', '天数', '效率'];
    return metrics.map((metric) => {
      const data: any = { metric };
      selectedPlans.forEach((plan, index) => {
        const recommended = plan.schemes?.recommended || {};
        const actual = plan.actualData || {};

        switch (metric) {
          case '人力':
            data[`规划${index + 1}`] = recommended.workers || 0;
            break;
          case '无人机':
            data[`规划${index + 1}`] = recommended.drones || 0;
            break;
          case '车辆':
            data[`规划${index + 1}`] = recommended.trucks || 0;
            break;
          case '天数':
            data[`规划${index + 1}`] = recommended.days || 0;
            break;
          case '效率':
            const efficiency = actual.usedTime && recommended.days
              ? (recommended.days * 8) / actual.usedTime * 100
              : 80;
            data[`规划${index + 1}`] = Math.min(efficiency, 100);
            break;
        }
      });
      return data;
    });
  };

  const getSimilarity = (plan1: any, plan2: any) => {
    const fields = ['estimatedWeight', 'priority', 'area'];
    let matches = 0;
    fields.forEach((field) => {
      if (plan1[field] === plan2[field]) matches++;
    });
    return Math.round((matches / fields.length) * 100);
  };

  const columns = [
    { title: '名称', dataIndex: 'name', key: 'name' },
    { title: '区域', dataIndex: 'area', key: 'area' },
    { title: '负责人', dataIndex: 'manager', key: 'manager' },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => (
        <Tag color={status === '已归档' ? 'green' : status === '执行中' ? 'orange' : 'blue'}>
          {status}
        </Tag>
      ),
    },
    {
      title: '选择',
      key: 'select',
      render: (_: any, record: any) => (
        <Checkbox
          checked={selectedIds.includes(record.id)}
          onChange={() => toggleSelection(record.id)}
          disabled={!selectedIds.includes(record.id) && selectedIds.length >= 3}
        />
      ),
    },
  ];

  const colors = ['#1890ff', '#52c41a', '#faad14'];

  return (
    <Card
      title={
        <span>
          <SwapOutlined style={{ marginRight: 8 }} />
          智能对比模式
          <Badge count={selectedIds.length} style={{ marginLeft: 8 }} />
        </span>
      }
      extra={
        <Button icon={<CloseOutlined />} onClick={onClose}>
          退出对比
        </Button>
      }
      className="glass-card"
      style={{ marginBottom: 16 }}
    >
      {!isComparing ? (
        <>
          <Text type="secondary" style={{ display: 'block', marginBottom: 16 }}>
            请选择 2-3 个规划进行对比分析
          </Text>
          <Table
            dataSource={plans}
            columns={columns}
            rowKey="id"
            pagination={false}
            size="small"
          />
          <div style={{ marginTop: 16, textAlign: 'right' }}>
            <Button
              type="primary"
              disabled={selectedIds.length < 2}
              onClick={() => setIsComparing(true)}
            >
              开始对比 ({selectedIds.length})
            </Button>
          </div>
        </>
      ) : (
        <>
          <Row gutter={16}>
            <Col span={16}>
              <Title level={5}>多维度雷达图</Title>
              <ResponsiveContainer width="100%" height={300}>
                <RadarChart data={getRadarData()}>
                  <PolarGrid />
                  <PolarAngleAxis dataKey="metric" />
                  <PolarRadiusAxis angle={90} domain={[0, 'auto']} />
                  {selectedPlans.map((_, index) => (
                    <Radar
                      key={index}
                      name={selectedPlans[index]?.name || `规划${index + 1}`}
                      dataKey={`规划${index + 1}`}
                      stroke={colors[index]}
                      fill={colors[index]}
                      fillOpacity={0.3}
                    />
                  ))}
                  <Legend />
                </RadarChart>
              </ResponsiveContainer>
            </Col>
            <Col span={8}>
              <Title level={5}>相似度分析</Title>
              {selectedPlans.length === 2 && (
                <div style={{ padding: 16, background: '#f6ffed', borderRadius: 8 }}>
                  <CheckCircleOutlined style={{ color: '#52c41a', marginRight: 8 }} />
                  <Text strong>相似度: {getSimilarity(selectedPlans[0], selectedPlans[1])}%</Text>
                </div>
              )}
              <div style={{ marginTop: 16 }}>
                <Text type="secondary">对比项:</Text>
                {selectedPlans.map((plan, index) => (
                  <div key={plan.id} style={{ marginTop: 8, padding: 8, background: '#f5f5f5', borderRadius: 4 }}>
                    <Tag color={colors[index]}>{plan.name}</Tag>
                    <div style={{ fontSize: 12, marginTop: 4 }}>
                      <div>区域: {plan.area}</div>
                      <div>负责人: {plan.manager}</div>
                      <div>预计产量: {parseFloat((plan.estimatedWeight || 0).toFixed(2))}kg</div>
                    </div>
                  </div>
                ))}
              </div>
            </Col>
          </Row>
          <div style={{ marginTop: 16, textAlign: 'right' }}>
            <Button onClick={() => setIsComparing(false)}>重新选择</Button>
          </div>
        </>
      )}
    </Card>
  );
};

export default ComparisonMode;