// 逆向预测核心算法 - SCIW实现
import { ReversePredictionParams, ReversePredictionResult, FruitQuantityResult, FruitVarietyResult } from './types';
import { monitorPrediction } from './monitoring';
import { validateInput } from './validation';

// 后端响应类型
interface BackendResponse {
  status: string;
  data: {
    sciwParams: {
      efficiency: number;
      costFactor: number;
    };
    environmentalData: {
      current: {
        weatherIndex: number;
        terrainComplexity: number;
        fruitRipeness: number;
      };
      forecast: Array<{
        day: number;
        weatherIndex: number;
        temperature: number;
        humidity: number;
      }>;
    };
    costData: {
      laborUnitPrice: number;
      energyUnitPrice: number;
      lossRate: number;
      fixedCost: number;
    };
    varietyData: {
      currentMonth: number;
      defaultRatios: Record<string, number>;
      historicalRatios: Array<{
        year: number;
        month: number;
        ratios: Record<string, number>;
      }>;
    };
    historicalEfficiency: Array<{
      date: string;
      efficiency: number;
      weatherIndex: number;
      terrainComplexity: number;
    }>;
    historicalCost: Array<{
      date: string;
      costFactor: number;
      laborUnitPrice: number;
      energyUnitPrice: number;
    }>;
    resourceAvailability: {
      workers: number;
      drones: number;
      trucks: number;
      boxes: number;
    };
  };
  message: string;
  timestamp: string;
}

// 转换后端响应
export const transformBackendResponse = (response: BackendResponse) => {
  const data = response.data || {};
  const { sciwParams = {}, costData = {}, environmentalData = {}, varietyData = {}, resourceAvailability = {} } = data;

  return {
    // 基础因子
    efficiency: sciwParams.efficiency || 20,
    costPerUnit: sciwParams.costFactor || 0.5,

    // 环境上下文
    env: {
      weather: environmentalData.current?.weatherIndex || 2,
      isHilly: environmentalData.current?.terrainComplexity === 2,
      ripeness: environmentalData.current?.fruitRipeness || 80
    },

    // 财务约束
    financial: {
      laborPrice: costData.laborUnitPrice || 150,
      energyPrice: costData.energyUnitPrice || 8,
      lossRate: costData.lossRate || 5,
      fixed: costData.fixedCost || 500
    },

    // 品种数据
    variety: {
      currentMonth: varietyData.currentMonth || new Date().getMonth() + 1,
      defaultRatios: varietyData.defaultRatios || {
        '红富士': 0.4,
        '嘎啦': 0.3,
        '金冠': 0.2,
        '其他': 0.1
      }
    },

    // 资源可用性
    resources: {
      maxWorkers: resourceAvailability.workers || 50,
      maxDrones: resourceAvailability.drones || 10,
      maxTrucks: resourceAvailability.trucks || 5,
      maxBoxes: resourceAvailability.boxes || 1000
    },

    // 历史数据
    historical: {
      efficiency: data.historicalEfficiency || [],
      cost: data.historicalCost || []
    },

    // 天气预报
    forecast: environmentalData.forecast || []
  };
};

/**
 * 计算效率因子 η（斤/人/小时）
 * @param environmentalFeatures 环境特征
 * @param backendData 后端数据（可选）
 * @returns 效率因子
 */
function calculateEfficiency(
  environmentalFeatures?: ReversePredictionParams['environmentalFeatures'],
  backendData?: ReturnType<typeof transformBackendResponse>
): number {
  // 如果有后端提供的效率因子，优先使用
  if (backendData && backendData.efficiency) {
    return backendData.efficiency;
  }

  // 基础效率
  let baseEfficiency = 20; // 基础效率：20斤/人/小时

  if (!environmentalFeatures) {
    return baseEfficiency;
  }

  const { weatherIndex, fruitRipeness } = environmentalFeatures;

  // 天气影响因子
  const weatherFactor = {
    0: 0.4, // 极端天气
    1: 0.6, // 恶劣天气
    2: 1.0, // 正常天气
    3: 1.2  // 优秀天气
  }[weatherIndex] || 1.0;

  // 成熟度影响因子（成熟度越高，采摘效率越高，但包装要求也越高）
  const ripenessFactor = Math.min(1.3, 0.8 + (fruitRipeness / 100) * 0.5);

  // 计算最终效率
  const efficiency = baseEfficiency * weatherFactor * ripenessFactor;
  return Math.max(5, efficiency); // 最低效率保障
}

