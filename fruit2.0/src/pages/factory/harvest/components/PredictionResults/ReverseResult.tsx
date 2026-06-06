import React from 'react';
import { Card, Row, Col, Statistic, Alert, Divider } from 'antd';

interface ReverseResultProps {
  result: any;
}

export const ReverseResult: React.FC<ReverseResultProps> = ({ result }) => {
  if (!result) return null;

  return (
    <Card title="逆向预测结果" size="small">
      {result.scenarioResult?.workerAlert && (
        <Alert
          message="资源预警"
          description={`预测需要 ${result.resources?.workers || 0} 名工人，超过最大可用数量 ${result.scenarioResult?.maxWorkers || 0}。建议调整采摘计划或增加工人招聘。`}
          type="warning"
          showIcon
          style={{ marginBottom: 16 }}
        />
      )}

      <Row gutter={16}>
        <Col span={8}>
          <Statistic title="预估产量" value={result.fruitQuantity?.total || 0} suffix="kg" />
        </Col>
        <Col span={8}>
          <Statistic title="大果比例" value={(result.fruitQuantity?.largeRatio || 0) * 100} suffix="%" />
        </Col>
        <Col span={8}>
          <Statistic title="中果比例" value={(result.fruitQuantity?.midRatio || 0) * 100} suffix="%" />
        </Col>
      </Row>

      <Divider />

      <Row gutter={16}>
        <Col span={12}>
          <Statistic title="推荐地形" value={result.environment?.terrain || '平原'} />
        </Col>
        <Col span={12}>
          <Statistic title="推荐天气" value={result.environment?.weather || '晴天'} />
        </Col>
      </Row>

      <Divider />

      <Row gutter={16}>
        <Col span={8}>
          <Statistic title="所需工人" value={result.resources?.workers || 0} />
        </Col>
        <Col span={8}>
          <Statistic title="所需天数" value={result.time?.days || 0} />
        </Col>
        <Col span={8}>
          <Statistic title="预估成本" value={result.cost?.totalCost || 0} prefix="¥" />
        </Col>
      </Row>
    </Card>
  );
};