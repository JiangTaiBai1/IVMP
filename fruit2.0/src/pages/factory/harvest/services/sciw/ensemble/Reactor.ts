/**
 * 反应器(Reactor)实现
 * 基于论文2.2节的"反应器"概念
 * 
 * 核心原理：
 * - 反应器是独立于集成模型的在线分类器
 * - 不参与最终投票
 * - 用于检测概念漂移
 * - 当检测到漂移时，将反应器添加到集成中
 * 
 * 对应论文：
 * - 2.2节：基于准确性差异的自适应方法
 * - 引入独立的"反应器"预测器
 */

import { Reactor, Instance, Prediction } from '../type';
import { SlidingWindow } from '../utils/SlidingWindow';

/**
 * 反应器实现
 * 使用滑动窗口进行增量训练
 */
export class SimpleReactor implements Reactor {
  id: string;
  weight: number;
  isInitialized: boolean;

  private trainingWindow: SlidingWindow;
  private maxWindowSize: number;
  private classFrequencies: Record<string, number> = {};
  private featureStats: Record<string, { sum: number; count: number }> = {};
  private classes: string[] = [];
  private recentInstances: Instance[] = [];

  constructor(id: string = 'reactor', maxWindowSize: number = 200) {
    this.id = id;
    this.weight = 1;
    this.isInitialized = false;
    this.maxWindowSize = maxWindowSize;
    this.trainingWindow = new SlidingWindow(maxWindowSize);
  }

  /**
   * 预测
   * 使用简单统计方法进行预测
   */
  predict(features: Record<string, number>): Prediction {
    if (!this.isInitialized || this.classes.length === 0) {
      return {
        classLabel: 'initializing',
        confidence: 0,
      };
    }

    // 基于特征相似度进行预测
    let bestClass = this.classes[0];
    let maxScore = 0;

    for (const cls of this.classes) {
      const freqScore = this.classFrequencies[cls] || 0;
      
      // 特征匹配得分
      let featureScore = 0;
      let featureCount = 0;
      
      for (const [key, value] of Object.entries(features)) {
        if (this.featureStats[key]) {
          const mean = this.featureStats[key].sum / this.featureStats[key].count;
          const dist = Math.abs(value - mean);
          featureScore += Math.max(0, 1 - dist / Math.abs(mean || 1));
          featureCount++;
        }
      }

      if (featureCount > 0) {
        featureScore /= featureCount;
      }

      const combinedScore = freqScore * 0.3 + featureScore * 0.7;
      
      if (combinedScore > maxScore) {
        maxScore = combinedScore;
        bestClass = cls;
      }
    }

    const totalFreq = Object.values(this.classFrequencies).reduce((a, b) => a + b, 0);
    const confidence = totalFreq > 0 
      ? Math.min(1, this.classFrequencies[bestClass] / totalFreq + maxScore * 0.5)
      : 0.5;

    return {
      classLabel: bestClass,
      confidence,
    };
  }

  /**
   * 增量训练
   */
  train(instance: Instance): void {
    if (!this.isInitialized) {
      // 初始化前只保存实例到训练窗口
      this.recentInstances.push(instance);
      if (this.recentInstances.length > this.maxWindowSize) {
        this.recentInstances.shift();
      }
      return;
    }

    this.updateStats(instance);
  }

  /**
   * 初始化反应器
   * 使用训练窗口中的实例进行初始化
   */
  initialize(instances: Instance[]): void {
    if (instances.length === 0) {
      this.isInitialized = false;
      return;
    }

    // 清空之前的统计
    this.classFrequencies = {};
    this.featureStats = {};
    this.classes = [];

    // 使用所有实例进行初始化训练
    for (const instance of instances) {
      this.updateStats(instance);
    }

    this.isInitialized = true;
  }

  /**
   * 更新统计信息
   */
  private updateStats(instance: Instance): void {
    const label = String(instance.actual ?? 'unknown');
    
    if (!this.classes.includes(label)) {
      this.classes.push(label);
    }
    
    this.classFrequencies[label] = (this.classFrequencies[label] || 0) + instance.sampleWeight;

    // 更新特征统计
    for (const [key, value] of Object.entries(instance.features)) {
      if (!this.featureStats[key]) {
        this.featureStats[key] = { sum: 0, count: 0 };
      }
      this.featureStats[key].sum += value * instance.sampleWeight;
      this.featureStats[key].count += instance.sampleWeight;
    }
  }

  /**
   * 获取准确率
   */
  getAccuracy(): number {
    if (this.recentInstances.length === 0) return 0;
    
    let correct = 0;
    for (const instance of this.recentInstances) {
      if (instance.actual !== undefined) {
        const pred = this.predict(instance.features);
        if (String(pred.classLabel) === String(instance.actual)) {
          correct++;
        }
      }
    }
    return correct / this.recentInstances.length;
  }

  /**
   * 重置反应器
   */
  reset(): void {
    this.classFrequencies = {};
    this.featureStats = {};
    this.classes = [];
    this.recentInstances = [];
    this.isInitialized = false;
    this.trainingWindow.clear();
  }

  /**
   * 获取最近的训练实例
   */
  getRecentInstances(): Instance[] {
    return [...this.recentInstances];
  }

  /**
   * 获取类别列表
   */
  getClasses(): string[] {
    return [...this.classes];
  }
}

/**
 * 创建反应器工厂
 */
export function createReactorFactory(maxWindowSize: number = 200) {
  let counter = 0;
  
  return (): SimpleReactor => {
    counter++;
    return new SimpleReactor(`reactor_${counter}`, maxWindowSize);
  };
}