/**
 * 计算成本因子 ζ（元/斤）
 * @param costFeatures 成本特征
 * @param backendData 后端数据（可选）
 * @returns 成本因子
 */
function calculateCostFactor(
  costFeatures?: ReversePredictionParams['costFeatures'],
  backendData?: ReturnType<typeof transformBackendResponse>
): number {
  // 如果有后端提供的成本因子，优先使用
  if (backendData && backendData.costPerUnit) {
    return backendData.costPerUnit;
  }

  // 基础成本
  let baseCost = 0.5; // 基础成本：0.5元/斤

  if (!costFeatures) {
    return baseCost;
  }

  const { laborUnitPrice, energyUnitPrice, lossRate } = costFeatures;

  // 劳动力成本影响（标准化到基础成本）
  const laborFactor = Math.max(0.5, laborUnitPrice / 150); // 假设基础劳动力价格为150元/天

  // 能源成本影响
  const energyFactor = Math.max(0.8, energyUnitPrice / 8); // 假设基础能源价格为8元/升

  // 损耗率影响
  const lossFactor = 1 + (lossRate / 100);

  // 计算最终成本因子
  const costFactor = baseCost * laborFactor * energyFactor * lossFactor;
  return Math.max(0.2, costFactor); // 最低成本保障
}

/**
 * 利用历史数据进行在线演化，调整效率因子
 * @param weatherIndex 天气指数
 * @param backendData 后端数据
 * @returns 调整后的效率因子
 */
function adjustEfficiencyByHistory(
  weatherIndex: number,
  backendData?: ReturnType<typeof transformBackendResponse>
): number {
  if (!backendData || !backendData.historical.efficiency || backendData.historical.efficiency.length === 0) {
    return backendData?.efficiency || 20;
  }

  // 查找历史上相同天气指数的效率数据
  const historicalData = backendData.historical.efficiency.filter(
    item => item.weatherIndex === weatherIndex
  );

  if (historicalData.length === 0) {
    return backendData.efficiency;
  }

  // 计算平均效率
  const avgEfficiency = historicalData.reduce((sum, item) => sum + item.efficiency, 0) / historicalData.length;

  // 应用调整因子
  const adjustmentFactor = avgEfficiency / backendData.efficiency;
  const adjustedEfficiency = backendData.efficiency * adjustmentFactor;

  return Math.max(5, adjustedEfficiency);
}

/**
 * 场景1：目标产量逆向计算
 * @param params 逆向预测参数
 * @param efficiency 效率因子 η
 * @param costFactor 成本因子 ζ
 * @param backendData 后端数据（可选）
 * @returns 预测结果
 */
