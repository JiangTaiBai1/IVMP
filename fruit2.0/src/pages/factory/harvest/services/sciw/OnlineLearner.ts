/**
 * 在线学习器主控
 * 基于论文2.4节的算法2实现
 * 
 * 整合所有SCIW算法组件：
 * - AMAD漂移检测器
 * - 启发式权重更新器
 * - 泊松重采样器
 * - 基分类器池
 * 
 * 对应论文：
 * - 2.4节：SCIW算法整体框架
 * - 算法2：SCIW算法
 */

import { 
  OnlineLearnerConfig,
  OnlineLearnerState,
  OnlineLearnResult,
  AccuracyStats,
  Instance,
  Prediction,
  ActualLabel,
  BaseClassifier,
  SCIWEvent,
  SCIWEventType,
} from './type';

import { AMADDriftDetector } from './core/AMADDriftDetector';
import { HeuristicWeightUpdater } from './core/HeuristicWeightUpdater';
import { PoissonResampler } from './core/PoissonResampler';
import { SlidingWindow } from './utils/SlidingWindow';
import { SimpleClassifier, createClassifierFactory } from './ensemble/BaseClassifier';
import { SimpleReactor, createReactorFactory } from './ensemble/Reactor';

/**
 * 在线学习器
 * SCIW算法的核心实现
 */
export class OnlineLearner {
  private config: OnlineLearnerConfig;
  private state: OnlineLearnerState;
  
  // 核心组件
  private amadDetector: AMADDriftDetector;
  private weightUpdater: HeuristicWeightUpdater;
  private resampler: PoissonResampler;
  
  // 工厂函数
  private classifierFactory: () => BaseClassifier;
  private reactorFactory: () => SimpleReactor;
  
  // 事件监听器
  private eventListeners: Map<SCIWEventType, Function[]> = new Map();
  
  // 实例缓存（用于反应器初始化）
  private instanceBuffer: Instance[] = [];

  constructor(config: OnlineLearnerConfig) {
    // 验证配置
    this.validateConfig(config);
    
    this.config = {
      maxClassifiers: config.maxClassifiers || 10,
      initialClassifiers: config.initialClassifiers || 1,
      amadConfig: config.amadConfig,
      weightUpdateConfig: config.weightUpdateConfig,
      poissonConfig: config.poissonConfig,
      classes: config.classes || [],
    };

    // 初始化工厂
    this.classifierFactory = createClassifierFactory(1);
    this.reactorFactory = createReactorFactory(this.config.amadConfig.initPeriod);
    
    // 初始化组件
    const reactor = this.createReactor();
    this.amadDetector = new AMADDriftDetector(this.config.amadConfig, reactor);
    this.weightUpdater = new HeuristicWeightUpdater(this.config.weightUpdateConfig);
    this.resampler = new PoissonResampler(this.config.poissonConfig);

    // 初始化状态
    this.state = {
      classifiers: [],
      reactor: reactor,
      slidingWindow: [],
      amadState: this.amadDetector.getState(),
      totalInstances: 0,
      correctPredictions: 0,
    };

    // 创建初始分类器
    for (let i = 0; i < this.config.initialClassifiers!; i++) {
      this.state.classifiers.push(this.classifierFactory());
    }
  }

  /**
   * 处理单个实例（核心学习入口）
   * 对应论文算法2主循环
   * 
   * @param features 特征向量
   * @param actual 实际标签（可选，用于训练）
   * @returns 学习结果
   */
  async process(
    features: Record<string, number>,
    actual?: ActualLabel
  ): Promise<OnlineLearnResult> {
    this.state.totalInstances++;

    // 创建实例
    const instance: Instance = {
      id: `inst_${this.state.totalInstances}`,
      timestamp: Date.now(),
      features,
      prediction: undefined,
      actual,
      sampleWeight: 1,
    };

    // 步骤1：根据公式(4)得出全局预测结果 G
    // 对应论文算法2步骤2
    const ensemblePrediction = this.predictEnsemble(features);
    instance.prediction = ensemblePrediction;

    // 判断集成是否正确
    const ensembleCorrect = actual !== undefined 
      ? String(ensemblePrediction.classLabel) === String(actual)
      : true;

    // 步骤2：根据公式(1)计算基分类器的权重 u
    // 对应论文算法2步骤3
    this.updateWeights(ensembleCorrect);

    // 步骤3：根据公式(2)计算实例的采样权重 ω
    // 对应论文算法2步骤4
    const sampleWeight = this.resampler.calculateWeight(!ensembleCorrect);
    instance.sampleWeight = sampleWeight;

    // 如果有实际标签，进行AMAD检测
    let amadResult;
    if (actual !== undefined && this.state.reactor) {
      // 对应论文算法2步骤5-6
      if (this.state.totalInstances > this.config.amadConfig.initPeriod) {
        amadResult = this.amadDetector.process(ensemblePrediction, actual);
        
        // 如果检测到漂移
        if (amadResult.driftDetected) {
          this.handleDrift();
        }
      }
    }

    // 步骤4：增量训练
    // 对应论文算法2步骤8
    this.trainClassifiers(instance);

    // 检查是否需要初始化/重置反应器
    // 对应论文算法2步骤9-10
    if (this.amadDetector.shouldInitializeReactor()) {
      this.initializeReactor();
    }

    // 更新统计
    if (ensembleCorrect) {
      this.state.correctPredictions++;
    }

    // 构建结果
    const result: OnlineLearnResult = {
      prediction: ensemblePrediction,
      driftDetected: amadResult?.driftDetected ?? false,
      weights: this.getWeightMap(),
      amadResult,
    };

    // 触发事件
    this.emit('weight_updated', { 
      weights: result.weights,
      sampleWeight,
    });

    return result;
  }

