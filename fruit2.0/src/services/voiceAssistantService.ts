/**
 * 语音助手服务
 * 基于智能服务 API v1.0.0
 */

import { AI_SERVICE_WS_BASE, AI_SERVICE_ENDPOINTS } from '@/config/env';

/**
 * 语音识别服务（STT）
 * 接口: /stt/input
 */
export class SpeechToTextService {
  private ws: WebSocket | null = null;
  private isConnected = false;
  private audioContext: AudioContext | null = null;
  private mediaStream: MediaStream | null = null;
  private processor: ScriptProcessorNode | null = null;
  private source: MediaStreamAudioSourceNode | null = null;

  private callbacks = {
    onResult: null as ((text: string) => void) | null,
    onEnd: null as (() => void) | null,
    onError: null as ((error: Error) => void) | null,
  };

  /**
   * 连接语音识别服务
   */
  async connect(callbacks: {
    onResult?: (text: string) => void;
    onEnd?: () => void;
    onError?: (error: Error) => void;
  }): Promise<void> {
    if (this.isConnected) {
      console.warn('[STT] 已经连接');
      return;
    }

    this.callbacks = {
      onResult: callbacks.onResult || null,
      onEnd: callbacks.onEnd || null,
      onError: callbacks.onError || null,
    };

    try {
      // 1. 建立 WebSocket 连接
      const wsUrl = `${AI_SERVICE_WS_BASE}${AI_SERVICE_ENDPOINTS.STT}`;
      console.log('[STT] 连接到:', wsUrl);

      this.ws = new WebSocket(wsUrl);

      this.ws.onopen = () => {
        console.log('[STT] WebSocket 连接成功');
        this.isConnected = true;
        this.startAudioCapture();
      };

      this.ws.onmessage = (event) => {
        const text = event.data;
        
        // 检查结束标记
        if (text === 'END') {
          console.log('[STT] 识别结束');
          this.callbacks.onEnd?.();
          return;
        }

        // 识别结果
        if (text && text.trim()) {
          console.log('[STT] 识别结果:', text);
          this.callbacks.onResult?.(text);
        }
      };

      this.ws.onerror = (error) => {
        console.error('[STT] WebSocket 错误:', error);
        this.callbacks.onError?.(new Error('语音识别连接失败'));
      };

      this.ws.onclose = () => {
        console.log('[STT] WebSocket 连接关闭');
        this.isConnected = false;
        this.cleanup();
      };
    } catch (error) {
      console.error('[STT] 连接失败:', error);
      this.callbacks.onError?.(error as Error);
      throw error;
    }
  }

  /**
   * 启动音频捕获
   */
  private async startAudioCapture() {
    try {
      // 请求麦克风权限
      this.mediaStream = await navigator.mediaDevices.getUserMedia({
        audio: {
          sampleRate: 16000,
          channelCount: 1,
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });

      // 创建音频上下文
      this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)({
        sampleRate: 16000,
      });

      this.source = this.audioContext.createMediaStreamSource(this.mediaStream);
      this.processor = this.audioContext.createScriptProcessor(4096, 1, 1);

      // 处理音频数据
      this.processor.onaudioprocess = (event) => {
        if (!this.isConnected || !this.ws || this.ws.readyState !== WebSocket.OPEN) {
          return;
        }

        const inputData = event.inputBuffer.getChannelData(0);
        
        // 转换为 Int16Array（PCM 16bit）
        const pcmData = new Int16Array(inputData.length);
        for (let i = 0; i < inputData.length; i++) {
          const s = Math.max(-1, Math.min(1, inputData[i]));
          pcmData[i] = s < 0 ? s * 0x8000 : s * 0x7FFF;
        }

        // 发送音频数据
        try {
          this.ws.send(pcmData.buffer);
        } catch (error) {
          console.error('[STT] 发送音频数据失败:', error);
        }
      };

      // 连接音频节点
      this.source.connect(this.processor);
      this.processor.connect(this.audioContext.destination);

      console.log('[STT] 音频捕获已启动');
    } catch (error) {
      console.error('[STT] 启动音频捕获失败:', error);
      this.callbacks.onError?.(new Error('无法访问麦克风'));
      throw error;
    }
  }

  /**
   * 断开连接
   */
  disconnect() {
    console.log('[STT] 断开连接');
    
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }

