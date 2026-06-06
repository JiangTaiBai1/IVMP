import React from 'react';
import { Card, Row, Col, Statistic, Progress, Descriptions } from 'antd';

interface ForwardResultProps {
  result: any;
}

export const ForwardResult: React.FC<ForwardResultProps> = ({ result }) => {
  if (!result) return null;

  return (
    <Card title="正向预测结果" size="small">
      <Row gutter={16}>
        <Col span={6}>
          <Statistic title="所需工人" value={result.workers || 0} />
        </Col>
        <Col span={6}>
          <Statistic title="所需无人机" value={result.drones || 0} />
        </Col>
        <Col span={6}>
          <Statistic title="所需车辆" value={result.trucks || 0} />
        </Col>
        <Col span={6}>
          <Statistic title="所需天数" value={result.days || 0} />
        </Col>
      </Row>
      <Row gutter={16} style={{ marginTop: 16 }}>
        <Col span={12}>
          <Descriptions column={1} size="small">
            <Descriptions.Item label="总成本">
              ¥{(result.totalCost || 0).toLocaleString()}
            </Descriptions.Item>
            <Descriptions.Item label="人工成本">
              ¥{(result.laborCost || 0).toLocaleString()}
            </Descriptions.Item>
            <Descriptions.Item label="能耗成本">
              ¥{(result.energyCost || 0).toLocaleString()}
            </Descriptions.Item>
          </Descriptions>
        </Col>
        <Col span={12}>
          <Progress
            percent={result.efficiency || 0}
            status="active"
            format={(percent) => `效率 ${percent}%`}
          />
        </Col>
      </Row>
    </Card>
  );
};