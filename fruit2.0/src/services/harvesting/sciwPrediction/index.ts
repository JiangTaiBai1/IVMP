// SCIW预测服务入口

export {
  callSCIWBackend,
  predictBudgetReverse,
  predictVarietyCompletion,
  predictYieldReverse,
  checkSCIWBackendHealth,
} from './api';

export {
  getCachedResult,
  cacheResult,
  clearCache,
  getCacheStats,
  getCacheHistory,
} from './cache';

export type {
  SCIWPredictionRequest,
  SCIWPredictionResponse,
  SCIWBudgetReverseRequest,
  SCIWVarietyCompletionRequest,
  SCIWYieldReverseRequest,
} from './types';