function calculateTargetYieldScenario(
  params: ReversePredictionParams,
  efficiency: number,
  costFactor: number,
  backendData?: ReturnType<typeof transformBackendResponse>
): ReversePredictionResult {
  const { targetQuantity, days, badFruitRate = 5, weather, salaryConfigs, largeFruit, mediumFruit, smallFruit } = params;

  // 计算需要的实际采摘总量（考虑坏果率）
  let requiredHarvestQuantity;
  let totalFruitWeight = 0;

  // 检查是否有大中小果输入
  let hasFruitInput = false;
  let providedFruitWeight = 0;

  // 计算用户提供的大中小果总重量
  if (largeFruit) {
    providedFruitWeight += largeFruit;
    hasFruitInput = true;
  }
  if (mediumFruit) {
    providedFruitWeight += mediumFruit;
    hasFruitInput = true;
  }
  if (smallFruit) {
    providedFruitWeight += smallFruit;
    hasFruitInput = true;
  }

  if (hasFruitInput) {
    // 如果用户输入了至少一个大中小果，使用用户输入的重量
    totalFruitWeight = providedFruitWeight;
    // 计算考虑坏果率后的总重量
    const badFruitRatio = badFruitRate / 100;
    requiredHarvestQuantity = totalFruitWeight / (1 - badFruitRatio);
  } else {
    // 如果用户没有输入大中小果，使用目标产量
    const badFruitRatio = badFruitRate / 100;
    requiredHarvestQuantity = targetQuantity / (1 - badFruitRatio);
  }

  // 计算每天需要完成的工作量
  const dailyRequiredQuantity = requiredHarvestQuantity / days;

  // 计算所需工人数
  const workingHoursPerDay = 8; // 每天工作8小时
  const workers = Math.ceil(dailyRequiredQuantity / (efficiency * workingHoursPerDay));

  // 约束检查：对比resourceAvailability.workers
  const maxWorkers = backendData?.resources.maxWorkers || 50;
  const workerAlert = workers > maxWorkers;

  // 计算成本
  const laborUnitPrice = backendData?.financial.laborPrice || params.costFeatures?.laborUnitPrice || 150;
  const energyUnitPrice = backendData?.financial.energyPrice || params.costFeatures?.energyUnitPrice || 8;
  const fixedCost = backendData?.financial.fixed || 500;
  const lossRate = backendData?.financial.lossRate || params.costFeatures?.lossRate || 5;

  // 计算各项成本
  const laborCost = workers * laborUnitPrice * days;
  const energyCost = (requiredHarvestQuantity / 1000) * energyUnitPrice * 2; // 假设每1000斤需要2升燃料
  const lossCost = requiredHarvestQuantity * (lossRate / 100) * 2; // 假设损耗成本为2元/斤
  const totalCost = laborCost + energyCost + lossCost + fixedCost;

  // 计算其他资源需求
  const drones = Math.max(0, Math.ceil(workers / 10)); // 每10个工人配1台无人机
  const trucks = Math.ceil(requiredHarvestQuantity / 1500); // 每1500斤需要1辆卡车
  const boxes = Math.ceil(requiredHarvestQuantity / 12); // 每12斤需要1个箱子
  const packers = Math.ceil(workers / 3); // 每3个采摘工配1个包装工
  const shippers = Math.ceil(trucks); // 每辆卡车配1个运输工

  // 自动匹配薪资配置
  const pickerConfig = salaryConfigs?.find(config =>
    config.position.includes('采摘') || config.position === '采摘工') || salaryConfigs?.[0];
  const packerConfig = salaryConfigs?.find(config =>
    config.position.includes('包装') || config.position === '包装工') || salaryConfigs?.[1] || salaryConfigs?.[0];

  // 计算果子数量
  let fruitQuantity;
  if (hasFruitInput) {
    // 如果用户输入了至少一个大中小果，使用用户输入的重量计算果子数量
    // 对于未输入的大中小果，需要根据比例预测
    let large = largeFruit || 0;
    let medium = mediumFruit || 0;
    let small = smallFruit || 0;

    // 计算用户已输入的大中小果总重量
    const providedWeight = large + medium + small;

    // 如果用户只输入了部分大中小果，根据比例预测其他部分
    if (providedWeight > 0) {
      // 计算已输入的大中小果占总重量的比例
      const providedRatio = providedWeight / totalFruitWeight;

      // 剩余重量需要按比例分配给未输入的大中小果
      const remainingWeight = totalFruitWeight - providedWeight;

      // 如果用户只输入了大果，预测中果和小果
      if (large > 0 && medium === 0 && small === 0) {
        medium = remainingWeight * 0.5 / (0.5 + 0.3); // 中果占剩余重量的5/8
        small = remainingWeight * 0.3 / (0.5 + 0.3);  // 小果占剩余重量的3/8
      }
      // 如果用户只输入了中果，预测大果和小果
      else if (medium > 0 && large === 0 && small === 0) {
        large = remainingWeight * 0.2 / (0.2 + 0.3);  // 大果占剩余重量的2/5
        small = remainingWeight * 0.3 / (0.2 + 0.3);  // 小果占剩余重量的3/5
      }
      // 如果用户只输入了小果，预测大果和中果
      else if (small > 0 && large === 0 && medium === 0) {
        large = remainingWeight * 0.2 / (0.2 + 0.5);  // 大果占剩余重量的2/7
        medium = remainingWeight * 0.5 / (0.2 + 0.5); // 中果占剩余重量的5/7
      }
      // 如果用户输入了大果和中果，预测小果
      else if (large > 0 && medium > 0 && small === 0) {
        small = remainingWeight; // 剩余重量全部分配给小果
      }
      // 如果用户输入了大果和小果，预测中果
      else if (large > 0 && small > 0 && medium === 0) {
        medium = remainingWeight; // 剩余重量全部分配给中果
      }
      // 如果用户输入了中果和小果，预测大果
      else if (medium > 0 && small > 0 && large === 0) {
        large = remainingWeight; // 剩余重量全部分配给大果
      }
    }

    // 使用计算后的大中小果重量计算果子数量
    fruitQuantity = calculateFruitQuantityWithSizes(requiredHarvestQuantity, large, medium, small);
  } else {
    // 如果用户没有输入大中小果，使用默认比例计算
    fruitQuantity = calculateFruitQuantity(requiredHarvestQuantity);
  }

  // 构建结果
  const result = {
    resources: {
      workers,
      drones,
      trucks,
      boxes,
      packers,
      shippers
    },
    time: {
      days,
      dailyRequiredQuantity: dailyRequiredQuantity.toFixed(2)
    },
    production: {
      targetQuantity: totalFruitWeight > 0 ? totalFruitWeight : targetQuantity,
      requiredHarvestQuantity: requiredHarvestQuantity.toFixed(2),
      badFruitRate
    },
    environment: {
      weather
    },
    cost: {
      workerCostPerDay: laborUnitPrice,
      workerCostType: '按天',
      packerCostPerDay: laborUnitPrice * 0.9, // 包装工工资稍低
      packerCostType: '按天',
      droneCostPerDay: 500,
      totalCost: totalCost.toFixed(2),
      remainingBudget: (params.budget - totalCost).toFixed(2),
      costBreakdown: {
        laborCost: laborCost.toFixed(2),
        energyCost: energyCost.toFixed(2),
        lossCost: lossCost.toFixed(2),
        fixedCost: fixedCost.toFixed(2)
      }
    },
    fruitQuantity,
    salaryConfigs: {
      pickerConfig: pickerConfig ? { id: pickerConfig.id, position: pickerConfig.position } : null,
      packerConfig: packerConfig ? { id: packerConfig.id, position: packerConfig.position } : null
    },
    weight: requiredHarvestQuantity.toFixed(2),
    sciwParams: {
      efficiency,
      costFactor
    },
    scenarioResult: {
      workerAlert,
      maxWorkers
    }
  };

  // 添加warning字段
  if (workerAlert) {
    result.warning = `预测需要 ${workers} 名工人，超过最大可用数量 ${maxWorkers}。建议调整采摘计划或增加工人招聘。`;
  }

  return result;
}

