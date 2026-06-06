import { message } from 'antd';
import dayjs from 'dayjs';
import { calculateResult } from './helpers';
import type { DayWeather } from '@/services/weatherApi';

interface SalaryConfig {
  baseSalary: number;
  performanceSalary: number;
  overtimeRate: number;
}

export const handlePredict = async (values: any) => {
  try {
    const { large, mid, small, terrain, weather, workers, drones, trucks, boxes, priority, dateRange } = values;
    const totalFruit = (large || 0) + (mid || 0) + (small || 0);
    
    if (totalFruit === 0) {
      message.warning('请输入果子数量');
      return null;
    }
    
    // 计算预估时间
    const estimatedDays = Math.ceil(totalFruit / (workers * 500));
    
    // 模拟预测结果
    const result = {
      workers: workers || 5,
      drones: drones || 2,
      trucks: trucks || 1,
      boxes: boxes || totalFruit,
      days: estimatedDays,
      totalWeight: totalFruit,
      cost: {
        totalCost: (workers || 5) * 200 * estimatedDays + (drones || 2) * 100 * estimatedDays
      }
    };
    
    message.success('预测成功');
    return result;
  } catch (error) {
    console.error('预测失败:', error);
    message.error('预测失败，请重试');
    return null;
  }
};

export const calculateReversePrediction = async (values: any, salaryConfigs: SalaryConfig[], weatherForecast: DayWeather[]) => {
  try {
    const { budget, targetQuantity, dateRange, badFruitRate } = values;
    
    if (!budget || !targetQuantity) {
      message.warning('请输入预算和目标产量');
      return null;
    }
    
    // 模拟逆向预测结果
    const result = {
      fruitQuantity: {
        large: Math.floor(targetQuantity * 0.4),
        mid: Math.floor(targetQuantity * 0.4),
        small: Math.floor(targetQuantity * 0.2)
      },
      environment: {
        terrain: 'plain',
        weather: 'sunny'
      },
      workers: Math.floor(budget / 200 / 5),
      drones: Math.floor(budget / 1000),
      trucks: Math.floor(budget / 500),
      boxes: targetQuantity
    };
    
    message.success('逆向预测成功');
    return result;
  } catch (error) {
    console.error('逆向预测失败:', error);
    message.error('逆向预测失败，请重试');
    return null;
  }
};

export const validatePredictionConsistency = (reverseParams: any, reverseResult: any) => {
  try {
    // 1. 计算正向预测结果
    const formValues = {
      large: reverseResult.fruitQuantity?.large || 0,
      mid: reverseResult.fruitQuantity?.mid || 0,
      small: reverseResult.fruitQuantity?.small || 0,
      terrain: reverseResult.environment?.terrain || 'plain',
      weather: reverseResult.environment?.weather || 'sunny',
      workers: reverseResult.workers || 5,
      drones: reverseResult.drones || 2,
      trucks: reverseResult.trucks || 1,
      boxes: reverseResult.boxes || 0,
      priority: '中'
    };
    
    const forwardResult = calculateResult(formValues, 0.92);

    // 2. 比较关键指标
    const comparisons = {
      workers: {
        reverse: reverseResult.workers,
        forward: forwardResult.workers,
        tolerance: 0.2 // 20% tolerance
      },
      drones: {
        reverse: reverseResult.drones,
        forward: forwardResult.drones,
        tolerance: 0.2
      },
      trucks: {
        reverse: reverseResult.trucks,
        forward: forwardResult.trucks,
        tolerance: 0.1
      },
      boxes: {
        reverse: reverseResult.boxes,
        forward: forwardResult.boxes,
        tolerance: 0.1
      }
    };

    // 3. 检查一致性
    let allConsistent = true;
    const inconsistencies: string[] = [];

    Object.entries(comparisons).forEach(([key, data]) => {
      if (data.reverse !== undefined && data.forward !== undefined && data.reverse > 0 && data.forward > 0) {
        const diff = Math.abs(data.reverse - data.forward) / Math.max(data.reverse, data.forward);
        if (diff > data.tolerance) {
          allConsistent = false;
          inconsistencies.push(`${key} (${data.reverse} vs ${data.forward})`);
        }
      }
    });

    // 4. 显示验证结果
    if (allConsistent) {
      message.success('预测一致性验证通过：逆向和正向预测结果一致');
    } else {
      message.warning(`预测一致性验证发现差异：${inconsistencies.join(', ')}`);
    }

    return {
      allConsistent,
      forwardResult
    };
  } catch (error) {
    console.error('验证预测一致性时出错:', error);
    message.error('验证预测一致性时出错');
    return {
      allConsistent: false,
      forwardResult: null
    };
  }
};

export const extractFeatures = (values: any, envFactors: any) => {
  const { large = 0, mid = 0, small = 0, terrain = 'plain', weather = 'sunny' } = values;
  
  const totalFruit = large + mid + small;
  const sizeRatio = {
    large: large / totalFruit || 0,
    mid: mid / totalFruit || 0,
    small: small / totalFruit || 0
  };
  
  const tCoef = envFactors.terrain.find((t: any) => t.key === terrain)?.coefficient || 1;
  const wCoef = envFactors.weather.find((w: any) => w.key === weather)?.coefficient || 1;
  
  return {
    totalFruit,
    sizeRatio,
    terrainCoef: tCoef,
    weatherCoef: wCoef
  };
};