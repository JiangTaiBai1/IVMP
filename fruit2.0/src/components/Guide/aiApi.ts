// src/services/aiApi.ts
// AI接口服务封装 - 全WebSocket版本

// 基础URL
const BASE_URL = '/ai-api';
// WebSocket基础URL
const WS_BASE_URL = (typeof window !== 'undefined' && (window as any).__AI_SERVICE_WS_URL__)
  || `ws://${typeof window !== 'undefined' ? window.location.hostname : 'localhost'}:5008`;

// WebSocket连接管理器
class WebSocketManager {
  private ws: WebSocket | null = null;
  private reconnectTimer: NodeJS.Timeout | null = null;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private reconnectDelay = 1000;
  private messageHandlers: Map<string, (data: any) => void> = new Map();
  private isIntentionalClose = false;

  constructor(private url: string) { }

  connect(): Promise<void> {
    return new Promise((resolve, reject) => {
      if (this.ws?.readyState === WebSocket.OPEN) {
        resolve();
        return;
      }

      this.isIntentionalClose = false;
      this.ws = new WebSocket(this.url);

      const timeout = setTimeout(() => {
        reject(new Error('WebSocket连接超时'));
      }, 10000);

      this.ws.onopen = () => {
        clearTimeout(timeout);
        this.reconnectAttempts = 0;
        console.log('WebSocket连接成功:', this.url);
        resolve();
      };

      this.ws.onerror = (error) => {
        clearTimeout(timeout);
        console.error('WebSocket错误:', error);
        reject(error);
      };

      this.ws.onclose = (event) => {
        console.log('WebSocket连接关闭:', event.code, event.reason);
        if (!this.isIntentionalClose && this.reconnectAttempts < this.maxReconnectAttempts) {
          this.scheduleReconnect();
        }
      };

      this.ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          const handler = this.messageHandlers.get(data.type || 'message');
          if (handler) {
            handler(data);
          }
        } catch (error) {
          const handler = this.messageHandlers.get('text');
          if (handler) {
            handler(event.data);
          }
        }
      };
    });
  }

  private scheduleReconnect() {
    if (this.reconnectTimer) return;

    const delay = this.reconnectDelay * Math.pow(2, this.reconnectAttempts);
    console.log(`${delay}ms后尝试重连...`);

    this.reconnectTimer = setTimeout(() => {
      this.reconnectTimer = null;
      this.reconnectAttempts++;
      this.connect().catch(console.error);
    }, delay);
  }

  send(data: any) {
    if (this.ws?.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(data));
    } else {
      console.error('WebSocket未连接，无法发送消息');
    }
  }

  on(type: string, handler: (data: any) => void) {
    this.messageHandlers.set(type, handler);
  }

  off(type: string) {
    this.messageHandlers.delete(type);
  }

  close() {
    this.isIntentionalClose = true;
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
  }

  isConnected(): boolean {
    return this.ws?.readyState === WebSocket.OPEN;
  }
}

