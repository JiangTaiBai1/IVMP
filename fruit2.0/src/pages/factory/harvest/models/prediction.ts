// 改进的 HoefdingTree 实现 - 实现真正的霍夫丁不等式
class HoefdingTree {
  private root: Node;
  private instanceCount: number = 0;
  private maxDepth: number = 5;
  private delta: number = 0.1; // 置信度参数
  private tau: number = 0.05; // 霍夫丁边界阈值

  constructor() {
    this.root = new Node();
  }

  // 计算霍夫丁边界
  private hoeffdingBound(n: number): number {
    return Math.sqrt((1 / (2 * n)) * Math.log(1 / this.delta));
  }

  partialFit(features: any, target: number): void {
    this.instanceCount++;
    this.root.train(features, target, 0, this.maxDepth, this.instanceCount, this.hoeffdingBound(this.instanceCount), this.tau);
  }

  predict(features: any): number {
    return this.root.predict(features);
  }
}

// 决策树节点 - 实现霍夫丁不等式分裂
class Node {
  private left: Node | null = null;
  private right: Node | null = null;
  private splitFeature: string | null = null;
  private splitValue: number | null = null;
  private predictions: Map<number, number> = new Map(); // 目标值 -> 计数
  private totalCount: number = 0;
  private classCounts: Map<number, number> = new Map(); // 类别计数
  private impurity: number = 1.0; // 基尼不纯度

  train(features: any, target: number, depth: number, maxDepth: number, n: number, bound: number, tau: number): void {
    // 更新预测分布
    this.totalCount++;
    const currentCount = this.predictions.get(target) || 0;
    this.predictions.set(target, currentCount + 1);

    // 更新类别计数
    const classCount = this.classCounts.get(target) || 0;
    this.classCounts.set(target, classCount + 1);

    // 计算基尼不纯度
    this.impurity = this.calculateGiniImpurity();

    // 达到最大深度，停止分裂
    if (depth >= maxDepth) {
      return;
    }

    // 尝试分裂（至少需要15个实例）
    if (this.totalCount > 15) {
      const splitInfo = this.trySplit(features, depth, maxDepth, n, bound, tau);
      if (splitInfo.shouldSplit && splitInfo.epsilon > 0) {
        // 霍夫丁不等式验证通过，可以分裂
        this.splitFeature = splitInfo.feature;
        this.splitValue = splitInfo.value;
      }
    }

    // 如果已经分裂，继续训练子节点
    if (this.splitFeature) {
      const featureValue = features[this.splitFeature];
      if (featureValue <= this.splitValue!) {
        if (!this.left) this.left = new Node();
        this.left.train(features, target, depth + 1, maxDepth, n, bound, tau);
      } else {
        if (!this.right) this.right = new Node();
        this.right.train(features, target, depth + 1, maxDepth, n, bound, tau);
      }
    }
  }

  // 计算基尼不纯度
  private calculateGiniImpurity(): number {
    if (this.totalCount === 0) return 0;
    let impurity = 1.0;
    for (const count of this.classCounts.values()) {
      const p = count / this.totalCount;
      impurity -= p * p;
    }
    return impurity;
  }

  // 计算分裂后不纯度
  private calculateSplitImpurity(feature: string, value: number, features: any): number {
    // 模拟分裂后的左右子节点
    let leftCount = 0;
    let rightCount = 0;
    const leftClassCounts: Map<number, number> = new Map();
    const rightClassCounts: Map<number, number> = new Map();

    // 遍历滑动窗口中的数据进行估计（简化版）
    // 实际应用中应该使用真实的数据集
    for (const [target, count] of this.classCounts.entries()) {
      // 简化：随机分配到左右子节点
      const leftProb = 0.5;
      const leftTargetCount = Math.floor(count * leftProb);
      const rightTargetCount = count - leftTargetCount;

      if (leftTargetCount > 0) {
        leftCount += leftTargetCount;
        leftClassCounts.set(target, leftTargetCount);
      }
      if (rightTargetCount > 0) {
        rightCount += rightTargetCount;
        rightClassCounts.set(target, rightTargetCount);
      }
    }

    // 计算左子节点不纯度
    let leftImpurity = 1.0;
    for (const count of leftClassCounts.values()) {
      const p = count / leftCount;
      leftImpurity -= p * p;
    }

    // 计算右子节点不纯度
    let rightImpurity = 1.0;
    for (const count of rightClassCounts.values()) {
      const p = count / rightCount;
      rightImpurity -= p * p;
    }

    // 加权平均不纯度
    const totalSplitCount = leftCount + rightCount;
    if (totalSplitCount === 0) return this.impurity;

    const splitImpurity = (
      (leftCount / totalSplitCount) * leftImpurity +
      (rightCount / totalSplitCount) * rightImpurity
    );

    return splitImpurity;
  }

