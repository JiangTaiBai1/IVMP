/**
 * 语音助手后端API服务
 */

import type {
  VoiceParseRequest,
  VoiceParseResponse,
  VoiceExecuteRequest,
  VoiceExecuteResponse,
} from '../types';
import { generalSettings } from '../config/settings';

class VoiceApiService {
  private baseUrl: string;
  private timeout: number;

  constructor() {
    this.baseUrl = generalSettings.apiBaseUrl;
    this.timeout = generalSettings.timeout;
  }

  /**
   * 解析语音指令
   */
  async parse(req: VoiceParseRequest): Promise<VoiceParseResponse> {
    try {
      const response = await this.fetchWithTimeout(`${this.baseUrl}/parse`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(req),
      });

      return await response.json();
    } catch (error) {
      console.error('[VoiceApi] 解析指令失败:', error);
      throw error;
    }
  }

  /**
   * 执行指令
   */
  async execute(req: VoiceExecuteRequest): Promise<VoiceExecuteResponse> {
    try {
      const response = await this.fetchWithTimeout(`${this.baseUrl}/execute`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(req),
      });

      return await response.json();
    } catch (error) {
      console.error('[VoiceApi] 执行指令失败:', error);
      throw error;
    }
  }

  /**
   * 通用API调用（用于执行具体业务接口）
   */
  async callApi<T = any>(
    url: string,
    method: 'GET' | 'POST' | 'PUT' | 'DELETE' = 'GET',
    data?: any
  ): Promise<any> {
    try {
      const options: RequestInit = {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
      };

      if (method !== 'GET' && data) {
        options.body = JSON.stringify(data);
      }

      if (method === 'GET' && data) {
        const params = new URLSearchParams(data);
        url = `${url}?${params.toString()}`;
      }

      const response = await this.fetchWithTimeout(url, options);
      return await response.json();
    } catch (error) {
      console.error('[VoiceApi] API调用失败:', url, error);
      throw error;
    }
  }

  /**
   * 带超时的fetch
   */
  private async fetchWithTimeout(url: string, options: RequestInit): Promise<Response> {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), this.timeout);

    try {
      const response = await fetch(url, {
        ...options,
        signal: controller.signal,
      });
      clearTimeout(timeoutId);
      return response;
    } catch (error) {
      clearTimeout(timeoutId);
      throw error;
    }
  }

  /**
   * 查询任务列表
   */
  async listTasks(params: any) {
    return this.callApi('/api/sorting/task/list', 'GET', params);
  }

  /**
   * 查询订单列表
   */
  async listOrders(params: any) {
    return this.callApi('/api/order/list', 'GET', params);
  }

  /**
   * 查询设备列表
   */
  async listEquipment(params: any) {
    return this.callApi('/api/equipment/list', 'GET', params);
  }

  /**
   * 获取今日统计
   */
  async getTodayStats() {
    return this.callApi('/api/dashboard/today', 'GET');
  }

  /**
   * 创建订单
   */
  async createOrder(data: any) {
    return this.callApi('/api/order/create', 'POST', data);
  }

  /**
   * 创建任务
   */
  async createTask(data: any) {
    return this.callApi('/api/sorting/task/create', 'POST', data);
  }

  /**
   * 更新任务状态
   */
  async updateTaskStatus(data: any) {
    return this.callApi('/api/sorting/task/update', 'PUT', data);
  }

  /**
   * 更新订单
   */
  async updateOrder(data: any) {
    return this.callApi('/api/order/update', 'PUT', data);
  }

  /**
   * 删除订单
   */
  async deleteOrder(ids: string) {
    return this.callApi(`/api/order/delete/${ids}`, 'DELETE');
  }

  /**
   * 删除任务
   */
  async deleteTask(ids: string) {
    return this.callApi(`/api/sorting/task/delete/${ids}`, 'DELETE');
  }

  /**
   * 导出订单
   */
  async exportOrders(params: any) {
    return this.callApi('/api/order/export', 'POST', params);
  }

  /**
   * 导出财务报表
   */
  async exportFinance(params: any) {
    return this.callApi('/api/finance/export', 'POST', params);
  }

  /**
   * AI分析
   */
  async aiAnalyze(text: string) {
    // 复用现有的DeepSeek API
    const baseUrl = `${window.location.protocol}//${window.location.hostname}:8081`;
    const encodedInput = encodeURIComponent(text);
    const url = `${baseUrl}/api/deepseek/chatWithPrompt?userInput=${encodedInput}&promptType=01`;

    try {
      const resp = await this.fetchWithTimeout(url, {});
      if (!resp.ok) {
        throw new Error(`接口返回错误: ${resp.status}`);
      }

      const textResp = await resp.text();
      
      return {
        code: 200,
        data: { analysis: textResp },
        message: '分析完成',
      };
    } catch (error) {
      console.error('[VoiceApi] AI分析失败:', error);
      throw error;
    }
  }
}

// 导出单例
export const voiceApiService = new VoiceApiService();
export default voiceApiService;