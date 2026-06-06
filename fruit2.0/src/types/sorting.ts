/**
 * 分果模块类型定义（纯类型声明，无运行时代码）
 * 与 types/harvesting.ts 中的类型保持一致
 */

// 从 harvesting.ts 重新导出已有类型
export type { SortingTask, SortingTaskStatus, GradeConfig, SortingResult, Employee, QualityReview, SortingTaskFullDetail } from '@/types/harvesting';

/** 通用 API 响应 */
export interface ApiResponse<T = any> {
  code: number;
  msg: string;
  data: T;
}

/** 分果任务查询参数 */
export interface SortingTaskQueryParams {
  taskId?: string;
  sortStatus?: string;
  assignUserId?: string;
  fruitType?: string;
  batchNo?: string;
  pageNum?: number;
  pageSize?: number;
}

/** 分果统计 */
export interface SortingStatistics {
  totalTasks: number;
  completedTasks: number;
  inProgressTasks: number;
  pendingTasks: number;
  totalWeight: number;
  totalBadWeight: number;
  avgBadRate: number;
}

/** 分果员效率 */
export interface SorterEfficiency {
  userId: string;
  userName: string;
  completedTasks: number;
  totalWeight: number;
  avgBadRate: number;
  efficiency: number;
}

/** 实时重量监测 */
export interface RealTimeWeightData {
  taskId: string;
  currentWeight: number;
  targetWeight: number;
  progress: number;
  timestamp: string;
}

/** 异常数据 */
export interface ExceptionData {
  exceptionId: string;
  taskId: string;
  exceptionType: string;
  description: string;
  status: string;
  reportTime: string;
}

/** 趋势预测 */
export interface TrendPredictionData {
  dates: string[];
  predictedWeights: number[];
  actualWeights: number[];
  confidence: number[];
}

/** 分果进度 */
export interface SortingProgressData {
  taskId: string;
  totalWeight: number;
  completedWeight: number;
  progress: number;
  estimatedCompletion: string;
}