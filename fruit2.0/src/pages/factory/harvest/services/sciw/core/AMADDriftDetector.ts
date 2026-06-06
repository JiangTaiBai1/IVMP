/**
 * AMAD漂移检测器 (Adaptive Method based on Accuracy Differences)
 * 基于论文2.2节的算法1实现
 * 
 * 核心原理：
 * - 引入独立的"反应器"(Reactor)预测器
 * - 监测集成模型与反应器在滑动窗口内的准确性差异
 * - 当"集成错误且反应器正确"次数超过阈值(w × θ)时，判定发生漂移
 * 
 * 对应论文：
 * - 2.2节：基于准确性差异的自适应方法
 * - 算法1：AMAD
 */

import { SlidingWindow } from '../utils/SlidingWindow';
import {
  AMADConfig,
  AMADState,
  AMADResult,
  Prediction,
  ActualLabel,
  Reactor,
  Instance
} from '../type';

export class AMADDriftDetector {
  private config: AMADConfig;
  private state: AMADState;
  private slidingWindow: SlidingWindow;
  private reactor: Reactor;

  constructor(config: AMADConfig, reactor: Reactor) {
    // 默认配置参数（来自论文参数敏感性分析）
    this.config = {
      windowSize: config.windowSize || 10,
      differenceRate: config.differenceRate || 0.2,
      initPeriod: config.initPeriod || 200,
    };

    this.state = {
      counter: 0,
      currentStep: 0,
      driftCount: 0,
      lastCheckTime: 0,
    };

    // 滑动窗口大小与windowSize一致
    this.slidingWindow = new SlidingWindow(this.config.windowSize);
    this.reactor = reactor;
  }

  /**
   * 处理单个实例
   * 对应论文算法1的主循环
   * 
   * @param ensemblePrediction 集成模型预测结果
   * @param actual 实际标签
   * @returns AMAD检测结果
   */
  process(
    ensemblePrediction: Prediction,
    actual: ActualLabel
  ): AMADResult {
    this.state.currentStep++;

    // 更新滑动窗口（对应算法1步骤2-5）
    const ensembleCorrect = this.isCorrect(ensemblePrediction, actual);
    const reactorPrediction = this.reactor.predict(
      ensemblePrediction as any // 复用特征
    );
    const reactorCorrect = this.isCorrect(reactorPrediction, actual);

    // 记录到滑动窗口
    this.slidingWindow.add({
      ensembleCorrect,
      reactorCorrect,
      timestamp: Date.now(),
    });

    // 如果集成错误且反应器正确，计数器加1
    // 对应算法1步骤3-4: if G≠y_t and y_r=y_t then C←C+1
    if (!ensembleCorrect && reactorCorrect) {
      this.state.counter++;
    }

    // 计算结果
    const threshold = this.config.windowSize * this.config.differenceRate;
    const amadResult: AMADResult = {
      driftDetected: false,
      counter: this.state.counter,
      threshold,
      ensembleAccuracy: this.slidingWindow.getEnsembleAccuracy(),
      reactorAccuracy: this.slidingWindow.getReactorAccuracy(),
    };

    // 每w时间步检测一次
    // 对应算法1步骤6: if t mod w=0 then
    if (this.state.currentStep % this.config.windowSize === 0) {
      // 判断是否检测到漂移
      // 对应算法1步骤7-8: if C≥w×θ then f←true
      if (this.state.counter >= threshold) {
        amadResult.driftDetected = true;
        this.state.driftCount++;
        this.state.lastDriftTime = this.state.currentStep;
      }

      // 重置计数器
      // 对应算法1步骤9-10
      this.state.counter = 0;
      this.state.lastCheckTime = this.state.currentStep;
    }

    return amadResult;
  }

  /**
   * 判断预测是否正确
   */
  private isCorrect(prediction: Prediction, actual: ActualLabel): boolean {
    return prediction.classLabel === actual;
  }

  /**
   * 检测是否需要初始化反应器
   * 对应论文2.2节：在初始化周期前利用滑动窗口内实例进行初始化
   * 对应算法2步骤9-10: if t mod d=0 then 初始化反应器R
   */
  shouldInitializeReactor(): boolean {
    return this.state.currentStep > 0 && 
           this.state.currentStep % this.config.initPeriod === 0;
  }

  /**
   * 初始化反应器
   * 使用滑动窗口内的实例进行增量训练
   */
  initializeReactor(instances: Instance[]): void {
    if (this.reactor.initialize) {
      this.reactor.initialize(instances);
    }
  }

  /**
   * 获取反应器
   */
  getReactor(): Reactor {
    return this.reactor;
  }

  /**
   * 获取滑动窗口
   */
  getSlidingWindow(): SlidingWindow {
    return this.slidingWindow;
  }

  /**
   * 获取当前状态
   */
  getState(): AMADState {
    return { ...this.state };
  }

  /**
   * 获取配置
   */
  getConfig(): AMADConfig {
    return { ...this.config };
  }

  /**
   * 重置检测器状态
   */
  reset(): void {
    this.state = {
      counter: 0,
      currentStep: 0,
      driftCount: 0,
      lastCheckTime: 0,
    };
    this.slidingWindow.clear();
  }

  /**
   * 更新配置
   */
  updateConfig(newConfig: Partial<AMADConfig>): void {
    this.config = { ...this.config, ...newConfig };
    // 同时更新滑动窗口大小
    if (newConfig.windowSize !== undefined) {
      // 注意：这里需要重新创建滑动窗口
      this.slidingWindow = new SlidingWindow(newConfig.windowSize);
    }
  }

  /**
   * 判断是否在初始化周期内
   * 对应算法1步骤1: if t>d then（d为初始化周期）
   */
  isInitialized(): boolean {
    return this.state.currentStep > this.config.initPeriod;
  }
}
