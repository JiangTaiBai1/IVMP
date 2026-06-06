import React, { useMemo } from 'react';
import { Card, Tooltip, Space, Typography, List, Avatar, Tag } from 'antd';
import { UserOutlined, BarChartOutlined, FileTextOutlined, TrophyOutlined } from '@ant-design/icons';
import './UserAssignmentChart.css';

const { Text } = Typography;

interface UserAssignmentChartProps {
  tableData: any[];
}

const UserAssignmentChart: React.FC<UserAssignmentChartProps> = ({
  tableData,
}) => {
  const userData = useMemo(() => {
    const userMap: Record<string, number> = {};

    tableData.forEach((item: any) => {
      const userId = item.assignUserId || '未分配';
      userMap[userId] = (userMap[userId] || 0) + 1;
    });

    return Object.entries(userMap)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  }, [tableData]);

  const getRankIcon = (index: number) => {
    switch (index) {
      case 0:
        return <TrophyOutlined style={{ color: '#fadb14', fontSize: '20px' }} />;
      case 1:
        return <TrophyOutlined style={{ color: '#d9d9d9', fontSize: '18px' }} />;
      case 2:
        return <TrophyOutlined style={{ color: '#d48806', fontSize: '16px' }} />;
      default:
        return <span style={{ fontSize: '14px', fontWeight: 'bold', color: '#8c8c8c' }}>{index + 1}</span>;
    }
  };

  const getRankColor = (index: number) => {
    switch (index) {
      case 0:
        return '#fffbe6';
      case 1:
        return '#fafafa';
      case 2:
        return '#fff7e6';
      default:
        return '#ffffff';
    }
  };

  return (
    <Card
      className="user-assignment-chart"
      style={{ minHeight: '360px' }}
      title={
        <Space>
          <UserOutlined style={{ color: '#1890ff' }} />
          <span>用户任务分配排名</span>
        </Space>
      }
      extra={
        <Tooltip title="按任务数量降序排名">
          <BarChartOutlined style={{ color: '#999' }} />
        </Tooltip>
      }
    >
      {userData.length > 0 ? (
        <List
          dataSource={userData}
          style={{ maxHeight: '280px', overflowY: 'auto' }}
          renderItem={(item, index) => (
            <List.Item
              style={{
                background: getRankColor(index),
                borderRadius: '8px',
                marginBottom: '8px',
                padding: '12px 16px',
              }}
            >
              <List.Item.Meta
                avatar={
                  <Space>
                    <div style={{
                      width: '36px',
                      height: '36px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}>
                      {getRankIcon(index)}
                    </div>
                  </Space>
                }
                title={
                  <Space>
                    {item.name === '未分配' ? (
                      <>
                        <FileTextOutlined style={{ color: '#722ed1' }} />
                        <Text strong style={{ fontSize: '15px' }}>{item.name}</Text>
                      </>
                    ) : (
                      <>
                        <UserOutlined style={{ color: '#1890ff' }} />
                        <Text strong style={{ fontSize: '15px' }}>{item.name}</Text>
                      </>
                    )}
                  </Space>
                }
                description={
                  <Space>
                    <Tag color={index === 0 ? 'gold' : index === 1 ? 'default' : index === 2 ? 'orange' : 'blue'}>
                      {item.value} 个任务
                    </Tag>
                    {tableData.length > 0 && (
                      <Text type="secondary" style={{ fontSize: '12px' }}>
                        占比 {((item.value / tableData.length) * 100).toFixed(1)}%
                      </Text>
                    )}
                  </Space>
                }
              />
            </List.Item>
          )}
        />
      ) : (
        <div style={{
          textAlign: 'center',
          padding: '80px 20px',
          color: '#999'
        }}>
          <UserOutlined style={{ fontSize: '48px', marginBottom: 16, color: '#d9d9d9' }} />
          <div>暂无分配数据</div>
        </div>
      )}
    </Card>
  );
};

export default UserAssignmentChart;
