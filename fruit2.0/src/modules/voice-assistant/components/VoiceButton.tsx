/**
 * 语音按钮组件
 * 用于手动触发语音助手
 */

import React, { useState } from 'react';
import { Button, Tooltip } from 'antd';
import {
  AudioOutlined,
  AudioMutedOutlined,
  LoadingOutlined,
} from '@ant-design/icons';

interface VoiceButtonProps {
  onClick?: () => void;
  isListening?: boolean;
  isActive?: boolean;
  size?: 'small' | 'middle' | 'large';
  type?: 'primary' | 'default' | 'dashed' | 'text' | 'link';
  tooltip?: string;
}

const VoiceButton: React.FC<VoiceButtonProps> = ({
  onClick,
  isListening = false,
  isActive = false,
  size = 'middle',
  type = 'primary',
  tooltip = '语音助手',
}) => {
  const [loading, setLoading] = useState(false);

  const handleClick = async () => {
    if (loading) return;
    
    setLoading(true);
    try {
      await onClick?.();
    } finally {
      setLoading(false);
    }
  };

  const getIcon = () => {
    if (loading) {
      return <LoadingOutlined spin />;
    }
    if (isListening) {
      return <AudioOutlined className="voice-icon-pulse" />;
    }
    return isActive ? <AudioOutlined /> : <AudioMutedOutlined />;
  };

  return (
    <Tooltip title={tooltip}>
      <Button
        type={type}
        size={size}
        icon={getIcon()}
        onClick={handleClick}
        loading={loading}
        className={`voice-button ${isListening ? 'voice-button-listening' : ''}`}
        style={{
          transition: 'all 0.3s ease',
        }}
      />
    </Tooltip>
  );
};

export default VoiceButton;