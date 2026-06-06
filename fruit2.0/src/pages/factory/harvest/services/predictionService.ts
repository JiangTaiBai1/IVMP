import { useCallback, useEffect, useRef } from 'react';
import { ResourcePredictor } from '../models/prediction';
import { EnvFactors, ResourceQuota } from '../types';
import { getPersistPlans } from '../utils/storage';

// 特征工程函数
export const useExtractFeatures = (envFactors: EnvFactors, resourceQuota: ResourceQuota) => {
  const extractFeatures = useCallback((values: any, weatherData?: any) => {
    const { large, mid, small, terrain, weather } = values;
    const { unitWeights } = resourceQuota;
    const totalWeight = large * unitWeights.large + mid * unitWeights.mid + small * unitWeights.small;

    // 地形和天气系数
    const tCoef = envFactors.terrain.find((t) => t.key === terrain)?.coefficient || 1;
    const wCoef = envFactors.weather.find((w) => w.key === weather)?.coefficient || 1;

    // 时序特征
    const now = new Date();
    const hourOfDay = now.getHours();
    const dayOfWeek = now.getDay();

    // 真实天气数据特征
    const weatherFeatures = weatherData ? {
      temperature: weatherData.temperature || 20,
      humidity: weatherData.humidity || 60,
      weather_index: weatherData.weatherIndex || 2,
      harvest_suitability: weatherData.harvestSuitability || 80,
    } : {
      temperature: 20,
      humidity: 60,
      weather_index: 2,
      harvest_suitability: 80,
    };

    return {
      // 订单特征
      large_orders: large,
      mid_orders: mid,
      small_orders: small,
      total_weight: totalWeight,

      // 环境因子
      terrain_coef: tCoef,
      weather_coef: wCoef,

      // 时序特征
      hour_of_day: hourOfDay,
      day_of_week: dayOfWeek,

      // 真实天气特征
      ...weatherFeatures,

      // 历史统计特征（简化版）
      avg_order_size: totalWeight / (large + mid + small || 1),
    };
  }, [envFactors, resourceQuota]);

  return extractFeatures;
};

// 机器学习预测器
export const useResourcePredictor = (plans: any[], extractFeatures: (values: any, weatherData?: any) => any) => {
  const resourcePredictor = useRef<ResourcePredictor>(new ResourcePredictor());

  // 模拟历史数据训练
  useEffect(() => {
    // 使用现有计划数据进行初始训练
    plans.forEach(plan => {
      if (plan.details) {
        // 模拟天气数据
        const weatherData = {
          temperature: 18 + Math.random() * 10,
          humidity: 50 + Math.random() * 30,
          weatherIndex: Math.floor(Math.random() * 4),
          harvestSuitability: 70 + Math.random() * 20
        };

        const features = extractFeatures({
          large: plan.large,
          mid: plan.mid,
          small: plan.small,
          terrain: plan.terrain || 'hilly',
          weather: plan.weather || 'sunny'
        }, weatherData);

        const actual = {
          pickers: plan.details.workers || 0,
          drones: plan.details.drones || 0,
          trucks: plan.details.trucks || 0,
          packers: Math.ceil((plan.large + plan.mid + plan.small) / 100),
          shippers: Math.ceil((plan.large + plan.mid + plan.small) / 150)
        };

        resourcePredictor.current.trainWithFeedback(features, actual);
      }
    });
  }, [plans, extractFeatures]);

  return resourcePredictor;
};

// 历史数据获取和处理函数
export const useHistoricalData = () => {
  const getHistoricalData = useCallback(() => {
    try {
      const plans = getPersistPlans();

      // 处理历史数据，转换为训练数据格式
      const historicalData = plans.map(plan => {
        // 提取输入特征
        const input = plan.inputData;
        const features = {
          large: input.large,
          mid: input.mid,
          small: input.small,
          terrain: 'hilly', // 默认值
          weather: 'sunny' // 默认值
        };

        // 提取实际使用的资源数据
        const actual = {
          pickers: plan.actualData?.usedWorkers || plan.schemes.recommended.workers,
          drones: plan.actualData?.usedDrones || plan.schemes.recommended.drones,
          trucks: plan.actualData?.usedTrucks || plan.schemes.recommended.trucks,
          packers: Math.ceil((input.large + input.mid + input.small) / 100),
          shippers: Math.ceil((input.large + input.mid + input.small) / 150)
        };

        return { features, actual, timestamp: plan.create_time };
      });

      return historicalData;
    } catch (error) {
      console.error('获取历史数据失败:', error);
      return [];
    }
  }, []);

  return getHistoricalData;
};

// 测试算法预测效果的函数
export const testPredictionAccuracy = (resourcePredictor: any, testData: any[]) => {
  try {
    if (!testData || testData.length === 0) {
      console.log('测试数据为空');
      return { accuracy: 0, predictions: [] };
    }

    let correctPredictions = 0;
    const predictions = [];

    testData.forEach(({ features, actual }) => {
      const prediction = resourcePredictor.predict(features);
      predictions.push({
        features,
        actual,
        predicted: prediction
      });

      // 计算预测准确性
      let totalError = 0;
      let count = 0;

      Object.keys(actual).forEach(key => {
        if (prediction[key] !== undefined) {
          const error = Math.abs(prediction[key] - actual[key]) / (actual[key] || 1);
          totalError += error;
          count++;
        }
      });

      if (count > 0) {
        const avgError = totalError / count;
        if (avgError <= 0.1) {
          correctPredictions++;
        }
      }
    });

    const accuracy = correctPredictions / testData.length;
    console.log(`预测准确率: ${(accuracy * 100).toFixed(2)}%`);
    console.log(`测试样本数: ${testData.length}`);
    console.log(`正确预测数: ${correctPredictions}`);

    return { accuracy, predictions };
  } catch (error) {
    console.error('测试预测准确性时出错:', error);
    return { accuracy: 0, predictions: [] };
  }
};