// 通用fetch请求方法
async function fetchApi<T>(url: string, options?: RequestInit): Promise<T> {
  try {
    const response = await fetch(`${BASE_URL}${url}`, {
      headers: {
        'Content-Type': 'application/json;charset=utf-8',
        ...options?.headers,
      },
      ...options,
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    return data as T;
  } catch (error) {
    console.error('API请求错误：', error);
    throw error;
  }
}

// PCM音频播放器类
class PCMAudioPlayer {
  private audioContext: AudioContext | null = null;
  private source: AudioBufferSourceNode | null = null;
  private pcmBuffer: Float32Array[] = [];
  private isPlaying = false;
  private sampleRate = 24000; // 根据文档：24kHz

  constructor() {
    this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
  }

  // 将Base64 PCM数据转换为AudioBuffer
  async playPCMChunk(base64Data: string): Promise<void> {
    try {
      // Base64解码
      const binaryString = atob(base64Data);
      const pcmData = new Int16Array(binaryString.length);
      for (let i = 0; i < binaryString.length; i++) {
        pcmData[i] = binaryString.charCodeAt(i);
      }

      // 将Int16 PCM转换为Float32（范围 -1 到 1）
      const floatData = new Float32Array(pcmData.length);
      for (let i = 0; i < pcmData.length; i++) {
        floatData[i] = pcmData[i] / 32768.0;
      }

      // 创建AudioBuffer
      const audioBuffer = this.audioContext!.createBuffer(1, floatData.length, this.sampleRate);
      audioBuffer.copyToChannel(floatData, 0);

      // 播放
      const source = this.audioContext!.createBufferSource();
      source.buffer = audioBuffer;
      source.connect(this.audioContext!.destination);
      source.start();

      return new Promise((resolve) => {
        source.onended = () => resolve();
      });
    } catch (error) {
      console.error('播放PCM音频失败:', error);
    }
  }

  async playPCMChunks(chunks: string[]): Promise<void> {
    for (const chunk of chunks) {
      await this.playPCMChunk(chunk);
    }
  }

  close() {
    if (this.audioContext) {
      this.audioContext.close();
      this.audioContext = null;
    }
  }
}

// AI接口方法
export const aiApi = {
  // 获取AI接口文档
  getDocs: () => {
    return fetch(`${BASE_URL}/docs`);
  },

  // 获取OpenAPI规范
  getOpenAPI: () => {
    return fetchApi<any>('/openapi.json');
  },

  // RAG流式对话 - WebSocket版本
  ragStream: (
    message: string,
    id: number,
    onChunk: (chunk: string) => void,
    onError?: (error: Error) => void,
    onComplete?: () => void
  ): Promise<string> => {
    return new Promise((resolve, reject) => {
      let fullMessage = '';
      const ws = new WebSocket(`${WS_BASE_URL}/llm/rag`);

      const timeoutId = setTimeout(() => {
        ws.close();
        reject(new Error('WebSocket连接超时'));
      }, 15000);

      ws.onopen = () => {
        clearTimeout(timeoutId);
        // 根据文档，使用正确的JSON格式
        ws.send(JSON.stringify({
          message: message,
          id: id
        }));
      };

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);

          switch (data.type) {
            case 'chunk':
              if (data.content) {
                onChunk(data.content);
                fullMessage += data.content;
              }
              break;
            case 'end':
              ws.close();
              break;
            case 'error':
              const error = new Error(data.message || '未知错误');
              onError?.(error);
              reject(error);
              break;
            case 'tool_call':
              // 工具调用结果
              console.log('收到工具调用结果:', data);
              // 检查是否包含页面跳转信息
              if (data.toolcall && data.toolcall.name === 'router.push') {
                const url = data.toolcall.args?.url || data.toolcall.args?.path;
                if (url) {
                  console.log('执行页面跳转:', url);
                  // 使用 Umi 的路由系统进行跳转
                  if (window.g_umi && window.g_umi.router) {
                    window.g_umi.router.push(url);
                  } else if (window.location) {
                    // 降级方案：使用浏览器原生跳转
                    window.location.href = url;
                  }
                }
              }
              break;
            default:
              if (typeof data === 'string') {
                onChunk(data);
                fullMessage += data;
              } else if (data.content) {
                onChunk(data.content);
                fullMessage += data.content;
              }
          }
        } catch (error) {
          const chunk = event.data;
          if (chunk && chunk !== 'END') {
            onChunk(chunk);
            fullMessage += chunk;
          }
        }
      };

      ws.onclose = () => {
        clearTimeout(timeoutId);
        onComplete?.();
        resolve(fullMessage);
      };

      ws.onerror = (error) => {
        clearTimeout(timeoutId);
        console.error('WebSocket错误:', error);
        onError?.(error as Error);
        reject(error);
      };
    });
  },

  // 知识检索接口（非流式）
  rag: async <T = any>(message: string, id: number): Promise<T> => {
    return fetchApi<T>('/llm/rag', {
      method: 'POST',
      body: JSON.stringify({ message, id }),
    });
  },

  // 语音合成接口 - WebSocket方式
  tts: (message: string, id: number): Promise<void> => {
    return new Promise((resolve, reject) => {
      const ws = new WebSocket(`${WS_BASE_URL}/tts/input`);
      const audioPlayer = new PCMAudioPlayer();
      const audioChunks: string[] = [];

      const timeoutId = setTimeout(() => {
        ws.close();
        audioPlayer.close();
        reject(new Error('TTS连接超时'));
      }, 30000); // TTS可能需要更长时间

      ws.onopen = () => {
        clearTimeout(timeoutId);
        console.log('TTS WebSocket连接成功');
        // 发送要合成的文本
        ws.send(JSON.stringify({
          message: message,
          id: id
        }));
      };

      ws.onmessage = async (event) => {
        const data = event.data;

        // 检查是否是结束标记
        if (data === 'END') {
          console.log('TTS合成完成');
          ws.close();
          return;
        }

        // 接收Base64编码的PCM音频数据
        if (data && typeof data === 'string') {
          try {
            // 播放音频块
            await audioPlayer.playPCMChunk(data);
          } catch (error) {
            console.error('播放音频块失败:', error);
          }
        }
      };

      ws.onerror = (error) => {
        clearTimeout(timeoutId);
        console.error('TTS WebSocket错误:', error);
        audioPlayer.close();
        reject(error);
      };

      ws.onclose = () => {
        clearTimeout(timeoutId);
        console.log('TTS WebSocket连接关闭');
        audioPlayer.close();
        resolve();
      };
    });
  },

  // 获取WebSocket连接（用于需要保持连接的场景）
  createRAGConnection: (onMessage: (data: any) => void, onError?: (error: Error) => void) => {
    const ws = new WebSocket(`${WS_BASE_URL}/llm/rag`);

    ws.onopen = () => {
      console.log('RAG WebSocket连接已建立');
    };

    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        onMessage(data);
      } catch (error) {
        onMessage(event.data);
      }
    };

    ws.onerror = (error) => {
      console.error('RAG WebSocket错误:', error);
      onError?.(error as Error);
    };

    return {
      send: (data: any) => {
        if (ws.readyState === WebSocket.OPEN) {
          ws.send(JSON.stringify(data));
        }
      },
      close: () => {
        ws.close();
      },
      isConnected: () => ws.readyState === WebSocket.OPEN
    };
  },

  // 通用AI请求方法
  request: async <T = any>(url: string, data?: any, config?: RequestInit): Promise<T> => {
    return fetchApi<T>(url, {
      method: 'POST',
      body: JSON.stringify(data),
      ...config,
    });
  },

  // 通用GET请求
  get: async <T = any>(url: string, params?: Record<string, any>): Promise<T> => {
    const queryString = params ? '?' + new URLSearchParams(params).toString() : '';
    return fetchApi<T>(`${url}${queryString}`);
  },

  // 创建WebSocket管理器
  createWebSocketManager: (url: string) => {
    return new WebSocketManager(`${WS_BASE_URL}${url}`);
  }
};

export default aiApi;