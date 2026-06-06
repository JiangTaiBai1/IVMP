/**
 * 语音识别服务 (Speech-to-Text)
 * 使用 Web Speech API
 */

import type { RecognitionResult, RecognitionConfig } from '../types';
import { recognitionConfig as defaultConfig } from '../config/settings';

export class SpeechRecognitionService {
  private recognition: any; // SpeechRecognition
  private isListening = false;
  private callbacks: {
    onResult?: (result: RecognitionResult) => void;
    onError?: (error: Error) => void;
    onEnd?: () => void;
  } = {};

  constructor() {
    this.initRecognition();
  }

  /**
   * 初始化语音识别
   */
  private initRecognition() {
    // @ts-ignore
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    
    if (!SpeechRecognition) {
      console.warn('[VoiceAssistant] 浏览器不支持语音识别');
      return;
    }

    this.recognition = new SpeechRecognition();
    this.configure(defaultConfig);
    this.setupEventListeners();
  }

  /**
   * 配置识别参数
   */
  configure(config: Partial<RecognitionConfig>) {
    if (!this.recognition) return;

    this.recognition.lang = config.lang || defaultConfig.lang;
    this.recognition.continuous = config.continuous ?? defaultConfig.continuous;
    this.recognition.interimResults = config.interimResults ?? defaultConfig.interimResults;
    this.recognition.maxAlternatives = config.maxAlternatives || defaultConfig.maxAlternatives;
  }

  /**
   * 设置事件监听
   */
  private setupEventListeners() {
    if (!this.recognition) return;

    // 识别结果
    this.recognition.onresult = (event: any) => {
      const results = event.results;
      const lastResult = results[results.length - 1];
      
      if (lastResult) {
        const transcript = lastResult[0].transcript;
        const confidence = lastResult[0].confidence;
        const isFinal = lastResult.isFinal;

        const result: RecognitionResult = {
          text: transcript.trim(),
          confidence: confidence || 1,
          isFinal,
          timestamp: Date.now(),
          alternatives: Array.from(lastResult)
            .slice(1)
            .map((alt: any) => alt.transcript),
        };

        this.callbacks.onResult?.(result);

        // 非持续模式下，收到最终结果后自动停止
        if (isFinal && !this.recognition.continuous) {
          this.stop();
        }
      }
    };

    // 识别错误
    this.recognition.onerror = (event: any) => {
      const errorMessages: Record<string, string> = {
        'no-speech': '未检测到语音，请重新说话',
        'audio-capture': '无法访问麦克风，请检查权限',
        'not-allowed': '麦克风权限被拒绝',
        'network': '网络错误',
        'aborted': '识别被中止',
      };

      const message = errorMessages[event.error] || `识别错误: ${event.error}`;
      this.callbacks.onError?.(new Error(message));
      
      this.isListening = false;
    };

    // 识别结束
    this.recognition.onend = () => {
      this.isListening = false;
      this.callbacks.onEnd?.();
    };
  }

  /**
   * 开始识别
   */
  start(callbacks?: {
    onResult?: (result: RecognitionResult) => void;
    onError?: (error: Error) => void;
    onEnd?: () => void;
  }): boolean {
    if (!this.recognition) {
      callbacks?.onError?.(new Error('浏览器不支持语音识别'));
      return false;
    }

    if (this.isListening) {
      console.warn('[VoiceAssistant] 语音识别已在运行');
      return false;
    }

    this.callbacks = callbacks || {};

    try {
      this.recognition.start();
      this.isListening = true;
      console.log('[VoiceAssistant] 语音识别已启动');
      return true;
    } catch (error) {
      console.error('[VoiceAssistant] 启动识别失败:', error);
      this.callbacks.onError?.(error as Error);
      return false;
    }
  }

  /**
   * 停止识别
   */
  stop() {
    if (!this.recognition || !this.isListening) return;

    try {
      this.recognition.stop();
      this.isListening = false;
      console.log('[VoiceAssistant] 语音识别已停止');
    } catch (error) {
      console.error('[VoiceAssistant] 停止识别失败:', error);
    }
  }

  /**
   * 中止识别
   */
  abort() {
    if (!this.recognition) return;

    try {
      this.recognition.abort();
      this.isListening = false;
    } catch (error) {
      console.error('[VoiceAssistant] 中止识别失败:', error);
    }
  }

  /**
   * 检查是否正在监听
   */
  getIsListening(): boolean {
    return this.isListening;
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
export const speechRecognition = new SpeechRecognitionService();
export default speechRecognition;