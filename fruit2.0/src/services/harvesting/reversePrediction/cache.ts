// 缓存模块
import { ReversePredictionParams, ReversePredictionResult } from './types';

// 缓存数据类型
interface CacheItem {
  params: ReversePredictionParams;
  result: ReversePredictionResult;
  timestamp: number;
}

// 缓存存储
const cache: CacheItem[] = [];
// 最大缓存项数量
const MAX_CACHE_SIZE = 100;
// 缓存过期时间（毫秒）
const CACHE_EXPIRY_TIME = 24 * 60 * 60 * 1000; // 24小时

/**
 * 生成缓存键
 * @param params 逆向预测参数
 * @returns 缓存键
 */
function generateCacheKey(params: ReversePredictionParams): string {
  return JSON.stringify({
    budget: params.budget,
    targetQuantity: params.targetQuantity,
    days: params.days,
    badFruitRate: params.badFruitRate,
    terrain: params.terrain,
    weather: params.weather
  });
}

/**
 * 检查缓存是否过期
 * @param timestamp 缓存时间戳
 * @returns 是否过期
 */
function isCacheExpired(timestamp: number): boolean {
  return Date.now() - timestamp > CACHE_EXPIRY_TIME;
}

/**
 * 缓存预测结果
 * @param params 逆向预测参数
 * @param result 预测结果
 */
export function cacheResult(params: ReversePredictionParams, result: ReversePredictionResult): void {
  // 生成缓存键
  const key = generateCacheKey(params);

  // 查找是否已存在缓存
  const existingIndex = cache.findIndex(item => generateCacheKey(item.params) === key);

  // 如果已存在，更新缓存
  if (existingIndex !== -1) {
    cache[existingIndex] = {
      params,
      result,
      timestamp: Date.now()
    };
  } else {
    // 否则，添加新缓存
    cache.push({
      params,
      result,
      timestamp: Date.now()
    });

    // 限制缓存大小
    if (cache.length > MAX_CACHE_SIZE) {
      cache.shift();
    }
  }

  // 清理过期缓存
  cleanupExpiredCache();
}

/**
 * 获取缓存的预测结果
 * @param params 逆向预测参数
 * @returns 预测结果或null
 */
export function getCachedResult(params: ReversePredictionParams): ReversePredictionResult | null {
  // 生成缓存键
  const key = generateCacheKey(params);

  // 查找缓存
  const cachedItem = cache.find(item => generateCacheKey(item.params) === key);

  // 检查缓存是否存在且未过期
  if (cachedItem && !isCacheExpired(cachedItem.timestamp)) {
    return cachedItem.result;
  }

  return null;
}

/**
 * 清理过期缓存
 */
function cleanupExpiredCache(): void {
  const now = Date.now();
  const validCache = cache.filter(item => now - item.timestamp <= CACHE_EXPIRY_TIME);
  
  // 清空缓存并重新填充有效项
  cache.length = 0;
  cache.push(...validCache);
}

/**
 * 清除所有缓存
 */
export function clearCache(): void {
  cache.length = 0;
}

/**
 * 获取缓存统计信息
 * @returns 缓存统计信息
 */
export function getCacheStats() {
  cleanupExpiredCache();
  
  return {
    totalCacheItems: cache.length,
    maxCacheSize: MAX_CACHE_SIZE,
    cacheExpiryTime: CACHE_EXPIRY_TIME / (60 * 60 * 1000) + ' hours'
  };
}

/**
 * 获取缓存历史
 * @returns 缓存历史
 */
export function getHistory() {
  cleanupExpiredCache();
  
  return cache.map(item => ({
    timestamp: item.timestamp,
    targetQuantity: item.params.targetQuantity,
    budget: item.params.budget,
    days: item.params.days,
    totalCost: item.result.cost.totalCost
  }));
}