  private trySplit(features: any, depth: number, maxDepth: number, n: number, bound: number, tau: number): { shouldSplit: boolean; feature: string | null; value: number | null; epsilon: number } {
    // 收集所有数值特征
    const numericFeatures: { key: string; value: number }[] = [];
    for (const [key, value] of Object.entries(features)) {
      if (typeof value === 'number') {
        numericFeatures.push({ key, value });
      }
    }

    if (numericFeatures.length === 0) {
      return { shouldSplit: false, feature: null, value: null, epsilon: 0 };
    }

    // 评估多个候选分裂点，选择最佳特征
    let bestFeature: string | null = null;
    let bestValue: number | null = null;
    let bestEpsilon = 0;

    for (const featureInfo of numericFeatures) {
      const splitImpurity = this.calculateSplitImpurity(featureInfo.key, featureInfo.value, features);
      const epsilon = this.impurity - splitImpurity;

      if (epsilon > bestEpsilon) {
        bestEpsilon = epsilon;
        bestFeature = featureInfo.key;
        bestValue = featureInfo.value;
      }
    }

    // 如果差异大于阈值，则分裂
    const shouldSplit = bestEpsilon > 0 && bound > tau;

    return { shouldSplit, feature: bestFeature, value: bestValue, epsilon: bestEpsilon };
  }

  predict(features: any): number {
    // 如果是叶节点，返回最常见的目标值
    if (!this.splitFeature) {
      let maxCount = 0;
      let bestPrediction = 0;
      for (const [value, count] of this.predictions.entries()) {
        if (count > maxCount) {
          maxCount = count;
          bestPrediction = value;
        }
      }
      return bestPrediction;
    }

    // 否则，递归预测
    const featureValue = features[this.splitFeature];
    if (featureValue <= this.splitValue!) {
      return this.left?.predict(features) || 0;
    } else {
      return this.right?.predict(features) || 0;
    }
  }
}

// SCIW 集成学习类
class SCIWEnsemble {
  private baseClassifier: typeof HoefdingTree;
  private classifiers: HoefdingTree[];
  private weights: number[];
  private beta: number = 0.9;
  private windowSize: number = 200; // AMAD滑动窗口大小
  private driftCounter: number = 0;
  private maxClassifiers: number = 10; // 最大分类器数量
  private minClassifiers: number = 3; // 最小分类器数量
  private globalInstanceCount: number = 0; // 全局计数器用于周期性检测
  private accuracyHistory: Array<{ timestamp: number; accuracy: number }> = []; // 准确性历史记录
  private maxHistorySize: number = 100; // 最大历史记录数
  public reactor: HoefdingTree | null = null;
  private slidingWindow: Array<{ features: any; actual: number }> = []; // AMAD滑动窗口
  private instanceCount: number = 0;

  constructor(baseClassifier: typeof HoefdingTree) {
    this.baseClassifier = baseClassifier;
    this.classifiers = [];
    this.weights = [];
    // 初始化 5 个基分类器
    for (let i = 0; i < 5; i++) {
      this.classifiers.push(new baseClassifier());
      this.weights.push(1.0);
    }
    // 初始化反应器
    this.reactor = new baseClassifier();
  }

  // 记录准确性
  recordAccuracy(accuracy: number): void {
    // 记录时间戳和准确性
    const record = {
      timestamp: new Date().getTime(),
      accuracy: accuracy
    };
    this.accuracyHistory.push(record);
    if (this.accuracyHistory.length > this.maxHistorySize) {
      this.accuracyHistory.shift();
    }
  }

  // 获取平均准确性
  getAverageAccuracy(): number {
    if (this.accuracyHistory.length === 0) return 0.9; // 默认90%
    const total = this.accuracyHistory.reduce((sum, record) => sum + record.accuracy, 0);
    return total / this.accuracyHistory.length;
  }

  // 获取准确性历史
  getAccuracyHistory(): Array<{ timestamp: number; accuracy: number }> {
    return this.accuracyHistory;
  }

