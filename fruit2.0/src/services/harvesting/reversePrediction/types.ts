// 逆向预测参数类型
export interface DayWeatherInput {
  date: string;
  weatherIndex: number;
  weather: string;
  temperature: number;
  humidity: number;
  conditionText: string;
}

export interface ReversePredictionParams {
  // 预算金额（元）
  budget: number;
  // 目标产量（斤）
  targetQuantity: number;
  // 时间限制（天数）
  days: number;
  // 开始日期
  startDate?: string;
  // 坏果率（%）
  badFruitRate: number;
  // 气象预测（兼容旧字段）
  weather?: 'sunny' | 'cloudy' | 'rainy';
  // 天气预报数据（新字段，支持多天）
  weatherData?: DayWeatherInput[];
  // 大果重量（斤）
  largeFruit?: number;
  // 中果重量（斤）
  mediumFruit?: number;
  // 小果重量（斤）
  smallFruit?: number;
  // 薪资配置（可选）
  salaryConfigs?: Array<{
    id: string;
    position: string;
    baseSalary: number;
    performanceBonus: number;
    overtimeRate: number;
    pieceRate: number;
    status: string;
  }>;
  // 资源配额（可选）
  resourceQuota?: {
    unitWeights: {
      large: number;
      mid: number;
      small: number;
    };
    efficiency: {
      picking: number;
    };
  };
  // 环境因子（可选）
  envFactors?: {
    terrain: Array<{
      key: string;
      label: string;
      coefficient: number;
    }>;
    weather: Array<{
      key: string;
      label: string;
      coefficient: number;
    }>;
  };
  // 环境特征（影响η效率）
  environmentalFeatures?: {
    weatherIndex: 0 | 1 | 2 | 3; // 0: 极端, 1: 恶劣, 2: 正常, 3: 优秀
    fruitRipeness: number; // 成熟度 (0-100)
  };
  // 成本特征（影响ζ成本）
  costFeatures?: {
    laborUnitPrice: number; // 实时劳动力单价（元/天）
    energyUnitPrice: number; // 能源单价（元/升）
    lossRate: number; // 损耗率（%）
  };
  // 相关性特征（影响品种预测）
  correlationFeatures?: {
    month: number; // 月份 (1-12)
    plotHistoricalRecords?: Array<{
      year: number;
      varietyRatios: Array<{
        variety: string;
        ratio: number;
      }>;
    }>;
  };
  // 水果品种信息
  fruitVarieties?: Array<{
    variety: string;
    weight: number; // 已知重量（斤）
    ratio?: number; // 占比（可选）
  }>;
  // 场景类型
  scenario: 'targetYield' | 'fixedBudget' | 'varietyCorrelation';
}

// 果子数量预测结果
export interface FruitQuantityResult {
  total: number;
  large: number;
  mid: number;
  small: number;
  largeWeight?: number; // 大果重量（斤）
  midWeight?: number; // 中果重量（斤）
  smallWeight?: number; // 小果重量（斤）
  weight: string;
}

// 水果品种预测结果
export interface FruitVarietyResult {
  variety: string;
  weight: number;
  ratio: number;
}

// 逆向预测结果类型
export interface ReversePredictionResult {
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
    dailyRequiredQuantity: string;
  };
  // 产量信息
  production: {
    targetQuantity: number;
    requiredHarvestQuantity: string;
    badFruitRate: number;
  };
  // 环境信息
  environment: {
    weather: string;
  };
  // 成本信息
  cost: {
    workerCostPerDay: number;
    workerCostType: string;
    packerCostPerDay: number;
    packerCostType: string;
    droneCostPerDay: number;
    totalCost: string;
    remainingBudget: string;
    costBreakdown?: {
      laborCost: string;
      energyCost: string;
      lossCost: string;
      fixedCost: string;
    };
  };
  // 果子数量
  fruitQuantity: FruitQuantityResult;
  // 水果品种信息
  fruitVarieties?: FruitVarietyResult[];
  // 薪资配置
  salaryConfigs: {
    pickerConfig: {
      id: string;
      position: string;
    } | null;
    packerConfig: {
      id: string;
      position: string;
    } | null;
  };
  // 重量信息
  weight: string;
  // SCIW算法参数
  sciwParams?: {
    efficiency: number; // η 效率（斤/人/小时）
    costFactor: number; // ζ 成本因子（元/斤）
  };
  // 场景特定结果
  scenarioResult?: {
    optimalWeight?: number; // 场景2：最优重量
    varietyBreakdown?: FruitVarietyResult[]; // 场景3：品种 breakdown
    workerAlert?: boolean; // 场景1：工人数量警报
    maxWorkers?: number; // 场景1：最大可用工人数量
  };
}

// 监控数据类型
export interface PredictionMonitorData {
  params: ReversePredictionParams;
  result: ReversePredictionResult | null;
  executionTime: number;
  success: boolean;
  error?: string;
  timestamp?: number;
}

// 验证结果类型
export interface ValidationResult {
  isValid: boolean;
  error?: string;
}
