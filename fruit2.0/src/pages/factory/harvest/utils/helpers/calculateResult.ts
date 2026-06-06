import { message } from 'antd';
import { EnvFactors, ResourceQuota } from '../types';

export interface CalculateResultParams {
  large: number;
  mid: number;
  small: number;
  terrain: string;
  weather: string;
}

export interface CalculateResultOptions {
  mode: string;
  userSpecifiedDays?: number;
  envFactors: EnvFactors;
  resourceQuota: ResourceQuota;
  resourcePredictor: any;
  extractFeatures: (values: any) => any;
}

export const calculateResult = (
  values: CalculateResultParams,
  options: CalculateResultOptions
) => {
  const { large, mid, small, terrain, weather } = values;
  const { mode, userSpecifiedDays, envFactors, resourceQuota, resourcePredictor, extractFeatures } = options;
  const { unitWeights } = resourceQuota;

  // 计算总重量
  const totalWeight =
    large * unitWeights.large +
    mid * unitWeights.mid +
    small * unitWeights.small;

  // 环境系数
  const tCoef = envFactors.terrain.find(t => t.key === terrain)?.coefficient || 1;
  const wCoef = envFactors.weather.find(w => w.key === weather)?.coefficient || 1;
  const envCoefficient = tCoef * wCoef;

  // 物理约束参数
  const baseCapacities = {
    worker: 100, // 每人每天采摘能力(kg)
    drone: 200,
    truck: 1500,
    packerRatio: 100,
    shipperRatio: 150
  };

  // 提取特征
  const features = extractFeatures(values);
  const mlPredictions = resourcePredictor.current.predictWithModes(features);

  // ========== 关键修改：确保天数一致 ==========
  // 如果有用户指定天数，所有方案都使用这个天数
  const days = userSpecifiedDays || Math.max(1, Math.ceil(totalWeight / (baseCapacities.worker * 10 * envCoefficient)));

  // 根据不同模式计算ML预测的工人数（用于后续融合）
  let mlWorkers: number;
  switch (mode) {
    case 'f':
      mlWorkers = mlPredictions.ensemble.pickers || 10;
      break;
    case 'r':
      const confidence = 0.7;
      mlWorkers = resourcePredictor.current.fusePredictions(
        mlPredictions.ensemble.pickers || 10,
        mlPredictions.reactor.pickers || 10,
        confidence
      );
      break;
    case 'b':
      mlWorkers = mlPredictions.historical.pickers || 10;
      break;
    default:
      mlWorkers = 10;
  }

  // 根据物理约束计算所需工人数
  const physicalWorkers = Math.max(1, Math.ceil(totalWeight / (days * baseCapacities.worker * envCoefficient)));

  // 根据模式确定效率因子和融合权重
  let efficiencyFactor: number;
  let mlWeight: number;

  switch (mode) {
    case 'f': // 精简效能：追求效率，人力多
      efficiencyFactor = 1.2;
      mlWeight = 0.3; // 物理约束权重更高
      break;
    case 'r': // 智慧推荐：平衡方案
      efficiencyFactor = 1.0;
      mlWeight = 0.5; // 均衡
      break;
    case 'b': // 稳健防漂：保守方案，人力少
      efficiencyFactor = 0.8;
      mlWeight = 0.7; // ML权重更高（保守）
      break;
    default:
      efficiencyFactor = 1.0;
      mlWeight = 0.5;
  }

  // 融合ML预测和物理约束
  const workers = Math.ceil(mlWorkers * mlWeight + physicalWorkers * efficiencyFactor * (1 - mlWeight));

  // 计算其他资源
  const drones = Math.max(1, Math.ceil(workers / 3));
  const trucks = Math.max(1, Math.ceil(totalWeight / baseCapacities.truck));
  const packers = Math.max(1, Math.ceil(totalWeight / baseCapacities.packerRatio));
  const shippers = Math.max(1, Math.ceil(totalWeight / baseCapacities.shipperRatio));
  const boxes = Math.max(1, Math.ceil(totalWeight / 12));

  // 调试信息
  console.log(`模式 ${mode} 计算调试:`, {
    totalWeight,
    envCoefficient,
    days,
    workers,
    drones,
    trucks,
    packers,
    shippers,
    mlWorkers,
    physicalWorkers,
    efficiencyFactor
  });

  return {
    workers,
    drones,
    trucks,
    packers,
    shippers,
    boxes,
    days, // 所有方案天数相同
    weight: totalWeight.toFixed(2)
  };
};

export const onRunPrediction = (
  values: CalculateResultParams,
  userSpecifiedDays: number | undefined,
  setPlanResult: (results: any) => void,
  setEditablePlan: (plan: any) => void,
  setSelectedKey: (key: string) => void,
  resourcePredictor: any,
  extractFeatures: (values: any) => any,
  envFactors: EnvFactors,
  resourceQuota: ResourceQuota,
  editingPlanId: string | null
) => {
  const results = {
    f: calculateResult(values, { mode: 'f', userSpecifiedDays, envFactors, resourceQuota, resourcePredictor, extractFeatures }),
    b: calculateResult(values, { mode: 'b', userSpecifiedDays, envFactors, resourceQuota, resourcePredictor, extractFeatures }),
    r: calculateResult(values, { mode: 'r', userSpecifiedDays, envFactors, resourceQuota, resourcePredictor, extractFeatures }),
  };
  setPlanResult(results);
  setEditablePlan(results.r);
  setSelectedKey('r');

  // Extract features and update model
  const features = extractFeatures(values);
  // 修正：使用传统方法计算的工人数量来训练模型，避免循环依赖
  const traditionalWorkers = Math.ceil((values.large + values.mid + values.small) / 1000);
  resourcePredictor.current.trainWithFeedback(features, {
    pickers: traditionalWorkers,
    drones: results.r.drones,
    trucks: results.r.trucks,
    packers: results.r.packers || 0,
    shippers: results.r.shippers || 0
  });

  if (editingPlanId) {
    message.success('已重新生成预测方案，可调整后更新任务 #' + editingPlanId);
  } else {
    message.success('仿真模型已完成全维度推演');
  }
};