// 监控模块
import { PredictionMonitorData } from './types';

// 监控数据存储
const monitorData: PredictionMonitorData[] = [];
// 最大存储数据量
const MAX_MONITOR_DATA = 1000;

/**
 * 监控预测执行
 * @param data 监控数据
 */
export function monitorPrediction(data: PredictionMonitorData): void {
  // 添加时间戳
  const monitorItem: PredictionMonitorData = {
    ...data,
    timestamp: Date.now()
  };

  // 存储监控数据
  monitorData.push(monitorItem);

  // 限制存储数据量
  if (monitorData.length > MAX_MONITOR_DATA) {
    monitorData.shift();
  }

  // 控制台输出监控信息
  console.log('逆向预测监控:', {
    executionTime: data.executionTime,
    success: data.success,
    error: data.error,
    targetQuantity: data.params.targetQuantity,
    budget: data.params.budget,
    days: data.params.days
  });

  // 检查是否需要告警
  checkForAlerts(monitorItem);
}

/**
 * 检查是否需要告警
 * @param data 监控数据
 */
function checkForAlerts(data: PredictionMonitorData): void {
  // 执行时间过长告警
  if (data.executionTime > 5000) {
    console.warn('警告：逆向预测执行时间过长', data.executionTime, 'ms');
  }

  // 预测失败告警
  if (!data.success) {
    console.warn('警告：逆向预测失败', data.error);
  }

  // 预算使用率过高告警
  if (data.result) {
    const budget = data.params.budget;
    const totalCost = parseFloat(data.result.cost.totalCost);
    const usageRate = (totalCost / budget) * 100;
    
    if (usageRate > 95) {
      console.warn('警告：预算使用率过高', usageRate.toFixed(2) + '%');
    }
  }
}

/**
 * 获取监控数据
 * @param limit 限制返回数量
 * @returns 监控数据
 */
export function getMonitorData(limit: number = 100): PredictionMonitorData[] {
  return monitorData.slice(-limit);
}

/**
 * 获取监控统计信息
 * @returns 统计信息
 */
export function getMonitorStats() {
  if (monitorData.length === 0) {
    return {
      totalPredictions: 0,
      successfulPredictions: 0,
      failedPredictions: 0,
      averageExecutionTime: 0,
      successRate: 0
    };
  }

  const total = monitorData.length;
  const successful = monitorData.filter(d => d.success).length;
  const failed = total - successful;
  const totalExecutionTime = monitorData.reduce((sum, d) => sum + d.executionTime, 0);
  const averageExecutionTime = totalExecutionTime / total;
  const successRate = (successful / total) * 100;

  return {
    totalPredictions: total,
    successfulPredictions: successful,
    failedPredictions: failed,
    averageExecutionTime: averageExecutionTime.toFixed(2),
    successRate: successRate.toFixed(2)
  };
}

/**
 * 清除监控数据
 */
export function clearMonitorData(): void {
  monitorData.length = 0;
}

/**
 * 导出监控数据
 * @returns 监控数据 JSON 字符串
 */
export function exportMonitorData(): string {
  return JSON.stringify(monitorData, null, 2);
}
