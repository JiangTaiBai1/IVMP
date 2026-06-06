import { useCallback, useRef } from 'react';
import { message, Modal } from 'antd';
import dayjs from 'dayjs';
import { calculateResult } from '../utils/helpers';
import { usePredictions } from './usePredictions';
import { sciwPredict, sciwHealthCheck, mapFormToSCIWRequest, mapSCIWResultToFrontend } from '@/services/sciwPrediction';
import { runPrediction, buildPredictionParams } from '../prediction';
import { fetchBackendData } from '../services/taskService';

export const usePrediction = (
  setLoading: (loading: boolean) => void,
  form: any,
  setIsReversePrediction: (isReverse: boolean) => void,
  setDayDifferenceData: (data: any) => void,
  setModalState: (state: any) => void,
  setPlanResult: (result: any) => void,
  setEditablePlan: (plan: any) => void,
  setSelectedKey: (key: string) => void,
  setSmartPredictionResult: (result: any) => void,  // 改为必需参数
  onPredictionRecorded?: (features: any, predicted: any) => void,
  fetchTaskList?: () => Promise<void>,  // 添加fetchTaskList参数用于刷新任务列表
  setFilteredPlans?: (plans: any[]) => void,  // 添加setFilteredPlans参数用于重置筛选列表
  handleTableChange?: (page: number, pageSize: number) => void  // 添加handleTableChange参数用于重置分页
) => {
  const { runSmartPrediction, runReversePrediction } = usePredictions();
  const debounceTimerRef = useRef<NodeJS.Timeout | null>(null);

  // 智能预测计算函数
  const handlePredict = useCallback(async (values: any, salaryConfigs: any[], weatherForecast: any[], smartPredictionScenario: string) => {
    try {
      setLoading(true);
      console.log('🚀 [智能预测] 开始预测');
      console.log('🚀 [智能预测] values:', values);
      console.log('🚀 [智能预测] values.managerId:', values.managerId);

      // 直接调用 SCIW 预测逻辑，拿到结果后通过回调同步到 OrderManage 的 state
      const sciwAvailable = await sciwHealthCheck();
      
      if (sciwAvailable) {
        try {
          const sciwReq = mapFormToSCIWRequest(
            { ...values },
            smartPredictionScenario,
            `智能预测-${dayjs().format('YYYYMMDD-HHmmss')}`,
          );
          
          const sciwResult = await sciwPredict(sciwReq);
          const frontendResult = mapSCIWResultToFrontend(sciwResult, sciwReq);
          
          // 关键修复：将表单中的managerId添加到预测结果中
          frontendResult.managerId = values.managerId;
          frontendResult.manager = values.managerId === 'CZZF001' ? '张明' : 
                                   values.managerId === 'CZZF002' ? '李华' : '未分配';
          console.log('🚀 [SCIW] 设置负责人:', frontendResult.managerId, frontendResult.manager);
          
          setSmartPredictionResult(frontendResult);
          
          // 预测完成后刷新任务列表
          if (fetchTaskList) {
            await fetchTaskList();
          }
          
          // 关键修复：预测完成后立即重置分页到第一页
          if (handleTableChange) {
            handleTableChange(1, 10);
          }
          
          message.success('智能预测完成！（SCIW Python 后端）');
          return;
        } catch (sciwErr) {
          console.error('[SCIW Python] 调用失败，降级到本地预测:', sciwErr);
        }
      }

      // 降级：本地预测
      const { targetQuantity, budget, dateRange, fruitVarieties, largeFruit, mediumFruit, smallFruit } = values;
      const days = dateRange ? dayjs(dateRange[1]).diff(dayjs(dateRange[0]), 'day') + 1 : 5;
      const startDate = dateRange ? dayjs(dateRange[0]).format('YYYY-MM-DD') : dayjs().format('YYYY-MM-DD');
      const safeWeatherForecast = Array.isArray(weatherForecast) ? weatherForecast : [];
      const selectedWeatherData = safeWeatherForecast.slice(0, days);
      const avgWeatherIndex = selectedWeatherData.length > 0
        ? Math.round(selectedWeatherData.reduce((sum, d) => sum + d.weatherIndex, 0) / selectedWeatherData.length)
        : 2;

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
      const localResult = await runPrediction(predictionParams, backendResponse);
      
      // 关键修复：将表单中的managerId添加到预测结果中
      localResult.managerId = values.managerId;
      localResult.manager = values.managerId === 'CZZF001' ? '张明' : 
                           values.managerId === 'CZZF002' ? '李华' : '未分配';
      console.log('🚀 [本地预测] 设置负责人:', localResult.managerId, localResult.manager);
      
      setSmartPredictionResult(localResult);

      if (onPredictionRecorded && localResult.resources) {
        onPredictionRecorded(
          { targetQuantity, budget, days, weatherIndex: avgWeatherIndex, badFruitRate, largeFruit, mediumFruit, smallFruit },
          {
            workers: localResult.resources.workers,
            drones: localResult.resources.drones,
            trucks: localResult.resources.trucks,
            packers: localResult.resources.packers,
            shippers: localResult.resources.shippers,
            totalCost: parseFloat(localResult.cost?.totalCost) || 0,
            weight: parseFloat(localResult.weight) || 0
          },
        );
      }

      // 预测完成后刷新任务列表
      if (fetchTaskList) {
        await fetchTaskList();
      }
      
      // 关键修复：预测完成后立即重置分页到第一页
      if (handleTableChange) {
        handleTableChange(1, 10);
      }

      if (localResult.warning) {
        message.warning(localResult.warning);
      }

      message.success('智能预测完成！（本地预测引擎）');

    } catch (error) {
      console.error('智能预测失败:', error);
      message.error(error instanceof Error ? error.message : '智能预测失败');
    } finally {
      setLoading(false);
    }
  }, [runSmartPrediction, setLoading, setSmartPredictionResult, onPredictionRecorded, fetchTaskList, setFilteredPlans, handleTableChange]);

  // 防抖处理的预测函数
  const debouncedPredict = useCallback((values: any, salaryConfigs: any[], weatherForecast: any[], smartPredictionScenario: string) => {
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }
    debounceTimerRef.current = setTimeout(() => {
      handlePredict(values, salaryConfigs, weatherForecast, smartPredictionScenario);
    }, 500);
  }, [handlePredict]);

  // 常规预测函数（仅接受values参数，用于ForwardPredictionForm）
  const handleForwardPrediction = useCallback(async (values: any) => {
    try {
      setLoading(true);
      console.log('常规预测表单值:', values);

      // 调用智能预测，但场景设为targetYield
      await runSmartPrediction(values, [], [], 'targetYield', onPredictionRecorded);

    } catch (error) {
      console.error('常规预测失败:', error);
      message.error(error instanceof Error ? error.message : '常规预测失败');
    } finally {
      setLoading(false);
    }
  }, [runSmartPrediction, setLoading, onPredictionRecorded]);

  // 逆向预测计算函数 - 集成SCIW算法
  const calculateReversePrediction = useCallback(async (values: any, salaryConfigs: any[], weatherForecast: any[]) => {
    try {
      setLoading(true);
      console.log('逆向预测表单值:', values);

      const result = await runReversePrediction(values, salaryConfigs, weatherForecast, onPredictionRecorded);

      // 5. 保存预测结果（hook 已经处理）
      // setFruitQuantityResult(result.fruitQuantity);
      // setReversePredictionResult(result);

      // 6. 显示结果摘要
      const resultSummary = {
        workers: result.resources.workers,
        cost: result.cost.totalCost,
        weight: result.weight,
        days: result.time.days,
        workerAlert: result.scenarioResult?.workerAlert
      };

      console.log('SCIW预测结果摘要:', resultSummary);

      // 7. 检查工人警报
      if (result.scenarioResult?.workerAlert) {
        Modal.warning({
          title: '资源预警',
          content: `预测需要 ${result.resources.workers} 名工人，超过最大可用数量 ${result.scenarioResult?.maxWorkers}。建议调整采摘计划或增加工人招聘。`,
          okText: '我知道了'
        });
      }

      // 8. 逆向预测完成 — 直接把结果展示为 planResult，不自动切换模式
      const reverseAsPlan = {
        workers:  result.resources?.workers  || 0,
        drones:   result.resources?.drones   || 0,
        trucks:   result.resources?.trucks   || 0,
        boxes:    result.resources?.boxes    || 0,
        packers:  result.resources?.packers  || 0,
        shippers: result.resources?.shippers || 0,
        days:     result.time?.days          || 1,
        weight:   result.weight              || '0',
        totalCost:              result.cost?.totalCost              || 0,
        remainingBudget:        result.cost?.remainingBudget        || 0,
        targetQuantity:         result.production?.targetQuantity   || 0,
        requiredHarvestQuantity: result.production?.requiredHarvestQuantity || 0,
      };
      setPlanResult({ f: reverseAsPlan, r: reverseAsPlan, b: reverseAsPlan });
      setEditablePlan(reverseAsPlan);
      setSelectedKey('r');

      message.success('逆向预测完成！');
    } catch (error) {
      console.error('逆向预测失败:', error);
      message.error(error instanceof Error ? error.message : '逆向预测失败');
    } finally {
      setLoading(false);
    }
  }, [runReversePrediction, setLoading, form, setIsReversePrediction, setDayDifferenceData, setModalState, setPlanResult, setEditablePlan, setSelectedKey]);

  return {
    handlePredict,
    debouncedPredict,
    handleForwardPrediction,
    calculateReversePrediction
  };
};
