import React, { useEffect } from 'react';
import { Modal, Card, Descriptions, Progress, Timeline, Tag, Space, Button } from 'antd';
import { BookOutlined, RocketOutlined, ThunderboltOutlined } from '@ant-design/icons';

interface LearningCenterProps {
  visible: boolean;
  onClose: () => void;
  startTime: number | null;
  canClose: boolean;
}

export const LearningCenter: React.FC<LearningCenterProps> = ({
  visible,
  onClose,
  startTime,
  canClose
}) => {
  const elapsedTime = startTime ? Math.floor((Date.now() - startTime) / 1000) : 0;
  const progress = Math.min((elapsedTime / 30) * 100, 100);

  return (
    <Modal
      title={
        <Space>
          <BookOutlined />
          AI学习中心
        </Space>
      }
      open={visible}
      onCancel={canClose ? onClose : undefined}
      footer={
        canClose ? (
          <Button type="primary" onClick={onClose}>
            完成学习
          </Button>
        ) : (
          <Button type="primary" disabled>
            学习进行中 ({30 - elapsedTime}秒)
          </Button>
        )
      }
      width={700}
    >
      <Card title="学习进度" size="small">
        <Progress
          percent={progress}
          status={progress >= 100 ? 'success' : 'active'}
          format={(percent) => `${percent?.toFixed(0)}%`}
        />
        <Descriptions column={2} size="small" style={{ marginTop: 16 }}>
          <Descriptions.Item label="学习模式">
            <Tag icon={<ThunderboltOutlined />} color="blue">
              在线学习
            </Tag>
          </Descriptions.Item>
          <Descriptions.Item label="适应状态">
            <Tag icon={<RocketOutlined />} color="green">
              已适应
            </Tag>
          </Descriptions.Item>
        </Descriptions>
      </Card>

      <Card title="学习内容" size="small" style={{ marginTop: 16 }}>
        <Timeline
          items={[
            { color: 'green', children: '数据预处理完成' },
            { color: elapsedTime > 5 ? 'green' : 'blue', children: '特征提取学习中' },
            { color: elapsedTime > 15 ? 'green' : 'blue', children: '模型参数调优' },
            { color: elapsedTime > 25 ? 'green' : 'blue', children: '预测精度优化' },
          ]}
        />
      </Card>
    </Modal>
  );
};