    this.cleanup();
  }

  /**
   * 清理资源
   */
  private cleanup() {
    if (this.processor) {
      this.processor.disconnect();
      this.processor = null;
    }

    if (this.source) {
      this.source.disconnect();
      this.source = null;
    }

    if (this.audioContext) {
      this.audioContext.close();
      this.audioContext = null;
    }

    if (this.mediaStream) {
      this.mediaStream.getTracks().forEach(track => track.stop());
      this.mediaStream = null;
    }

    this.isConnected = false;
  }

  /**
   * 检查是否已连接
   */
  getIsConnected(): boolean {
    return this.isConnected;
  }
}

/**
 * 专家知识库问答服务（RAG）
 * 接口: /llm/rag
 */
export class RAGService {
  private ws: WebSocket | null = null;
  private isConnected = false;

  /**
   * 发送问题并接收流式回答
   */
  async ask(
    message: string,
    userId: number,
    callbacks: {
      onChunk?: (chunk: string) => void;
      onComplete?: (fullText: string) => void;
      onError?: (error: Error) => void;
    }
  ): Promise<() => void> {
    const wsUrl = `${AI_SERVICE_WS_BASE}${AI_SERVICE_ENDPOINTS.RAG}`;
    console.log('[RAG] 连接到:', wsUrl);

    this.ws = new WebSocket(wsUrl);
    let fullText = '';

    this.ws.onopen = () => {
      console.log('[RAG] WebSocket 连接成功');
      this.isConnected = true;

      // 发送问题（支持两种格式，这里使用 JSON 格式）
      const payload = JSON.stringify({ message, id: userId });
      this.ws!.send(payload);
    };

    this.ws.onmessage = (event) => {
      const chunk = event.data;
      
      if (chunk && chunk.trim()) {
        fullText += chunk;
        callbacks.onChunk?.(chunk);
      }
    };

    this.ws.onerror = (error) => {
      console.error('[RAG] WebSocket 错误:', error);
      callbacks.onError?.(new Error('问答服务连接失败'));
    };

    this.ws.onclose = () => {
      console.log('[RAG] WebSocket 连接关闭');
      this.isConnected = false;
      callbacks.onComplete?.(fullText);
    };

    // 返回取消函数
    return () => {
      if (this.ws) {
        this.ws.close();
        this.ws = null;
      }
    };
  }

  /**
   * 断开连接
   */
  disconnect() {
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
    this.isConnected = false;
  }
}

/**
 * 快速问答服务
 * 接口: /llm/quick
 */
export class QuickQAService {
  private ws: WebSocket | null = null;
  private isConnected = false;

  /**
   * 发送问题并接收流式回答
   */
  async ask(
    message: string,
    callbacks: {
      onChunk?: (chunk: string) => void;
      onComplete?: (fullText: string) => void;
      onError?: (error: Error) => void;
    }
  ): Promise<() => void> {
    const wsUrl = `${AI_SERVICE_WS_BASE}${AI_SERVICE_ENDPOINTS.QUICK}`;
    console.log('[QuickQA] 连接到:', wsUrl);

    this.ws = new WebSocket(wsUrl);
    let fullText = '';

    this.ws.onopen = () => {
      console.log('[QuickQA] WebSocket 连接成功');
      this.isConnected = true;

      // 发送问题（使用纯文本格式）
      this.ws!.send(message);
    };

    this.ws.onmessage = (event) => {
      const chunk = event.data;
      
      // 检查结束标记
      if (chunk === '[DONE]') {
        console.log('[QuickQA] 回答完成');
        callbacks.onComplete?.(fullText);
        this.ws?.close();
        return;
      }

      if (chunk && chunk.trim()) {
        fullText += chunk;
        callbacks.onChunk?.(chunk);
      }
    };

    this.ws.onerror = (error) => {
      console.error('[QuickQA] WebSocket 错误:', error);
      callbacks.onError?.(new Error('快速问答服务连接失败'));
    };

    this.ws.onclose = () => {
      console.log('[QuickQA] WebSocket 连接关闭');
      this.isConnected = false;
    };

    // 返回取消函数
    return () => {
      if (this.ws) {
        this.ws.close();
        this.ws = null;
      }
    };
  }

  /**
   * 断开连接
   */
  disconnect() {
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
    this.isConnected = false;
  }
}

// 导出单例
export const sttService = new SpeechToTextService();
export const ragService = new RAGService();
export const quickQAService = new QuickQAService();