/**
 * 场景2：固定预算逆向计算
 * @param params 逆向预测参数
 * @param efficiency 效率因子 η
 * @param costFactor 成本因子 ζ
 * @param backendData 后端数据（可选）
 * @returns 预测结果
 */
function calculateFixedBudgetScenario(
  params: ReversePredictionParams,
  efficiency: number,
  costFactor: number,
  backendData?: ReturnType<typeof transformBackendResponse>
): ReversePredictionResult {
  const { budget, days, badFruitRate = 5, weather, salaryConfigs } = params;

  // 固定成本
  const fixedCost = backendData?.financial.fixed || 500;
  const availableBudget = budget - fixedCost;

  if (availableBudget <= 0) {
    throw new Error('预算不足以覆盖固定成本');
  }

  // 计算最大可承受产量
  // 公式：最大可承受产量 = (预算 - fixedCost) / costFactor
  const optimalWeight = availableBudget / costFactor;
  const badFruitRatio = badFruitRate / 100;
  const targetQuantity = optimalWeight * (1 - badFruitRatio);

  // 计算每天需要完成的工作量
  const dailyRequiredQuantity = optimalWeight / days;

  // 计算所需工人数
  const workingHoursPerDay = 8; // 每天工作8小时
  const workers = Math.ceil(dailyRequiredQuantity / (efficiency * workingHoursPerDay));

  // 约束检查：对比resourceAvailability.workers
  const maxWorkers = backendData?.resources.maxWorkers || 50;
  const workerAlert = workers > maxWorkers;

  // 计算各项成本
  const laborUnitPrice = backendData?.financial.laborPrice || params.costFeatures?.laborUnitPrice || 150;
  const energyUnitPrice = backendData?.financial.energyPrice || params.costFeatures?.energyUnitPrice || 8;
  const lossRate = backendData?.financial.lossRate || params.costFeatures?.lossRate || 5;

  const laborCost = workers * laborUnitPrice * days;
  const energyCost = (optimalWeight / 1000) * energyUnitPrice * 2;
  const lossCost = optimalWeight * (lossRate / 100) * 2;
  const totalCost = laborCost + energyCost + lossCost + fixedCost;

  // 计算其他资源需求
  const drones = Math.max(0, Math.ceil(workers / 10));
  const trucks = Math.ceil(optimalWeight / 1500);
  // 物料估算：根据算出的重量，调用calculateFruitQuantity，得出需要准备多少个boxes
  const fruitQuantity = calculateFruitQuantity(optimalWeight);
  const boxes = Math.ceil(optimalWeight / 12); // 每12斤需要1个箱子
  const packers = Math.ceil(workers / 3);
  const shippers = Math.ceil(trucks);

  // 自动匹配薪资配置
  const pickerConfig = salaryConfigs?.find(config =>
    config.position.includes('采摘') || config.position === '采摘工') || salaryConfigs?.[0];
  const packerConfig = salaryConfigs?.find(config =>
    config.position.includes('包装') || config.position === '包装工') || salaryConfigs?.[1] || salaryConfigs?.[0];

  // 构建结果
  const result = {
    resources: {
      workers,
      drones,
      trucks,
      boxes,
      packers,
      shippers
    },
    time: {
      days,
      dailyRequiredQuantity: dailyRequiredQuantity.toFixed(2)
    },
    production: {
      targetQuantity,
      requiredHarvestQuantity: optimalWeight.toFixed(2),
      badFruitRate
    },
    environment: {
      weather
    },
    cost: {
      workerCostPerDay: laborUnitPrice,
      workerCostType: '按天',
      packerCostPerDay: laborUnitPrice * 0.9,
      packerCostType: '按天',
      droneCostPerDay: 500,
      totalCost: totalCost.toFixed(2),
      remainingBudget: (budget - totalCost).toFixed(2),
      costBreakdown: {
        laborCost: laborCost.toFixed(2),
        energyCost: energyCost.toFixed(2),
        lossCost: lossCost.toFixed(2),
        fixedCost: fixedCost.toFixed(2)
      }
    },
    fruitQuantity,
    salaryConfigs: {
      pickerConfig: pickerConfig ? { id: pickerConfig.id, position: pickerConfig.position } : null,
      packerConfig: packerConfig ? { id: packerConfig.id, position: packerConfig.position } : null
    },
    weight: optimalWeight.toFixed(2),
    sciwParams: {
      efficiency,
      costFactor
    },
    scenarioResult: {
      optimalWeight
    }
  };

  // 添加warning字段
  if (workerAlert) {
    result.warning = `预测需要 ${workers} 名工人，超过最大可用数量 ${maxWorkers}。建议调整采摘计划或增加工人招聘。`;
  }

  return result;
}

