// SCIW预测类型定义

export interface SCIWPredictionRequest {
  // 场景类型
  scenario: 'budget_reverse' | 'variety_completion' | 'yield_reverse';
  
  // 基础参数
  budget?: number; // 预算（元）
  targetQuantity?: number; // 目标产量（kg）
  days?: number; // 时间限制（天）
  badFruitRate?: number; // 坏果率（%）
  
  // 环境参数
  weatherIndex?: 0 | 1 | 2 | 3; // 0: 极端, 1: 恶劣, 2: 正常, 3: 优秀
  terrainComplexity?: number; // 地形复杂度 (0-1)
  fruitRipeness?: number; // 成熟度 (0-100)
  
  // 成本参数
  laborUnitPrice?: number; // 劳动力单价（元/天）
  energyUnitPrice?: number; // 能源单价（元/升）
  lossRate?: number; // 损耗率（%）
  fixedCost?: number; // 固定成本（元）
  
  // 品种参数
  fruitVarieties?: Array<{
    variety: string;
    weight?: number; // 已知重量（kg）
    ratio?: number; // 占比（%）
  }>;
  
  // 历史数据
  historicalData?: Array<{
    date: string;
    actualWeight: number;
    usedWorkers: number;
    actualCost: number;
    varieties?: Record<string, number>;
  }>;
  
  // 资源约束
  resourceConstraints?: {
    maxWorkers?: number;
    maxBudget?: number;
    maxDays?: number;
  };
}

export interface SCIWPredictionResponse {
  // 场景类型
  scenario: string;
  
  // 资源配置
  resources: {
    workers: number;
    drones: number;
    trucks: number;
    boxes: number;
    packers: number;
    shippers: number;
  };
  
  // 时间和产量
  time: {
    days: number;
    dailyRequiredQuantity: number;
  };
  
  // 产量信息
  production: {
    targetQuantity: number;
    requiredHarvestQuantity: number;
    badFruitRate: number;
  };
  
  // 成本信息
  cost: {
    totalCost: number;
    laborCost: number;
    energyCost: number;
    lossCost: number;
    fixedCost: number;
    remainingBudget: number;
  };
  
  // 品种信息
  varieties?: Array<{
    variety: string;
    weight: number;
    ratio: number;
    confidence: number; // 置信度 (0-1)
  }>;
  
  // SCIW算法参数
  sciwParams: {
    efficiency: number; // η 效率（kg/人/天）
    costFactor: number; // ζ 成本因子（元/kg）
    ensembleSize: number; // 集成器大小
    driftDetected: boolean; // 是否检测到概念漂移
  };
  
  // 置信区间
  confidence?: {
    lower: number;
    upper: number;
    level: number; // 置信水平 (0-1)
  };
  
  // 警告信息
  warnings?: string[];
  
  // 元数据
  metadata?: {
    executionTime: number; // 执行时间（ms）
    modelVersion: string;
    timestamp: string;
  };
}

export interface SCIWBudgetReverseRequest extends SCIWPredictionRequest {
  scenario: 'budget_reverse';
  budget: number; // 必需
  targetQuantity: number; // 必需
  days?: number;
}

export interface SCIWVarietyCompletionRequest extends SCIWPredictionRequest {
  scenario: 'variety_completion';
  fruitVarieties: Array<{
    variety: string;
    weight: number; // 已知重量
  }>;
  targetQuantity: number; // 必需
}

export interface SCIWYieldReverseRequest extends SCIWPredictionRequest {
  scenario: 'yield_reverse';
  budget: number; // 必需
  days: number; // 必需
}
