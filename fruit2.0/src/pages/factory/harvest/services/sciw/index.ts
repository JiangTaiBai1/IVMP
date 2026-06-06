/**
 * SCIW算法核心模块
 * 基于论文《基于增量加权的概念漂移数据流分类算法》
 * 
 * @module SCIW
 */

// 类型导出
export * from './type';

// 核心组件
export { SlidingWindow } from './utils/SlidingWindow';
export { AMADDriftDetector } from './core/AMADDriftDetector';
export { HeuristicWeightUpdater, WeightUpdateStrategy } from './core/HeuristicWeightUpdater';
export { PoissonResampler } from './core/PoissonResampler';
export { SimpleClassifier, createClassifierFactory } from './ensemble/BaseClassifier';
export { SimpleReactor, createReactorFactory } from './ensemble/Reactor';
export { OnlineLearner, createOnlineLearnerFactory } from './OnlineLearner';

import { OnlineLearner } from './OnlineLearner';

/**
 * 默认配置
 * 基于论文参数敏感性分析结果
 */
export const DEFAULT_CONFIG = {
  /** AMAD配置 */
  amad: {
    /** w: 检测窗口大小 */
    windowSize: 10,
    /** θ: 差异率阈值 */
    differenceRate: 0.2,
    /** d: 初始化周期 */
    initPeriod: 200,
  },
  /** 权重更新配置 */
  weightUpdate: {
    /** β: 惩罚因子 */
    penaltyFactor: 0.5,
    /** 权重下限 */
    minWeight: 0.01,
    /** 权重上限 */
    maxWeight: 100,
  },
  /** 泊松重采样配置 */
  poisson: {
    /** λ: 泊松分布参数 */
    lambda: 6,
  },
  /** 在线学习器配置 */
  learner: {
    /** K: 最大分类器数量 */
    maxClassifiers: 10,
    /** 初始分类器数量 */
    initialClassifiers: 1,
  },
};

/**
 * 快速创建SCIW在线学习器
 * 使用默认配置
 */
export function createSCIWLearner(classes: (string | number)[]): OnlineLearner {
  return new OnlineLearner({
    maxClassifiers: DEFAULT_CONFIG.learner.maxClassifiers,
    initialClassifiers: DEFAULT_CONFIG.learner.initialClassifiers,
    amadConfig: DEFAULT_CONFIG.amad,
    weightUpdateConfig: DEFAULT_CONFIG.weightUpdate,
    poissonConfig: DEFAULT_CONFIG.poisson,
    classes,
  });
}

/**
 * SCIW算法版本信息
 */
export const SCIW_VERSION = '1.0.0';

/**
 * 论文引用信息
 */
export const PAPER_INFO = {
  title: '基于增量加权的概念漂移数据流分类算法',
  acronym: 'SCIW',
  authors: '吴勇华, 梅颖, 卢诚波',
  journal: '上海交通大学学报',
  year: 2026,
  volume: 60,
  issue: 1,
  pages: '112-123',
};
