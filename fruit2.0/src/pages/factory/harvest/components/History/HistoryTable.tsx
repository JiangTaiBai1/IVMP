import React from 'react';
import { Table, Tag, Space, Button, Tooltip } from 'antd';
import { EyeOutlined, EditOutlined, CheckCircleOutlined } from '@ant-design/icons';

interface HistoryTableProps {
  dataSource: any[];
  loading: boolean;
  onViewDetail: (record: any) => void;
  onEdit: (record: any) => void;
  onArchive: (record: any) => void;
}

export const HistoryTable: React.FC<HistoryTableProps> = ({
  dataSource,
  loading,
  onViewDetail,
  onEdit,
  onArchive
}) => {
  const columns = [
    {
      title: '计划ID',
      dataIndex: 'planId',
      key: 'planId',
    },
    {
      title: '计划名称',
      dataIndex: 'taskName',
      key: 'taskName',
    },
    {
      title: '采摘区域',
      dataIndex: 'harvestArea',
      key: 'harvestArea',
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => {
        const colorMap: Record<string, string> = {
          '待处理': 'default',
          '执行中': 'processing',
          '已完成': 'success',
          '已归档': 'warning'
        };
        return <Tag color={colorMap[status] || 'default'}>{status}</Tag>;
      }
    },
    {
      title: '创建时间',
      dataIndex: 'createTime',
      key: 'createTime',
    },
    {
      title: '操作',
      key: 'action',
      render: (_: any, record: any) => (
        <Space size="small">
          <Tooltip title="查看详情">
            <Button
              type="link"
              icon={<EyeOutlined />}
              onClick={() => onViewDetail(record)}
            />
          </Tooltip>
          <Tooltip title="编辑">
            <Button
              type="link"
              icon={<EditOutlined />}
              onClick={() => onEdit(record)}
            />
          </Tooltip>
          <Tooltip title="归档">
            <Button
              type="link"
              icon={<CheckCircleOutlined />}
              onClick={() => onArchive(record)}
            />
          </Tooltip>
        </Space>
      )
    }
  ];

  return (
    <Table
      columns={columns}
      dataSource={dataSource}
      loading={loading}
      rowKey="planId"
      size="small"
    />
  );
};