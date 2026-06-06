import React, { useState } from 'react';
import { Card, Tooltip, Tag, Badge, Button, Space } from 'antd';
import {
  LeftOutlined,
  RightOutlined,
  PlusOutlined,
} from '@ant-design/icons';
import './PackingGanttChart.css';

interface PackingTask {
  id: string;
  name: string;
  startTime: number; // hour of day (0-24)
  duration: number; // hours
  status: 'pending' | 'running' | 'completed';
  dependencies?: string[];
  operator: string;
  target: number;
}

interface PackingGanttChartProps {
  tasks: PackingTask[];
  onTaskClick: (task: PackingTask) => void;
  onAddTask: () => void;
}

const PackingGanttChart: React.FC<PackingGanttChartProps> = ({
  tasks,
  onTaskClick,
  onAddTask,
}) => {
  const [startHour, setStartHour] = useState(8); // Start from 8:00
  const hoursToShow = 12; // Show 12 hours

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return '#faad14';
      case 'running':
        return '#1890ff';
      case 'completed':
        return '#52c41a';
      default:
        return '#999';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'pending':
        return '待处理';
      case 'running':
        return '执行中';
      case 'completed':
        return '已完成';
      default:
        return '未知';
    }
  };

  const hourLabels = Array.from({ length: hoursToShow }, (_, i) => {
    const hour = startHour + i;
    return `${hour}:00`;
  });

  return (
    <Card
      title="打包任务甘特图"
      className="glass-card"
      extra={
        <Space>
          <Button
            icon={<LeftOutlined />}
            onClick={() => setStartHour(Math.max(0, startHour - 2))}
            disabled={startHour <= 0}
          />
          <Button
            icon={<RightOutlined />}
            onClick={() => setStartHour(Math.min(12, startHour + 2))}
            disabled={startHour >= 12}
          />
          <Button type="primary" icon={<PlusOutlined />} onClick={onAddTask}>
            新建任务
          </Button>
        </Space>
      }
      style={{ marginBottom: 16 }}
    >
      <div className="gantt-container">
        {/* Time header */}
        <div className="gantt-header">
          <div className="gantt-task-label">任务</div>
          <div className="gantt-timeline">
            {hourLabels.map((label, index) => (
              <div key={index} className="gantt-hour-label">
                {label}
              </div>
            ))}
          </div>
        </div>

        {/* Task rows */}
        <div className="gantt-body">
          {tasks.map((task) => (
            <div key={task.id} className="gantt-row">
              <div className="gantt-task-label">
                <Tooltip title={`负责人: ${task.operator}`}>
                  <div>
                    <div className="task-name">{task.name}</div>
                    <Badge
                      status={task.status === 'running' ? 'processing' : task.status === 'completed' ? 'success' : 'warning'}
                      text={getStatusText(task.status)}
                    />
                  </div>
                </Tooltip>
              </div>
              <div className="gantt-timeline">
                {/* Task bar */}
                <Tooltip
                  title={
                    <div>
                      <div>任务: {task.name}</div>
                      <div>时间: {task.startTime}:00 - {task.startTime + task.duration}:00</div>
                      <div>目标: {task.target} 箱</div>
                      <div>负责人: {task.operator}</div>
                    </div>
                  }
                >
                  <div
                    className={`gantt-task-bar task-${task.status}`}
                    style={{
                      left: `${((task.startTime - startHour) / hoursToShow) * 100}%`,
                      width: `${(task.duration / hoursToShow) * 100}%`,
                      backgroundColor: getStatusColor(task.status),
                    }}
                    onClick={() => onTaskClick(task)}
                  >
                    <span className="task-bar-text">{task.target}箱</span>
                  </div>
                </Tooltip>

                {/* Dependency lines */}
                {task.dependencies?.map((depId) => {
                  const depTask = tasks.find((t) => t.id === depId);
                  if (!depTask) return null;
                  return (
                    <div
                      key={depId}
                      className="dependency-line"
                      style={{
                        left: `${((depTask.startTime + depTask.duration - startHour) / hoursToShow) * 100}%`,
                        width: `${((task.startTime - (depTask.startTime + depTask.duration)) / hoursToShow) * 100}%`,
                      }}
                    />
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    </Card>
  );
};

export default PackingGanttChart;