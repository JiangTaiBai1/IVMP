/**
 * 语音助手 - 迷你会话框
 * 类似小爱同学的交互方式
 */

import React, { useState, useEffect, useRef } from 'react';
import { Modal, Button, Space, Tag, Spin } from 'antd';
import {
  AudioOutlined,
  CloseOutlined,
  ExpandOutlined,
  SoundOutlined,
} from '@ant-design/icons';
import { sttService, ragService } from '@/services/voiceAssistantService';
import { VOICE_ASSISTANT_CONFIG } from '@/config/env';

interface VoiceAssistantMiniProps {
  visible: boolean;
  onClose: () => void;
  onExpand?: () => void;
}

type AssistantState = 'listening' | 'thinking' | 'speaking' | 'idle';

const VoiceAssistantMini: React.FC<VoiceAssistantMiniProps> = ({
  visible,
  onClose,
  onExpand,
}) => {
  const [state, setState] = useState<AssistantState>('listening');
  const [userText, setUserText] = useState('');
  const [assistantText, setAssistantText] = useState('');
  const [isConnected, setIsConnected] = useState(false);
  const autoCloseTimerRef = useRef<NodeJS.Timeout | null>(null);
  const cancelRAGRef = useRef<(() => void) | null>(null);

  // 获取用户 ID
  const getUserId = () => {
    try {
      const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}');
      return userInfo.userId || userInfo.id || 1;
    } catch {
      return 1;
    }
  };

  // 启动语音识别
  useEffect(() => {
    if (visible && !isConnected) {
      startListening();
    }

    return () => {
      cleanup();
    };
  }, [visible]);

  const userTextRef = React.useRef('');

  // 启动监听
  const startListening = async () => {
    try {
      setState('listening');
      setUserText('');
      setAssistantText('');
      userTextRef.current = '';

      await sttService.connect({
        onResult: (text) => {
          console.log('[VoiceAssistant] 识别结果:', text);
          setUserText(text);
          userTextRef.current = text;
        },
        onEnd: () => {
          console.log('[VoiceAssistant] 识别结束');
          if (userTextRef.current.trim()) {
            handleUserQuestion(userTextRef.current);
          }
        },
        onError: (error) => {
          console.error('[VoiceAssistant] 识别错误:', error);
          setState('idle');
        },
      });

      setIsConnected(true);
    } catch (error) {
      console.error('[VoiceAssistant] 启动失败:', error);
      setState('idle');
    }
  };

  // 处理用户问题
  const handleUserQuestion = async (question: string) => {
    if (!question.trim()) return;

    setState('thinking');

    try {
      const userId = getUserId();
      let fullAnswer = '';

      // 调用 RAG 服务
      const cancel = await ragService.ask(question, userId, {
        onChunk: (chunk) => {
          fullAnswer += chunk;
          setAssistantText(fullAnswer);
          setState('speaking');
        },
        onComplete: (text) => {
          console.log('[VoiceAssistant] 回答完成:', text);
          setAssistantText(text);
          setState('idle');
          startAutoCloseTimer();
        },
        onError: (error) => {
          console.error('[VoiceAssistant] 问答失败:', error);
          setAssistantText('抱歉，我遇到了一些问题，请稍后再试。');
          setState('idle');
          startAutoCloseTimer();
        },
      });

      cancelRAGRef.current = cancel;
    } catch (error) {
      console.error('[VoiceAssistant] 处理问题失败:', error);
      setState('idle');
    }
  };

  // 启动自动关闭定时器
  const startAutoCloseTimer = () => {
    if (autoCloseTimerRef.current) {
      clearTimeout(autoCloseTimerRef.current);
    }

    autoCloseTimerRef.current = setTimeout(() => {
      handleClose();
    }, VOICE_ASSISTANT_CONFIG.autoCloseDelay);
  };

  // 清理资源
  const cleanup = () => {
    if (isConnected) {
      sttService.disconnect();
      setIsConnected(false);
    }

    if (cancelRAGRef.current) {
      cancelRAGRef.current();
      cancelRAGRef.current = null;
    }

    if (autoCloseTimerRef.current) {
      clearTimeout(autoCloseTimerRef.current);
      autoCloseTimerRef.current = null;
    }
  };

  // 关闭会话框
  const handleClose = () => {
    cleanup();
    onClose();
  };

  // 展开会话框
  const handleExpand = () => {
    cleanup();
    onExpand?.();
  };

  // 获取状态文本
  const getStateText = () => {
    switch (state) {
      case 'listening':
        return '正在听...';
      case 'thinking':
        return '思考中...';
      case 'speaking':
        return '回答中...';
      case 'idle':
        return '完成';
      default:
        return '';
    }
  };

  // 获取状态颜色
  const getStateColor = () => {
    switch (state) {
      case 'listening':
        return '#52c41a';
      case 'thinking':
        return '#1890ff';
      case 'speaking':
        return '#722ed1';
      case 'idle':
        return '#8c8c8c';
      default:
        return '#8c8c8c';
    }
  };

  return (
    <Modal
      open={visible}
      onCancel={handleClose}
      footer={null}
      width={400}
      closable={false}
      maskClosable={false}
      style={{
        position: 'fixed',
        bottom: 100,
        right: 32,
        top: 'auto',
        margin: 0,
      }}
      bodyStyle={{
        padding: 16,
        maxHeight: 300,
        overflow: 'auto',
      }}
      className="voice-assistant-mini"
    >
      {/* 头部 */}
      <div style={{ 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'space-between',
        marginBottom: 12,
      }}>
        <Space>
          <AudioOutlined 
            style={{ 
              fontSize: 20, 
              color: getStateColor(),
              animation: state === 'listening' ? 'pulse 1.5s infinite' : 'none',
            }} 
          />
          <span style={{ fontWeight: 500 }}>小果助手</span>
          <Tag color={getStateColor()}>{getStateText()}</Tag>
        </Space>
        
        <Space>
          {onExpand && (
            <Button
              type="text"
              size="small"
              icon={<ExpandOutlined />}
              onClick={handleExpand}
            />
          )}
          <Button
            type="text"
            size="small"
            icon={<CloseOutlined />}
            onClick={handleClose}
          />
        </Space>
      </div>

      {/* 内容区 */}
      <div style={{ minHeight: 100 }}>
        {/* 用户问题 */}
        {userText && (
          <div style={{
            background: '#e6f7ff',
            padding: '8px 12px',
            borderRadius: 8,
            marginBottom: 8,
          }}>
            <div style={{ fontSize: 12, color: '#999', marginBottom: 4 }}>你说：</div>
            <div>{userText}</div>
          </div>
        )}

        {/* 助手回答 */}
        {(assistantText || state === 'thinking') && (
          <div style={{
            background: '#f5f5f5',
            padding: '8px 12px',
            borderRadius: 8,
          }}>
            <div style={{ fontSize: 12, color: '#999', marginBottom: 4 }}>
              <Space>
                <span>小果：</span>
                {state === 'thinking' && <Spin size="small" />}
              </Space>
            </div>
            <div>{assistantText || '正在思考...'}</div>
          </div>
        )}

        {/* 监听提示 */}
        {state === 'listening' && !userText && (
          <div style={{
            textAlign: 'center',
            padding: '20px 0',
            color: '#999',
          }}>
            <SoundOutlined style={{ fontSize: 32, marginBottom: 8 }} />
            <div>请说出您的问题...</div>
          </div>
        )}
      </div>

      {/* 样式 */}
      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }

        .voice-assistant-mini .ant-modal-content {
          box-shadow: 0 8px 32px rgba(0, 0, 0, 0.15);
          border-radius: 12px;
        }
      `}</style>
    </Modal>
  );
};

export default VoiceAssistantMini;