/**
 * 场景3：品种相关性预测
 * @param params 逆向预测参数
 * @param efficiency 效率因子 η
 * @param costFactor 成本因子 ζ
 * @param backendData 后端数据（可选）
 * @returns 预测结果
 */
function calculateVarietyCorrelationScenario(
  params: ReversePredictionParams,
  efficiency: number,
  costFactor: number,
  backendData?: ReturnType<typeof transformBackendResponse>
): ReversePredictionResult {
  const { fruitVarieties, days, badFruitRate = 5, weather, salaryConfigs, correlationFeatures } = params;

  // 品种相关性预测场景必须提供水果品种信息
  if (!fruitVarieties || fruitVarieties.length === 0) {
    throw new Error('至少需要提供一个水果品种的重量信息');
  }

  // 获取品种权重矩阵
  let varietyWeights = getVarietyWeights(correlationFeatures);

  // 如果有后端数据，优先使用后端提供的默认比例
  if (backendData && backendData.variety.defaultRatios) {
    varietyWeights = backendData.variety.defaultRatios;
  }

  // 计算已知品种的总重量和总比例
  const knownWeight = fruitVarieties.reduce((sum, variety) => sum + variety.weight, 0);
  const knownRatio = fruitVarieties.reduce((sum, variety) => {
    const ratio = variety.ratio || varietyWeights[variety.variety] || 0;
    return sum + ratio;
  }, 0);

  // 计算总重量
  // 动态调整：如果用户输入了"红富士" 1000斤，总产量预测 = 1000 / 0.4
  const totalWeight = knownRatio > 0 ? knownWeight / knownRatio : knownWeight;

  // 计算各品种的重量
  // 然后再用剩下的比例分配给其他品种
  const predictedVarieties: FruitVarietyResult[] = Object.entries(varietyWeights).map(([variety, ratio]) => {
    const existingVariety = fruitVarieties.find(v => v.variety === variety);
    return {
      variety,
      weight: existingVariety ? existingVariety.weight : totalWeight * ratio,
      ratio
    };
  });

  // 计算坏果率影响
  const lossRate = backendData?.financial.lossRate || params.costFeatures?.lossRate || 5;
  const badFruitRatio = lossRate / 100;
  const requiredHarvestQuantity = totalWeight / (1 - badFruitRatio);

  // 计算每天需要完成的工作量
  const dailyRequiredQuantity = requiredHarvestQuantity / days;

  // 计算所需工人数
  const workingHoursPerDay = 8; // 每天工作8小时
  const workers = Math.ceil(dailyRequiredQuantity / (efficiency * workingHoursPerDay));

  // 约束检查：对比resourceAvailability.workers
  const maxWorkers = backendData?.resources.maxWorkers || 50;
  const workerAlert = workers > maxWorkers;

  // 计算成本
  const laborUnitPrice = backendData?.financial.laborPrice || params.costFeatures?.laborUnitPrice || 150;
  const energyUnitPrice = backendData?.financial.energyPrice || params.costFeatures?.energyUnitPrice || 8;
  const fixedCost = backendData?.financial.fixed || 500;

  const laborCost = workers * laborUnitPrice * days;
  const energyCost = (requiredHarvestQuantity / 1000) * energyUnitPrice * 2;
  const lossCost = requiredHarvestQuantity * (lossRate / 100) * 2;
  const totalCost = laborCost + energyCost + lossCost + fixedCost;

  // 计算其他资源需求
  const drones = Math.max(0, Math.ceil(workers / 10));
  const trucks = Math.ceil(requiredHarvestQuantity / 1500);
  const boxes = Math.ceil(requiredHarvestQuantity / 12);
  const packers = Math.ceil(workers / 3);
  const shippers = Math.ceil(trucks);

  // 自动匹配薪资配置
  const pickerConfig = salaryConfigs?.find(config =>
    config.position.includes('采摘') || config.position === '采摘工') || salaryConfigs?.[0];
  const packerConfig = salaryConfigs?.find(config =>
    config.position.includes('包装') || config.position === '包装工') || salaryConfigs?.[1] || salaryConfigs?.[0];

  // 计算果子数量
  const fruitQuantity = calculateFruitQuantity(requiredHarvestQuantity);

  // 构建结果
  const result = {
    resources: {
      workers,
      drones,
      trucks,
      boxes,
      packers,
      shippers
    },
    time: {
      days,
      dailyRequiredQuantity: dailyRequiredQuantity.toFixed(2)
    },
    production: {
      targetQuantity: totalWeight,
      requiredHarvestQuantity: requiredHarvestQuantity.toFixed(2),
      badFruitRate
    },
    environment: {
      weather
    },
    cost: {
      workerCostPerDay: laborUnitPrice,
      workerCostType: '按天',
      packerCostPerDay: laborUnitPrice * 0.9,
      packerCostType: '按天',
      droneCostPerDay: 500,
      totalCost: totalCost.toFixed(2),
      remainingBudget: (params.budget - totalCost).toFixed(2),
      costBreakdown: {
        laborCost: laborCost.toFixed(2),
        energyCost: energyCost.toFixed(2),
        lossCost: lossCost.toFixed(2),
        fixedCost: fixedCost.toFixed(2)
      }
    },
    fruitQuantity,
    fruitVarieties: predictedVarieties,
    salaryConfigs: {
      pickerConfig: pickerConfig ? { id: pickerConfig.id, position: pickerConfig.position } : null,
      packerConfig: packerConfig ? { id: packerConfig.id, position: packerConfig.position } : null
    },
    weight: requiredHarvestQuantity.toFixed(2),
    sciwParams: {
      efficiency,
      costFactor
    },
    scenarioResult: {
      varietyBreakdown: predictedVarieties
    }
  };

  // 添加warning字段
  if (workerAlert) {
    result.warning = `预测需要 ${workers} 名工人，超过最大可用数量 ${maxWorkers}。建议调整采摘计划或增加工人招聘。`;
  }

  return result;
}

