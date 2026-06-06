/**
 * 语音助手主组件
 * 提供语音唤醒、识别、指令执行、语音反馈等完整功能
 */

import React, { useState, useEffect, useRef } from 'react';
import { FloatButton, Modal, Button, Space, Tag, message, Tooltip } from 'antd';
import {
  AudioOutlined,
  AudioMutedOutlined,
  ThunderboltOutlined,
  CloseOutlined,
  SettingOutlined,
  RobotOutlined,
  CustomerServiceOutlined,
} from '@ant-design/icons';
import { speechRecognition } from '../core/recognition';
import { speechSynthesis } from '../core/synthesis';
import { wakeWord } from '../core/wakeup';
import { commandExecutor } from '../core/executor';
import type { RecognitionResult, ParsedCommand, CommandResult, WakeWordEvent } from '../types';

// 检查是否存在 AIAssistantFloat 组件
let AIAssistantFloat: React.FC<any> | null = null;
try {
  AIAssistantFloat = require('@/components/AIAssistantFloat').default;
} catch (error) {
  console.warn('AIAssistantFloat 组件未找到，将不显示 AI 对话功能');
}

type AssistantState = 'idle' | 'waiting' | 'listening' | 'processing' | 'speaking' | 'confirming';

interface VoiceAssistantProps {
  enableWakeWord?: boolean; // 是否启用唤醒词
  autoStart?: boolean;       // 自动启动
}

