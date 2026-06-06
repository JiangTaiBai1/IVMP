/**
 * 语音合成服务 (Text-to-Speech)
 * 使用 Web Speech API
 */

import type { SynthesisConfig, SpeakOptions } from '../types';
import { synthesisConfig as defaultConfig } from '../config/settings';

export class SpeechSynthesisService {
  private synth: SpeechSynthesis;
  private currentUtterance: SpeechSynthesisUtterance | null = null;
  private isSpeaking = false;
  private config: SynthesisConfig;
  private availableVoices: SpeechSynthesisVoice[] = [];

  constructor() {
    this.synth = window.speechSynthesis;
    this.config = { ...defaultConfig };
    this.loadVoices();
  }

  /**
   * 加载可用声音
   */
  private loadVoices() {
    const loadVoicesWhenAvailable = () => {
      this.availableVoices = this.synth.getVoices();
      
      if (this.availableVoices.length > 0) {
        console.log('[VoiceAssistant] 可用声音:', this.availableVoices.length);
        
        // 尝试找到中文声音
        const chineseVoice = this.availableVoices.find(
          voice => voice.lang.startsWith('zh')
        );
        
        if (chineseVoice) {
          this.config.voice = chineseVoice.name;
        }
      }
    };

    // Chrome需要等待voices加载
    if (this.synth.onvoiceschanged !== undefined) {
      this.synth.onvoiceschanged = loadVoicesWhenAvailable;
    }
    
    loadVoicesWhenAvailable();
  }

  /**
   * 配置合成参数
   */
  configure(config: Partial<SynthesisConfig>) {
    this.config = { ...this.config, ...config };
  }

  /**
   * 语音合成
   */
  speak(text: string, options?: SpeakOptions): Promise<void> {
    return new Promise((resolve, reject) => {
      if (!text || text.trim() === '') {
        reject(new Error('文本不能为空'));
        return;
      }

      // 停止当前播放
      if (this.isSpeaking) {
        this.stop();
      }

      const utterance = new SpeechSynthesisUtterance(text);
      
      // 应用配置
      const finalConfig = { ...this.config, ...options };
      utterance.lang = finalConfig.lang;
      utterance.rate = finalConfig.rate;
      utterance.pitch = finalConfig.pitch;
      utterance.volume = finalConfig.volume;

      // 设置声音
      if (finalConfig.voice) {
        const voice = this.availableVoices.find(v => v.name === finalConfig.voice);
        if (voice) {
          utterance.voice = voice;
        }
      }

      // 事件监听
      utterance.onstart = () => {
        this.isSpeaking = true;
        options?.onStart?.();
        console.log('[VoiceAssistant] 开始播报:', text);
      };

      utterance.onend = () => {
        this.isSpeaking = false;
        this.currentUtterance = null;
        options?.onEnd?.();
        console.log('[VoiceAssistant] 播报结束');
        resolve();
      };

      utterance.onerror = (event) => {
        this.isSpeaking = false;
        this.currentUtterance = null;
        const error = new Error(`语音合成错误: ${event.error}`);
        options?.onError?.(error);
        console.error('[VoiceAssistant] 播报错误:', event.error);
        reject(error);
      };

      this.currentUtterance = utterance;
      this.synth.speak(utterance);
    });
  }

  /**
   * 停止播报
   */
  stop() {
    if (this.isSpeaking) {
      this.synth.cancel();
      this.isSpeaking = false;
      this.currentUtterance = null;
      console.log('[VoiceAssistant] 播报已停止');
    }
  }

  /**
   * 暂停播报
   */
  pause() {
    if (this.isSpeaking) {
      this.synth.pause();
      console.log('[VoiceAssistant] 播报已暂停');
    }
  }

  /**
   * 恢复播报
   */
  resume() {
    if (this.isSpeaking) {
      this.synth.resume();
      console.log('[VoiceAssistant] 播报已恢复');
    }
  }

  /**
   * 检查是否正在播报
   */
  getIsSpeaking(): boolean {
    return this.isSpeaking;
  }

  /**
   * 获取可用声音列表
   */
  getVoices(): SpeechSynthesisVoice[] {
    return this.availableVoices;
  }

  /**
   * 获取中文声音
   */
  getChineseVoices(): SpeechSynthesisVoice[] {
    return this.availableVoices.filter(voice => 
      voice.lang.startsWith('zh')
    );
  }

  /**
   * 检查浏览器支持
   */
  static isSupported(): boolean {
    return 'speechSynthesis' in window;
  }
}

// 导出单例
export const speechSynthesis = new SpeechSynthesisService();
export default speechSynthesis;