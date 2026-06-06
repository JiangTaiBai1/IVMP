/**
 * 指令执行引擎
 * 负责解析语音指令并执行对应操作
 */

import type { ParsedCommand, CommandResult, ConversationContext, Entity } from '../types';
import commandRegistry, { commandAliases, keywordRules, entityRules } from '../config/commands';
import { intentRecognitionService } from '../services/intent';
import { voiceApiService } from '../services/api';

export class CommandExecutor {
  private context: ConversationContext | null = null;

  /**
   * 解析语音文本为结构化指令
   */
  async parse(text: string, context?: ConversationContext): Promise<ParsedCommand> {
    this.context = context || null;

    // 1. 清理文本
    const cleanText = this.cleanText(text);

    // 2. 检查指令别名
    const normalizedText = this.normalizeCommand(cleanText);

    // 3. 尝试直接匹配预定义指令
    const directMatch = this.matchCommand(normalizedText);
    if (directMatch) {
      return directMatch;
    }

    // 4. 使用AI进行意图识别（调用后端）
    try {
      const aiParsed = await intentRecognitionService.recognize(cleanText, context);
      return aiParsed;
    } catch (error) {
      console.error('[CommandExecutor] AI解析失败:', error);
      
      // 5. 降级到本地模糊匹配
      return this.fuzzyMatch(cleanText);
    }
  }

  /**
   * 清理文本
   */
  private cleanText(text: string): string {
    return text
      .trim()
      .replace(/[，。！？、]/g, '') // 移除中文标点
      .replace(/[,.!?]/g, '')      // 移除英文标点
      .toLowerCase();
  }

  /**
   * 标准化指令（处理别名）
   */
  private normalizeCommand(text: string): string {
    for (const [alias, command] of Object.entries(commandAliases)) {
      if (text.includes(alias)) {
        return text.replace(alias, command);
      }
    }
    return text;
  }

  /**
   * 直接匹配指令
   */
  private matchCommand(text: string): ParsedCommand | null {
    for (const [pattern, definition] of Object.entries(commandRegistry)) {
      if (text.includes(pattern.toLowerCase())) {
        // 提取实体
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
    return null;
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
          break;
        }
      }
    }

    return entities;
  }

  /**
   * 模糊匹配
   */
  private fuzzyMatch(text: string): ParsedCommand {
    // 根据关键词推断意图
    let intent: any = 'unknown';
    
    for (const rule of keywordRules) {
      for (const keyword of rule.keywords) {
        if (text.includes(keyword)) {
          intent = rule.intent;
          break;
        }
      }
      if (intent !== 'unknown') break;
    }

    return {
      intent,
      action: 'unknown',
      params: {},
      needConfirm: false,
      raw: text,
    };
  }

  /**
   * 执行指令
   */
  async execute(command: ParsedCommand): Promise<CommandResult> {
    console.log('[CommandExecutor] 执行指令:', command);

    try {
      // 1. 权限检查
      await this.checkPermission(command);

      // 2. 参数验证
      this.validateParams(command);

      // 3. 根据意图类型执行不同操作
      switch (command.intent) {
        case 'navigate':
          return await this.executeNavigate(command);
        
        case 'query':
        case 'create':
        case 'update':
        case 'delete':
        case 'export':
          return await this.executeApiCall(command);
        
        default:
          throw new Error(`不支持的指令类型: ${command.intent}`);
      }
    } catch (error) {
      console.error('[CommandExecutor] 执行失败:', error);
      return {
        success: false,
        message: (error as Error).message || '指令执行失败',
        error: error as Error,
      };
    }
  }

  /**
   * 检查权限
   */
  private async checkPermission(command: ParsedCommand): Promise<void> {
    const definition = Object.values(commandRegistry).find(
      def => def.action === command.action
    );

    if (definition?.permission) {
      // 从localStorage获取用户权限
      const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}');
      const permissions = userInfo.permissions || [];

      if (!permissions.includes(definition.permission)) {
        throw new Error('您没有权限执行此操作');
      }
    }
  }

  /**
   * 验证参数
   */
  private validateParams(command: ParsedCommand): void {
    const definition = Object.values(commandRegistry).find(
      def => def.action === command.action
    );

    if (definition?.validator) {
      const result = definition.validator(command.params);
      if (result !== true) {
        throw new Error(typeof result === 'string' ? result : '参数验证失败');
      }
    }
  }

  /**
   * 执行导航操作
   */
  private async executeNavigate(command: ParsedCommand): Promise<CommandResult> {
    const { path } = command.params;

    if (!path) {
      throw new Error('缺少导航路径');
    }

    try {
      // 使用window.location.href进行导航
      window.location.href = path;
      
      const definition = Object.values(commandRegistry).find(
        def => def.action === command.action
      );

      return {
        success: true,
        message: definition?.successMessage || '页面跳转成功',
      };
    } catch (error) {
      throw new Error('页面跳转失败');
    }
  }

  /**
   * 执行API调用
   */
  private async executeApiCall(command: ParsedCommand): Promise<CommandResult> {
    const definition = Object.values(commandRegistry).find(
      def => def.action === command.action
    );

    if (!definition?.api) {
      throw new Error('未配置API接口');
    }

    try {
      const response = await voiceApiService.execute({
        action: command.action,
        params: command.params,
        userId: this.getUserId(),
      });

      return {
        success: response.code === 200,
        data: response.data,
        message: definition.successMessage || response.message || '操作成功',
      };
    } catch (error) {
      throw new Error(definition.errorMessage || '操作失败');
    }
  }

  /**
   * 获取用户ID
   */
  private getUserId(): string {
    const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}');
    return userInfo.userId || userInfo.id || '';
  }

  /**
   * 验证指令
   */
  validate(command: ParsedCommand): boolean {
    return command.intent !== 'unknown' && command.action !== 'unknown';
  }
}

// 导出单例
export const commandExecutor = new CommandExecutor();
export default commandExecutor;