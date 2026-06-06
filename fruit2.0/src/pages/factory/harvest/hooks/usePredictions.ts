import { useState, useCallback } from 'react';
import { message } from 'antd';
import dayjs from 'dayjs';
import { runPrediction, buildPredictionParams, PredictionParams } from '../prediction';
import { fetchBackendData } from '../services/taskService';
import { DayWeather } from '@/services/weatherApi';
import {
  sciwPredict,
  sciwHealthCheck,
  mapFormToSCIWRequest,
  mapSCIWResultToFrontend,
} from '@/services/sciwPrediction';

interface UsePredictionsReturn {
  smartPredictionResult: any;
  setSmartPredictionResult: (result: any) => void;
  reversePredictionResult: any;
  fruitQuantityResult: any;
  loading: boolean;
  runSmartPrediction: (values: any, salaryConfigs: any[], weatherForecast: DayWeather[], smartPredictionScenario?: string, onPredictionRecorded?: (features: any, predicted: any) => void) => Promise<void>;
  runReversePrediction: (values: any, salaryConfigs: any[], weatherForecast: DayWeather[], onPredictionRecorded?: (features: any, predicted: any) => void) => Promise<any>;
}

export function usePredictions(): UsePredictionsReturn {
  const [smartPredictionResult, setSmartPredictionResult] = useState<any>(null);
  const [reversePredictionResult, setReversePredictionResult] = useState<any>(null);
  const [fruitQuantityResult, setFruitQuantityResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const runSmartPrediction = useCallback(async (values: any, salaryConfigs: any[], weatherForecast: DayWeather[] = [], smartPredictionScenario: string = 'targetYield', onPredictionRecorded?: (features: any, predicted: any) => void) => {
    try {
      setLoading(true);
      console.log('🚀 [usePredictions] runSmartPrediction 被调用，managerId:', values.managerId);

      const { targetQuantity, budget, dateRange, fruitVarieties, largeFruit, mediumFruit, smallFruit } = values;

      const days = dateRange ? dayjs(dateRange[1]).diff(dayjs(dateRange[0]), 'day') + 1 : 5;
      const startDate = dateRange ? dayjs(dateRange[0]).format('YYYY-MM-DD') : dayjs().format('YYYY-MM-DD');

      const safeWeatherForecast = Array.isArray(weatherForecast) ? weatherForecast : [];
      const selectedWeatherData = safeWeatherForecast.slice(0, days);
      const avgWeatherIndex = selectedWeatherData.length > 0
        ? Math.round(selectedWeatherData.reduce((sum, d) => sum + d.weatherIndex, 0) / selectedWeatherData.length)
        : 2;

      // ---- 优先走 SCIW Python 后端 ----
      const sciwAvailable = await sciwHealthCheck();
      if (sciwAvailable) {
        try {
          console.log('[SCIW Python] 开始调用 SCIW 预测...');
          const sciwReq = mapFormToSCIWRequest(
            { 
              ...values, 
              targetQuantity, 
              budget, 
              fruitVarieties, 
              largeFruit, 
              mediumFruit, 
              smallFruit,
              weatherData: selectedWeatherData  // 传递完整的天气数据
            },
            smartPredictionScenario,
            `智能预测-${dayjs().format('YYYYMMDD-HHmmss')}`,
          );
          console.log('[SCIW Python] 请求参数:', sciwReq);
          
          const sciwResult = await sciwPredict(sciwReq);
          console.log('[SCIW Python] 原始结果:', sciwResult);
          
          const frontendResult = mapSCIWResultToFrontend(sciwResult, sciwReq);
          console.log('[SCIW Python] 转换后的前端结果:', frontendResult);

          // 关键修复：将表单中的managerId添加到预测结果中
          frontendResult.managerId = values.managerId;
          frontendResult.manager = values.managerId === 'CZZF001' ? '张明' : 
                                   values.managerId === 'CZZF002' ? '李华' : '未分配';
          console.log('🚀 [SCIW] 设置负责人:', frontendResult.managerId, frontendResult.manager);

          setSmartPredictionResult(frontendResult);
          setFruitQuantityResult(frontendResult.fruitQuantity);

          if (onPredictionRecorded) {
            onPredictionRecorded(
              { targetQuantity, budget, days, weatherIndex: avgWeatherIndex, largeFruit, mediumFruit, smallFruit },
              { workers: frontendResult.resources.workers, totalCost: frontendResult.cost.totalCost, weight: parseFloat(frontendResult.weight) },
            );
          }

          message.success('智能预测完成！（SCIW Python 后端）');
          return;
        } catch (sciwErr) {
          console.error('[SCIW Python] 调用失败:', sciwErr);
          message.warning('SCIW 后端调用失败，使用本地预测引擎...');
          // 继续执行本地预测，不 return
        }
      } else {
        console.log('[SCIW Python] SCIW 后端不可用，使用本地预测引擎...');
      }

      // ---- 降级：本地 JS 预测 ----
      console.log('[本地JS] 开始本地预测...');
      const backendResponse = await fetchBackendData();
      const badFruitRate = backendResponse?.data?.costData?.badFruitRate || 5;

      const predictionParams = buildPredictionParams(
        { ...values, targetQuantity, budget, fruitVarieties, largeFruit, mediumFruit, smallFruit, scenario: smartPredictionScenario },
        backendResponse,
        salaryConfigs,
        avgWeatherIndex,
        selectedWeatherData,
        days,
        startDate
      );

      const result = await runPrediction(predictionParams, backendResponse);

      console.log('[本地JS] 智能预测结果:', result);
      
      // 关键修复：将表单中的managerId添加到预测结果中
      result.managerId = values.managerId;
      result.manager = values.managerId === 'CZZF001' ? '张明' : 
                       values.managerId === 'CZZF002' ? '李华' : '未分配';
      console.log('🚀 [本地JS] 设置负责人:', result.managerId, result.manager);
      
      setSmartPredictionResult(result);
      setFruitQuantityResult(result.fruitQuantity);

      if (result.warning) {
        message.warning(result.warning);
      }

      if (onPredictionRecorded && result.resources) {
        const features = {
          targetQuantity,
          budget,
          days,
          weatherIndex: avgWeatherIndex,
          badFruitRate,
          largeFruit,
          mediumFruit,
          smallFruit
        };
        const predicted = {
          workers: result.resources.workers,
          drones: result.resources.drones,
          trucks: result.resources.trucks,
          packers: result.resources.packers,
          shippers: result.resources.shippers,
          totalCost: parseFloat(result.cost?.totalCost) || 0,
          weight: parseFloat(result.weight) || 0
        };
        onPredictionRecorded(features, predicted);
      }

      message.success('智能预测完成！（本地预测引擎）');
    } catch (error) {
      console.error('智能预测失败:', error);
      message.error(error instanceof Error ? error.message : '智能预测失败');
    } finally {
      setLoading(false);
    }
  }, []);

  const runReversePredictionCallback = useCallback(async (values: any, salaryConfigs: any[], weatherForecast: DayWeather[] = [], onPredictionRecorded?: (features: any, predicted: any) => void): Promise<any> => {
    try {
      setLoading(true);

      const { budget, targetQuantity, dateRange, badFruitRate, scenario, fruitVarieties } = values;

      const days = dateRange ? dayjs(dateRange[1]).diff(dayjs(dateRange[0]), 'day') + 1 : 5;
      const startDate = dateRange ? dayjs(dateRange[0]).format('YYYY-MM-DD') : dayjs().format('YYYY-MM-DD');

      const safeWeatherForecast = Array.isArray(weatherForecast) ? weatherForecast : [];
      const selectedWeatherData = safeWeatherForecast.slice(0, days);
      const avgWeatherIndex = selectedWeatherData.length > 0
        ? Math.round(selectedWeatherData.reduce((sum, d) => sum + d.weatherIndex, 0) / selectedWeatherData.length)
        : 2;

      const backendResponse = await fetchBackendData();

      const predictionParams = buildPredictionParams(
        { ...values, budget, targetQuantity, badFruitRate, scenario, fruitVarieties },
        backendResponse,
        salaryConfigs,
        avgWeatherIndex,
        selectedWeatherData,
        days,
        startDate
      );

      const result = await runPrediction(predictionParams, backendResponse);

      setReversePredictionResult(result);
      setFruitQuantityResult(result.fruitQuantity);

      if (result.scenarioResult?.workerAlert) {
        message.warning(`预测需要 ${result.resources.workers} 名工人，超过最大可用数量 ${result.scenarioResult?.maxWorkers}。`);
      }

      if (onPredictionRecorded && result.resources) {
        const features = {
          targetQuantity,
          budget,
          days,
          weatherIndex: avgWeatherIndex,
          badFruitRate,
          scenario
        };
        const predicted = {
          workers: result.resources.workers,
          drones: result.resources.drones,
          trucks: result.resources.trucks,
          packers: result.resources.packers,
          shippers: result.resources.shippers,
          totalCost: parseFloat(result.cost?.totalCost) || 0,
          weight: parseFloat(result.weight) || 0
        };
        onPredictionRecorded(features, predicted);
      }

      message.success('逆向预测完成！');
      return result;
    } catch (error) {
      console.error('逆向预测失败:', error);
      message.error(error instanceof Error ? error.message : '逆向预测失败');
      throw error;
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    smartPredictionResult,
    setSmartPredictionResult,
    reversePredictionResult,
    fruitQuantityResult,
    loading,
    runSmartPrediction,
    runReversePrediction: runReversePredictionCallback
  };
}