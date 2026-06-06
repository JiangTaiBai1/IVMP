// SCIW预测API调用

import { SCIWPredictionRequest, SCIWPredictionResponse } from './types';

// 后端API基础URL
// 使用代理路径而不是直接地址，避免跨域问题
const SCIW_API_BASE = '/sciw-api';

/**
 * 调用SCIW后端进行预测
 * @param request 预测请求
 * @returns 预测结果
 */
export async function callSCIWBackend(
  request: SCIWPredictionRequest
): Promise<SCIWPredictionResponse> {
  try {
    const endpoint = `${SCIW_API_BASE}/predict`;
    
    console.log('调用SCIW后端:', {
      endpoint,
      scenario: request.scenario,
      timestamp: new Date().toISOString()
    });

    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(request),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(
        `SCIW后端错误 (${response.status}): ${errorData.message || response.statusText}`
      );
    }

    const result = await response.json();
    
    console.log('SCIW后端返回结果:', {
      scenario: result.scenario,
      workers: result.resources?.workers,
      totalCost: result.cost?.totalCost,
      timestamp: new Date().toISOString()
    });

    return result;
  } catch (error) {
    console.error('SCIW后端调用失败:', error);
    throw error;
  }
}

/**
 * 预算反推预测
 * @param budget 预算（元）
 * @param targetQuantity 目标产量（kg）
 * @param days 时间限制（天）
 * @param additionalParams 其他参数
 */
export async function predictBudgetReverse(
  budget: number,
  targetQuantity: number,
  days?: number,
  additionalParams?: Partial<SCIWPredictionRequest>
): Promise<SCIWPredictionResponse> {
  const request: SCIWPredictionRequest = {
    scenario: 'budget_reverse',
    budget,
    targetQuantity,
    days,
    ...additionalParams,
  };

  return callSCIWBackend(request);
}

/**
 * 品种补全预测
 * @param fruitVarieties 已知品种信息
 * @param targetQuantity 目标产量（kg）
 * @param additionalParams 其他参数
 */
export async function predictVarietyCompletion(
  fruitVarieties: Array<{ variety: string; weight: number }>,
  targetQuantity: number,
  additionalParams?: Partial<SCIWPredictionRequest>
): Promise<SCIWPredictionResponse> {
  const request: SCIWPredictionRequest = {
    scenario: 'variety_completion',
    fruitVarieties,
    targetQuantity,
    ...additionalParams,
  };

  return callSCIWBackend(request);
}

/**
 * 产量反推预测
 * @param budget 预算（元）
 * @param days 时间限制（天）
 * @param additionalParams 其他参数
 */
export async function predictYieldReverse(
  budget: number,
  days: number,
  additionalParams?: Partial<SCIWPredictionRequest>
): Promise<SCIWPredictionResponse> {
  const request: SCIWPredictionRequest = {
    scenario: 'yield_reverse',
    budget,
    days,
    ...additionalParams,
  };

  return callSCIWBackend(request);
}

/**
 * 健康检查 - 验证后端连接
 */
export async function checkSCIWBackendHealth(): Promise<boolean> {
  try {
    const response = await fetch(`${SCIW_API_BASE}/api/health`, {
      method: 'GET',
      timeout: 5000,
    });
    return response.ok;
  } catch (error) {
    console.warn('SCIW后端健康检查失败:', error);
    return false;
  }
}