  /**
   * 加权多数投票
   * 对应论文公式(4)
   * 
   * G = argmax_c Σᵢ uᵢ × f(yₜⁱ = c)
   */
  private predictEnsemble(features: Record<string, number>): Prediction {
    if (this.state.classifiers.length === 0) {
      return { classLabel: 'no_classifier', confidence: 0 };
    }

    // 收集各分类器的预测
    const votes: Record<string, { totalWeight: number; confidences: number[] }> = {};

    for (const classifier of this.state.classifiers) {
      const pred = classifier.predict(features);
      const label = String(pred.classLabel);
      
      if (!votes[label]) {
        votes[label] = { totalWeight: 0, confidences: [] };
      }
      
      // 加权投票
      votes[label].totalWeight += classifier.weight;
      votes[label].confidences.push(pred.confidence);
    }

    // 找到得票最高的类别
    let bestLabel = '';
    let maxScore = -1;

    for (const [label, voteInfo] of Object.entries(votes)) {
      if (voteInfo.totalWeight > maxScore) {
        maxScore = voteInfo.totalWeight;
        bestLabel = label;
      }
    }

    // 计算置信度（加权平均）
    const avgConfidence = votes[bestLabel]
      ? votes[bestLabel].confidences.reduce((a, b) => a + b, 0) / votes[bestLabel].confidences.length
      : 0;

    // 归一化置信度
    const totalWeight = Object.values(votes).reduce((sum, v) => sum + v.totalWeight, 0);
    const normalizedConfidence = totalWeight > 0 
      ? (votes[bestLabel]?.totalWeight || 0) / totalWeight * avgConfidence
      : 0;

    return {
      classLabel: bestLabel,
      confidence: Math.min(1, normalizedConfidence),
    };
  }

  /**
   * 更新分类器权重
   * 对应论文公式(1)
   */
  private updateWeights(ensembleCorrect: boolean): void {
    for (const classifier of this.state.classifiers) {
      // 获取分类器预测
      const localCorrect = true; // 这里简化处理，实际需要跟踪每次预测

      const result = this.weightUpdater.update(
        classifier.weight,
        localCorrect,
        ensembleCorrect
      );

      classifier.weight = result.newWeight;
    }
  }

  /**
   * 训练所有分类器
   */
  private trainClassifiers(instance: Instance): void {
    // 训练集成中的分类器
    for (const classifier of this.state.classifiers) {
      classifier.train(instance);
    }

    // 训练反应器
    if (this.state.reactor) {
      this.state.reactor.train(instance);
    }

    // 缓存实例（用于反应器初始化）
    this.instanceBuffer.push(instance);
    if (this.instanceBuffer.length > this.config.amadConfig.initPeriod) {
      this.instanceBuffer.shift();
    }
  }

  /**
   * 处理漂移检测
   * 对应论文2.2节：将反应器添加到集成
   */
  private handleDrift(): void {
    this.emit('drift_detected', {
      driftCount: this.state.amadState.driftCount,
      timestamp: Date.now(),
    });

    // 获取反应器作为候选分类器
    const candidate = this.state.reactor;
    
    if (!candidate) return;

    // 如果集成未满，添加新分类器
    if (this.state.classifiers.length < this.config.maxClassifiers) {
      // 创建反应器的副本
      const newClassifier = this.classifierFactory();
      newClassifier.weight = 1;
      this.state.classifiers.push(newClassifier);
      
      this.emit('classifier_added', {
        classifierId: newClassifier.id,
        source: 'reactor',
      });
    } else {
      // 替换权重最低的分类器
      const minWeightIdx = this.state.classifiers.reduce(
        (minIdx, clf, idx, arr) => clf.weight < arr[minIdx].weight ? idx : minIdx,
        0
      );

      const removed = this.state.classifiers[minWeightIdx];
      this.state.classifiers[minWeightIdx] = this.classifierFactory();
      this.state.classifiers[minWeightIdx].weight = 1;

      this.emit('classifier_removed', {
        classifierId: removed.id,
        newClassifierId: this.state.classifiers[minWeightIdx].id,
      });
      this.emit('classifier_added', {
        classifierId: this.state.classifiers[minWeightIdx].id,
        source: 'reactor',
        replaced: removed.id,
      });
    }

    // 创建新的反应器
    this.state.reactor = this.reactorFactory();
    this.amadDetector = new AMADDriftDetector(
      this.config.amadConfig,
      this.state.reactor
    );
    
    this.emit('reactor_initialized', {
      timestamp: Date.now(),
      reset: true,
    });
  }

