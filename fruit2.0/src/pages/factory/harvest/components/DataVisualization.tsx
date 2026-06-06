import React from 'react';
import { Card, Tabs, Typography, Button, Space, Tooltip, message } from 'antd';
import { DownloadOutlined, ReloadOutlined, CloudSyncOutlined } from '@ant-design/icons';
import TaskHeatmap from './TaskHeatmap';
import ThreeDBarChart from './ThreeDBarChart';
import ResourceDashboard from './ResourceDashboard';
import GanttChart from './GanttChart';
import { convertToCSV } from '../utils';

const { Text, Title } = Typography;
const { TabPane } = Tabs;

interface DataVisualizationProps {
  tasks: any[];
  onRefresh: () => void;
  onForceSync?: () => void;
}

const DataVisualization: React.FC<DataVisualizationProps> = ({ tasks, onRefresh, onForceSync }) => {
  const handleExport = () => {
    try {
      const headers = {
        id: '任务ID',
        name: '任务名称',
        manager: '负责人',
        priority: '优先级',
        status: '任务状态',
        estimatedWeight: '预期产出(kg)',
        area: '作业区域',
        large: '大果数量',
        mid: '中果数量',
        small: '小果数量',
        workers: '推荐人力',
        drones: '推荐无人机',
        trucks: '推荐车辆',
        boxes: '推荐包材',
        days: '推荐工期',
        desc: '执行备注',
        createTime: '创建时间',
        date: '任务日期',
      };
      const csv = convertToCSV(tasks, headers);
      const blob = new Blob([`\uFEFF${csv}`], {
        type: 'text/csv;charset=utf-8;',
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `采摘任务详情_${new Date()
        .toLocaleDateString()
        .replace(/\//g, '-')}.csv`;
      a.click();
      URL.revokeObjectURL(url);
      message.success('导出完整任务详情成功');
    } catch (e) {
      message.error('导出失败');
    }
  };

  return (
    <Card
      title="数据可视化"
      style={{ marginBottom: 24 }}
      extra={
        <Space>
          <Tooltip title="使用本地缓存数据刷新">
            <Button icon={<ReloadOutlined />} onClick={onRefresh}>
              刷新数据
            </Button>
          </Tooltip>
          {onForceSync && (
            <Tooltip title="强制从服务器同步最新数据">
              <Button icon={<CloudSyncOutlined />} onClick={onForceSync} type="primary">
                同步服务器
              </Button>
            </Tooltip>
          )}
          <Button icon={<DownloadOutlined />} onClick={handleExport}>
            导出数据
          </Button>
        </Space>
      }
    >
      <Tabs defaultActiveKey="heatmap" style={{ marginTop: 16 }}>
        <TabPane tab="任务趋势图" key="heatmap">
          <TaskHeatmap tasks={tasks} />
        </TabPane>
        <TabPane tab="3D数据对比" key="3dbar">
          <ThreeDBarChart tasks={tasks} />
        </TabPane>
        <TabPane tab="资源负载" key="resource">
          <ResourceDashboard tasks={tasks} />
        </TabPane>
        <TabPane tab="任务甘特图" key="gantt">
          <GanttChart tasks={tasks} />
        </TabPane>
      </Tabs>
    </Card>
  );
};

export default DataVisualization;