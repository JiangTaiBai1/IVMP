import React from 'react';
import {
  Row,
  Col,
  Card,
  Statistic,
  Tag,
  Space,
  Divider,
  Progress,
  Table,
  Typography,
  Alert,
} from 'antd';
import {
  DollarOutlined,
  TeamOutlined,
  RiseOutlined,
  FieldTimeOutlined,
  RobotOutlined,
  SafetyCertificateOutlined,
  ThunderboltOutlined,
  ShoppingOutlined,
} from '@ant-design/icons';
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
  Legend,
} from 'recharts';
import { SCIWPredictionResponse } from '@/services/harvesting/sciwPrediction/types';

const { Text, Title } = Typography;

const COLORS = ['#667eea', '#52c41a', '#faad14', '#ff7875', '#13c2c2'];

interface SCIWPredictionResultProps {
  result: SCIWPredictionResponse;
}

const MetricCard: React.FC<{
  icon: React.ReactNode;
  label: string;
  value: any;
  unit?: string;
  color: string;
  bg: string;
}> = ({ icon, label, value, unit, color, bg }) => (
  <div
    style={{
      background: bg,
      borderRadius: 12,
      padding: '16px 20px',
      display: 'flex',
      alignItems: 'center',
      gap: 16,
      border: `1px solid ${color}30`,
    }}
  >
    <div
      style={{
        width: 48,
        height: 48,
        borderRadius: 12,
        background: `${color}18`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: 22,
        color,
      }}
    >
      {icon}
    </div>
    <div>
      <div style={{ fontSize: 12, color: '#8c8c8c', marginBottom: 2 }}>
        {label}
      </div>
      <div style={{ fontSize: 22, fontWeight: 700, color, lineHeight: 1.2 }}>
        {value}
        <span
          style={{
            fontSize: 13,
            fontWeight: 400,
            marginLeft: 4,
            color: '#595959',
          }}
        >
          {unit}
        </span>
      </div>
    </div>
  </div>
);

