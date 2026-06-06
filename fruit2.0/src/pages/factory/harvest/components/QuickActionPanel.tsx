import React from 'react';
import { Card, Button, Space, Badge } from 'antd';
import {
  PlusOutlined,
  ScissorOutlined,
  ToolOutlined,
  FileTextOutlined,
  HistoryOutlined,
  SettingOutlined,
} from '@ant-design/icons';
import './QuickActionPanel.css';

interface QuickAction {
  key: string;
  label: string;
  icon: React.ReactNode;
  badge?: number;
  onClick: () => void;
}

interface QuickActionPanelProps {
  onNewInspection: () => void;
  onQuickSort: () => void;
  onEquipmentSchedule: () => void;
  onViewReports: () => void;
  onViewHistory: () => void;
  onSettings: () => void;
  pendingCounts: {
    inspection: number;
    sorting: number;
    equipment: number;
  };
}

const QuickActionPanel: React.FC<QuickActionPanelProps> = ({
  onNewInspection,
  onQuickSort,
  onEquipmentSchedule,
  onViewReports,
  onViewHistory,
  onSettings,
  pendingCounts,
}) => {
  const actions: QuickAction[] = [
    {
      key: 'inspection',
      label: '新建验收',
      icon: <PlusOutlined />,
      badge: pendingCounts.inspection,
      onClick: onNewInspection,
    },
    {
      key: 'sorting',
      label: '快速分果',
      icon: <ScissorOutlined />,
      badge: pendingCounts.sorting,
      onClick: onQuickSort,
    },
    {
      key: 'equipment',
      label: '设备调度',
      icon: <ToolOutlined />,
      badge: pendingCounts.equipment,
      onClick: onEquipmentSchedule,
    },
    {
      key: 'reports',
      label: '查看报表',
      icon: <FileTextOutlined />,
      onClick: onViewReports,
    },
    {
      key: 'history',
      label: '历史记录',
      icon: <HistoryOutlined />,
      onClick: onViewHistory,
    },
    {
      key: 'settings',
      label: '系统设置',
      icon: <SettingOutlined />,
      onClick: onSettings,
    },
  ];

  return (
    <Card title="快捷操作" className="glass-card quick-action-panel" size="small">
      <Space direction="vertical" style={{ width: '100%' }}>
        {actions.map((action) => (
          <Button
            key={action.key}
            type="default"
            icon={action.icon}
            block
            onClick={action.onClick}
            className="quick-action-btn"
          >
            <span style={{ flex: 1, textAlign: 'left', marginLeft: 8 }}>
              {action.label}
            </span>
            {action.badge !== undefined && action.badge > 0 && (
              <Badge count={action.badge} size="small" />
            )}
          </Button>
        ))}
      </Space>
    </Card>
  );
};

export default QuickActionPanel;