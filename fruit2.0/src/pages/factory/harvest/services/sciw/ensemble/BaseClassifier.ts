/**
 * 基分类器实现
 * 基于论文2.4节的集成学习框架
 * 
 * 核心原理：
 * - 基分类器是集成学习的基本单元
 * - 每个基分类器有独立的权重
 * - 支持增量训练
 * - 参与加权多数投票
 * 
 * 对应论文：
 * - 2.4节：SCIW算法整体框架
 * - 公式(4)：加权多数投票
 */

import { BaseClassifier, Instance, Prediction } from '../type';

/**
 * 简单基分类器实现
 * 使用滑动窗口进行增量训练
 */
export class SimpleClassifier implements BaseClassifier {
  id: string;
  weight: number;
  private instances: Instance[];
  private maxInstances: number;

  constructor(maxInstances: number = 1000) {
    this.id = `classifier_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    this.weight = 1.0;
    this.instances = [];
    this.maxInstances = maxInstances;
  }

  /**
   * 预测
   * 简单实现：基于历史实例的加权平均
   */
  predict(features: Record<string, number>): Prediction {
    if (this.instances.length === 0) {
      return { classLabel: 'unknown', confidence: 0.5 };
    }

    // 简单的基于最近实例的预测
    const recentInstances = this.instances.slice(-10);
    const featureKeys = Object.keys(features);
    
    if (featureKeys.length === 0) {
      return { classLabel: 'unknown', confidence: 0.5 };
    }

    // 计算特征的加权平均值
    const weightedSums: Record<string, number> = {};
    let totalWeight = 0;

    recentInstances.forEach(instance => {
      const weight = instance.sampleWeight;
      totalWeight += weight;
      
      Object.keys(instance.features).forEach(key => {
        if (!weightedSums[key]) {
          weightedSums[key] = 0;
        }
        weightedSums[key] += instance.features[key] * weight;
      });
    });

    // 计算平均特征值
    const avgFeatures: Record<string, number> = {};
    Object.keys(weightedSums).forEach(key => {
      avgFeatures[key] = weightedSums[key] / totalWeight;
    });

    // 基于平均特征值生成预测
    const predictedValue = Object.values(avgFeatures).reduce((sum, val) => sum + val, 0) / Object.values(avgFeatures).length;
    const classLabel = predictedValue > 0.6 ? 'high' : predictedValue > 0.3 ? 'medium' : 'low';
    const confidence = Math.abs(predictedValue - 0.5) * 2;

    return {
      classLabel,
      confidence: Math.min(1, Math.max(0, confidence))
    };
  }

  /**
   * 增量训练
   */
  train(instance: Instance): void {
    this.instances.push(instance);
    
    // 保持滑动窗口大小
    if (this.instances.length > this.maxInstances) {
      this.instances.shift();
    }
  }

  /**
   * 重置分类器
   */
  reset(): void {
    this.instances = [];
    this.weight = 1.0;
  }

  /**
   * 获取准确率
   */
  getAccuracy(): number {
    if (this.instances.length === 0) {
      return 0.5;
    }

    const correctInstances = this.instances.filter(instance => {
      if (!instance.prediction || instance.actual === undefined) {
        return false;
      }
      return String(instance.prediction.classLabel) === String(instance.actual);
    });

    return correctInstances.length / this.instances.length;
  }

  /**
   * 获取训练实例数量
   */
  getInstanceCount(): number {
    return this.instances.length;
  }

  /**
   * 获取最近的训练实例
   */
  getRecentInstances(count: number = 10): Instance[] {
    return this.instances.slice(-count);
  }
}

/**
 * 创建分类器工厂
 */
export function createClassifierFactory(maxInstances: number = 1000) {
  return (): BaseClassifier => {
    return new SimpleClassifier(maxInstances);
  };
}