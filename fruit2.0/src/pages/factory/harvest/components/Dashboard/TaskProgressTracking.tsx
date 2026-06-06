import React from 'react';
import { Card, Row, Col, Progress, Badge, Space, Typography } from 'antd';
const { Text } = Typography;
import { FieldTimeOutlined } from '@ant-design/icons';

interface Plan {
  taskId: string;
  taskName: string;
  taskStatus: '待处理' | '执行中' | '已归档';
  startTime?: string;
  createTime?: string;
  planSchemes?: {
    recommended?: {
      days: number;
    };
  };
}

interface TaskProgressTrackingProps {
  plans: Plan[];
  theme: any;
}

export const TaskProgressTracking: React.FC<TaskProgressTrackingProps> = ({
  plans,
  theme
}) => {
  const calculateProgress = (plan: Plan) => {
    try {
      const startTime = plan.startTime || plan.createTime;
      if (!startTime) return 50;
      const startDate = new Date(startTime);
      if (isNaN(startDate.getTime())) return 50;
      const days = plan.planSchemes?.recommended?.days || 1;
      return Math.min(100, Math.round((new Date().getTime() - startDate.getTime()) / (1000 * 60 * 60 * 8 * days) * 100));
    } catch (error) {
      console.error('计算进度时出错:', error);
      return 50;
    }
  };

  return (
    <Card
      title={
        <Space>
          <FieldTimeOutlined style={{ fontSize: 18, color: '#1890ff' }} />
          <span style={{ color: theme.textPrimary }}>任务进度跟踪</span>
        </Space>
      }
      style={{
        height: '100%',
        boxShadow: theme.shadow,
        borderRadius: 12,
        background: theme.cardBackground,
        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)'
      }}
    >
      <Row gutter={16}>
        <Col span={24}>
          <div style={{ marginBottom: 16 }}>
            <Text strong>最近任务执行情况</Text>
            <div style={{ marginTop: 16 }}>
              {plans.slice(0, 3).map((plan) => (
                <div key={plan.taskId} style={{ marginBottom: 12, padding: 12, border: '1px solid #f0f0f0', borderRadius: 8 }}>
                  <Row gutter={16}>
                    <Col span={8}>
                      <Text strong>{plan.taskName}</Text>
                      <div style={{ fontSize: 12, color: '#666', marginTop: 4 }}>
                        任务ID: {plan.taskId}
                      </div>
                    </Col>
                    <Col span={8}>
                      <Text>状态:
                        <Badge
                          status={
                            plan.taskStatus === '待处理'
                              ? 'warning'
                              : plan.taskStatus === '执行中'
                                ? 'processing'
                                : 'success'
                          }
                          text={
                            plan.taskStatus === '待处理' ? (
                              <span style={{ color: '#faad14' }}>待处理</span>
                            ) : plan.taskStatus === '执行中' ? (
                              <span style={{ color: '#1890ff' }}>执行中</span>
                            ) : (
                              <span style={{ color: '#52c41a' }}>已归档</span>
                            )
                          }
                        />
                      </Text>
                    </Col>
                    <Col span={8}>
                      {plan.taskStatus === '执行中' && (
                        <>
                          <Text>执行进度:</Text>
                          <Progress
                            percent={calculateProgress(plan)}
                            size="small"
                            status="active"
                          />
                        </>
                      )}
                      {plan.taskStatus === '已归档' && (
                        <Text style={{ color: '#52c41a' }}>已完成</Text>
                      )}
                      {plan.taskStatus === '待处理' && (
                        <Text style={{ color: '#faad14' }}>等待执行</Text>
                      )}
                    </Col>
                  </Row>
                </div>
              ))}
            </div>
          </div>
        </Col>
      </Row>
    </Card>
  );
};