/**
 * 唤醒词指示器组件
 * 显示语音助手的唤醒状态
 */

import React from 'react';
import { Tag, Tooltip } from 'antd';

interface WakeWordIndicatorProps {
  isActive: boolean;
  isListening: boolean;
  isSpeaking: boolean;
  wakeWord?: string;
}

const WakeWordIndicator: React.FC<WakeWordIndicatorProps> = ({
  isActive,
  isListening,
  isSpeaking,
  wakeWord = '嘿小果',
}) => {
  const getStatusText = () => {
    if (isSpeaking) {
      return '正在回答';
    }
    if (isListening) {
      return '正在监听';
    }
    if (isActive) {
      return `等待唤醒: ${wakeWord}`;
    }
    return '未启动';
  };

  const getStatusColor = () => {
    if (isSpeaking) {
      return 'blue';
    }
    if (isListening) {
      return 'green';
    }
    if (isActive) {
      return 'orange';
    }
    return 'default';
  };

  return (
    <Tooltip title="语音助手状态">
      <Tag color={getStatusColor()} className="wake-word-indicator">
        {getStatusText()}
      </Tag>
    </Tooltip>
  );
};

export default WakeWordIndicator;