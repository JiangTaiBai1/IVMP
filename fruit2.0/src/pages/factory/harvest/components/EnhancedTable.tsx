import React, { useState } from 'react';
import { Table, Tag, Badge, Space, Button, Card } from 'antd';
import { EyeOutlined, DownloadOutlined } from '@ant-design/icons';
import './EnhancedTable.css';

interface EnhancedTableProps {
  data: any[];
  columns: any[];
  onRowClick: (record: any) => void;
  onExport: (record: any) => void;
  loading?: boolean;
}

const EnhancedTable: React.FC<EnhancedTableProps> = ({
  data,
  columns,
  onRowClick,
  onExport,
  loading,
}) => {
  const [hoveredRow, setHoveredRow] = useState<string | null>(null);

  // Enhanced status tag component
  const StatusTag = ({ status }: { status: string }) => {
    const statusConfig: Record<string, { color: string; className: string; text: string }> = {
      待处理: { color: 'blue', className: 'status-pending', text: '待执行' },
      执行中: { color: 'orange', className: 'status-processing', text: '执行中' },
      已归档: { color: 'green', className: 'status-completed', text: '已归档' },
    };

    const config = statusConfig[status] || statusConfig['待处理'];

    return (
      <Badge
        status={config.color as any}
        text={<Tag className={config.className}>{config.text}</Tag>}
      />
    );
  };

  // Enhanced priority tag with shake animation on hover
  const PriorityTag = ({ priority }: { priority: string }) => {
    const isHigh = priority === '高';
    return (
      <Tag
        color={priority === '高' ? 'red' : priority === '中' ? 'blue' : 'green'}
        className={isHigh ? 'priority-high' : ''}
      >
        {priority}
      </Tag>
    );
  };

  // Preview card component
  const PreviewCard = ({ record }: { record: any }) => (
    <Card className="preview-card" size="small">
      <div className="preview-title">{record.name || '未命名任务'}</div>
      <div className="preview-info">
        <span>负责人: {record.manager || '未分配'}</span>
        <span>区域: {record.area || '未知'}</span>
      </div>
      <div className="preview-progress">
        <div
          className="progress-bar"
          style={{
            width: `${record.status === '已归档' ? 100 : record.status === '执行中' ? 60 : 0}%`,
            background: record.status === '已归档' ? '#52c41a' : '#1890ff',
          }}
        />
      </div>
    </Card>
  );

  const enhancedColumns = columns.map((col) => {
    if (col.dataIndex === 'status') {
      return {
        ...col,
        render: (status: string) => <StatusTag status={status} />,
      };
    }
    if (col.dataIndex === 'priority') {
      return {
        ...col,
        render: (priority: string) => <PriorityTag priority={priority} />,
      };
    }
    return col;
  });

  return (
    <div className="enhanced-table-container">
      <Table
        dataSource={data}
        columns={enhancedColumns}
        loading={loading}
        rowKey="id"
        className="enhanced-table"
        onRow={(record) => ({
          onClick: () => onRowClick(record),
          onMouseEnter: () => setHoveredRow(record.id),
          onMouseLeave: () => setHoveredRow(null),
          className: hoveredRow === record.id ? 'row-hovered' : '',
        })}
        pagination={{
          pageSize: 10,
          showSizeChanger: true,
          showTotal: (total) => `共 ${total} 条`,
        }}
      />
      {hoveredRow && (
        <div className="preview-floating">
          <PreviewCard record={data.find((d) => d.id === hoveredRow)} />
        </div>
      )}
    </div>
  );
};

export default EnhancedTable;