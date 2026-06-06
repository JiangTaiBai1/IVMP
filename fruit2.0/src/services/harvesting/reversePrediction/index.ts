// 逆向预测服务模块入口
import { ReversePredictionParams, ReversePredictionResult } from './types';
import { calculateReversePrediction, calculateReversePredictionWithBackend, transformBackendResponse } from './core';
import { validateInput } from './validation';
import { monitorPrediction } from './monitoring';
import { cacheResult, getCachedResult, clearCache, getHistory as getCacheHistory } from './cache';

/**
 * 执行逆向预测
 * @param params 逆向预测参数
 * @param backendData 后端数据（可选）
 * @returns 预测结果
 */
export async function runReversePrediction(
  params: ReversePredictionParams,
  backendData?: any
): Promise<ReversePredictionResult> {
  // 输入验证
  const validation = validateInput(params);
  if (!validation.isValid) {
    throw new Error(validation.error);
  }

  // 检查缓存
  const cachedResult = getCachedResult(params);
  if (cachedResult) {
    console.log('使用缓存的逆向预测结果');
    return cachedResult;
  }

  // 记录开始时间
  const startTime = Date.now();

  try {
    // 执行预测
    let result;
    if (backendData) {
      result = calculateReversePredictionWithBackend(params, backendData);
    } else {
      result = calculateReversePrediction(params);
    }

    // 记录结束时间
    const endTime = Date.now();
    const executionTime = endTime - startTime;

    // 监控数据收集
    monitorPrediction({
      params,
      result,
      executionTime,
      success: true
    });

    // 缓存结果
    cacheResult(params, result);

    return result;
  } catch (error) {
    // 记录错误
    monitorPrediction({
      params,
      result: null,
      executionTime: Date.now() - startTime,
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    });

    throw error;
  }
}

/**
 * 获取预测历史
 * @returns 历史预测记录
 */
export function getPredictionHistory() {
  return getCacheHistory();
}

/**
 * 清除预测缓存
 */
export function clearPredictionCache() {
  clearCache();
}

// 导出后端数据转换函数
export { transformBackendResponse, calculateReversePredictionWithBackend };