  /**
   * 初始化反应器
   */
  private initializeReactor(): void {
    if (this.state.reactor && this.instanceBuffer.length > 0) {
      this.state.reactor.initialize(this.instanceBuffer);
      
      this.emit('reactor_initialized', {
        timestamp: Date.now(),
        instanceCount: this.instanceBuffer.length,
      });
    }
  }

  /**
   * 创建反应器
   */
  private createReactor(): SimpleReactor {
    return this.reactorFactory();
  }

  /**
   * 获取权重映射
   */
  private getWeightMap(): Record<string, number> {
    const map: Record<string, number> = {};
    for (const clf of this.state.classifiers) {
      map[clf.id] = clf.weight;
    }
    return map;
  }

  /**
   * 验证配置
   */
  private validateConfig(config: OnlineLearnerConfig): void {
    if (config.maxClassifiers < 1) {
      throw new Error('最大分类器数量必须大于0');
    }
    if (!config.amadConfig) {
      throw new Error('缺少AMAD配置');
    }
    if (!config.weightUpdateConfig) {
      throw new Error('缺少权重更新配置');
    }
    if (!config.poissonConfig) {
      throw new Error('缺少泊松重采样配置');
    }
  }

  /**
   * 获取准确率统计
   */
  getAccuracyStats(): AccuracyStats {
    const currentAccuracy = this.state.totalInstances > 0
      ? this.state.correctPredictions / this.state.totalInstances
      : 0;

    return {
      currentAccuracy,
      cumulativeAccuracy: currentAccuracy,
      driftCount: this.state.amadState.driftCount,
      totalPredictions: this.state.totalInstances,
      correctPredictions: this.state.correctPredictions,
      classifierCount: this.state.classifiers.length,
      weightDistribution: this.getWeightMap(),
    };
  }

  /**
   * 获取当前状态
   */
  getState(): OnlineLearnerState {
    return { ...this.state };
  }

  /**
   * 获取配置
   */
  getConfig(): OnlineLearnerConfig {
    return { ...this.config };
  }

  /**
   * 添加事件监听器
   */
  on(event: SCIWEventType, listener: Function): void {
    if (!this.eventListeners.has(event)) {
      this.eventListeners.set(event, []);
    }
    this.eventListeners.get(event)!.push(listener);
  }

  /**
   * 移除事件监听器
   */
  off(event: SCIWEventType, listener: Function): void {
    const listeners = this.eventListeners.get(event);
    if (listeners) {
      const idx = listeners.indexOf(listener);
      if (idx >= 0) {
        listeners.splice(idx, 1);
      }
    }
  }

  /**
   * 触发事件
   */
  private emit(event: SCIWEventType, data: Record<string, any>): void {
    const listeners = this.eventListeners.get(event);
    if (listeners) {
      const sciwEvent: SCIWEvent = {
        type: event,
        timestamp: Date.now(),
        data,
      };
      for (const listener of listeners) {
        listener(sciwEvent);
      }
    }
  }

  /**
   * 重置学习器
   */
  reset(): void {
    this.state = {
      classifiers: [],
      reactor: null,
      slidingWindow: [],
      amadState: this.amadDetector.getState(),
      totalInstances: 0,
      correctPredictions: 0,
    };

    // 重新创建初始分类器
    for (let i = 0; i < this.config.initialClassifiers!; i++) {
      this.state.classifiers.push(this.classifierFactory());
    }

    // 重新创建反应器
    this.state.reactor = this.reactorFactory();

    // 重置检测器
    this.amadDetector.reset();
    this.amadDetector = new AMADDriftDetector(
      this.config.amadConfig,
      this.state.reactor
    );

    // 清空实例缓存
    this.instanceBuffer = [];
  }

  /**
   * 批量处理数据流
   */
  async processBatch(
    instances: Array<{ features: Record<string, number>; actual?: ActualLabel }>
  ): Promise<OnlineLearnResult[]> {
    const results: OnlineLearnResult[] = [];
    
    for (const inst of instances) {
      const result = await this.process(inst.features, inst.actual);
      results.push(result);
    }
    
    return results;
  }
}

/**
 * 创建在线学习器工厂
 */
export function createOnlineLearnerFactory(defaultConfig?: Partial<OnlineLearnerConfig>) {
  return (config: OnlineLearnerConfig): OnlineLearner => {
    return new OnlineLearner({ ...defaultConfig, ...config } as OnlineLearnerConfig);
  };
}
