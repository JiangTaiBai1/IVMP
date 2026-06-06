/**
 * 指令服务
 * 统一管理指令的注册、查找和执行
 */

import type { CommandDefinition, ParsedCommand, CommandResult } from '../types';
import commandRegistry from '../config/commands';
import { commandExecutor } from '../core/executor';

class CommandService {
  private customCommands: Map<string, CommandDefinition> = new Map();

  /**
   * 注册自定义指令
   */
  register(pattern: string, definition: CommandDefinition): void {
    this.customCommands.set(pattern.toLowerCase(), definition);
    console.log('[CommandService] 注册自定义指令:', pattern);
  }

  /**
   * 注销指令
   */
  unregister(pattern: string): boolean {
    return this.customCommands.delete(pattern.toLowerCase());
  }

  /**
   * 获取所有指令
   */
  getAllCommands(): Record<string, CommandDefinition> {
    const allCommands: Record<string, CommandDefinition> = { ...commandRegistry };
    
    this.customCommands.forEach((definition, pattern) => {
      allCommands[pattern] = definition;
    });

    return allCommands;
  }

  /**
   * 根据模式查找指令
   */
  findByPattern(pattern: string): CommandDefinition | undefined {
    const cleanPattern = pattern.toLowerCase().trim();
    
    // 先查找自定义指令
    if (this.customCommands.has(cleanPattern)) {
      return this.customCommands.get(cleanPattern);
    }

    // 再查找预定义指令
    return commandRegistry[pattern];
  }

  /**
   * 根据操作名查找指令
   */
  findByAction(action: string): CommandDefinition | undefined {
    const allCommands = this.getAllCommands();
    
    for (const definition of Object.values(allCommands)) {
      if (definition.action === action) {
        return definition;
      }
    }

    return undefined;
  }

  /**
   * 获取指定意图的所有指令
   */
  getByIntent(intent: string): CommandDefinition[] {
    const allCommands = this.getAllCommands();
    
    return Object.values(allCommands).filter(
      def => def.intent === intent
    );
  }

  /**
   * 搜索指令（模糊匹配）
   */
  search(keyword: string): Array<{ pattern: string; definition: CommandDefinition }> {
    const allCommands = this.getAllCommands();
    const results: Array<{ pattern: string; definition: CommandDefinition }> = [];
    const lowerKeyword = keyword.toLowerCase();

    for (const [pattern, definition] of Object.entries(allCommands)) {
      if (
        pattern.toLowerCase().includes(lowerKeyword) ||
        definition.action.toLowerCase().includes(lowerKeyword)
      ) {
        results.push({ pattern, definition });
      }
    }

    return results;
  }

  /**
   * 解析指令
   */
  async parse(text: string): Promise<ParsedCommand> {
    return commandExecutor.parse(text);
  }

  /**
   * 执行指令
   */
  async execute(command: ParsedCommand): Promise<CommandResult> {
    return commandExecutor.execute(command);
  }

  /**
   * 验证指令
   */
  validate(command: ParsedCommand): boolean {
    return commandExecutor.validate(command);
  }

  /**
   * 获取指令建议（用于输入提示）
   */
  getSuggestions(partialText: string): string[] {
    if (!partialText || partialText.length < 2) {
      // 返回常用指令
      return [
        '查看任务',
        '查看订单',
        '打开订单页面',
        '今天完成了多少',
        '查看设备状态',
      ];
    }

    const results = this.search(partialText);
    return results.map(r => r.pattern).slice(0, 5);
  }

  /**
   * 获取指令帮助信息
   */
  getHelp(pattern?: string): string {
    if (pattern) {
      const definition = this.findByPattern(pattern);
      if (definition) {
        return this.formatCommandHelp(pattern, definition);
      }
      return `未找到指令: ${pattern}`;
    }

    // 返回所有指令帮助
    const allCommands = this.getAllCommands();
    const helpTexts: string[] = ['可用指令列表：\n'];

    const groupedByIntent = this.groupByIntent(allCommands);
    
    for (const [intent, commands] of Object.entries(groupedByIntent)) {
      helpTexts.push(`\n${this.getIntentLabel(intent)}：`);
      
      commands.forEach(([pattern, def]) => {
        helpTexts.push(`  - ${pattern}`);
      });
    }

    return helpTexts.join('\n');
  }

  /**
   * 格式化单个指令帮助
   */
  private formatCommandHelp(pattern: string, definition: CommandDefinition): string {
    const parts = [
      `指令: ${pattern}`,
      `类型: ${this.getIntentLabel(definition.intent)}`,
      `操作: ${definition.action}`,
    ];

    if (definition.needConfirm) {
      parts.push('需要确认: 是');
    }

    if (definition.permission) {
      parts.push(`需要权限: ${definition.permission}`);
    }

    return parts.join('\n');
  }

  /**
   * 按意图分组
   */
  private groupByIntent(commands: Record<string, CommandDefinition>): Record<string, Array<[string, CommandDefinition]>> {
    const grouped: Record<string, Array<[string, CommandDefinition]>> = {};

    for (const [pattern, definition] of Object.entries(commands)) {
      const intent = definition.intent;
      if (!grouped[intent]) {
        grouped[intent] = [];
      }
      grouped[intent].push([pattern, definition]);
    }

    return grouped;
  }

  /**
   * 获取意图标签
   */
  private getIntentLabel(intent: string): string {
    const labels: Record<string, string> = {
      query: '查询类',
      create: '创建类',
      update: '更新类',
      delete: '删除类',
      navigate: '导航类',
      export: '导出类',
      analyze: '分析类',
      control: '控制类',
      help: '帮助类',
      unknown: '未知',
    };
    return labels[intent] || intent;
  }

  /**
   * 清空自定义指令
   */
  clearCustomCommands(): void {
    this.customCommands.clear();
    console.log('[CommandService] 已清空所有自定义指令');
  }

  /**
   * 获取统计信息
   */
  getStats() {
    const allCommands = this.getAllCommands();
    const stats = {
      total: Object.keys(allCommands).length,
      builtin: Object.keys(commandRegistry).length,
      custom: this.customCommands.size,
      byIntent: {} as Record<string, number>,
    };

    for (const definition of Object.values(allCommands)) {
      const intent = definition.intent;
      stats.byIntent[intent] = (stats.byIntent[intent] || 0) + 1;
    }

    return stats;
  }
}

// 导出单例
export const commandService = new CommandService();
export default commandService;