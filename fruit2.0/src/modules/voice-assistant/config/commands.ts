import type { CommandRegistry } from '../types';

/**
 * 指令注册表
 * 
 * 格式说明：
 * - key: 匹配的文本模式（支持关键词匹配）
 * - value: 指令定义
 */
export const commandRegistry: CommandRegistry = {
  // ==================== 查询类指令 ====================
  
  '查看任务': {
    intent: 'query',
    action: 'listTasks',
    api: '/api/sorting/task/list',
    method: 'GET',
    params: (entities) => {
      const dateEntity = entities.find(e => e.type === 'date');
      return {
        status: '进行中',
        date: dateEntity?.value || new Date().toISOString().split('T')[0],
      };
    },
    successMessage: '已为您查询到任务列表',
  },
  
  '查看订单': {
    intent: 'query',
    action: 'listOrders',
    api: '/api/order/list',
    method: 'GET',
    params: (entities) => {
      const statusEntity = entities.find(e => e.type === 'status');
      return {
        status: statusEntity?.value || '',
        pageSize: 10,
      };
    },
    successMessage: '已为您查询到订单列表',
  },
  
  '查看设备状态': {
    intent: 'query',
    action: 'listEquipment',
    api: '/api/equipment/list',
    method: 'GET',
    successMessage: '设备状态已查询',
  },
  
  '今天完成了多少': {
    intent: 'query',
    action: 'getTodayStats',
    api: '/api/dashboard/today',
    method: 'GET',
    successMessage: '今日数据统计如下',
  },
  
  // ==================== 创建类指令 ====================
  
  '创建订单': {
    intent: 'create',
    action: 'createOrder',
    api: '/api/order/create',
    method: 'POST',
    needConfirm: true,
    confirmText: '确定要创建新订单吗？',
    permission: 'order:create',
    successMessage: '订单创建成功',
    errorMessage: '订单创建失败',
  },
  
  '创建任务': {
    intent: 'create',
    action: 'createTask',
    api: '/api/sorting/task/create',
    method: 'POST',
    needConfirm: true,
    confirmText: '确定要创建新任务吗？',
    permission: 'task:create',
    successMessage: '任务创建成功',
  },
  
  '新增设备': {
    intent: 'create',
    action: 'createEquipment',
    api: '/api/equipment/create',
    method: 'POST',
    needConfirm: true,
    permission: 'equipment:create',
    successMessage: '设备添加成功',
  },
  
  // ==================== 更新类指令 ====================
  
  '修改任务状态': {
    intent: 'update',
    action: 'updateTaskStatus',
    api: '/api/sorting/task/update',
    method: 'PUT',
    needConfirm: true,
    confirmText: '确定要修改任务状态吗？',
    permission: 'task:update',
    successMessage: '任务状态已更新',
  },
  
  '更新订单': {
    intent: 'update',
    action: 'updateOrder',
    api: '/api/order/update',
    method: 'PUT',
    needConfirm: true,
    permission: 'order:update',
    successMessage: '订单更新成功',
  },
  
  // ==================== 删除类指令 ====================
  
  '删除订单': {
    intent: 'delete',
    action: 'deleteOrder',
    api: '/api/order/delete',
    method: 'DELETE',
    needConfirm: true,
    confirmText: '删除操作不可恢复，确定要删除吗？',
    permission: 'order:delete',
    successMessage: '订单已删除',
    errorMessage: '删除失败',
  },
  
  '删除任务': {
    intent: 'delete',
    action: 'deleteTask',
    api: '/api/sorting/task/delete',
    method: 'DELETE',
    needConfirm: true,
    confirmText: '确定要删除此任务吗？',
    permission: 'task:delete',
    successMessage: '任务已删除',
  },
  
  // ==================== 导航类指令 ====================
  
  '打开订单页面': {
    intent: 'navigate',
    action: 'navigateToOrders',
    params: () => ({ path: '/order' }),
    successMessage: '正在为您打开订单页面',
  },
  
  '打开任务管理': {
    intent: 'navigate',
    action: 'navigateToTasks',
    params: () => ({ path: '/factory/sorting' }),
    successMessage: '正在为您打开任务管理',
  },
  
  '打开数据看板': {
    intent: 'navigate',
    action: 'navigateToDashboard',
    params: () => ({ path: '/Dashboard' }),
    successMessage: '正在为您打开数据看板',
  },
  
  '打开规划预测页面': {
    intent: 'navigate',
    action: 'navigateToHarvestPlan',
    params: () => ({ path: '/factory/harvest/orderManage' }),
    successMessage: '正在为您打开规划预测页面',
  },
  
  '打开采摘规划': {
    intent: 'navigate',
    action: 'navigateToHarvest',
    params: () => ({ path: '/factory/harvest' }),
    successMessage: '正在为您打开采摘规划',
  },
  
  '返回首页': {
    intent: 'navigate',
    action: 'navigateToHome',
    params: () => ({ path: '/' }),
    successMessage: '正在返回首页',
  },
  
  // ==================== 导出类指令 ====================
  
  '导出订单': {
    intent: 'export',
    action: 'exportOrders',
    api: '/api/order/export',
    method: 'POST',
    permission: 'order:export',
    successMessage: '订单数据导出中',
  },
  
  '导出财务报表': {
    intent: 'export',
    action: 'exportFinance',
    api: '/api/finance/export',
    method: 'POST',
    permission: 'finance:export',
    successMessage: '财务报表导出中',
  },
  
  // ==================== 智能指令（需AI解析）====================
  
  '帮我分析': {
    intent: 'query',
    action: 'aiAnalyze',
    api: '/api/ai/analyze',
    method: 'POST',
    params: (entities) => ({
      text: entities.find(e => e.type === 'text')?.value || '',
    }),
    successMessage: 'AI分析结果',
  },
};

