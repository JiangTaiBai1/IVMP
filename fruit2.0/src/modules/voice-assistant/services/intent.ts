/**
 * 意图识别服务
 * 结合本地规则和AI识别
 */

import type { ParsedCommand, ConversationContext, Entity, IntentType } from '../types';
import { voiceApiService } from './api';
import { commandRegistry, keywordRules, entityRules } from '../config/commands';

class IntentRecognitionService {
  /**
   * 识别用户意图
   */
  async recognize(text: string, context?: ConversationContext): Promise<ParsedCommand> {
    // 1. 尝试本地识别
    const localResult = this.localRecognize(text);
    if (localResult && localResult.intent !== 'unknown') {
      return localResult;
    }

    // 2. 调用后端AI识别
    try {
      const aiResult = await this.aiRecognize(text, context);
      return aiResult;
    } catch (error) {
      console.error('[Intent] AI识别失败:', error);
      
      // 3. 返回本地识别结果（可能是unknown）
      return localResult || this.createUnknownCommand(text);
    }
  }

  /**
   * 本地规则识别
   */
  private localRecognize(text: string): ParsedCommand | null {
    const cleanText = text.toLowerCase().trim();

    // 1. 直接匹配指令
    for (const [pattern, definition] of Object.entries(commandRegistry)) {
      if (cleanText.includes(pattern.toLowerCase())) {
        const entities = this.extractEntities(text);
        
        return {
          intent: definition.intent,
          action: definition.action,
          params: definition.params?.(entities) || {},
          needConfirm: definition.needConfirm || false,
          confirmText: definition.confirmText,
          raw: text,
        };
      }
    }

    // 2. 关键词推断意图
    const intent = this.inferIntent(cleanText);
    if (intent !== 'unknown') {
      return {
        intent,
        action: this.guessAction(intent, cleanText),
        params: {},
        needConfirm: false,
        raw: text,
      };
    }

    return null;
  }

  /**
   * AI识别（调用后端）
   */
  private async aiRecognize(text: string, context?: ConversationContext): Promise<ParsedCommand> {
    const response = await voiceApiService.parse({
      text,
      context: {
        userId: this.getUserId(),
        sessionId: context?.sessionId,
        history: context?.history,
      },
    });

    if (response.code === 200) {
      return {
        intent: response.data.intent,
        action: response.data.action,
        params: response.data.params || {},
        needConfirm: response.data.needConfirm || false,
        confirmText: response.data.confirmText,
        raw: text,
      };
    }

    throw new Error(response.message || 'AI识别失败');
  }

  /**
   * 提取实体
   */
  private extractEntities(text: string): Entity[] {
    const entities: Entity[] = [];

    for (const rule of entityRules) {
      for (const pattern of rule.patterns) {
        const match = text.match(pattern);
        if (match) {
          entities.push({
            type: rule.type,
            value: rule.extract(match[0]),
            confidence: 0.9,
          });
          break; // 每个类型只提取一次
        }
      }
    }

    // 文本实体（用于AI分析）
    if (entities.length === 0 || text.length > 10) {
      entities.push({
        type: 'text',
        value: text,
        confidence: 1.0,
      });
    }

    return entities;
  }

  /**
   * 推断意图类型
   */
  private inferIntent(text: string): IntentType {
    for (const rule of keywordRules) {
      for (const keyword of rule.keywords) {
        if (text.includes(keyword)) {
          return rule.intent as IntentType;
        }
      }
    }
    return 'unknown';
  }

  /**
   * 猜测操作名称
   */
  private guessAction(intent: IntentType, text: string): string {
    const entityMap: Record<IntentType, Record<string, string>> = {
      query: {
        '任务': 'listTasks',
        '订单': 'listOrders',
        '设备': 'listEquipment',
        '统计': 'getTodayStats',
      },
      create: {
        '订单': 'createOrder',
        '任务': 'createTask',
      },
      update: {
        '任务': 'updateTaskStatus',
        '订单': 'updateOrder',
      },
      delete: {
        '订单': 'deleteOrder',
        '任务': 'deleteTask',
      },
      navigate: {
        '订单': 'navigateToOrders',
        '任务': 'navigateToTasks',
        '看板': 'navigateToDashboard',
        '首页': 'navigateToHome',
      },
      export: {
        '订单': 'exportOrders',
        '财务': 'exportFinance',
      },
      unknown: {},
      analyze: {},
      control: {},
      help: {},
    };

    const actionMap = entityMap[intent] || {};
    
    for (const [keyword, action] of Object.entries(actionMap)) {
      if (text.includes(keyword)) {
        return action;
      }
    }

    return 'unknown';
  }

  /**
   * 创建未知指令
   */
  private createUnknownCommand(text: string): ParsedCommand {
    return {
      intent: 'unknown',
      action: 'unknown',
      params: {},
      needConfirm: false,
      raw: text,
    };
  }

  /**
   * 获取用户ID
   */
  private getUserId(): string {
    try {
      const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}');
      return userInfo.userId || userInfo.id || '';
    } catch {
      return '';
    }
  }
}

// 导出单例
export const intentRecognitionService = new IntentRecognitionService();
export default intentRecognitionService;