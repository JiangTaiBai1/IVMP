/**
 * SCIW算法核心类型定义
 * 基于论文《基于增量加权的概念漂移数据流分类算法》(SCIW)
 * 
 * 对应论文章节：
 * - 2.1节：启发式权重更新策略
 * - 2.2节：基于准确性差异的自适应方法(AMAD)
 * - 2.3节：改进的泊松重采样方法
 * - 2.4节：SCIW算法整体框架
 */

// ==================== 基础类型 ====================

/** 预测结果 */
export interface Prediction {
  /** 预测类别 */
  classLabel: string | number;
  /** 预测置信度 */
  confidence: number;
}

/** 实际标签 */
export type ActualLabel = string | number;

/** 实例类型：包含特征、预测值、实际值 */
export interface Instance {
  /** 实例ID */
  id: string;
  /** 时间戳 */
  timestamp: number;
  /** 特征向量 */
  features: Record<string, number>;
  /** 预测结果 */
  prediction?: Prediction;
  /** 实际标签 */
  actual?: ActualLabel;
  /** 采样权重 */
  sampleWeight: number;
}

// ==================== 基分类器类型 ====================

/**
 * 基分类器接口
 * 对应论文：集成分类器E=(y₁:y₂:...:yₘ)
 */
export interface BaseClassifier {
  /** 分类器唯一标识 */
  id: string;
  /** 当前权重 uᵢ (i=1,2,...,m) */
  weight: number;
  /** 分类器预测 */
  predict(features: Record<string, number>): Prediction;
  /** 增量训练 */
  train(instance: Instance): void;
  /** 重置分类器 */
  reset(): void;
  /** 获取准确率 */
  getAccuracy(): number;
}

// ==================== 反应器类型 ====================

/**
 * 反应器(Reactor)接口
 * 对应论文2.2节：引入独立的"反应器"预测器，不参与最终投票
 */
export interface Reactor extends BaseClassifier {
  /** 反应器初始化状态 */
  isInitialized: boolean;
  /** 执行初始化训练 */
  initialize(instances: Instance[]): void;
}

// ==================== AMAD漂移检测器类型 ====================

/**
 * AMAD配置参数
 * 对应论文2.2节算法1
 */
export interface AMADConfig {
  /** w: 检测窗口大小 (建议10-50) */
  windowSize: number;
  /** θ: 差异率阈值 (建议0.1-0.5) */
  differenceRate: number;
  /** d: 初始化周期 (论文默认200) */
  initPeriod: number;
}

/**
 * AMAD状态
 */
export interface AMADState {
  /** 差异计数器 C */
  counter: number;
  /** 当前时间步 t */
  currentStep: number;
  /** 漂移检测次数 */
  driftCount: number;
  /** 上次检测时间 */
  lastCheckTime: number;
  /** 最近检测到的漂移时间 */
  lastDriftTime?: number;
}

/**
 * AMAD检测结果
 */
export interface AMADResult {
  /** 是否检测到漂移 */
  driftDetected: boolean;
  /** 差异计数器当前值 */
  counter: number;
  /** 阈值 w × θ */
  threshold: number;
  /** 集成准确率 */
  ensembleAccuracy: number;
  /** 反应器准确率 */
  reactorAccuracy: number;
}

// ==================== 权重更新类型 ====================

/**
 * 权重更新配置
 * 对应论文2.1节公式(1)
 */
export interface WeightUpdateConfig {
  /** β: 惩罚因子 (0 < β < 1) */
  penaltyFactor: number;
  /** 权重下限 */
  minWeight?: number;
  /** 权重上限 */
  maxWeight?: number;
}

/**
 * 权重更新结果
 */
export interface WeightUpdateResult {
  /** 更新后的权重 */
  newWeight: number;
  /** 更新类型 */
  updateType: 'penalized' | 'boosted' | 'unchanged';
  /** 局部预测是否正确 */
  localCorrect: boolean;
  /** 全局预测是否正确 */
  globalCorrect: boolean;
}