export const SCIWPredictionResult: React.FC<SCIWPredictionResultProps> = ({
  result,
}) => {
  if (!result) return null;

  const {
    scenario,
    resources,
    cost,
    production,
    time,
    varieties,
    sciwParams,
    confidence,
    warnings,
  } = result;

  // 成本构成数据
  const costData = [
    { name: '人工成本', value: cost.laborCost },
    { name: '能源成本', value: cost.energyCost },
    { name: '损耗成本', value: cost.lossCost },
    { name: '固定成本', value: cost.fixedCost },
  ].filter((d) => d.value > 0);

  // 人力分配数据
  const resourceData = [
    { name: '采摘工', value: resources.workers },
    { name: '分拣工', value: resources.packers },
    { name: '打包工', value: resources.shippers },
    { name: '运输车', value: resources.trucks },
  ];

  // 品种分布数据
  const varietyData = varieties?.map((v) => ({
    name: v.variety,
    value: v.weight,
    ratio: v.ratio,
  })) || [];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* 场景标签 */}
      <Alert
        message={
          <Space>
            <span>预测场景:</span>
            <Tag color="blue">
              {scenario === 'budget_reverse'
                ? '预算反推'
                : scenario === 'variety_completion'
                ? '品种补全'
                : '产量反推'}
            </Tag>
          </Space>
        }
        type="info"
        showIcon
      />

      {/* 警告信息 */}
      {warnings && warnings.length > 0 && (
        <Alert
          message="预测警告"
          description={warnings.join('; ')}
          type="warning"
          showIcon
        />
      )}

      {/* 核心指标 */}
      <Row gutter={[12, 12]}>
        <Col xs={24} sm={12} md={6}>
          <MetricCard
            icon={<DollarOutlined />}
            label="总成本"
            value={`¥${cost.totalCost.toLocaleString()}`}
            color="#667eea"
            bg="linear-gradient(135deg,#f0f0ff,#fafaff)"
          />
        </Col>
        <Col xs={24} sm={12} md={6}>
          <MetricCard
            icon={<TeamOutlined />}
            label="所需人数"
            value={resources.workers}
            unit="人"
            color="#1890ff"
            bg="linear-gradient(135deg,#e6f7ff,#f0faff)"
          />
        </Col>
        <Col xs={24} sm={12} md={6}>
          <MetricCard
            icon={<RiseOutlined />}
            label="目标产量"
            value={production.targetQuantity.toLocaleString()}
            unit="kg"
            color="#52c41a"
            bg="linear-gradient(135deg,#f6ffed,#f0fff4)"
          />
        </Col>
        <Col xs={24} sm={12} md={6}>
          <MetricCard
            icon={<FieldTimeOutlined />}
            label="所需天数"
            value={time.days}
            unit="天"
            color="#fa8c16"
            bg="linear-gradient(135deg,#fff7e6,#fffbf0)"
          />
        </Col>
      </Row>

      {/* SCIW算法参数 */}
      <Card
        title={
          <Space>
            <RobotOutlined />
            <span>SCIW算法参数</span>
          </Space>
        }
        size="small"
      >
        <Row gutter={[16, 16]}>
          <Col xs={24} sm={12} md={6}>
            <Statistic
              title="效率 (η)"
              value={sciwParams.efficiency}
              suffix="kg/人/天"
              precision={2}
            />
          </Col>
          <Col xs={24} sm={12} md={6}>
            <Statistic
              title="成本因子 (ζ)"
              value={sciwParams.costFactor}
              suffix="元/kg"
              precision={3}
            />
          </Col>
          <Col xs={24} sm={12} md={6}>
            <Statistic
              title="集成器大小"
              value={sciwParams.ensembleSize}
              suffix="个"
            />
          </Col>
          <Col xs={24} sm={12} md={6}>
            <Tag color={sciwParams.driftDetected ? 'orange' : 'green'}>
              {sciwParams.driftDetected ? '⚠ 检测到概念漂移' : '✓ 数据流稳定'}
            </Tag>
          </Col>
        </Row>
      </Card>

      {/* 置信区间 */}
      {confidence && (
        <Card
          title={
            <Space>
              <SafetyCertificateOutlined />
              <span>置信区间</span>
            </Space>
          }
          size="small"
        >
          <Row gutter={[16, 16]}>
            <Col xs={24} sm={12} md={8}>
              <Statistic
                title="下界"
                value={confidence.lower}
                suffix="kg"
                precision={0}
              />
            </Col>
            <Col xs={24} sm={12} md={8}>
              <Statistic
                title="预测值"
                value={production.targetQuantity}
                suffix="kg"
                precision={0}
              />
            </Col>
            <Col xs={24} sm={12} md={8}>
              <Statistic
                title="上界"
                value={confidence.upper}
                suffix="kg"
                precision={0}
              />
            </Col>
          </Row>
          <div style={{ marginTop: 16 }}>
            <Progress
              percent={Math.round(
                ((production.targetQuantity - confidence.lower) /
                  (confidence.upper - confidence.lower)) *
                  100
              )}
              status="active"
            />
          </div>
        </Card>
      )}

      {/* 成本明细 */}
      <Row gutter={[12, 12]}>
        <Col xs={24} md={12}>
          <Card
            title={
              <Space>
                <DollarOutlined />
                <span>成本构成</span>
              </Space>
            }
            size="small"
          >
            {costData.length > 0 ? (
              <ResponsiveContainer width="100%" height={250}>
                <PieChart>
                  <Pie
                    data={costData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={80}
                    dataKey="value"
                    label={({ name, percent }) =>
                      `${name} ${(percent * 100).toFixed(0)}%`
                    }
                    labelLine={true}
                    fontSize={12}
                  >
                    {costData.map((_, i) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(v: any) => `¥${Number(v).toLocaleString()}`}
                  />
                  <Legend 
                    verticalAlign="bottom" 
                    height={36}
                    formatter={(value, entry: any) => {
                      const item = costData.find(d => d.name === value);
                      return `${value}: ¥${item?.value.toLocaleString() || 0}`;
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <Text type="secondary">暂无成本数据</Text>
            )}
          </Card>
        </Col>

        <Col xs={24} md={12}>
          <Card
            title={
              <Space>
                <TeamOutlined />
                <span>人力分配</span>
              </Space>
            }
            size="small"
          >
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={resourceData} barSize={20}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="value" name="数量" radius={[4, 4, 0, 0]}>
                  {resourceData.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </Card>
        </Col>
      </Row>

      {/* 品种分布 */}
      {varietyData.length > 0 && (
        <Card
          title={
            <Space>
              <ShoppingOutlined />
              <span>品种分布</span>
            </Space>
          }
          size="small"
        >
          <Table
            dataSource={varietyData.map((v, i) => ({ ...v, key: i }))}
            columns={[
              {
                title: '品种',
                dataIndex: 'name',
                key: 'name',
              },
              {
                title: '重量（kg）',
                dataIndex: 'value',
                key: 'value',
                render: (v: number) => v.toFixed(2),
              },
              {
                title: '占比',
                dataIndex: 'ratio',
                key: 'ratio',
                render: (v: number) => `${(v * 100).toFixed(1)}%`,
              },
              {
                title: '置信度',
                key: 'confidence',
                render: (_, record: any) => (
                  <Progress
                    type="circle"
                    percent={Math.round((record.confidence || 0.8) * 100)}
                    width={40}
                  />
                ),
              },
            ]}
            pagination={false}
            size="small"
          />
        </Card>
      )}

      {/* 成本明细表 */}
      <Card title="成本明细" size="small">
        <Row gutter={[16, 16]}>
          <Col xs={24} sm={12} md={6}>
            <Statistic
              title="人工成本"
              value={cost.laborCost}
              prefix="¥"
              precision={0}
            />
          </Col>
          <Col xs={24} sm={12} md={6}>
            <Statistic
              title="能源成本"
              value={cost.energyCost}
              prefix="¥"
              precision={0}
            />
          </Col>
          <Col xs={24} sm={12} md={6}>
            <Statistic
              title="损耗成本"
              value={cost.lossCost}
              prefix="¥"
              precision={0}
            />
          </Col>
          <Col xs={24} sm={12} md={6}>
            <Statistic
              title="固定成本"
              value={cost.fixedCost}
              prefix="¥"
              precision={0}
            />
          </Col>
        </Row>
        {cost.remainingBudget !== undefined && (
          <div style={{ marginTop: 16 }}>
            <Alert
              message={`剩余预算: ¥${cost.remainingBudget.toLocaleString()}`}
              type={cost.remainingBudget >= 0 ? 'success' : 'error'}
              showIcon
            />
          </div>
        )}
      </Card>

      {/* 生产信息 */}
      <Card title="生产信息" size="small">
        <Row gutter={[16, 16]}>
          <Col xs={24} sm={12} md={8}>
            <Statistic
              title="目标产量"
              value={production.targetQuantity}
              suffix="kg"
              precision={0}
            />
          </Col>
          <Col xs={24} sm={12} md={8}>
            <Statistic
              title="所需采收量"
              value={production.requiredHarvestQuantity}
              suffix="kg"
              precision={0}
            />
          </Col>
          <Col xs={24} sm={12} md={8}>
            <Statistic
              title="坏果率"
              value={production.badFruitRate}
              suffix="%"
              precision={1}
            />
          </Col>
        </Row>
      </Card>
    </div>
  );
};
