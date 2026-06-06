/**
 * SCIW算法使用示例
 * 
 * 本文件展示如何使用SCIW算法的各个组件进行概念漂移检测和在线学习
 */

import {
  // 核心组件
  OnlineLearner,
  AMADDriftDetector,
  HeuristicWeightUpdater,
  PoissonResampler,
  SlidingWindow,
  
  // 分类器
  SimpleClassifier,
  SimpleReactor,
  
  // 类型
  OnlineLearnerConfig,
  AMADConfig,
  WeightUpdateConfig,
  PoissonResamplerConfig,
  Prediction,
  ActualLabel,
  SCIWEvent,
} from './index';

/**
 * 示例1：创建完整的SCIW在线学习器
 */
function example1_fullLearner(): void {
  console.log('=== 示例1：完整的SCIW在线学习器 ===\n');

  // 配置参数
  const config: OnlineLearnerConfig = {
    maxClassifiers: 10,
    initialClassifiers: 1,
    amadConfig: {
      windowSize: 10,      // w: 检测窗口大小
      differenceRate: 0.2,  // θ: 差异率阈值
      initPeriod: 200,      // d: 初始化周期
    },
    weightUpdateConfig: {
      penaltyFactor: 0.5,   // β: 惩罚因子
      minWeight: 0.01,
      maxWeight: 100,
    },
    poissonConfig: {
      lambda: 6,           // 泊松分布参数
    },
    classes: ['A', 'B', 'C'],
  };

  // 创建学习器
  const learner = new OnlineLearner(config);

  // 注册事件监听
  learner.on('drift_detected', (event: SCIWEvent) => {
    console.log(`[漂移检测] 时间: ${event.timestamp}, 漂移次数: ${event.data.driftCount}`);
  });

  learner.on('classifier_added', (event: SCIWEvent) => {
    console.log(`[分类器添加] ID: ${event.data.classifierId}, 来源: ${event.data.source}`);
  });

  learner.on('weight_updated', (event: SCIWEvent) => {
    console.log(`[权重更新] 权重分布:`, event.data.weights);
  });

  // 模拟数据流
  const dataStream = [
    { features: { temp: 25, humidity: 60 }, actual: 'A' },
    { features: { temp: 26, humidity: 62 }, actual: 'A' },
    { features: { temp: 27, humidity: 65 }, actual: 'B' },
    { features: { temp: 35, humidity: 70 }, actual: 'C' }, // 概念漂移点
    { features: { temp: 36, humidity: 72 }, actual: 'C' },
    { features: { temp: 37, humidity: 75 }, actual: 'C' },
  ];

  // 处理数据流
  dataStream.forEach(async (item) => {
    const result = await learner.process(item.features, item.actual);
    console.log(`特征: ${JSON.stringify(item.features)}, 实际: ${item.actual}, 预测: ${result.prediction.classLabel}`);
  });

  // 获取统计信息
  const stats = learner.getAccuracyStats();
  console.log(`\n准确率统计:`, stats);
}

/**
 * 示例2：AMAD漂移检测器独立使用
 */
function example2_amadDetector(): void {
  console.log('\n=== 示例2：AMAD漂移检测器 ===\n');

  // 配置
  const amadConfig: AMADConfig = {
    windowSize: 10,
    differenceRate: 0.2,
    initPeriod: 200,
  };

  // 创建反应器
  const reactor = new SimpleReactor('demo_reactor', 200);

  // 创建检测器
  const detector = new AMADDriftDetector(amadConfig, reactor);

  // 模拟预测结果
  const predictions = [
    { ensemble: { classLabel: 'A', confidence: 0.9 }, actual: 'A' as ActualLabel },
    { ensemble: { classLabel: 'A', confidence: 0.8 }, actual: 'A' as ActualLabel },
    { ensemble: { classLabel: 'B', confidence: 0.7 }, actual: 'A' as ActualLabel }, // 集成错误
    { ensemble: { classLabel: 'B', confidence: 0.6 }, actual: 'B' as ActualLabel }, // 集成错误
    { ensemble: { classLabel: 'C', confidence: 0.8 }, actual: 'C' as ActualLabel },
  ];

  // 处理每个预测
  predictions.forEach((pred, idx) => {
    // 反应器预测（模拟独立预测）
    const reactorPred: Prediction = {
      classLabel: pred.actual, // 假设反应器始终正确
      confidence: 0.85,
    };
    
    // 注入反应器预测
    reactor.predict({});
    
    const result = detector.process(pred.ensemble, pred.actual);
    
    console.log(`[${idx + 1}] 集成: ${pred.ensemble.classLabel}, 实际: ${pred.actual}, 漂移: ${result.driftDetected}`);
    console.log(`    计数器: ${result.counter}/${result.threshold}, 集成准确率: ${result.ensembleAccuracy.toFixed(2)}`);
  });

  // 状态检查
  const state = detector.getState();
  console.log(`\n检测器状态:`, state);
}

/**
 * 示例3：启发式权重更新器
 */