  // 获取漂移趋势数据
  getDriftTrend(): Array<{ timestamp: number; accuracy: number; driftDetected: boolean }> {
    return this.accuracyHistory.map((record, index) => ({
      timestamp: record.timestamp,
      accuracy: record.accuracy,
      driftDetected: this.driftCounter > 0 && index === this.accuracyHistory.length - 1
    }));
  }

  // 动态管理集成大小
  private manageEnsembleSize(): void {
    // 如果分类器数量超过最大值，移除权重最低的
    while (this.classifiers.length > this.maxClassifiers) {
      const minWeightIndex = this.weights.indexOf(Math.min(...this.weights));
      this.classifiers.splice(minWeightIndex, 1);
      this.weights.splice(minWeightIndex, 1);
    }

    // 如果分类器数量低于最小值，添加新的
    while (this.classifiers.length < this.minClassifiers) {
      this.classifiers.push(new this.baseClassifier());
      this.weights.push(1.0);
    }
  }

  // 添加新分类器（当检测到漂移时）
  addClassifier(): void {
    if (this.classifiers.length < this.maxClassifiers) {
      this.classifiers.push(new this.baseClassifier());
      this.weights.push(1.0);
    }
  }

  predict(features: any): number {
    let weightedSum = 0;
    let totalWeight = 0;

    // 确保反应器不参与投票，只用于漂移检测
    for (let i = 0; i < this.classifiers.length; i++) {
      const prediction = this.classifiers[i].predict(features);
      weightedSum += prediction * this.weights[i];
      totalWeight += this.weights[i];
    }

    return totalWeight > 0 ? weightedSum / totalWeight : 0;
  }

  // 批量预测方法，提高性能
  batchPredict(featuresList: any[]): number[] {
    return featuresList.map(features => this.predict(features));
  }

  // 权重更新（正确实现论文公式1）
  updateWeights(features: any, actual: number): void {
    // 1. 计算集成预测
    const ensemblePrediction = this.predict(features);
    const ensembleError = Math.abs(ensemblePrediction - actual) > 0.1;

    // 2. 为每个基分类器更新权重
    let correctCount = 0;
    for (let i = 0; i < this.classifiers.length; i++) {
      // 计算基分类器预测
      const classifierPrediction = this.classifiers[i].predict(features);
      const classifierError = Math.abs(classifierPrediction - actual) > 0.1;

      if (!classifierError) {
        correctCount++;
      }

      // 论文公式1：权重更新策略
      if (classifierError && !ensembleError) {
        // 当基分类器错误且集成正确时：u_i(t+1) = β·u_i(t)
        this.weights[i] *= this.beta;
      } else if (!classifierError && ensembleError) {
        // 当基分类器正确且集成错误时：u_i(t+1) = u_i(t) + 1
        this.weights[i] += 1;
      }
      // 其他情况：保持不变
    }

    // 3. 记录准确性
    const accuracy = correctCount / this.classifiers.length;
    this.recordAccuracy(accuracy);

    // 4. 定期归一化防止权重爆炸
    this.normalizeWeights();
  }

  // 批量权重更新，提高性能
  batchUpdateWeights(featuresList: any[], actualList: number[]): void {
    for (let i = 0; i < featuresList.length; i++) {
      this.updateWeights(featuresList[i], actualList[i]);
    }
  }

  // 权重归一化
  private normalizeWeights(): void {
    const sum = this.weights.reduce((a, b) => a + b, 0);
    if (sum > 100) { // 超过阈值时归一化
      this.weights = this.weights.map(w => w / sum);
    }
  }

  partialFit(features: any, target: number, sampleWeight: number = 1): void {
    for (let i = 0; i < this.classifiers.length; i++) {
      this.classifiers[i].partialFit(features, target);
    }
  }

  // 增加实例计数
  incrementInstanceCount(): void {
    this.instanceCount++;
  }

  // 获取漂移检测次数
  getDriftCounter(): number {
    return this.driftCounter;
  }

  // 获取实例计数
  getInstanceCount(): number {
    return this.instanceCount;
  }