/**
 * 获取品种权重矩阵
 * @param correlationFeatures 相关性特征
 * @returns 品种权重映射
 */
function getVarietyWeights(correlationFeatures?: ReversePredictionParams['correlationFeatures']): Record<string, number> {
  // 默认品种权重
  const defaultWeights: Record<string, number> = {
    '红富士': 0.4,
    '嘎啦': 0.3,
    '金冠': 0.2,
    '其他': 0.1
  };

  if (!correlationFeatures) {
    return defaultWeights;
  }

  const { month, plotHistoricalRecords } = correlationFeatures;

  // 基于月份调整权重
  const monthWeights: Record<number, Record<string, number>> = {
    1: { '红富士': 0.6, '嘎啦': 0.1, '金冠': 0.2, '其他': 0.1 },
    2: { '红富士': 0.5, '嘎啦': 0.1, '金冠': 0.2, '其他': 0.2 },
    3: { '红富士': 0.4, '嘎啦': 0.1, '金冠': 0.3, '其他': 0.2 },
    4: { '红富士': 0.3, '嘎啦': 0.2, '金冠': 0.3, '其他': 0.2 },
    5: { '红富士': 0.2, '嘎啦': 0.3, '金冠': 0.3, '其他': 0.2 },
    6: { '红富士': 0.1, '嘎啦': 0.4, '金冠': 0.3, '其他': 0.2 },
    7: { '红富士': 0.1, '嘎啦': 0.5, '金冠': 0.2, '其他': 0.2 },
    8: { '红富士': 0.2, '嘎啦': 0.4, '金冠': 0.2, '其他': 0.2 },
    9: { '红富士': 0.3, '嘎啦': 0.3, '金冠': 0.2, '其他': 0.2 },
    10: { '红富士': 0.4, '嘎啦': 0.2, '金冠': 0.2, '其他': 0.2 },
    11: { '红富士': 0.5, '嘎啦': 0.2, '金冠': 0.1, '其他': 0.2 },
    12: { '红富士': 0.6, '嘎啦': 0.1, '金冠': 0.1, '其他': 0.2 }
  };

  // 优先使用基于月份的权重
  if (month && monthWeights[month]) {
    return monthWeights[month];
  }

  // 其次使用历史记录
  if (plotHistoricalRecords && plotHistoricalRecords.length > 0) {
    // 使用最近一年的记录
    const latestRecord = plotHistoricalRecords.sort((a, b) => b.year - a.year)[0];
    if (latestRecord && latestRecord.varietyRatios) {
      const weights: Record<string, number> = {};
      latestRecord.varietyRatios.forEach(item => {
        weights[item.variety] = item.ratio;
      });
      return weights;
    }
  }

  return defaultWeights;
}

