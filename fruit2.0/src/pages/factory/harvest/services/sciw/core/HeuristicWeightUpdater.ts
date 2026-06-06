/**
 * 启发式权重更新器
 * 基于论文2.1节的公式(1)实现
 * 
 * 核心原理：
 * 根据基分类器预测与集成预测的一致性，动态调整权重
 * - 基分类器错误 且 集成正确 → 权重 × β (惩罚)
 * - 基分类器正确 且 集成错误 → 权重 × (1+β) (提升)
 * - 都错误 或 都正确 → 权重不变
 * 
 * 对应论文：
 * - 2.1节：启发式的权重更新策略
 * - 公式(1)：权重更新规则
 */

import { WeightUpdateConfig, WeightUpdateResult } from '../type';

/**
 * 启发式权重更新策略枚举
 */
export enum WeightUpdateStrategy {
  /** 惩罚：基分类器错误，集成正确 */
  PENALIZED = 'penalized',
  /** 提升：基分类器正确，集成错误 */
  BOOSTED = 'boosted',
  /** 不变：预测一致 */
  UNCHANGED = 'unchanged',
}

export class HeuristicWeightUpdater {
  private config: WeightUpdateConfig;

  constructor(config: WeightUpdateConfig) {
    // 验证惩罚因子 (0 < β < 1)
    if (config.penaltyFactor <= 0 || config.penaltyFactor >= 1) {
      throw new Error('惩罚因子 β 必须满足 0 < β < 1');
    }

    this.config = {
      penaltyFactor: config.penaltyFactor,
      minWeight: config.minWeight ?? 0.01,  // 默认权重下限
      maxWeight: config.maxWeight ?? 100,   // 默认权重上限
    };
  }

  /**
   * 更新基分类器权重
   * 对应论文公式(1)
   * 
   * @param currentWeight 当前权重 uᵢ
   * @param localCorrect 基分类器局部预测是否正确 (yₜⁱ = yₜ)
   * @param globalCorrect 集成全局预测是否正确 (G = yₜ)
   * @returns 权重更新结果
   */
  update(
    currentWeight: number,
    localCorrect: boolean,
    globalCorrect: boolean
  ): WeightUpdateResult {
    let newWeight: number;
    let updateType: WeightUpdateResult['updateType'];

    // 论文公式(1)：
    // uᵢ = uᵢ × β,                    if yₜⁱ ≠ yₜ and G = yₜ (惩罚)
    // uᵢ = uᵢ × (1+β),               if yₜⁱ = yₜ and G ≠ yₜ (提升)
    // uᵢ = uᵢ,                        if yₜⁱ ≠ yₜ and G ≠ yₜ (不变)
    // uᵢ = uᵢ,                        if yₜⁱ = yₜ and G = yₜ (不变)

    if (!localCorrect && globalCorrect) {
      // 情况1：基分类器错误，集成正确 → 惩罚
      newWeight = currentWeight * this.config.penaltyFactor;
      updateType = 'penalized';
    } else if (localCorrect && !globalCorrect) {
      // 情况2：基分类器正确，集成错误 → 提升
      newWeight = currentWeight * (1 + this.config.penaltyFactor);
      updateType = 'boosted';
    } else {
      // 情况3&4：预测一致 → 权重不变
      newWeight = currentWeight;
      updateType = 'unchanged';
    }

    // 应用权重边界约束
    newWeight = Math.max(this.config.minWeight!, Math.min(this.config.maxWeight!, newWeight));

    return {
      newWeight,
      updateType,
      localCorrect,
      globalCorrect,
    };
  }

  /**
   * 批量更新多个分类器权重
   * 
   * @param weights 当前权重映射 {classifierId: weight}
   * @param localCorrects 各分类器局部预测正确性
   * @param globalCorrect 集成全局预测正确性
   * @returns 更新后的权重映射
   */
  updateBatch(
    weights: Record<string, number>,
    localCorrects: Record<string, boolean>,
    globalCorrect: boolean
  ): Record<string, WeightUpdateResult> {
    const results: Record<string, WeightUpdateResult> = {};

    for (const [classifierId, weight] of Object.entries(weights)) {
      const localCorrect = localCorrects[classifierId] ?? false;
      results[classifierId] = this.update(weight, localCorrect, globalCorrect);
    }

    return results;
  }

  /**
   * 获取惩罚因子
   */
  getPenaltyFactor(): number {
    return this.config.penaltyFactor;
  }

  /**
   * 获取配置
   */
  getConfig(): WeightUpdateConfig {
    return { ...this.config };
  }

  /**
   * 更新配置
   */
  updateConfig(newConfig: Partial<WeightUpdateConfig>): void {
    if (newConfig.penaltyFactor !== undefined) {
      if (newConfig.penaltyFactor <= 0 || newConfig.penaltyFactor >= 1) {
        throw new Error('惩罚因子 β 必须满足 0 < β < 1');
      }
    }
    this.config = { ...this.config, ...newConfig };
  }

  /**
   * 归一化权重
   * 将权重归一化到和为1
   * 
   * @param weights 原始权重映射
   * @returns 归一化后的权重映射
   */
  normalize(weights: Record<string, number>): Record<string, number> {
    const total = Object.values(weights).reduce((sum, w) => sum + w, 0);
    if (total === 0) return weights;

    const normalized: Record<string, number> = {};
    for (const [id, weight] of Object.entries(weights)) {
      normalized[id] = weight / total;
    }
    return normalized;
  }

  /**
   * 计算权重衰减
   * 用于历史权重的渐进衰减
   * 
   * @param weight 当前权重
   * @param decayFactor 衰减因子 (0 < decayFactor < 1)
   * @returns 衰减后的权重
   */
  decay(weight: number, decayFactor: number = 0.99): number {
    return weight * decayFactor;
  }
}