// ==================== 泊松重采样类型 ====================

/**
 * 泊松重采样配置
 * 对应论文2.3节公式(2-3)
 */
export interface PoissonResamplerConfig {
  /** λ: 泊松分布参数 (论文使用6) */
  lambda: number;
}

// ==================== 滑动窗口类型 ====================

/**
 * 滑动窗口条目
 */
export interface SlidingWindowEntry {
  /** 集成预测是否正确 */
  ensembleCorrect: boolean;
  /** 反应器预测是否正确 */
  reactorCorrect: boolean;
  /** 时间戳 */
  timestamp: number;
}

// ==================== 在线学习器类型 ====================

/**
 * 在线学习器配置
 */
export interface OnlineLearnerConfig {
  /** 最大分类器数量 K (论文默认10) */
  maxClassifiers: number;
  /** 初始分类器数量 */
  initialClassifiers?: number;
  /** AMAD检测器配置 */
  amadConfig: AMADConfig;
  /** 权重更新配置 */
  weightUpdateConfig: WeightUpdateConfig;
  /** 泊松重采样配置 */
  poissonConfig: PoissonResamplerConfig;
  /** 类别列表 */
  classes: (string | number)[];
}

/**
 * 在线学习器状态
 */
export interface OnlineLearnerState {
  /** 分类器池 */
  classifiers: BaseClassifier[];
  /** 反应器 */
  reactor: Reactor | null;
  /** 滑动窗口 */
  slidingWindow: SlidingWindowEntry[];
  /** AMAD状态 */
  amadState: AMADState;
  /** 总处理实例数 */
  totalInstances: number;
  /** 正确预测数 */
  correctPredictions: number;
}

/**
 * 在线学习结果
 */
export interface OnlineLearnResult {
  /** 集成预测结果 */
  prediction: Prediction;
  /** 是否发生漂移 */
  driftDetected: boolean;
  /** 当前权重分布 */
  weights: Record<string, number>;
  /** AMAD检测结果详情 */
  amadResult?: AMADResult;
}

// ==================== 准确率统计类型 ====================

/**
 * 准确率统计
 */
export interface AccuracyStats {
  /** 当前准确率 */
  currentAccuracy: number;
  /** 累积准确率 */
  cumulativeAccuracy: number;
  /** 漂移检测次数 */
  driftCount: number;
  /** 总预测数 */
  totalPredictions: number;
  /** 正确预测数 */
  correctPredictions: number;
  /** 分类器数量 */
  classifierCount: number;
  /** 权重分布 */
  weightDistribution: Record<string, number>;
}

// ==================== 事件类型 ====================

/**
 * SCIW事件类型
 */
export type SCIWEventType = 
  | 'drift_detected'
  | 'classifier_added'
  | 'classifier_removed'
  | 'weight_updated'
  | 'reactor_initialized';

/**
 * SCIW事件
 */
export interface SCIWEvent {
  /** 事件类型 */
  type: SCIWEventType;
  /** 事件时间戳 */
  timestamp: number;
  /** 事件详情 */
  data: Record<string, any>;
}

// ==================== 工厂函数类型 ====================

/**
 * 基分类器工厂函数类型
 */
export type ClassifierFactory = () => BaseClassifier;

/**
 * 反应器工厂函数类型
 */
export type ReactorFactory = () => Reactor;

// ==================== 工具类型 ====================

/**
 * 转换为类别预测的函数
 */
export type ClassPredictionFunction = (
  features: Record<string, number>
) => Promise<Prediction>;

/**
 * 预测器接口，用于包装现有预测模型
 */
export interface PredictorWrapper {
  /** 预测函数 */
  predict: ClassPredictionFunction;
  /** 训练函数 */
  train?: (instances: Instance[]) => void;
  /** 获取准确率 */
  getAccuracy?: () => number;
}