const VoiceAssistant: React.FC<VoiceAssistantProps> = ({
  enableWakeWord = true,
  autoStart = false,
}) => {
  const [state, setState] = useState<AssistantState>('idle');
  const [isActive, setIsActive] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [currentCommand, setCurrentCommand] = useState<ParsedCommand | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [showAIChat, setShowAIChat] = useState(false);
  const [history, setHistory] = useState<Array<{ text: string; type: 'user' | 'assistant'; time: string }>>([]);
  const confirmResolveRef = useRef<((confirmed: boolean) => void) | null>(null);

  // 自动启动
  useEffect(() => {
    if (autoStart && enableWakeWord) {
      startWakeWord();
    }
    
    return () => {
      stopAll();
    };
  }, [autoStart, enableWakeWord]);

  /**
   * 启动唤醒词检测
   */
  const startWakeWord = () => {
    const success = wakeWord.start({
      onWakeUp: handleWakeUp,
      onTimeout: handleTimeout,
      onError: handleError,
    });

    if (success) {
      setState('waiting');
      setIsActive(true);
      message.success('🎤 语音助手已启动，随时说"嘿小果"唤醒我', 4);
      addHistory('助手已启动，持续待机中，请说"嘿小果"唤醒', 'assistant');
    } else {
      message.error('启动失败，浏览器可能不支持语音识别');
    }
  };

  /**
   * 停止所有服务
   */
  const stopAll = () => {
    wakeWord.stop();
    speechRecognition.stop();
    speechSynthesis.stop();
    setState('idle');
    setIsActive(false);
    setTranscript('');
  };

  /**
   * 唤醒词触发
   */
  const handleWakeUp = (event: WakeWordEvent) => {
    console.log('[VoiceAssistant] 🎯 唤醒成功:', event.keyword);
    addHistory('已唤醒，等待指令...', 'assistant');
    
    // 显示明显的成功提示
    message.success('🎯 唤醒成功！我在听，请说出您的指令', 3);
    
    // 先停止唤醒词检测，避免麦克风冲突
    wakeWord.stop();
    
    // 播放唤醒提示音
    speak('我在，请说');
    
    // 开始监听指令
    setState('listening');
    startListening();
  };

  /**
   * 超时休眠（返回待机，重新监听唤醒词）
   */
  const handleTimeout = () => {
    console.log('[VoiceAssistant] ⏰ 超时，返回待机模式');
    returnToStandby('超时未收到指令，已返回待机');
  };

  /**
   * 返回待机模式（重新启动唤醒词检测）
   */
  const returnToStandby = (reason?: string) => {
    console.log('[VoiceAssistant] 🔄 返回待机模式:', reason);
    
    if (reason) {
      addHistory(reason, 'assistant');
    }
    
    // 清空识别文本
    setTranscript('');
    
    // 返回等待状态
    setState('waiting');
    
    // 重新启动唤醒词检测（关键：实现循环监听）
    if (enableWakeWord && isActive) {
      setTimeout(() => {
        console.log('[VoiceAssistant] 🎤 重新启动唤醒词检测');
        // 确保先停止之前的监听
        wakeWord.stop();
        // 延迟后再启动，避免冲突
        setTimeout(() => {
          wakeWord.start({
            onWakeUp: handleWakeUp,
            onTimeout: handleTimeout,
            onError: handleError,
          });
        }, 100);
      }, 500); // 延迟500ms，确保语音播报完成
    }
  };

  /**
   * 错误处理
   */
  const handleError = (error: Error) => {
    console.error('[VoiceAssistant] 错误:', error);
    
    // 网络错误不弹提示（已自动重试）
    if (error.message === 'network') {
      console.warn('[VoiceAssistant] 网络连接问题，正在自动重试...');
      return;
    }
    
    // aborted 是主动停止，不需要提示
    if (error.message === 'aborted') {
      console.log('[VoiceAssistant] 已主动停止');
      return;
    }
    
    // 其他错误才提示用户
    const errorMessages: Record<string, string> = {
      'not-allowed': '麦克风权限被拒绝，请允许使用麦克风',
      'audio-capture': '无法访问麦克风，请检查设备',
    };
    
    const displayMessage = errorMessages[error.message] || error.message;
    message.error(displayMessage);
    setState(isActive ? 'waiting' : 'idle');
  };

  /**
   * 开始监听
   */
  const startListening = () => {
    speechRecognition.start({
      onResult: handleRecognitionResult,
      onError: handleError,
      onEnd: () => {
        if (state === 'listening') {
          console.log('[VoiceAssistant] 📝 监听结束，等待处理结果');
          // 不立即返回待机，等待指令处理完成
        }
      },
    });
  };

  /**
   * 手动触发（点击按钮）
   */
  const handleManualTrigger = () => {
    if (state === 'idle') {
      if (enableWakeWord) {
        startWakeWord();
      } else {
        setState('listening');
        setIsActive(true);
        startListening();
      }
    } else if (state === 'waiting') {
      setState('listening');
      startListening();
    } else if (state === 'listening') {
      speechRecognition.stop();
      setState('waiting');
    } else {
      stopAll();
    }
  };

  /**
   * 识别结果处理
   */
  const handleRecognitionResult = async (result: RecognitionResult) => {
    console.log('[VoiceAssistant] 识别:', result.text);
    setTranscript(result.text);

    if (result.isFinal && result.text.trim()) {
      addHistory(result.text, 'user');
      
      // 解析指令
      setState('processing');
      try {
        const command = await commandExecutor.parse(result.text);
        setCurrentCommand(command);

        // 检查是否是未知指令
        if (command.intent === 'unknown') {
          await speak('抱歉，我没有理解您的指令');
          returnToStandby('未理解指令');
          return;
        }

        // 需要确认的操作
        if (command.needConfirm) {
          setState('confirming');
          const confirmed = await requestConfirmation(command);
          
          if (!confirmed) {
            await speak('操作已取消');
            returnToStandby('操作已取消');
            return;
          }
        }

        // 执行指令
        await executeCommand(command);
      } catch (error) {
        console.error('[VoiceAssistant] 处理失败:', error);
        await speak('抱歉，处理指令时出错了');
        returnToStandby('处理失败');
      }
    }
  };

  /**
   * 请求用户确认
   */
  const requestConfirmation = (command: ParsedCommand): Promise<boolean> => {
    return new Promise((resolve) => {
      const confirmText = command.confirmText || '确定要执行此操作吗？';
      
      Modal.confirm({
        title: '操作确认',
        content: confirmText,
        okText: '确定',
        cancelText: '取消',
        onOk: () => resolve(true),
        onCancel: () => resolve(false),
      });
    });
  };

  /**
   * 执行指令
   */
  const executeCommand = async (command: ParsedCommand) => {
    try {
      setState('processing');
      const result: CommandResult = await commandExecutor.execute(command);
      
      if (result.success) {
        addHistory(result.message, 'assistant');
        await speak(result.message);
        // 执行成功后返回待机
        returnToStandby('任务完成，已返回待机');
      } else {
        addHistory('操作失败: ' + result.message, 'assistant');
        await speak('操作失败，' + result.message);
        // 失败也返回待机
        returnToStandby('操作失败');
      }
    } catch (error) {
      console.error('[VoiceAssistant] 执行失败:', error);
      await speak('执行失败');
      returnToStandby('执行失败');
    }
  };

  /**
   * 语音播报
   */
  const speak = async (text: string): Promise<void> => {
    if (!text) return;
    
    setState('speaking');
    try {
      await speechSynthesis.speak(text);
      console.log('[VoiceAssistant] 🔊 播报完成:', text);
    } catch (error) {
      console.error('[VoiceAssistant] 播报失败:', error);
    }
    // 播报完成后恢复到 processing 状态，由调用者决定后续状态
    setState('processing');
  };

  /**
   * 添加历史记录
   */
  const addHistory = (text: string, type: 'user' | 'assistant') => {
    const now = new Date();
    const time = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
    
    setHistory(prev => [...prev.slice(-19), { text, type, time }]);
  };

  /**
   * 获取状态文本
   */
  const getStateText = () => {
    switch (state) {
      case 'idle':
        return '未启动';
      case 'waiting':
        return '等待唤醒...';
      case 'listening':
        return '正在监听...';
      case 'processing':
        return '处理中...';
      case 'speaking':
        return '播报中...';
      case 'confirming':
        return '等待确认...';
      default:
        return '';
    }
  };

  /**
   * 获取状态颜色
   */
  const getStateColor = () => {
    switch (state) {
      case 'idle':
        return 'default';
      case 'waiting':
        return 'blue';
      case 'listening':
        return 'green';
      case 'processing':
        return 'orange';
      case 'speaking':
        return 'purple';
      case 'confirming':
        return 'gold';
      default:
        return 'default';
    }
  };

  /**
   * 获取图标
   */
  const getIcon = () => {
    if (state === 'listening') {
      return <AudioOutlined className="voice-icon-pulse" />;
    }
    return isActive ? <AudioOutlined /> : <AudioMutedOutlined />;
  };

  return (
    <>
      {/* 状态指示器 - 监听时显示 */}
      {state === 'listening' && (
        <div className="voice-listening-indicator">
          <div className="voice-listening-content">
            <AudioOutlined className="voice-listening-icon" />
            <div className="voice-listening-text">正在监听您的指令...</div>
            {transcript && (
              <div className="voice-listening-transcript">{transcript}</div>
            )}
          </div>
        </div>
      )}

      {/* 智能助手悬浮按钮组 */}
      <FloatButton.Group
        trigger="hover"
        type="primary"
        style={{ right: 32, bottom: 32 }}
        icon={<CustomerServiceOutlined />}
        tooltip="智能助手"
      >
        {/* 语音助手 */}
        <FloatButton
          icon={getIcon()}
          tooltip={`语音助手 - ${getStateText()}`}
          onClick={handleManualTrigger}
          type={isActive ? 'primary' : 'default'}
          className={state === 'listening' ? 'voice-button-listening' : ''}
        />
        
        {/* AI对话 */}
        {AIAssistantFloat && (
          <FloatButton
            icon={<RobotOutlined />}
            tooltip="AI智能对话"
            onClick={() => setShowAIChat(true)}
          />
        )}
        
        {/* 历史记录 */}
        <FloatButton
          icon={<ThunderboltOutlined />}
          tooltip="语音历史"
          onClick={() => setShowModal(true)}
        />
      </FloatButton.Group>

      {/* 历史记录弹窗 */}
      <Modal
        title="语音助手历史"
        open={showModal}
        onCancel={() => setShowModal(false)}
        footer={[
          <Button key="clear" onClick={() => setHistory([])}>
            清空历史
          </Button>,
          <Button key="close" type="primary" onClick={() => setShowModal(false)}>
            关闭
          </Button>,
        ]}
        width={600}
      >
        <div style={{ maxHeight: 400, overflow: 'auto' }}>
          {/* 当前状态 */}
          <div style={{ marginBottom: 16, padding: 12, background: '#f5f5f5', borderRadius: 8 }}>
            <Space>
              <Tag color={getStateColor()}>{getStateText()}</Tag>
              {transcript && (
                <span style={{ color: '#666' }}>识别: {transcript}</span>
              )}
            </Space>
          </div>

          {/* 历史记录 */}
          {history.length === 0 ? (
            <div style={{ textAlign: 'center', color: '#999', padding: 40 }}>
              暂无历史记录
            </div>
          ) : (
            <Space direction="vertical" style={{ width: '100%' }}>
              {history.map((item, index) => (
                <div
                  key={index}
                  style={{
                    padding: '8px 12px',
                    borderRadius: 8,
                    background: item.type === 'user' ? '#e6f7ff' : '#f0f0f0',
                    marginLeft: item.type === 'user' ? 40 : 0,
                    marginRight: item.type === 'assistant' ? 40 : 0,
                  }}
                >
                  <div style={{ fontSize: 12, color: '#999', marginBottom: 4 }}>
                    {item.type === 'user' ? '我' : '助手'} · {item.time}
                  </div>
                  <div>{item.text}</div>
                </div>
              ))}
            </Space>
          )}
        </div>
      </Modal>

      {/* AI对话弹窗 */}
      {AIAssistantFloat && (
        <AIAssistantFloat 
          showFloatButton={false}
          defaultOpen={showAIChat}
          onClose={() => setShowAIChat(false)}
        />
      )}

      {/* 添加样式 */}
      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }
        
        @keyframes slideIn {
          from {
            transform: translateY(-100%);
            opacity: 0;
          }
          to {
            transform: translateY(0);
            opacity: 1;
          }
        }
        
        @keyframes breathe {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.1); }
        }
        
        .voice-icon-pulse {
          animation: pulse 1.5s ease-in-out infinite;
        }
        
        .voice-listening-indicator {
          position: fixed;
          top: 20px;
          left: 50%;
          transform: translateX(-50%);
          z-index: 9999;
          animation: slideIn 0.3s ease-out;
        }
        
        .voice-listening-content {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          padding: 16px 32px;
          border-radius: 50px;
          box-shadow: 0 8px 32px rgba(102, 126, 234, 0.4);
          display: flex;
          align-items: center;
          gap: 12px;
          backdrop-filter: blur(10px);
        }
        
        .voice-listening-icon {
          font-size: 24px;
          animation: breathe 2s ease-in-out infinite;
        }
        
        .voice-listening-text {
          font-size: 16px;
          font-weight: 500;
          white-space: nowrap;
        }
        
        .voice-listening-transcript {
          background: rgba(255, 255, 255, 0.2);
          padding: 4px 12px;
          border-radius: 20px;
          font-size: 14px;
          max-width: 300px;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
        
        .voice-button-listening {
          box-shadow: 0 0 0 4px rgba(22, 119, 255, 0.2);
          animation: pulse-ring 1.5s ease-in-out infinite;
        }
        
        @keyframes pulse-ring {
          0% { box-shadow: 0 0 0 0 rgba(22, 119, 255, 0.4); }
          70% { box-shadow: 0 0 0 10px rgba(22, 119, 255, 0); }
          100% { box-shadow: 0 0 0 0 rgba(22, 119, 255, 0); }
        }
      `}</style>
    </>
  );
};

export default VoiceAssistant;