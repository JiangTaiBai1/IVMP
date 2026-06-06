// SCIW预测缓存管理

import { SCIWPredictionRequest, SCIWPredictionResponse } from './types';

interface CacheEntry {
  request: SCIWPredictionRequest;
  response: SCIWPredictionResponse;
  timestamp: number;
}

// 缓存存储
const cache = new Map<string, CacheEntry>();

// 缓存过期时间（30分钟）
const CACHE_TTL = 30 * 60 * 1000;

// 最大缓存条数
const MAX_CACHE_SIZE = 100;

/**
 * 生成缓存键
 */
function generateCacheKey(request: SCIWPredictionRequest): string {
  return JSON.stringify({
    scenario: request.scenario,
    budget: request.budget,
    targetQuantity: request.targetQuantity,
    days: request.days,
    weatherIndex: request.weatherIndex,
    terrainComplexity: request.terrainComplexity,
    fruitVarieties: request.fruitVarieties,
  });
}

/**
 * 获取缓存结果
 */
export function getCachedResult(request: SCIWPredictionRequest): SCIWPredictionResponse | null {
  const key = generateCacheKey(request);
  const entry = cache.get(key);

  if (!entry) {
    return null;
  }

  // 检查是否过期
  if (Date.now() - entry.timestamp > CACHE_TTL) {
    cache.delete(key);
    return null;
  }

  console.log('使用缓存的SCIW预测结果');
  return entry.response;
}

/**
 * 缓存结果
 */
export function cacheResult(
  request: SCIWPredictionRequest,
  response: SCIWPredictionResponse
): void {
  const key = generateCacheKey(request);

  // 如果缓存已满，删除最旧的条目
  if (cache.size >= MAX_CACHE_SIZE) {
    const firstKey = cache.keys().next().value;
    if (firstKey) {
      cache.delete(firstKey);
    }
  }

  cache.set(key, {
    request,
    response,
    timestamp: Date.now(),
  });

  console.log(`SCIW预测结果已缓存 (缓存大小: ${cache.size})`);
}

/**
 * 清除所有缓存
 */
export function clearCache(): void {
  cache.clear();
  console.log('SCIW预测缓存已清除');
}

/**
 * 获取缓存统计信息
 */
export function getCacheStats() {
  return {
    size: cache.size,
    maxSize: MAX_CACHE_SIZE,
    ttl: CACHE_TTL,
  };
}

/**
 * 获取缓存历史
 */
export function getCacheHistory(): Array<{
  request: SCIWPredictionRequest;
  response: SCIWPredictionResponse;
  timestamp: number;
}> {
  return Array.from(cache.values());
}