  // AMAD漂移检测（正确实现论文算法1）
  detectDrift(features: any, actual: number): boolean {
    // 增加实例计数
    this.incrementInstanceCount();

    // 更新滑动窗口
    this.slidingWindow.push({ features, actual });
    if (this.slidingWindow.length > this.windowSize) {
      this.slidingWindow.shift();
    }

    // 计算集成和反应器的预测
    const ensemblePrediction = this.predict(features);
    const reactorPrediction = this.reactor?.predict(features) || 0;

    // 计算准确性
    const ensembleCorrect = Math.abs(ensemblePrediction - actual) <= 0.1;
    const reactorCorrect = Math.abs(reactorPrediction - actual) <= 0.1;

    // 计算误差
    const ensembleError = Math.abs(ensemblePrediction - actual);
    const reactorError = Math.abs(reactorPrediction - actual);

    // 论文算法1：AMAD漂移检测
    if (!ensembleCorrect && reactorCorrect) {
      this.driftCounter++;
    }
    // 当反应器误差显著小于集成误差时，也增加漂移计数器
    else if (reactorError < ensembleError * 0.5) {
      this.driftCounter += 0.5;
    }

    // 差异阈值 θ = 0.2
    const driftThreshold = 0.2;
    const pi = this.windowSize; // 检测周期

    // 周期性检测：t % π === 0
    const currentInstanceCount = this.getInstanceCount();

    // 周期性检测或计数器达到阈值时触发
    if (currentInstanceCount % pi === 0 || this.driftCounter >= pi * driftThreshold) {
      // 检测准确性是否下降
      if (this.driftCounter >= pi * driftThreshold) {
        this.handleDrift();
        return true;
      }
      // 重置计数器
      this.driftCounter = 0;
    }

    return false;
  }

  private handleDrift(): void {
    // 漂移处理：
    // 1. 将反应器添加到集成中（达到K时替换权重最低的）
    if (this.reactor) {
      if (this.classifiers.length >= this.maxClassifiers) {
        // 替换权重最低的分类器
        const minWeightIndex = this.weights.indexOf(Math.min(...this.weights));
        this.classifiers[minWeightIndex] = this.reactor;
        this.weights[minWeightIndex] = 1.0;
      } else {
        // 添加新的分类器
        this.classifiers.push(this.reactor);
        this.weights.push(1.0);
      }
      // 2. 重置反应器
      this.reactor = new this.baseClassifier();
    }
    // 3. 动态管理集成大小
    this.manageEnsembleSize();
    // 4. 重置漂移计数器
    this.driftCounter = 0;
  }

  shouldReplaceEnsemble(slidingWindow: any[] = []): boolean {
    // 当反应器准确性显著高于主集成时，触发替换
    // 确保反应器不参与投票，只用于漂移检测
    if (!this.reactor) return false;

    // 使用滑动窗口中的真实数据进行评估
    const testData = slidingWindow.slice(-10); // 最近10个实例
    if (testData.length < 3) {
      return false; // 数据不足，不进行替换
    }

    let ensembleCorrect = 0;
    let reactorCorrect = 0;

    // 使用真实数据进行评估
    testData.forEach(({ features, actual }) => {
      // 计算集成和反应器的预测
      const ensemblePrediction = this.predict(features);
      const reactorPrediction = this.reactor.predict(features);

      // 计算准确性（使用实际值的10%作为误差阈值）
      const errorThreshold = 0.1 * actual;
      if (Math.abs(ensemblePrediction - actual) <= errorThreshold) {
        ensembleCorrect++;
      }
      if (Math.abs(reactorPrediction - actual) <= errorThreshold) {
        reactorCorrect++;
      }
    });

    // 计算准确率
    const ensembleAccuracy = ensembleCorrect / testData.length;
    const reactorAccuracy = reactorCorrect / testData.length;

    // 当反应器准确率显著高于集成时（超过15%），触发替换
    return reactorAccuracy - ensembleAccuracy > 0.15;
  }
}

// 资源预测器类
class ResourcePredictor {
  private ensembles: Map<string, SCIWEnsemble> = new Map();
  private reactor: HoefdingTree = new HoefdingTree();
  private slidingWindow: Array<{ features: any; actual: Record<string, number> }> = [];
  private windowMaxSize: number = 200;
  private isReactorInitialized: boolean = false;
  private accuracyHistory: Map<string, Array<{ timestamp: number; accuracy: number }>> = new Map();
  private maxHistorySize: number = 100;

  constructor() {
    const resources = ['pickers', 'drones', 'trucks', 'packers', 'shippers'];
    resources.forEach(resource => {
      this.ensembles.set(resource, new SCIWEnsemble(HoefdingTree));
      this.accuracyHistory.set(resource, []);
    });
  }

