/**
 * 交接实时同步 WebSocket 服务
 * 订阅后端交接状态变更推送，自动感知 PC端 和 鸿蒙端 的操作
 *
 * 连接地址: ws://{host}:8080/ws/handover/{userId}
 * 消息类型:
 *   - handover_updated: 交接单被其他端修改
 *   - conflict_detected: 本端的操作因并发冲突被拒绝
 */

interface HandoverUpdatePayload {
  type: 'handover_updated' | 'conflict_detected';
  handoverId: string;
  version?: number;
  reason?: string;
  timestamp: number;
  source?: string;
}

type HandoverUpdateHandler = (payload: HandoverUpdatePayload) => void;

class HandoverSyncService {
  private ws: WebSocket | null = null;
  private reconnectTimer: number | null = null;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 10;
  private userId: string = '';
  private handlers: Set<HandoverUpdateHandler> = new Set();
  private versionCache: Map<string, number> = new Map();

  /**
   * 连接 WebSocket
   */
  connect(userId: string): void {
    if (!userId) return;
    this.userId = userId;

    const wsBase = this.getWsBaseUrl();
    const url = `${wsBase}/ws/handover/${userId}`;

    try {
      this.ws = new WebSocket(url);
      this.ws.onopen = () => {
        console.log('[HandoverSync] WebSocket connected:', url);
        this.reconnectAttempts = 0;
      };

      this.ws.onmessage = (event: MessageEvent) => {
        try {
          const payload: HandoverUpdatePayload = JSON.parse(event.data);
          this.handleMessage(payload);
        } catch (e) {
          console.error('[HandoverSync] Failed to parse message:', e);
        }
      };

      this.ws.onclose = (event: CloseEvent) => {
        console.log('[HandoverSync] WebSocket closed:', event.code, event.reason);
        this.scheduleReconnect();
      };

      this.ws.onerror = (error: Event) => {
        console.error('[HandoverSync] WebSocket error:', error);
      };
    } catch (e) {
      console.error('[HandoverSync] Failed to create WebSocket:', e);
      this.scheduleReconnect();
    }
  }

  /**
   * 断开连接
   */
  disconnect(): void {
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
    this.reconnectAttempts = 0;
  }

  /**
   * 获取缓存的版本号
   */
  getVersion(handoverId: string): number {
    return this.versionCache.get(handoverId) ?? 0;
  }

  /**
   * 检查是否有更新
   */
  isStale(handoverId: string, localVersion: number): boolean {
    const serverVersion = this.versionCache.get(handoverId);
    return serverVersion !== undefined && serverVersion > localVersion;
  }

  /**
   * 注册消息处理器
   */
  onMessage(handler: HandoverUpdateHandler): () => void {
    this.handlers.add(handler);
    return () => {
      this.handlers.delete(handler);
    };
  }

  private handleMessage(payload: HandoverUpdatePayload): void {
    console.log('[HandoverSync] Received:', payload);

    if (payload.type === 'handover_updated' && payload.version !== undefined) {
      this.versionCache.set(payload.handoverId, payload.version);
    }

    this.handlers.forEach((handler) => {
      try {
        handler(payload);
      } catch (e) {
        console.error('[HandoverSync] Handler error:', e);
      }
    });
  }

  private scheduleReconnect(): void {
    if (this.reconnectTimer) return;
    if (this.reconnectAttempts >= this.maxReconnectAttempts) {
      console.error('[HandoverSync] Max reconnect attempts reached');
      return;
    }

    const delay = Math.min(1000 * Math.pow(2, this.reconnectAttempts), 30000);
    this.reconnectAttempts++;

    console.log(`[HandoverSync] Reconnecting in ${delay}ms (attempt ${this.reconnectAttempts})`);
    this.reconnectTimer = window.setTimeout(() => {
      this.reconnectTimer = null;
      this.connect(this.userId);
    }, delay);
  }

  private getWsBaseUrl(): string {
    if (typeof window !== 'undefined') {
      const protocol = window.location.protocol === 'https:' ? 'wss' : 'ws';
      const host = window.location.hostname;
      const port = window.location.port || '80';
      // 生产环境使用当前页面同源地址，开发环境走 proxy
      return `${protocol}://${host}:${port}`;
    }
    // Node.js 环境 fallback
    return process.env.WS_BASE_URL || 'ws://localhost:8080';
  }
}

export const handoverSyncService = new HandoverSyncService();
export type { HandoverUpdatePayload, HandoverUpdateHandler };
export default handoverSyncService;
