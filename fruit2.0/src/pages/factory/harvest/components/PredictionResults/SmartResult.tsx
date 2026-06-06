import React from 'react';
import { Card, Row, Col, Statistic, Tag, Divider, List } from 'antd';

interface SmartResultProps {
  result: any;
}

export const SmartResult: React.FC<SmartResultProps> = ({ result }) => {
  if (!result) return null;

  const schemes = result.schemes || [];
  const recommendedScheme = result.recommendedScheme || schemes[0];

  return (
    <Card title="智能预测结果" size="small">
      <Row gutter={16}>
        <Col span={6}>
          <Statistic title="总产量" value={result.totalOutput || 0} suffix="kg" />
        </Col>
        <Col span={6}>
          <Statistic title="总成本" value={result.totalCost || 0} prefix="¥" />
        </Col>
        <Col span={6}>
          <Statistic title="平均效率" value={result.avgEfficiency || 0} suffix="%" />
        </Col>
        <Col span={6}>
          <Statistic title="推荐天数" value={result.recommendedDays || 0} />
        </Col>
      </Row>

      <Divider orientation="left">推荐方案</Divider>

      {recommendedScheme && (
        <Card size="small" type="inner" title="智慧推荐方案 (R方案)">
          <Row gutter={16}>
            <Col span={6}>
              <Statistic title="工人数量" value={recommendedScheme.workers || 0} />
            </Col>
            <Col span={6}>
              <Statistic title="无人机数量" value={recommendedScheme.drones || 0} />
            </Col>
            <Col span={6}>
              <Statistic title="车辆数量" value={recommendedScheme.trucks || 0} />
            </Col>
            <Col span={6}>
              <Statistic title="包材数量" value={recommendedScheme.boxes || 0} />
            </Col>
          </Row>
        </Card>
      )}

      <Divider orientation="left">备选方案</Divider>

      <List
        size="small"
        dataSource={schemes.filter((_: any, index: number) => index > 0)}
        renderItem={(scheme: any, index: number) => (
          <List.Item>
            <Tag color={index === 0 ? 'green' : 'blue'}>
              {scheme.type === 'f' ? '精简效能方案' : scheme.type === 'b' ? '稳健防漂方案' : `方案${index + 1}`}
            </Tag>
            <span>工人: {scheme.workers || 0}</span>
            <span style={{ marginLeft: 16 }}>成本: ¥{(scheme.cost || 0).toLocaleString()}</span>
          </List.Item>
        )}
      />
    </Card>
  );
};