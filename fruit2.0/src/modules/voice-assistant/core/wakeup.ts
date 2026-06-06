/**
 * 语音唤醒检测服务
 * 使用 Web Speech API 持续监听唤醒词
 */

import type { WakeWordConfig, WakeWordEvent } from '../types';
import { wakeWordConfig as defaultConfig } from '../config/settings';

export class WakeWordService {
  private recognition: any; // SpeechRecognition
  private isActive = false;
  private config: WakeWordConfig;
  private lastWakeTime = 0;
  private timeoutHandle: NodeJS.Timeout | null = null;
  private callbacks: {
    onWakeUp?: (event: WakeWordEvent) => void;
    onTimeout?: () => void;
    onError?: (error: Error) => void;
  } = {};

  constructor() {
    this.config = { ...defaultConfig };
    this.initRecognition();
  }

  /**
   * 初始化语音识别
   */
  private initRecognition() {
    // @ts-ignore
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    
    if (!SpeechRecognition) {
      console.warn('[WakeWord] 浏览器不支持语音识别');
      return;
    }

    this.recognition = new SpeechRecognition();
    this.recognition.continuous = true; // 持续监听
    this.recognition.interimResults = false; // 只要最终结果
    this.recognition.lang = 'zh-CN';

    this.setupEventListeners();
  }

  /**
   * 设置事件监听
   */
  private setupEventListeners() {
    if (!this.recognition) return;

    this.recognition.onresult = (event: any) => {
      const results = event.results;
      const lastResult = results[results.length - 1];
      
      if (lastResult && lastResult.isFinal) {
        const transcript = lastResult[0].transcript.trim().toLowerCase();
        const confidence = lastResult[0].confidence || 1;

        console.log('[WakeWord] 检测到语音:', transcript, '置信度:', confidence.toFixed(2));

        // 置信度太低，可能是噪音，忽略
        if (confidence < 0.5) {
          console.log('[WakeWord] ⚠️ 置信度过低，忽略');
          return;
        }

        // 清理文本：移除标点符号和空格
        const cleanTranscript = transcript
          .replace(/[，。！？、,\.!? ]/g, '')
          .toLowerCase();

        // 检查是否精确匹配唤醒词（防止误唤醒）
        const matchedKeyword = this.config.keywords.find(keyword => {
          const cleanKeyword = keyword.replace(/[，。！？、,\.!? ]/g, '').toLowerCase();
          
          // 必须完全包含唤醒词，且长度相近（防止"嘿小波"匹配"嘿小果"）
          if (cleanTranscript.includes(cleanKeyword)) {
            const lengthDiff = Math.abs(cleanTranscript.length - cleanKeyword.length);
            // 允许前后最多3个字符的差异（如"嘿小果啊"可以匹配"嘿小果"）
            return lengthDiff <= 3;
          }
          
          return false;
        });

        if (matchedKeyword) {
          const event: WakeWordEvent = {
            keyword: matchedKeyword,
            confidence,
            timestamp: Date.now(),
          };

          console.log('[WakeWord] 🎯 唤醒词匹配成功:', matchedKeyword);
          this.lastWakeTime = Date.now();
          this.callbacks.onWakeUp?.(event);

          // 设置超时自动休眠
          this.resetTimeout();
        } else {
          console.log('[WakeWord] ⚠️ 未匹配到唤醒词，原文:', transcript, '清理后:', cleanTranscript);
        }
      }
    };

    this.recognition.onerror = (event: any) => {
      console.error('[WakeWord] 识别错误:', event.error);
      
      // 忽略 no-speech 错误（静音是正常的）
      if (event.error === 'no-speech') {
        return;
      }

      // aborted 错误（主动停止）不需要通知用户
      if (event.error === 'aborted') {
        console.log('[WakeWord] 已主动停止');
        return;
      }

      // not-allowed 错误（权限被拒绝）- 立即停止所有活动
      if (event.error === 'not-allowed') {
        console.warn('[WakeWord] ⚠️ 麦克风权限被拒绝，语音唤醒功能已禁用');
        this.isActive = false; // 停止激活状态，避免无限重试
        this.clearTimeout();   // 清除超时计时器
        this.callbacks.onError?.(new Error('麦克风权限被拒绝，请在浏览器设置中允许麦克风访问'));
        // 不再重启
        return;
      }

      // 网络错误特殊处理
      if (event.error === 'network') {
        console.warn('[WakeWord] ⚠️ 网络错误，可能是无法连接到语音识别服务，将在3秒后重试...');
        // 网络错误自动重试，不通知用户（避免频繁提示）
        if (this.isActive) {
          setTimeout(() => this.restart(), 3000);
        }
        return;
      }

      // 其他严重错误才通知
      this.callbacks.onError?.(new Error(event.error));
      
      // 其他错误自动重启
      if (this.isActive) {
        setTimeout(() => this.restart(), 1000);
      }
    };

    this.recognition.onend = () => {
      console.log('[WakeWord] 识别结束');
      
      // 如果还处于激活状态，自动重启
      if (this.isActive) {
        // 添加延迟，避免与错误处理冲突
        setTimeout(() => {
          if (this.isActive) {
            this.restart();
          }
        }, 100);
      }
    };
  }

