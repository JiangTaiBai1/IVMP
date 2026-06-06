import React, { useState, useEffect } from 'react';
import { Card, Button, Space, Typography, Progress, Badge, Tag, Avatar } from 'antd';
import { SwapOutlined, CrownOutlined, TrophyOutlined, StarOutlined } from '@ant-design/icons';
import './SorterEfficiencyRanking.css';

const { Title, Text } = Typography;

interface Sorter {
  id: string;
  name: string;
  speed: number; // 分果速度（kg/h）
  accuracy: number; // 准确率（%）
  completed: number; // 已完成量（kg）
  avatar: string;
  isCurrentUser: boolean;
}

interface SorterEfficiencyRankingProps {
  sorters: Sorter[];
  onRefresh?: () => void;
}

const SorterEfficiencyRanking: React.FC<SorterEfficiencyRankingProps> = ({ sorters, onRefresh }) => {
  const [sortBy, setSortBy] = useState<'speed' | 'accuracy'>('speed');
  const [refreshing, setRefreshing] = useState(false);

  // 排序数据
  const sortedSorters = [...sorters].sort((a, b) => {
    if (sortBy === 'speed') {
      return b.speed - a.speed;
    } else {
      return b.accuracy - a.accuracy;
    }
  });

  // 自动刷新数据
  useEffect(() => {
    const interval = setInterval(() => {
      handleRefresh();
    }, 30000); // 30秒刷新一次

    return () => clearInterval(interval);
  }, []);

  const handleRefresh = () => {
    setRefreshing(true);
    setTimeout(() => {
      if (onRefresh) {
        onRefresh();
      }
      setRefreshing(false);
    }, 1000);
  };

  const getRankIcon = (index: number) => {
    switch (index) {
      case 0:
        return <CrownOutlined style={{ color: '#ffd700' }} />;
      case 1:
        return <TrophyOutlined style={{ color: '#c0c0c0' }} />;
      case 2:
        return <StarOutlined style={{ color: '#cd7f32' }} />;
      default:
        return <Text style={{ fontWeight: 'bold' }}>{index + 1}</Text>;
    }
  };

  return (
    <Card
      className="sorter-efficiency-ranking"
      title={
        <Space style={{ width: '100%', justifyContent: 'space-between', alignItems: 'center' }}>
          <Title level={5} style={{ margin: 0 }}>分果员效率排行</Title>
          <Button
            type="text"
            icon={<SwapOutlined />}
            onClick={handleRefresh}
            loading={refreshing}
          >
            刷新
          </Button>
        </Space>
      }
      extra={
        <Space>
          <Button
            type={sortBy === 'speed' ? 'primary' : 'default'}
            size="small"
            onClick={() => setSortBy('speed')}
          >
            分果速度
          </Button>
          <Button
            type={sortBy === 'accuracy' ? 'primary' : 'default'}
            size="small"
            onClick={() => setSortBy('accuracy')}
          >
            准确率
          </Button>
        </Space>
      }
    >
      <div className="ranking-list">
        {sortedSorters.map((sorter, index) => {
          // 兼容不同的属性名
          const sorterId = sorter.id;
          const sorterName = sorter.name || '未知';
          return (
            <div
              key={sorterId}
              className={`ranking-item ${sorter.isCurrentUser ? 'current-user' : ''} ${index < 3 ? 'top-ranker' : ''}`}
            >
              <div className="rank-info">
                <div className="rank-icon">
                  {getRankIcon(index)}
                </div>
                <Avatar size="small" src={sorter.avatar}>
                  {sorterName.charAt(0)}
                </Avatar>
                <div className="sorter-info">
                  <Space direction="vertical" size={2}>
                    <div style={{ display: 'flex', alignItems: 'center' }}>
                      <Text strong>{sorterName}</Text>
                      {sorter.isCurrentUser && (
                        <Tag color="orange" style={{ marginLeft: 8, fontSize: '12px' }}>你</Tag>
                      )}
                    </div>
                    <Text type="secondary" style={{ fontSize: '12px' }}>
                      {sortBy === 'speed' ? `${sorter.speed} kg/h` : `${sorter.accuracy}%`}
                    </Text>
                  </Space>
                </div>
              </div>
              <div className="progress-container">
                <Progress
                  percent={Math.min(100, (sortBy === 'speed' ? sorter.speed : sorter.accuracy) * 100 / 200)}
                  size="small"
                  strokeColor={sorter.isCurrentUser ? '#fa8c16' : '#1890ff'}
                />
                <Text style={{ marginLeft: 8, fontSize: '12px' }}>
                  {sorter.completed} kg
                </Text>
              </div>
            </div>
          );
        })}
      </div>
      <div className="ranking-footer">
        <Text type="secondary" style={{ fontSize: '12px' }}>
          * 每30秒自动刷新数据
        </Text>
      </div>
    </Card>
  );
};

export default SorterEfficiencyRanking;