/**
 * 计算逆向预测结果
 * @param params 逆向预测参数
 * @param backendData 后端数据（可选）
 * @returns 预测结果
 */
export function calculateReversePrediction(
  params: ReversePredictionParams,
  backendData?: ReturnType<typeof transformBackendResponse>
): ReversePredictionResult {
  // 记录开始时间
  const startTime = Date.now();
  let result: ReversePredictionResult;
  let error: string | null = null;

  try {
    // 验证输入
    const validationResult = validateInput(params);
    if (!validationResult.isValid) {
      throw new Error(validationResult.error || '输入参数无效');
    }

    // 计算效率因子 η
    let efficiency = calculateEfficiency(params.environmentalFeatures, backendData);

    // 计算成本因子 ζ
    const costFactor = calculateCostFactor(params.costFeatures, backendData);

    // 利用历史数据进行在线演化
    // 权重更新：算法会对比历史数据，学习天气指数对效率的影响
    if (backendData && params.environmentalFeatures) {
      const weatherIndex = params.environmentalFeatures.weatherIndex;
      efficiency = adjustEfficiencyByHistory(weatherIndex, backendData);

      // 漂移检测：如果forecast显示未来天气指数变化，系统会自动调整效率系数
      if (backendData.forecast && backendData.forecast.length > 0) {
        const futureWeatherChanges = backendData.forecast.filter(day =>
          day.weatherIndex < 2 // 检测未来是否有恶劣天气
        );

        if (futureWeatherChanges.length > 0) {
          // 对未来恶劣天气的天数进行效率调整
          const avgFutureEfficiency = futureWeatherChanges.reduce((sum, day) => {
            return sum + adjustEfficiencyByHistory(day.weatherIndex, backendData);
          }, 0) / futureWeatherChanges.length;

          // 综合当前和未来的效率
          efficiency = (efficiency * 0.7 + avgFutureEfficiency * 0.3);
        }
      }
    }

    // 根据场景类型执行不同的计算
    switch (params.scenario) {
      case 'targetYield':
        result = calculateTargetYieldScenario(params, efficiency, costFactor, backendData);
        break;
      case 'fixedBudget':
        result = calculateFixedBudgetScenario(params, efficiency, costFactor, backendData);
        break;
      case 'varietyCorrelation':
        result = calculateVarietyCorrelationScenario(params, efficiency, costFactor, backendData);
        break;
      default:
        throw new Error('未知的场景类型');
    }
  } catch (e) {
    error = e instanceof Error ? e.message : '计算失败';
    throw e;
  } finally {
    // 计算执行时间
    const executionTime = Date.now() - startTime;

    // 监控预测执行
    monitorPrediction({
      params,
      result: result as any,
      executionTime,
      success: !error,
      error
    });
  }

  return result;
}

