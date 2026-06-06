/**
 * 泊松重采样器
 * 基于论文2.3节的公式(2-3)实现
 * 
 * 核心原理：
 * - 对于集成预测错误的实例，使用泊松(6)分布分配采样权重
 * - 对于集成预测正确的实例，采样权重为1
 * - 这样可以增加对误分类实例的关注，提升模型对困难样本的学习能力
 * 
 * 对应论文：
 * - 2.3节：改进的重采样方法
 * - 公式(2)：实例权重计算
 * - 公式(3)：泊松分布概率质量函数
 */

import { PoissonResamplerConfig } from '../type';

/**
 * 泊松重采样器
 * 实现基于泊松分布的实例采样权重计算
 */
export class PoissonResampler {
  private lambda: number;

  constructor(config: PoissonResamplerConfig) {
    // 论文默认使用 λ = 6
    this.lambda = config?.lambda ?? 6;
  }

  /**
   * 计算实例采样权重
   * 对应论文公式(2)
   * 
   * ωₜ = π(6),  if G ≠ yₜ (集成预测错误)
   * ωₜ = 1,     if G = yₜ (集成预测正确)
   * 
   * @param ensembleError 集成预测是否错误
   * @returns 采样权重
   */
  calculateWeight(ensembleError: boolean): number {
    if (ensembleError) {
      // 集成预测错误 → 使用泊松采样
      return this.sample();
    }
    // 集成预测正确 → 正常权重
    return 1;
  }

  /**
   * 泊松分布采样
   * 对应论文公式(3)：P(X=k) = (e^(-λ) × λ^k) / k!
   * 
   * 使用反演法进行采样
   */
  sample(): number {
    // 使用反演法(Inverse Transform Method)进行泊松采样
    const L = Math.exp(-this.lambda);
    let k = 0;
    let p = 1;

    do {
      k++;
      p *= Math.random();
    } while (p > L);

    return k - 1;
  }

  /**
   * 批量计算采样权重
   * 
   * @param ensembleErrors 各实例的集成预测错误标记
   * @returns 采样权重数组
   */
  calculateWeightsBatch(ensembleErrors: boolean[]): number[] {
    return ensembleErrors.map(error => this.calculateWeight(error));
  }

  /**
   * 获取泊松分布的参数 λ
   */
  getLambda(): number {
    return this.lambda;
  }

  /**
   * 更新泊松参数
   */
  setLambda(lambda: number): void {
    if (lambda <= 0) {
      throw new Error('泊松参数 λ 必须为正数');
    }
    this.lambda = lambda;
  }

  /**
   * 计算泊松分布的概率质量函数值
   * 对应论文公式(3)
   * 
   * P(X=k) = (e^(-λ) × λ^k) / k!
   * 
   * @param k 事件发生次数
   * @returns P(X=k)
   */
  probabilityMass(k: number): number {
    return (Math.exp(-this.lambda) * Math.pow(this.lambda, k)) / this.factorial(k);
  }

  /**
   * 计算阶乘
   */
  private factorial(n: number): number {
    if (n <= 1) return 1;
    let result = 1;
    for (let i = 2; i <= n; i++) {
      result *= i;
    }
    return result;
  }

  /**
   * 获取泊松分布的期望值（均值）
   * E[X] = λ
   */
  getMean(): number {
    return this.lambda;
  }

  /**
   * 获取泊松分布的方差
   * Var[X] = λ
   */
  getVariance(): number {
    return this.lambda;
  }

  /**
   * 获取配置
   */
  getConfig(): PoissonResamplerConfig {
    return { lambda: this.lambda };
  }

  /**
   * 分析采样分布
   * 返回采样值在各区间的概率分布
   */
  analyzeDistribution(): Record<string, number> {
    const analysis: Record<string, number> = {
      'k=0': 0,
      'k=1-4': 0,
      'k=5': 0,
      'k=6': 0,
      'k=7-10': 0,
      'k>10': 0,
    };

    // 计算各区间的累积概率
    for (let k = 0; k <= 20; k++) {
      const prob = this.probabilityMass(k);
      if (k === 0) {
        analysis['k=0'] += prob;
      } else if (k >= 1 && k <= 4) {
        analysis['k=1-4'] += prob;
      } else if (k === 5) {
        analysis['k=5'] += prob;
      } else if (k === 6) {
        analysis['k=6'] += prob;
      } else if (k >= 7 && k <= 10) {
        analysis['k=7-10'] += prob;
      } else {
        analysis['k>10'] += prob;
      }
    }

    return analysis;
  }
}
