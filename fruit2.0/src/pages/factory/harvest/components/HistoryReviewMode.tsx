import React, { useState, useMemo } from 'react';
import { Card, Slider, Button, Space, Typography, Tag, Timeline, message, Form, Input, Select, DatePicker, Row, Col } from 'antd';
import {
  HistoryOutlined,
  SaveOutlined,
  FileTextOutlined,
  PlayCircleOutlined,
  PauseCircleOutlined,
  SearchOutlined,
  ReloadOutlined,
} from '@ant-design/icons';
import dayjs from 'dayjs';
import './HistoryReviewMode.css';

const { Text, Title } = Typography;
const { RangePicker } = DatePicker;
const { Option } = Select;

interface HistorySnapshot {
  time: string;
  title: string;
  description: string;
  status?: string;
  metrics: {
    inspection: number;
    sorting: number;
    packing: number;
    quality: number;
  };
}

interface HistoryReviewModeProps {
  snapshots: HistorySnapshot[];
  onExit: () => void;
  onSaveReport: () => void;
}

const HistoryReviewMode: React.FC<HistoryReviewModeProps> = ({
  snapshots,
  onExit,
  onSaveReport,
}) => {
  const [form] = Form.useForm();
  const [filteredSnapshots, setFilteredSnapshots] = useState<HistorySnapshot[]>(snapshots);
  const [currentIndex, setCurrentIndex] = useState(filteredSnapshots.length - 1);
  const [isPlaying, setIsPlaying] = useState(false);

  const currentSnapshot = filteredSnapshots[currentIndex];

  const handleSearch = (values: any) => {
    let result = [...snapshots];

    if (values.keyword) {
      const keyword = values.keyword.toLowerCase();
      result = result.filter(snapshot =>
        snapshot.title.toLowerCase().includes(keyword) ||
        snapshot.description.toLowerCase().includes(keyword)
      );
    }

    if (values.status) {
      result = result.filter(snapshot => snapshot.status === values.status);
    }

    if (values.dateRange && values.dateRange.length === 2) {
      const startDate = values.dateRange[0].startOf('day');
      const endDate = values.dateRange[1].endOf('day');
      result = result.filter(snapshot => {
        const snapshotDate = dayjs(snapshot.time);
        return snapshotDate.isAfter(startDate) && snapshotDate.isBefore(endDate);
      });
    }

    setFilteredSnapshots(result);
    setCurrentIndex(result.length > 0 ? result.length - 1 : 0);
    message.success(`找到 ${result.length} 条记录`);
  };

  const handleReset = () => {
    form.resetFields();
    setFilteredSnapshots(snapshots);
    setCurrentIndex(snapshots.length - 1);
    message.info('已重置筛选条件');
  };

  const getStatusOptions = () => {
    const statuses = new Set(snapshots.map(s => s.status).filter(Boolean));
    return Array.from(statuses).map(status => (
      <Option key={status} value={status}>{status}</Option>
    ));
  };

  const handlePlay = () => {
    if (isPlaying) {
      setIsPlaying(false);
      return;
    }
    setIsPlaying(true);
    const interval = setInterval(() => {
      setCurrentIndex((prev) => {
        if (prev >= snapshots.length - 1) {
          clearInterval(interval);
          setIsPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 2000);
  };

  const handleSaveSnapshot = () => {
    message.success('快照已保存');
    onSaveReport();
  };

  return (
    <Card
      title={
        <Space>
          <HistoryOutlined />
          <span>供应链执行历史回溯</span>
          <Tag color="blue">
            {filteredSnapshots.length !== snapshots.length
              ? `已筛选: ${filteredSnapshots.length}/${snapshots.length}`
              : '全部记录'}
          </Tag>
        </Space>
      }
      className="glass-card history-review-card"
      style={{ marginBottom: 16 }}
      extra={
        <Space>
          <Button icon={<SaveOutlined />} onClick={handleSaveSnapshot}>
            保存快照
          </Button>
          <Button onClick={onExit}>退出复盘</Button>
        </Space>
      }
    >
      {/* 查询表单 */}
      <Card
        size="small"
        style={{ marginBottom: 16, background: '#fafafa' }}
        title={
          <Space>
            <SearchOutlined />
            <span>查询筛选</span>
          </Space>
        }
      >
        <Form
          form={form}
          layout="inline"
          onFinish={handleSearch}
          initialValues={{}}
        >
          <Row gutter={16} style={{ width: '100%' }}>
            <Col span={8}>
              <Form.Item name="keyword" label="关键词">
                <Input
                  placeholder="搜索标题或描述"
                  prefix={<SearchOutlined />}
                  allowClear
                />
              </Form.Item>
            </Col>
            <Col span={6}>
              <Form.Item name="status" label="状态">
                <Select placeholder="选择状态" allowClear>
                  {getStatusOptions()}
                </Select>
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="dateRange" label="时间范围">
                <RangePicker style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col span={2}>
              <Form.Item>
                <Space>
                  <Button type="primary" htmlType="submit" icon={<SearchOutlined />}>
                    查询
                  </Button>
                  <Button onClick={handleReset} icon={<ReloadOutlined />}>
                    重置
                  </Button>
                </Space>
              </Form.Item>
            </Col>
          </Row>
        </Form>
      </Card>

      {/* Timeline slider */}
      {filteredSnapshots.length > 0 ? (
        <div style={{ marginBottom: 24 }}>
          <div style={{ marginBottom: 8 }}>
            <Text type="secondary">时间轴:</Text>
            <Text strong style={{ marginLeft: 8 }}>
              {currentSnapshot?.time}
            </Text>
          </div>
          <Slider
            min={0}
            max={filteredSnapshots.length - 1}
            value={currentIndex}
            onChange={setCurrentIndex}
            marks={filteredSnapshots.reduce((acc, snapshot, index) => {
              if (index % Math.ceil(filteredSnapshots.length / 5) === 0) {
                acc[index] = snapshot.time.split(' ')[1];
              }
              return acc;
            }, {} as Record<number, string>)}
          />
          <Space style={{ marginTop: 8 }}>
            <Button
              type="primary"
              icon={isPlaying ? <PauseCircleOutlined /> : <PlayCircleOutlined />}
              onClick={handlePlay}
            >
              {isPlaying ? '暂停' : '播放'}
            </Button>
            <Text type="secondary">
              {currentIndex + 1} / {filteredSnapshots.length}
            </Text>
          </Space>
        </div>

      {/* Current snapshot info */}
      {currentSnapshot && (
        <div className="snapshot-info">
          <Title level={5}>{currentSnapshot.title}</Title>
          <Text type="secondary">{currentSnapshot.description}</Text>
          {currentSnapshot.status && (
            <Tag color="blue" style={{ marginTop: 8 }}>
              {currentSnapshot.status}
            </Tag>
          )}

          <div className="snapshot-metrics" style={{ marginTop: 16 }}>
            <Space size="large">
              <div>
                <Text type="secondary">验收效率</Text>
                <div style={{ fontSize: 24, fontWeight: 'bold', color: '#1890ff' }}>
                  {currentSnapshot.metrics.inspection}%
                </div>
              </div>
              <div>
                <Text type="secondary">分果速度</Text>
                <div style={{ fontSize: 24, fontWeight: 'bold', color: '#52c41a' }}>
                  {currentSnapshot.metrics.sorting}%
                </div>
              </div>
              <div>
                <Text type="secondary">打包产量</Text>
                <div style={{ fontSize: 24, fontWeight: 'bold', color: '#faad14' }}>
                  {currentSnapshot.metrics.packing}%
                </div>
              </div>
              <div>
                <Text type="secondary">质量评分</Text>
                <div style={{ fontSize: 24, fontWeight: 'bold', color: '#722ed1' }}>
                  {currentSnapshot.metrics.quality}%
                </div>
              </div>
            </Space>
          </div>
        </div>
      )}

      {/* Timeline */}
      <Timeline style={{ marginTop: 24 }}>
        {filteredSnapshots.slice(Math.max(0, currentIndex - 2), currentIndex + 1).map((snapshot, index) => (
          <Timeline.Item
            key={index}
            color={index === Math.min(2, currentIndex) ? 'blue' : 'gray'}
          >
            <Text strong>{snapshot.time}</Text>
            <br />
            <Text>{snapshot.title}</Text>
            {snapshot.status && (
              <Tag color="blue" style={{ marginLeft: 8 }}>
                {snapshot.status}
              </Tag>
            )}
          </Timeline.Item>
        ))}
      </Timeline>
    </div>
  ) : (
    <div style={{ textAlign: 'center', padding: '60px 20px' }}>
      <SearchOutlined style={{ fontSize: '48px', marginBottom: 16, color: '#d9d9d9' }} />
      <div>没有找到符合条件的记录</div>
      <div style={{ fontSize: '12px', marginTop: 8, color: '#999' }}>请尝试调整查询条件</div>
    </div>
  )
}
    </Card >
  );
};

export default HistoryReviewMode;