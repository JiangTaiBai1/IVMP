import React, { useState, useEffect } from 'react';
import { Button, Tooltip, Badge } from 'antd';
import {
  ExportOutlined,
  ReloadOutlined,
  FullscreenOutlined,
  ThunderboltOutlined,
  CloseOutlined,
} from '@ant-design/icons';
import './FloatingActions.css';

interface FloatingActionsProps {
  onExport: () => void;
  onRefresh: () => void;
  onFullscreen: () => void;
  notificationCount?: number;
}

const FloatingActions: React.FC<FloatingActionsProps> = ({
  onExport,
  onRefresh,
  onFullscreen,
  notificationCount = 0,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);

  // Load saved position
  useEffect(() => {
    const savedPos = localStorage.getItem('fab_position');
    if (savedPos) {
      setPosition(JSON.parse(savedPos));
    }
  }, []);

  const handleDragStart = (e: React.MouseEvent) => {
    setIsDragging(true);
    const startX = e.clientX - position.x;
    const startY = e.clientY - position.y;

    const handleDragMove = (e: MouseEvent) => {
      const newX = e.clientX - startX;
      const newY = e.clientY - startY;
      setPosition({ x: newX, y: newY });
    };

    const handleDragEnd = () => {
      setIsDragging(false);
      localStorage.setItem('fab_position', JSON.stringify(position));
      document.removeEventListener('mousemove', handleDragMove);
      document.removeEventListener('mouseup', handleDragEnd);
    };

    document.addEventListener('mousemove', handleDragMove);
    document.addEventListener('mouseup', handleDragEnd);
  };

  const actions = [
    { icon: <ExportOutlined />, label: '导出数据', onClick: onExport, color: '#52c41a' },
    { icon: <ReloadOutlined />, label: '刷新数据', onClick: onRefresh, color: '#faad14' },
    { icon: <FullscreenOutlined />, label: '全屏查看', onClick: onFullscreen, color: '#722ed1' },
  ];

  return (
    <div
      className="floating-actions-container"
      style={{
        transform: `translate(${position.x}px, ${position.y}px)`,
      }}
    >
      {/* Action buttons */}
      <div className={`action-buttons ${isOpen ? 'open' : ''}`}>
        {actions.map((action, index) => (
          <Tooltip key={index} title={action.label} placement="left">
            <Button
              type="primary"
              shape="circle"
              icon={action.icon}
              className="action-btn"
              style={{
                background: action.color,
                borderColor: action.color,
                transitionDelay: `${index * 50}ms`,
              }}
              onClick={() => {
                action.onClick();
                setIsOpen(false);
              }}
            />
          </Tooltip>
        ))}
      </div>

      {/* Main FAB button */}
      <Badge count={notificationCount} overflowCount={9}>
        <Button
          type="primary"
          shape="circle"
          size="large"
          icon={isOpen ? <CloseOutlined /> : <ThunderboltOutlined />}
          className={`main-fab ${isOpen ? 'open' : ''}`}
          onMouseDown={handleDragStart}
          onClick={() => !isDragging && setIsOpen(!isOpen)}
        />
      </Badge>
    </div>
  );
};

export default FloatingActions;