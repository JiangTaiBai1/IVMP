// 测试脚本
import { runReversePrediction } from './index';
import { ReversePredictionParams } from './types';

// 测试场景1：目标产量逆向计算
async function testScenario1() {
  console.log('测试场景1：目标产量逆向计算');
  
  const params: ReversePredictionParams = {
    budget: 50000,
    targetQuantity: 20000, // 20000斤
    days: 5,
    badFruitRate: 5,
    terrain: 'plain',
    weather: 'sunny',
    environmentalFeatures: {
      weatherIndex: 3, // 优秀天气
      terrainComplexity: 1, // 平原
      fruitRipeness: 80 // 成熟度80%
    },
    costFeatures: {
      laborUnitPrice: 150, // 150元/天
      energyUnitPrice: 8, // 8元/升
      lossRate: 5 // 5%
    },
    scenario: 'targetYield'
  };

  try {
    const result = await runReversePrediction(params);
    console.log('场景1测试结果：', JSON.stringify(result, null, 2));
  } catch (error) {
    console.error('场景1测试失败：', error);
  }
}

// 测试场景2：固定预算逆向计算
async function testScenario2() {
  console.log('\n测试场景2：固定预算逆向计算');
  
  const params: ReversePredictionParams = {
    budget: 50000,
    targetQuantity: 10000, // 占位符
    days: 5,
    badFruitRate: 5,
    terrain: 'plain',
    weather: 'sunny',
    environmentalFeatures: {
      weatherIndex: 3, // 优秀天气
      terrainComplexity: 1, // 平原
      fruitRipeness: 80 // 成熟度80%
    },
    costFeatures: {
      laborUnitPrice: 150, // 150元/天
      energyUnitPrice: 8, // 8元/升
      lossRate: 5 // 5%
    },
    scenario: 'fixedBudget'
  };

  try {
    const result = await runReversePrediction(params);
    console.log('场景2测试结果：', JSON.stringify(result, null, 2));
  } catch (error) {
    console.error('场景2测试失败：', error);
  }
}

// 测试场景3：品种相关性预测
async function testScenario3() {
  console.log('\n测试场景3：品种相关性预测');
  
  const params: ReversePredictionParams = {
    budget: 50000,
    targetQuantity: 10000, // 占位符
    days: 5,
    badFruitRate: 5,
    terrain: 'plain',
    weather: 'sunny',
    environmentalFeatures: {
      weatherIndex: 3, // 优秀天气
      terrainComplexity: 1, // 平原
      fruitRipeness: 80 // 成熟度80%
    },
    costFeatures: {
      laborUnitPrice: 150, // 150元/天
      energyUnitPrice: 8, // 8元/升
      lossRate: 5 // 5%
    },
    correlationFeatures: {
      month: 10 // 10月份
    },
    fruitVarieties: [
      {
        variety: '红富士',
        weight: 5000 // 已知红富士5000斤
      }
    ],
    scenario: 'varietyCorrelation'
  };

  try {
    const result = await runReversePrediction(params);
    console.log('场景3测试结果：', JSON.stringify(result, null, 2));
  } catch (error) {
    console.error('场景3测试失败：', error);
  }
}

// 运行所有测试
async function runAllTests() {
  console.log('开始测试SCIW逆向预测算法');
  
  await testScenario1();
  await testScenario2();
  await testScenario3();
  
  console.log('\n测试完成');
}

// 执行测试
runAllTests();