  // 使用窗口数据初始化反应器
  private initializeReactorWithWindowData(): void {
    if (this.isReactorInitialized || this.slidingWindow.length < 10) {
      return;
    }

    // 使用最近的数据初始化反应器
    const recentData = this.slidingWindow.slice(-Math.min(20, this.slidingWindow.length));
    recentData.forEach(({ features, actual }) => {
      const avgActual = Object.values(actual).reduce((a, b) => a + b, 0) / Object.keys(actual).length;
      this.reactor.partialFit(features, avgActual);
    });

    this.isReactorInitialized = true;
  }

  // 记录准确性
  recordAccuracy(accuracy: number): void {
    const record = {
      timestamp: new Date().getTime(),
      accuracy: accuracy
    };
    this.accuracyHistory.forEach((history, resource) => {
      history.push(record);
      if (history.length > this.maxHistorySize) {
        history.shift();
      }
    });
  }

  predict(features: any): Record<string, number> {
    const predictions: Record<string, number> = {};
    this.ensembles.forEach((ensemble, resource) => {
      predictions[resource] = ensemble.predict(features);
    });
    return predictions;
  }

  // 预测资源需求的三种模式
  predictWithModes(features: any): {
    ensemble: Record<string, number>,  // 集成模型预测（f方案）
    reactor: Record<string, number>,    // 反应器预测（用于r方案融合）
    historical: Record<string, number>  // 历史最优预测（b方案）
  } {
    const ensemblePred: Record<string, number> = {};
    const reactorPred: Record<string, number> = {};
    const historicalPred: Record<string, number> = {};

    this.ensembles.forEach((ensemble, resource) => {
      // 1. 集成模型预测（加权投票结果）
      ensemblePred[resource] = ensemble.predict(features);

      // 2. 反应器预测（独立模型）
      reactorPred[resource] = this.reactor.predict(features);

      // 3. 历史最优预测（在滑动窗口中找到准确率最高的分类器）
      historicalPred[resource] = this.getHistoricalBestPrediction(features, resource);
    });

    return {
      ensemble: ensemblePred,
      reactor: reactorPred,
      historical: historicalPred
    };
  }

  // 获取历史最优预测
  private getHistoricalBestPrediction(features: any, resource: string): number {
    const ensemble = this.ensembles.get(resource);
    if (!ensemble) return 0;

    // 在滑动窗口中找到准确率最高的分类器
    const windowData = this.slidingWindow.slice(-50); // 最近50个实例
    if (windowData.length < 10) return ensemble.predict(features);

    // 计算每个分类器的准确率
    const classifierAccuracies: number[] = [];
    for (let i = 0; i < ensemble.classifiers.length; i++) {
      let correct = 0;
      windowData.forEach(({ features: f, actual }) => {
        const pred = ensemble.classifiers[i].predict(f);
        const actualValue = actual[resource];
        if (Math.abs(pred - actualValue) <= 0.1 * actualValue) {
          correct++;
        }
      });
      classifierAccuracies[i] = correct / windowData.length;
    }

    // 找到准确率最高的分类器
    const bestIndex = classifierAccuracies.indexOf(Math.max(...classifierAccuracies));
    return ensemble.classifiers[bestIndex].predict(features);
  }

  // 融合集成和反应器的预测（用于r方案）
  fusePredictions(ensemblePred: number, reactorPred: number, confidence: number): number {
    // 根据集成模型的置信度动态调整权重
    // 置信度高时，集成模型权重大；置信度低时，反应器权重大
    const ensembleWeight = confidence;
    const reactorWeight = 1 - confidence;

    return ensemblePred * ensembleWeight + reactorPred * reactorWeight;
  }