/**
 * 指令别名映射（同义词）
 */
export const commandAliases: Record<string, string> = {
  '看看任务': '查看任务',
  '任务列表': '查看任务',
  '显示任务': '查看任务',
  
  '看看订单': '查看订单',
  '订单列表': '查看订单',
  
  '新建订单': '创建订单',
  '添加订单': '创建订单',
  
  '去订单页': '打开订单页面',
  '订单管理': '打开订单页面',
  
  '规划预测': '打开规划预测页面',
  '预测页面': '打开规划预测页面',
  '打开预测': '打开规划预测页面',
  '规划预测管理': '打开规划预测页面',
  
  '采摘规划': '打开采摘规划',
  '规划管理': '打开采摘规划',
  
  '主页': '返回首页',
  '回到首页': '返回首页',
};

/**
 * 关键词提取规则（用于模糊匹配）
 */
export const keywordRules = [
  { keywords: ['查看', '看看', '显示', '列出'], intent: 'query' },
  { keywords: ['创建', '新建', '添加', '新增'], intent: 'create' },
  { keywords: ['修改', '更新', '改变'], intent: 'update' },
  { keywords: ['删除', '移除'], intent: 'delete' },
  { keywords: ['打开', '进入', '跳转'], intent: 'navigate' },
  { keywords: ['导出', '下载'], intent: 'export' },
];

/**
 * 实体识别规则
 */
export const entityRules = [
  // 日期识别
  {
    type: 'date',
    patterns: [
      /今天|今日/,
      /明天|明日/,
      /昨天|昨日/,
      /(\d{4})-(\d{1,2})-(\d{1,2})/,
      /(\d{1,2})月(\d{1,2})日?/,
    ],
    extract: (match: string) => {
      if (match.includes('今天') || match.includes('今日')) {
        return new Date().toISOString().split('T')[0];
      }
      if (match.includes('明天') || match.includes('明日')) {
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        return tomorrow.toISOString().split('T')[0];
      }
      if (match.includes('昨天') || match.includes('昨日')) {
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        return yesterday.toISOString().split('T')[0];
      }
      return match;
    },
  },
  
  // 状态识别
  {
    type: 'status',
    patterns: [
      /待处理|待办|未完成/,
      /进行中|处理中/,
      /已完成|完成/,
      /已取消|取消/,
    ],
    extract: (match: string) => {
      if (match.includes('待处理') || match.includes('待办')) return '待处理';
      if (match.includes('进行中')) return '进行中';
      if (match.includes('已完成') || match.includes('完成')) return '已完成';
      if (match.includes('已取消') || match.includes('取消')) return '已取消';
      return match;
    },
  },
  
  // 数量识别
  {
    type: 'number',
    patterns: [
      /(\d+)/,
      /([一二三四五六七八九十百千万]+)/,
    ],
    extract: (match: string) => {
      // 将中文数字转换为阿拉伯数字（简化版）
      const chineseNumbers: Record<string, number> = {
        '一': 1, '二': 2, '三': 3, '四': 4, '五': 5,
        '六': 6, '七': 7, '八': 8, '九': 9, '十': 10,
      };
      return chineseNumbers[match] || parseInt(match, 10);
    },
  },
];

export default commandRegistry;