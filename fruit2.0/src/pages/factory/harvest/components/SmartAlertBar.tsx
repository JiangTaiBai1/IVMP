import React from 'react';
import { Alert, Space, Badge, Button } from 'antd';
import {
  ClockCircleOutlined,
  WarningOutlined,
  ExclamationCircleOutlined,
  RightOutlined,
} from '@ant-design/icons';

interface AlertItem {
  id: string;
  type: 'error' | 'warning' | 'info';
  message: string;
  description?: string;
  action?: () => void;
}

interface SmartAlertBarProps {
  alerts: AlertItem[];
  onDismiss: (id: string) => void;
}

const SmartAlertBar: React.FC<SmartAlertBarProps> = ({ alerts, onDismiss }) => {
  if (alerts.length === 0) return null;

  const getIcon = (type: string) => {
    switch (type) {
      case 'error':
        return <ClockCircleOutlined />;
      case 'warning':
        return <WarningOutlined />;
      case 'info':
        return <ExclamationCircleOutlined />;
      default:
        return null;
    }
  };

  return (
    <div style={{ marginBottom: 16 }}>
      <Space direction="vertical" style={{ width: '100%' }}>
        {alerts.map((alert) => (
          <Alert
            key={alert.id}
            message={
              <Space>
                {getIcon(alert.type)}
                <span>{alert.message}</span>
                {alert.action && (
                  <Button
                    type="link"
                    size="small"
                    onClick={alert.action}
                    style={{ padding: 0 }}
                  >
                    立即处理 <RightOutlined />
                  </Button>
                )}
              </Space>
            }
            description={alert.description}
            type={alert.type}
            showIcon
            closable
            onClose={() => onDismiss(alert.id)}
            style={{
              animation: 'slideInDown 0.3s ease',
            }}
          />
        ))}
      </Space>
    </div>
  );
};

export default SmartAlertBar;