import React from 'react';
import { Card, Steps, Space, Typography } from 'antd';
const { Text } = Typography;
import { ScheduleOutlined } from '@ant-design/icons';

interface AutomationProcessFlowProps {
  visible: boolean;
}

export const AutomationProcessFlow: React.FC<AutomationProcessFlowProps> = ({ visible }) => {
  if (!visible) {
    return (
      <div style={{
        textAlign: 'center',
        padding: '60px 20px',
        background: 'linear-gradient(135deg, #f5f7fa 0%, #e4e8ec 100%)',
        borderRadius: 12,
        marginTop: 20
      }}>
        <div style={{
          fontSize: 48,
          marginBottom: 16,
          opacity: 0.6
        }}>
          📋
        </div>
        <Text strong style={{ fontSize: 16, color: '#666', display: 'block', marginBottom: 8 }}>
          规划预测就绪
        </Text>
        <Text style={{ fontSize: 14, color: '#999' }}>
          在左侧填写信息后，点击「生成全维度规划」
        </Text>
      </div>
    );
  }

  return (
    <Card
      title={
        <Space>
          <ScheduleOutlined />
          自动化作业推演流程
        </Space>
      }
    >
      <Steps
        size="small"
        current={0}
        items={[
          {
            title: '待处理',
            content: '规划已保存，等待执行',
          },
          {
            title: '执行中',
            content: '采摘/运输作业进行中'
          },
          {
            title: '已归档',
            content: '作业完成，数据复盘归档',
          },
        ]}
      />
      <div style={{ marginTop: 24 }}>
        <Text strong>流程说明：</Text>
        <ul style={{ marginTop: 8, paddingLeft: 20 }}>
          <li style={{ marginBottom: 4 }}>待处理：规划已保存，等待执行</li>
          <li style={{ marginBottom: 4 }}>执行中：系统实时监控作业进度</li>
          <li style={{ marginBottom: 4 }}>已归档：作业完成，数据进入历史记录</li>
        </ul>
      </div>
    </Card>
  );
};