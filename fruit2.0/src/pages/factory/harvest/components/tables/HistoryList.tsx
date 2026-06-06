import React from 'react';
import { Card, Button, Form, Input, Select, Row, Col, Space } from 'antd';
import { SearchOutlined, ReloadOutlined, HistoryOutlined } from '@ant-design/icons';
import { Tag, DatePicker } from 'antd';
import type { PaginationProps } from 'antd/es/pagination';
import { HistoryTable } from './HistoryTable';

const { RangePicker } = DatePicker;
const { Option } = Select;

interface HarvestingManager {
  userId: string;
  userName: string;
}

interface Plan {
  taskId: string;
  task_name: string;
  task_status: '待处理' | '执行中' | '已归档';
  start_time?: string;
  create_time?: string;
  planSchemes?: {
    recommended?: {
      days: number;
    };
  };
}

interface HistoryListProps {
  plans: Plan[];
  filteredPlans: Plan[];
  showHistorySearch: boolean;
  harvestingManagers: HarvestingManager[];
  pagination: PaginationProps;
  theme: any;
  darkMode: boolean;
  historySearchForm: any;
  onToggleSearch: () => void;
  onHistorySearch: (values: any) => void;
  onHistoryReset: () => void;
  onTableChange: (pagination: PaginationProps) => void;
  onHistoryView: (plan: Plan) => void;
  onHistoryEdit: (plan: Plan) => void;
  onHistoryDelete: (plan: Plan) => void;
}

export const HistoryList: React.FC<HistoryListProps> = ({
  plans,
  filteredPlans,
  showHistorySearch,
  harvestingManagers,
  pagination,
  theme,
  darkMode,
  historySearchForm,
  onToggleSearch,
  onHistorySearch,
  onHistoryReset,
  onTableChange,
  onHistoryView,
  onHistoryEdit,
  onHistoryDelete
}) => {
  return (
    <Card
      title={
        <Space>
          <HistoryOutlined style={{ fontSize: 18, color: '#1890ff' }} />
          <span style={{ color: theme.textPrimary }}>供应链执行历史回溯</span>
          <Tag color={darkMode ? 'blue' : 'blue'}>
            {filteredPlans.length !== plans.length
              ? `已筛选: ${filteredPlans.length}/${plans.length}`
              : `${plans.length} 条记录`}
          </Tag>
        </Space>
      }
      extra={
        <Button
          type={showHistorySearch ? 'primary' : 'default'}
          icon={<SearchOutlined />}
          onClick={onToggleSearch}
        >
          {showHistorySearch ? '收起查询' : '展开查询'}
        </Button>
      }
      style={{
        marginTop: 20,
        boxShadow: theme.shadow,
        borderRadius: 12,
        background: theme.cardBackground,
        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)'
      }}
      styles={{
        body: {
          background: theme.cardBackground,
          color: theme.textPrimary
        }
      }}
    >
      {/* 查询表单 */}
      {showHistorySearch && (
        <Card
          size="small"
          style={{ marginBottom: 16, background: '#fafafa' }}
        >
          <Form
            form={historySearchForm}
            layout="inline"
            onFinish={onHistorySearch}
            initialValues={{}}
          >
            <Row gutter={16} style={{ width: '100%' }}>
              <Col span={6}>
                <Form.Item name="keyword" label="关键词">
                  <Input
                    placeholder="搜索任务名/ID/产区"
                    prefix={<SearchOutlined />}
                    allowClear
                  />
                </Form.Item>
              </Col>
              <Col span={4}>
                <Form.Item name="manager" label="负责人">
                  <Select placeholder="选择负责人" allowClear>
                    {harvestingManagers.map(manager => (
                      <Option key={manager.userId} value={manager.userName}>
                        {manager.userName}
                      </Option>
                    ))}
                  </Select>
                </Form.Item>
              </Col>
              <Col span={4}>
                <Form.Item name="status" label="状态">
                  <Select placeholder="选择状态" allowClear>
                    <Option value="待处理">待处理</Option>
                    <Option value="执行中">执行中</Option>
                    <Option value="已归档">已归档</Option>
                  </Select>
                </Form.Item>
              </Col>
              <Col span={4}>
                <Form.Item name="priority" label="优先级">
                  <Select placeholder="选择优先级" allowClear>
                    <Option value="高">高</Option>
                    <Option value="中">中</Option>
                    <Option value="低">低</Option>
                  </Select>
                </Form.Item>
              </Col>
              <Col span={6}>
                <Form.Item name="dateRange" label="时间范围">
                  <RangePicker style={{ width: '100%' }} />
                </Form.Item>
              </Col>
            </Row>
            <Row justify="end" style={{ width: '100%', marginTop: 8 }}>
              <Space>
                <Button type="primary" htmlType="submit" icon={<SearchOutlined />}>
                  查询
                </Button>
                <Button onClick={onHistoryReset} icon={<ReloadOutlined />}>
                  重置
                </Button>
              </Space>
            </Row>
          </Form>
        </Card>
      )}

      <HistoryTable
        dataSource={filteredPlans}
        pagination={{
          current: pagination.current,
          pageSize: pagination.pageSize,
        }}
        onTableChange={onTableChange}
        onView={onHistoryView}
        onEdit={onHistoryEdit}
        onDelete={onHistoryDelete}
      />
    </Card>
  );
};