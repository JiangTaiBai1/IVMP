import React, { useState } from 'react';
import { Button, Popover, Switch, Checkbox, Divider, Typography } from 'antd';
import { SoundOutlined, MutedOutlined, SettingOutlined } from '@ant-design/icons';
import './VoiceAssistant.css';

const { Title } = Typography;

interface VoiceAssistantProps {
  onToggle?: (enabled: boolean) => void;
}

const VoiceAssistant: React.FC<VoiceAssistantProps> = ({ onToggle }) => {
  const [enabled, setEnabled] = useState(false);
  const [settings, setSettings] = useState({
    taskAssignment: true,
    exceptions: true,
    notifications: true,
  });

  const handleToggle = (checked: boolean) => {
    setEnabled(checked);
    if (onToggle) {
      onToggle(checked);
    }
  };

  const handleSettingChange = (setting: keyof typeof settings, checked: boolean) => {
    setSettings(prev => ({
      ...prev,
      [setting]: checked,
    }));
  };

  const speak = (text: string) => {
    if (!enabled) return;

    const speech = new SpeechSynthesisUtterance(text);
    speech.lang = 'zh-CN';
    speech.volume = 0.7;
    speech.rate = 1;
    speech.pitch = 1;

    window.speechSynthesis.speak(speech);
  };

  const settingsContent = (
    <div className="voice-assistant-settings">
      <Title level={5}>语音播报设置</Title>
      <Divider style={{ margin: '10px 0' }} />
      <div className="setting-item">
        <Checkbox
          checked={settings.taskAssignment}
          onChange={(e) => handleSettingChange('taskAssignment', e.target.checked)}
        >
          任务分配成功
        </Checkbox>
      </div>
      <div className="setting-item">
        <Checkbox
          checked={settings.exceptions}
          onChange={(e) => handleSettingChange('exceptions', e.target.checked)}
        >
          异常情况上报
        </Checkbox>
      </div>
      <div className="setting-item">
        <Checkbox
          checked={settings.notifications}
          onChange={(e) => handleSettingChange('notifications', e.target.checked)}
        >
          重要通知
        </Checkbox>
      </div>
      <Divider style={{ margin: '10px 0' }} />
      <Button
        type="primary"
        size="small"
        onClick={() => speak('语音播报功能已开启')}
        style={{ width: '100%' }}
      >
        测试语音
      </Button>
    </div>
  );

  return (
    <div className="voice-assistant-container">
      <Popover
        content={settingsContent}
        title="语音播报设置"
        trigger="click"
        placement="bottom"
      >
        <Button
          type={enabled ? 'primary' : 'default'}
          icon={enabled ? <SoundOutlined /> : <MutedOutlined />}
          onClick={() => handleToggle(!enabled)}
          className="voice-assistant-button"
        >
          {enabled ? '语音播报已开启' : '语音播报已关闭'}
        </Button>
      </Popover>
    </div>
  );
};

export default VoiceAssistant;