/**
 * 计算逆向预测结果（带后端数据）
 * @param params 逆向预测参数
 * @param backendResponse 后端响应
 * @returns 预测结果
 */
export function calculateReversePredictionWithBackend(
  params: ReversePredictionParams,
  backendResponse: BackendResponse
): ReversePredictionResult {
  const transformedData = transformBackendResponse(backendResponse);
  return calculateReversePrediction(params, transformedData);
}

/**
 * 计算果子数量
 * @param weight 重量（斤）
 * @returns 果子数量预测结果
 */
export function calculateFruitQuantity(weight: number): FruitQuantityResult {
  // 基于重量计算果子数量

  // 假设平均每个果子的重量
  const avgFruitWeight = 0.2; // kg

  // 计算总果子数量
  const totalFruits = Math.ceil(weight / avgFruitWeight);

  // 按比例分配大中小果
  const largeRatio = 0.2; // 大果占20%
  const midRatio = 0.5; // 中果占50%
  const smallRatio = 0.3; // 小果占30%

  // 计算大中小果的重量
  const largeWeight = weight * largeRatio;
  const midWeight = weight * midRatio;
  const smallWeight = weight * smallRatio;

  return {
    total: totalFruits,
    large: Math.ceil(totalFruits * largeRatio),
    mid: Math.ceil(totalFruits * midRatio),
    small: Math.ceil(totalFruits * smallRatio),
    largeWeight,
    midWeight,
    smallWeight,
    weight: weight.toFixed(2)
  };
}

/**
 * 根据用户输入的大中小果重量计算果子数量
 * @param totalWeight 总重量（斤）
 * @param largeFruit 大果重量（斤）
 * @param mediumFruit 中果重量（斤）
 * @param smallFruit 小果重量（斤）
 * @returns 果子数量预测结果
 */
function calculateFruitQuantityWithSizes(totalWeight: number, largeFruit: number, mediumFruit: number, smallFruit: number): FruitQuantityResult {
  // 假设不同大小果子的平均重量
  const largeFruitWeight = 0.3; // kg
  const mediumFruitWeight = 0.2; // kg
  const smallFruitWeight = 0.1; // kg

  // 计算各大小果子的数量
  const largeCount = Math.ceil(largeFruit / largeFruitWeight);
  const mediumCount = Math.ceil(mediumFruit / mediumFruitWeight);
  const smallCount = Math.ceil(smallFruit / smallFruitWeight);
  const totalCount = largeCount + mediumCount + smallCount;

  return {
    total: totalCount,
    large: largeCount,
    mid: mediumCount,
    small: smallCount,
    largeWeight: largeFruit,
    midWeight: mediumFruit,
    smallWeight: smallFruit,
    weight: totalWeight.toFixed(2)
  };
}