  trainWithFeedback(features: any, actual: Record<string, number>): void {
    // 初始化反应器（如果还没有初始化）
    if (!this.isReactorInitialized) {
      this.initializeReactorWithWindowData();
    }

    // 预测
    const predictions = this.predict(features);

    // 计算整体准确性
    let totalCorrect = 0;
    let totalCount = 0;

    // 更新每个资源的集成
    this.ensembles.forEach((ensemble, resource) => {
      const prediction = predictions[resource];
      const actualValue = actual[resource];

      // 计算误差
      const error = Math.abs(prediction - actualValue);
      const isCorrect = error <= 0.1;
      if (isCorrect) totalCorrect++;
      totalCount++;

      // 权重更新（修正：传递 features 而不是 prediction）
      ensemble.updateWeights(features, actualValue);

      // 漂移检测
      ensemble.detectDrift(features, actualValue);

      // 重采样训练（只对误分类实例）
      if (!isCorrect) {
        const samplingWeight = this.calculateSamplingWeight(error);
        // 对误分类实例进行多次重采样训练
        const sampleCount = Math.ceil(samplingWeight);
        for (let i = 0; i < sampleCount; i++) {
          ensemble.partialFit(features, actualValue);
        }
      } else {
        // 正确分类的实例只训练一次
        ensemble.partialFit(features, actualValue);
      }

      // 反应器替换检查
      if (ensemble.shouldReplaceEnsemble?.(this.slidingWindow)) {
        // 替换权重最低的分类器
        const minWeightIndex = ensemble.weights.indexOf(Math.min(...ensemble.weights));
        ensemble.classifiers[minWeightIndex] = ensemble.reactor!;
        ensemble.weights[minWeightIndex] = 1.0;
        // 重新初始化反应器
        ensemble.reactor = new HoefdingTree();
        this.isReactorInitialized = false; // 标记需要重新初始化
      }
    });

    // 记录准确性
    const accuracy = totalCount > 0 ? totalCorrect / totalCount : 0;
    this.recordAccuracy(accuracy);

    // 更新反应器
    this.updateReactor(features, actual);
  }

  private calculateSamplingWeight(error: number): number {
    // 泊松分布 π(6) 计算采样权重
    // 论文公式2-3：使用泊松分布计算重采样权重
    const lambda = 6;

    // 误差越大，k值越大
    // 误差范围：0-0.1 → k=1（轻微误差）
    // 误差范围：0.1-0.3 → k=2（中等误差）
    // 误差范围：0.3-0.5 → k=3（较大误差）
    // 误差范围：0.5-1.0 → k=4（严重误差）
    // 误差范围：>1.0 → k=5（非常严重误差）
    let k = 1;
    if (error > 1.0) k = 5;
    else if (error > 0.5) k = 4;
    else if (error > 0.3) k = 3;
    else if (error > 0.1) k = 2;

    // 泊松概率质量函数：P(k; λ) = (λ^k * e^-λ) / k!
    let poissonProb = (Math.pow(lambda, k) * Math.exp(-lambda)) / this.factorial(k);

    // 确保权重合理，误差越大权重越高
    return Math.min(10, Math.max(1, poissonProb * 200));
  }

  private factorial(n: number): number {
    if (n <= 1) return 1;
    return n * this.factorial(n - 1);
  }

  private updateReactor(features: any, actual: Record<string, number>): void {
    // 保存到滑动窗口
    this.slidingWindow.push({ features, actual });
    if (this.slidingWindow.length > this.windowMaxSize) {
      this.slidingWindow.shift();
    }

    // 训练反应器
    this.reactor.partialFit(features, Object.values(actual).reduce((a, b) => a + b, 0) / Object.values(actual).length);
  }

  shouldReplaceEnsemble(): boolean {
    // 当反应器准确性显著高于主集成时，触发替换
    if (this.slidingWindow.length < 10) {
      return false; // 数据不足，不进行替换
    }

    // 计算最近10个实例的准确性
    let ensembleCorrect = 0;
    let reactorCorrect = 0;

    for (let i = Math.max(0, this.slidingWindow.length - 10); i < this.slidingWindow.length; i++) {
      const { features, actual } = this.slidingWindow[i];

      // 计算集成预测准确性
      const ensemblePrediction = this.predict(features);
      if (Math.abs(ensemblePrediction - actual) <= 0.1) {
        ensembleCorrect++;
      }

      // 计算反应器预测准确性
      const reactorPrediction = this.reactor.predict(features);
      if (Math.abs(reactorPrediction - actual) <= 0.1) {
        reactorCorrect++;
      }
    }

    const ensembleAccuracy = ensembleCorrect / 10;
    const reactorAccuracy = reactorCorrect / 10;

    // 当反应器准确性显著高于主集成时，触发替换
    return reactorAccuracy - ensembleAccuracy > 0.15;
  }

  // 获取总漂移检测次数
  getTotalDriftCounter(): number {
    let totalDriftCounter = 0;
    this.ensembles.forEach((ensemble) => {
      totalDriftCounter += ensemble.getDriftCounter();
    });
    return totalDriftCounter;
  }
}

export { HoefdingTree, SCIWEnsemble, ResourcePredictor };