/**
 * 唤醒词检测器
 * 持续监听"小果"、"果果"
 */

import React, { useEffect, useRef, useState } from 'react';
import { message } from 'antd';
import { VOICE_ASSISTANT_CONFIG } from '@/config/env';
import VoiceAssistantMini from './VoiceAssistantMini';

interface VoiceWakeWordDetectorProps {
  enabled?: boolean;
  onWakeUp?: () => void;
}

const VoiceWakeWordDetector: React.FC<VoiceWakeWordDetectorProps> = ({
  enabled = true,
  onWakeUp,
}) => {
  const [showMini, setShowMini] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const lastWakeTimeRef = useRef<number>(0);

  // 初始化语音识别
  useEffect(() => {
    if (!enabled) return;

    // 检查浏览器支持
    const SpeechRecognition = window.SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      console.warn('[WakeWord] 浏览器不支持语音识别');
      return;
    }

    // 创建识别实例
    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = false;
    recognition.lang = 'zh-CN';

    recognition.onresult = (event: SpeechRecognitionEvent) => {
      const results = event.results;
      const lastResult = results[results.length - 1];

      if (lastResult && lastResult.isFinal) {
        const transcript = lastResult[0].transcript.trim().toLowerCase();
        const confidence = lastResult[0].confidence || 1;

        console.log('[WakeWord] 检测到语音:', transcript, '置信度:', confidence.toFixed(2));

        // 置信度过滤
        if (confidence < VOICE_ASSISTANT_CONFIG.sensitivity) {
          return;
        }

        // 清理文本
        const cleanText = transcript.replace(/[，。！？、,\.!? ]/g, '');

        // 检查唤醒词
        const isWakeWord = VOICE_ASSISTANT_CONFIG.wakeWords.some(word => {
          const cleanWord = word.replace(/[，。！？、,\.!? ]/g, '').toLowerCase();
          return cleanText.includes(cleanWord);
        });

        if (isWakeWord) {
          // 防抖：3秒内不重复触发
          const now = Date.now();
          if (now - lastWakeTimeRef.current < 3000) {
            console.log('[WakeWord] 冷却中，忽略');
            return;
          }

          lastWakeTimeRef.current = now;
          handleWakeUp();
        }
      }
    };

    recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
      console.error('[WakeWord] 识别错误:', event.error);

      // 忽略 no-speech 和 aborted 错误
      if (event.error === 'no-speech' || event.error === 'aborted') {
        return;
      }

      // 网络错误自动重试
      if (event.error === 'network') {
        console.warn('[WakeWord] 网络错误，3秒后重试');
        setTimeout(() => {
          if (isListeningRef.current) {
            startListening();
          }
        }, 3000);
        return;
      }

      // 其他错误
      if (event.error === 'not-allowed') {
        message.error('请允许使用麦克风');
      }
    };

    recognition.onend = () => {
      console.log('[WakeWord] 识别结束');
      // 自动重启（使用 ref 避免 stale closure）
      // 添加延迟和检查，防止无限重启
      if (isListeningRef.current) {
        setTimeout(() => {
          // 再次检查状态，防止在延迟期间状态已改变
          if (isListeningRef.current && recognitionRef.current) {
            try {
              startListening();
            } catch (error) {
              console.error('[WakeWord] 重启失败:', error);
              isListeningRef.current = false;
              setIsListening(false);
            }
          }
        }, 100);
      }
    };

    recognitionRef.current = recognition;

    // 启动监听
    startListening();

    return () => {
      stopListening();
    };
  }, [enabled]);

  const isListeningRef = React.useRef(false);

  // 启动监听
  const startListening = () => {
    if (!recognitionRef.current || isListeningRef.current) return;

    try {
      recognitionRef.current.start();
      isListeningRef.current = true;
      setIsListening(true);
      console.log('[WakeWord] 唤醒词检测已启动，监听:', VOICE_ASSISTANT_CONFIG.wakeWords);
    } catch (error) {
      // 忽略重复启动错误
      if ((error as Error).message.includes('already started')) {
        return;
      }
      console.error('[WakeWord] 启动失败:', error);
    }
  };

  // 停止监听
  const stopListening = () => {
    if (!recognitionRef.current || !isListeningRef.current) return;

    try {
      isListeningRef.current = false;
      setIsListening(false);
      recognitionRef.current.stop();
      console.log('[WakeWord] 唤醒词检测已停止');
    } catch (error) {
      console.error('[WakeWord] 停止失败:', error);
    }
  };

  // 唤醒处理
  const handleWakeUp = () => {
    console.log('[WakeWord] 🎯 唤醒成功！');
    
    // 停止唤醒词检测
    stopListening();

    // 显示迷你会话框
    setShowMini(true);

    // 触发回调
    onWakeUp?.();

    // 播放提示音（可选）
    playBeep();
  };

  // 播放提示音
  const playBeep = () => {
    try {
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();

      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);

      oscillator.frequency.value = 800;
      oscillator.type = 'sine';

      gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.1);

      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 0.1);
    } catch (error) {
      console.error('[WakeWord] 播放提示音失败:', error);
    }
  };

  // 关闭会话框
  const handleCloseMini = () => {
    setShowMini(false);
    
    // 重新启动唤醒词检测
    setTimeout(() => {
      isListeningRef.current = false; // 先重置，让 startListening 可以执行
      startListening();
    }, 500);
  };

  // 展开会话框（可选）
  const handleExpandMini = () => {
    setShowMini(false);
    // TODO: 打开完整的 AI 对话界面
    console.log('[WakeWord] 展开会话框');
    
    // 重新启动唤醒词检测
    setTimeout(() => {
      isListeningRef.current = false;
      startListening();
    }, 500);
  };

  return (
    <>
      {/* 迷你会话框 */}
      <VoiceAssistantMini
        visible={showMini}
        onClose={handleCloseMini}
        onExpand={handleExpandMini}
      />

      {/* 调试信息（开发环境） */}
      {process.env.NODE_ENV === 'development' && isListening && (
        <div
          style={{
            position: 'fixed',
            bottom: 16,
            left: 16,
            background: 'rgba(0, 0, 0, 0.7)',
            color: 'white',
            padding: '8px 12px',
            borderRadius: 8,
            fontSize: 12,
            zIndex: 9999,
          }}
        >
          🎤 监听中: {VOICE_ASSISTANT_CONFIG.wakeWords.join('、')}
        </div>
      )}
    </>
  );
};

export default VoiceWakeWordDetector;