  /**
   * 重置超时计时器
   */
  private resetTimeout() {
    if (this.timeoutHandle) {
      clearTimeout(this.timeoutHandle);
    }

    if (this.config.timeout > 0) {
      this.timeoutHandle = setTimeout(() => {
        console.log('[WakeWord] 超时，进入休眠');
        this.callbacks.onTimeout?.();
      }, this.config.timeout);
    }
  }

  /**
   * 清除超时计时器
   */
  private clearTimeout() {
    if (this.timeoutHandle) {
      clearTimeout(this.timeoutHandle);
      this.timeoutHandle = null;
    }
  }

  /**
   * 重启识别
   */
  private restart() {
    if (!this.recognition || !this.isActive) return;

    try {
      this.recognition.start();
    } catch (error) {
      // 忽略重复启动错误
      if ((error as Error).message.includes('already started')) {
        return;
      }
      console.error('[WakeWord] 重启失败:', error);
    }
  }

  /**
   * 配置唤醒词
   */
  configure(config: Partial<WakeWordConfig>) {
    this.config = { ...this.config, ...config };
  }

  /**
   * 启动唤醒词检测
   */
  start(callbacks?: {
    onWakeUp?: (event: WakeWordEvent) => void;
    onTimeout?: () => void;
    onError?: (error: Error) => void;
  }): boolean {
    if (!this.recognition) {
      callbacks?.onError?.(new Error('浏览器不支持语音识别'));
      return false;
    }

    if (!this.config.enabled) {
      console.warn('[WakeWord] 唤醒词功能未启用');
      return false;
    }

    if (this.isActive) {
      console.warn('[WakeWord] 唤醒词检测已在运行');
      return false;
    }

    this.callbacks = callbacks || {};

    try {
      this.recognition.start();
      this.isActive = true;
      console.log('[WakeWord] 唤醒词检测已启动, 唤醒词:', this.config.keywords);
      return true;
    } catch (error) {
      console.error('[WakeWord] 启动失败:', error);
      this.callbacks.onError?.(error as Error);
      return false;
    }
  }

  /**
   * 停止唤醒词检测
   */
  stop() {
    if (!this.recognition || !this.isActive) return;

    try {
      this.isActive = false;
      this.recognition.stop();
      this.clearTimeout();
      console.log('[WakeWord] 唤醒词检测已停止');
    } catch (error) {
      console.error('[WakeWord] 停止失败:', error);
    }
  }

  /**
   * 检查是否激活
   */
  getIsActive(): boolean {
    return this.isActive;
  }

  /**
   * 获取上次唤醒时间
   */
  getLastWakeTime(): number {
    return this.lastWakeTime;
  }

  /**
   * 检查浏览器支持
   */
  static isSupported(): boolean {
    // @ts-ignore
    return !!(window.SpeechRecognition || window.webkitSpeechRecognition);
  }
}

// 导出单例
export const wakeWord = new WakeWordService();
export default wakeWord;