function example3_weightUpdater(): void {
  console.log('\n=== 示例3：启发式权重更新器 ===\n');

  // 配置
  const weightConfig: WeightUpdateConfig = {
    penaltyFactor: 0.5,
    minWeight: 0.01,
    maxWeight: 100,
  };

  const updater = new HeuristicWeightUpdater(weightConfig);

  // 测试各种情况（对应论文公式1）
  const testCases = [
    { desc: '基错且集对(惩罚)', localCorrect: false, globalCorrect: true },
    { desc: '基对且集错(提升)', localCorrect: true, globalCorrect: false },
    { desc: '都错(不变)', localCorrect: false, globalCorrect: false },
    { desc: '都对(不变)', localCorrect: true, globalCorrect: true },
  ];

  let currentWeight = 1.0;
  console.log(`初始权重: ${currentWeight}\n`);

  testCases.forEach((tc) => {
    const result = updater.update(currentWeight, tc.localCorrect, tc.globalCorrect);
    console.log(`${tc.desc}: ${currentWeight} → ${result.newWeight.toFixed(4)} (${result.updateType})`);
    currentWeight = result.newWeight;
  });

  // 批量更新示例
  console.log('\n批量更新示例:');
  const weights = { clf1: 1.0, clf2: 1.0, clf3: 1.0 };
  const localCorrects = { clf1: true, clf2: false, clf3: true };
  const results = updater.updateBatch(weights, localCorrects, false);
  
  for (const [id, result] of Object.entries(results)) {
    console.log(`  ${id}: ${weights[id]} → ${result.newWeight.toFixed(4)}`);
  }
}

/**
 * 示例4：泊松重采样器
 */
function example4_poissonResampler(): void {
  console.log('\n=== 示例4：泊松重采样器 ===\n');

  // 配置
  const poissonConfig: PoissonResamplerConfig = {
    lambda: 6,
  };

  const resampler = new PoissonResampler(poissonConfig);

  // 分析泊松分布
  console.log('泊松分布分析 (λ=6):');
  const analysis = resampler.analyzeDistribution();
  for (const [range, prob] of Object.entries(analysis)) {
    console.log(`  ${range}: ${(prob * 100).toFixed(2)}%`);
  }

  // 采样测试
  console.log('\n采样测试:');
  const samples = Array.from({ length: 10 }, () => resampler.sample());
  console.log(`  样本值: [${samples.join(', ')}]`);
  console.log(`  平均值: ${(samples.reduce((a, b) => a + b, 0) / samples.length).toFixed(2)}`);
  console.log(`  期望值: ${resampler.getMean()}`);

  // 计算权重
  console.log('\n权重计算:');
  const ensembleErrors = [false, true, true, false, true];
  ensembleErrors.forEach((error, idx) => {
    const weight = resampler.calculateWeight(error);
    console.log(`  实例${idx + 1}: ${error ? '集成错误' : '集成正确'} → 权重: ${weight}`);
  });
}

/**
 * 示例5：滑动窗口
 */
function example5_slidingWindow(): void {
  console.log('\n=== 示例5：滑动窗口 ===\n');

  const window = new SlidingWindow(5);

  // 添加数据
  const entries = [
    { ensembleCorrect: true, reactorCorrect: true, timestamp: 1 },
    { ensembleCorrect: false, reactorCorrect: true, timestamp: 2 }, // 差异计数+1
    { ensembleCorrect: true, reactorCorrect: true, timestamp: 3 },
    { ensembleCorrect: false, reactorCorrect: true, timestamp: 4 }, // 差异计数+1
    { ensembleCorrect: true, reactorCorrect: false, timestamp: 5 },
  ];

  entries.forEach(e => window.add(e));

  console.log(`窗口大小: ${window.size()}`);
  console.log(`差异计数: ${window.countEnsembleErrorReactorCorrect()}`);
  console.log(`集成准确率: ${window.getEnsembleAccuracy().toFixed(2)}`);
  console.log(`反应器准确率: ${window.getReactorAccuracy().toFixed(2)}`);
}

/**
 * 示例6：与采摘预测系统集成
 */
function example6_harvestPrediction(): void {
  console.log('\n=== 示例6：采摘预测系统集成 ===\n');

  // 创建SCIW学习器用于采摘预测
  const learner = new OnlineLearner({
    maxClassifiers: 10,
    initialClassifiers: 1,
    amadConfig: { windowSize: 10, differenceRate: 0.2, initPeriod: 200 },
    weightUpdateConfig: { penaltyFactor: 0.5, minWeight: 0.01, maxWeight: 100 },
    poissonConfig: { lambda: 6 },
    classes: ['高产', '中产', '低产'], // 产量等级
  });

  // 模拟采摘场景数据
  const harvestData = [
    { features: { weather: 3, terrain: 1, ripeness: 90 }, actual: '高产' },
    { features: { weather: 2, terrain: 1, ripeness: 85 }, actual: '高产' },
    { features: { weather: 2, terrain: 2, ripeness: 80 }, actual: '中产' },
    { features: { weather: 1, terrain: 2, ripeness: 70 }, actual: '低产' }, // 环境变化
    { features: { weather: 1, terrain: 2, ripeness: 65 }, actual: '低产' },
  ];

  // 预测并学习
  harvestData.forEach(async (data) => {
    const result = await learner.process(data.features, data.actual);
    console.log(`环境: 天气=${data.features.weather}, 地形=${data.features.terrain}`);
    console.log(`  预测=${result.prediction.classLabel}, 实际=${data.actual}, 漂移=${result.driftDetected}`);
  });

  // 最终统计
  const stats = learner.getAccuracyStats();
  console.log(`\n最终统计:`);
  console.log(`  准确率: ${(stats.currentAccuracy * 100).toFixed(1)}%`);
  console.log(`  漂移次数: ${stats.driftCount}`);
  console.log(`  分类器数量: ${stats.classifierCount}`);
  console.log(`  权重分布:`, stats.weightDistribution);
}

// 运行所有示例
if (require.main === module) {
  example1_fullLearner();
  example2_amadDetector();
  example3_weightUpdater();
  example4_poissonResampler();
  example5_slidingWindow();
  example6_harvestPrediction();
  
  console.log('\n========== 所有示例执行完成 ==========\n');
}

// 导出示例函数供外部调用
export {
  example1_fullLearner,
  example2_amadDetector,
  example3_weightUpdater,
  example4_poissonResampler,
  example5_slidingWindow,
  example6_harvestPrediction,
};
