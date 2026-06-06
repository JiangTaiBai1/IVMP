import React from 'react';
import { Table, Tooltip, Typography, Tag, Space, Button } from 'antd';
import { EyeOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';

const { Text } = Typography;

interface Plan {
  taskId: string;
  taskName: string;
  area: string;
  totalWeight: number;
  create_time: string;
  plan_status: string;
  weather: string;
  terrain: string;
  days: number;
  workers: number;
  cost: number;
}

interface HistoryTableProps {
  dataSource: Plan[];
  pagination: {
    current: number;
    pageSize: number;
  };
  onTableChange: (page: number, pageSize: number) => void;
  onView: (plan: Plan) => void;
  onEdit: (plan: Plan) => void;
  onDelete: (plan: Plan) => void;
}

export const HistoryTable: React.FC<HistoryTableProps> = ({
  dataSource,
  pagination,
  onTableChange,
  onView,
  onEdit,
  onDelete
}) => {
  const columns = [
    {
      title: '任务ID',
      dataIndex: 'taskId',
      key: 'taskId',
      width: 180,
      fixed: 'left',
      render: (taskId: string) => (
        <Tooltip title={`任务ID: ${taskId}`}>
          <Text code style={{ wordBreak: 'break-all' }}>{taskId}</Text>
        </Tooltip>
      )
    },
    {
      title: '任务名称',
      dataIndex: 'taskName',
      key: 'taskName',
      width: 220,
      ellipsis: true,
      render: (taskName: string) => (
        <Tooltip title={taskName}>
          <span>{taskName}</span>
        </Tooltip>
      )
    },
    {
      title: '产区',
      dataIndex: 'area',
      key: 'area',
      width: 120,
    },
    {
      title: '总重量(斤)',
      dataIndex: 'totalWeight',
      key: 'totalWeight',
      width: 120,
      render: (weight: number) => weight?.toLocaleString() || 0
    },
    {
      title: '创建时间',
      dataIndex: 'create_time',
      key: 'create_time',
      width: 180,
      render: (time: string) => time ? dayjs(time).format('YYYY-MM-DD HH:mm') : ''
    },
    {
      title: '状态',
      dataIndex: 'plan_status',
      key: 'plan_status',
      width: 100,
      render: (status: string) => {
        const statusMap: Record<string, { color: string; text: string }> = {
          '草稿': { color: 'blue', text: '待处理' },
          '已下达': { color: 'green', text: '待处理' },
          '执行中': { color: 'orange', text: '执行中' },
          '已完成': { color: 'green', text: '已完成' },
          '已归档': { color: 'gray', text: '已归档' }
        };
        const statusInfo = statusMap[status] || { color: 'default', text: status };
        return <Tag color={statusInfo.color}>{statusInfo.text}</Tag>;
      }
    },
    {
      title: '天气',
      dataIndex: 'weather',
      key: 'weather',
      width: 100,
      render: (weather: string) => {
        const weatherMap: Record<string, { color: string; text: string }> = {
          'sunny': { color: 'gold', text: '晴天' },
          'cloudy': { color: 'blue', text: '多云' },
          'rainy': { color: 'cyan', text: '雨天' }
        };
        const weatherInfo = weatherMap[weather] || { color: 'default', text: weather };
        return <Tag color={weatherInfo.color}>{weatherInfo.text}</Tag>;
      }
    },
    {
      title: '地形',
      dataIndex: 'terrain',
      key: 'terrain',
      width: 100,
      render: (terrain: string) => {
        const terrainMap: Record<string, string> = {
          'plain': '平原',
          'hilly': '丘陵',
          'mountainous': '山地'
        };
        return terrainMap[terrain] || terrain;
      }
    },
    {
      title: '预计天数',
      dataIndex: 'days',
      key: 'days',
      width: 100,
      render: (days: number) => `${days || 0}天`
    },
    {
      title: '工人数量',
      dataIndex: 'workers',
      key: 'workers',
      width: 100,
      render: (workers: number) => workers || 0
    },
    {
      title: '预计成本(元)',
      dataIndex: 'cost',
      key: 'cost',
      width: 120,
      render: (cost: number) => `¥${cost?.toLocaleString() || 0}`
    },
    {
      title: '操作',
      key: 'action',
      width: 150,
      fixed: 'right',
      render: (_: any, record: Plan) => (
        <Space size="middle">
          <Button
            type="link"
            icon={<EyeOutlined />}
            onClick={() => onView(record)}
          >
            查看
          </Button>
          <Button
            type="link"
            icon={<EditOutlined />}
            onClick={() => onEdit(record)}
          >
            编辑
          </Button>
          <Button
            type="link"
            danger
            icon={<DeleteOutlined />}
            onClick={() => onDelete(record)}
          >
            删除
          </Button>
        </Space>
      )
    }
  ];

  return (
    <Table
      dataSource={dataSource}
      rowKey="taskId"
      scroll={{ x: 1400 }}
      pagination={{
        current: pagination.current,
        pageSize: pagination.pageSize,
        total: dataSource.length,
        showSizeChanger: true,
        showQuickJumper: true,
        showTotal: (total) => `共 ${total} 条`,
        onChange: onTableChange,
      }}
      columns={columns}
    />
  );
};