SCIW算法核心模块



基于论文《基于增量加权的概念漂移数据流分类算法》(SCIW) 的完整实现。
📚 论文对应关系



模块	论文章节	核心公式
AMAD漂移检测器	2.2节	算法1
启发式权重更新器	2.1节	公式(1)
泊松重采样器	2.3节	公式(2-3)
在线学习框架	2.4节	算法2, 公式(4)
📁 文件结构



plaintext
sciw/
├── types.ts                    # 类型定义
├── SlidingWindow.ts            # 滑动窗口实现
├── AMADDriftDetector.ts        # AMAD漂移检测器
├── HeuristicWeightUpdater.ts   # 启发式权重更新器
├── PoissonResampler.ts         # 泊松重采样器
├── BaseClassifier.ts           # 基分类器实现
├── Reactor.ts                  # 反应器实现
├── OnlineLearner.ts            # 在线学习框架主控
├── index.ts                    # 入口文件
├── examples.ts                 # 使用示例
└── README.md                   # 本文件

🚀 快速开始
安装



typescript
import { OnlineLearner, createSCIWLearner } from './sciw';

创建学习器



typescript
const learner = createSCIWLearner(\['A', 'B', 'C']);

// 或使用自定义配置
const learner = new OnlineLearner({
maxClassifiers: 10,
initialClassifiers: 1,
amadConfig: { windowSize: 10, differenceRate: 0.2, initPeriod: 200 },
weightUpdateConfig: { penaltyFactor: 0.5, minWeight: 0.01, maxWeight: 100 },
poissonConfig: { lambda: 6 },
classes: \['A', 'B', 'C'],
});

处理数据流



typescript
// 单实例处理
const result = await learner.process(
{ feature1: 0.5, feature2: 0.8 },  // 特征
'A'                                 // 实际标签
);

// 批量处理
const results = await learner.processBatch(\[
{ features: { f1: 0.1 }, actual: 'A' },
{ features: { f1: 0.2 }, actual: 'B' },
]);

事件监听



typescript
learner.on('drift\_detected', (event) => {
console.log('检测到概念漂移!', event.data);
});

learner.on('classifier\_added', (event) => {
console.log('新增分类器:', event.data.classifierId);
});

learner.on('weight\_updated', (event) => {
console.log('权重更新:', event.data.weights);
});

获取统计



typescript
const stats = learner.getAccuracyStats();
console.log(stats);
// {
//   currentAccuracy: 0.85,
//   driftCount: 2,
//   totalPredictions: 100,
//   classifierCount: 3,
//   weightDistribution: { ... }
// }

📖 核心组件详解

1. AMADDriftDetector (漂移检测器)



论文对应: 2.2节, 算法1



检测概念漂移的核心机制：



监测集成模型与反应器在滑动窗口内的准确性差异
当"集成错误且反应器正确"次数超过阈值(w × θ)时判定漂移



typescript
const detector = new AMADDriftDetector({
windowSize: 10,      // w: 检测窗口大小 (10-50)
differenceRate: 0.2, // θ: 差异率阈值 (0.1-0.5)
initPeriod: 200,     // d: 初始化周期
}, reactor);

2. HeuristicWeightUpdater (权重更新器)



论文对应: 2.1节, 公式(1)



根据预测一致性动态调整分类器权重：



基分类器	集成	权重变化
❌ 错误	✅ 正确	× β (惩罚)
✅ 正确	❌ 错误	× (1+β) (提升)
一致	一致	不变



typescript
const updater = new HeuristicWeightUpdater({
penaltyFactor: 0.5, // β: 惩罚因子 (0 < β < 1)
minWeight: 0.01,
maxWeight: 100,
});

3. PoissonResampler (泊松重采样器)



论文对应: 2.3节, 公式(2-3)



对错误预测的实例分配更高权重：



plaintext
ωₜ = Poisson(6),  if 集成预测错误
ωₜ = 1,          if 集成预测正确



typescript
const resampler = new PoissonResampler({
lambda: 6, // 泊松分布参数
});

4. OnlineLearner (在线学习框架)



论文对应: 2.4节, 算法2



整合所有组件的主控类，实现完整的数据流处理流程。
🔧 与采摘预测系统集成



typescript
import { OnlineLearner, DEFAULT\_CONFIG } from './sciw';

// 创建适用于采摘预测的学习器
const harvestLearner = new OnlineLearner({
maxClassifiers: 10,
initialClassifiers: 1,
amadConfig: DEFAULT\_CONFIG.amad,
weightUpdateConfig: DEFAULT\_CONFIG.weightUpdate,
poissonConfig: DEFAULT\_CONFIG.poisson,
classes: \['高产', '中产', '低产'], // 产量等级
});

// 处理采摘预测
const result = await harvestLearner.process({
weather: 3,      // 天气指数
terrain: 1,      // 地形复杂度
ripeness: 90,   // 成熟度
}, '高产');

📊 参数敏感性



根据论文3.2.1节的参数敏感性分析：



参数	建议范围	默认值	说明
w	10-50	10	较小的w响应更快
θ	0.1-0.5	0.2	较小的θ更敏感
d	200	200	反应器初始化周期
β	0.3-0.7	0.5	惩罚因子
K	10	10	最大分类器数
📝 运行示例



bash

# 编译

npx tsc sciw/\*.ts

# 运行示例

node examples.js

📄 License



基于论文 SCIW 算法实现

