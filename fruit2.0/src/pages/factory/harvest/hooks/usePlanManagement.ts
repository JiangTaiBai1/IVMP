import { useCallback } from 'react';
import { message } from 'antd';
import xmApi from '@/services/xm';
import { serializeJson } from '@/utils/harvestingUtil';
import { HarvestingTask } from '@/types/harvesting';

export const usePlanManagement = (setLoading: (loading: boolean) => void, setPagination: (pagination: any) => void, fetchTaskList: () => Promise<void>) => {
  // 添加新规划（默认状态：待处理）
  const addPlan = useCallback(async (planData: any) => {
    setLoading(true);
    try {
      console.log('=== 开始创建计划 ===');
      console.log('1. 原始 planData:', planData);
      console.log('1.1 planData.manager:', planData.manager);
      console.log('1.2 planData.managerId:', planData.managerId);
      console.log('planData.schemes:', planData.schemes);
      console.log('planData.inputData:', planData.inputData);

      // ========== 只使用 taskApi 创建计划 ==========
      const planId = Date.now().toString();
      console.log('2. 生成的 planId:', planId);

      const totalWeight = (planData.inputData?.large || 0) + (planData.inputData?.mid || 0) + (planData.inputData?.small || 0);

      // 确保 schemes 数据结构正确（必须包含 workers, drones, trucks, boxes, days）
      const schemesToSave = {
        workers: planData.schemes?.workers || 0,
        drones: planData.schemes?.drones || 0,
        trucks: planData.schemes?.trucks || 0,
        boxes: planData.schemes?.boxes || 0,
        days: planData.schemes?.days || 1,
        weight: planData.schemes?.weight || totalWeight.toString(),
      };

      const now = new Date();
      const year = now.getFullYear();
      const month = String(now.getMonth() + 1).padStart(2, '0');
      const day = String(now.getDate()).padStart(2, '0');
      const hours = String(now.getHours()).padStart(2, '0');
      const minutes = String(now.getMinutes()).padStart(2, '0');
      const seconds = String(now.getSeconds()).padStart(2, '0');

      const currentTimeDisplay = `${year}-${month}-${day}`;
      const currentTimeStandard = `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
      const planCreateTimeDate = `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;

      // 构建计划请求数据，包含所有需要的字段
      const fullDataToSave = {
        inputData: planData.inputData,
        schemes: { recommended: schemesToSave },
        taskName: `采摘计划_${planId}`,
        harvestArea: planData.inputData?.terrainLabel || "默认区域",
        priority: planData.priority || "中",
        manager: planData.manager || "待指定",
        managerId: planData.managerId || "adm_001",
        estimatedWeight: totalWeight,
      };
      const serializedFullData = serializeJson(fullDataToSave);

      // 获取当前用户信息
      const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}');
      const currentUserId = userInfo.userId || 'czzf_zhangming';

      // 定义有效的用户ID列表
      const validUserIds = ['CZZF001', 'CZZF002'];

      // 验证并设置principalId
      let principalId = planData.managerId || currentUserId;
      // 确保使用有效的用户ID
      if (!validUserIds.includes(principalId)) {
        principalId = 'CZZF001'; // 默认使用有效的用户ID
      }

      // 构建包含新字段的请求数据
      const planDataRequest = {
        planId: planId,
        planName: `采摘计划_${planId}`,
        harvestArea: planData.inputData?.terrainLabel || "默认区域",
        priority: planData.priority || "中",
        principalId: principalId, // 使用验证后的负责人ID
        managerName: planData.manager || "待指定",
        fruitLarge: planData.inputData?.large || 0,
        fruitMid: planData.inputData?.mid || 0,
        fruitSmall: planData.inputData?.small || 0,
        estimatedWeight: totalWeight,
        terrainFactor: planData.inputData?.terrainLabel || "平原",
        weatherForecast: planData.inputData?.weather || "晴天",
        recommendWorkers: schemesToSave.workers || 0,
        recommendDrones: schemesToSave.drones || 0,
        recommendTrucks: schemesToSave.trucks || 0,
        recommendPackers: Math.ceil(totalWeight / 100) || 0,
        recommendShippers: Math.ceil(totalWeight / 150) || 0,
        recommendBoxes: schemesToSave.boxes || 0,
        recommendDays: schemesToSave.days || 1,
        estimatedTotal: totalWeight,
        estimatedLoad: totalWeight,
        startTime: currentTimeStandard,
        endTime: currentTimeStandard,
        demandContent: planData.inputData?.terrainLabel
          ? `${planData.inputData.terrainLabel}采摘任务，预计产量${totalWeight}kg`
          : "采摘任务需求",
        totalTaskQuantity: totalWeight,
        planStatus: "已下达",
        createUserId: currentUserId,
        createTime: currentTimeStandard,
        planCreateTime: planCreateTimeDate,
        executeRemark: planData.remark || '',
        archiveTime: null
      };

      const planResult = await xmApi.taskApi.addPlan(planDataRequest);

      // 保存成功后重置到第一页并重新加载
      setPagination(prev => ({
        ...prev,
        current: 1,
      }));
      await fetchTaskList();
      message.success(`规划保存成功，计划ID：${planId}`);
    } catch (error: any) {
      console.error('=== 创建计划失败 ===');
      console.error('错误类型:', error.constructor.name);
      console.error('错误消息:', error.message);
      console.error('完整错误对象:', error);
      console.error('响应数据:', error.response?.data);
      console.error('响应状态:', error.response?.status);
      message.error('保存规划失败，请重试');
    } finally {
      setLoading(false);
    }
  }, [setLoading, setPagination, fetchTaskList]);

  // 更新规划
  const updatePlan = useCallback(async (planId: string, updateData: Partial<HarvestingTask>) => {
    setLoading(true);
    try {
      // 获取当前用户信息
      const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}');
      const currentUserId = userInfo.userId || 'czzf_zhangming';

      // 定义有效的用户ID列表
      const validUserIds = ['CZZF001', 'CZZF002'];

      // 验证并设置principalId
      let principalId = updateData.managerId || currentUserId;
      // 确保使用有效的用户ID
      if (!validUserIds.includes(principalId)) {
        principalId = 'CZZF001'; // 默认使用有效的用户ID
      }

      // 转换字段名以匹配后端期望的格式（包含新字段）
      const backendData = {
        planId: planId,
        planName: updateData.taskName,
        harvestArea: updateData.area || updateData.harvestArea,
        priority: updateData.priority,
        principalId: principalId, // 使用验证后的负责人ID
        managerName: updateData.manager,
        fruitLarge: updateData.fruitLarge || updateData.inputData?.large || 0,
        fruitMid: updateData.fruitMid || updateData.inputData?.mid || 0,
        fruitSmall: updateData.fruitSmall || updateData.inputData?.small || 0,
        estimatedWeight: updateData.estimatedWeight,
        terrainFactor: updateData.terrainFactor || updateData.inputData?.terrainLabel,
        weatherForecast: updateData.weatherForecast || updateData.inputData?.weather,
        recommendWorkers: updateData.recommendWorkers || updateData.planSchemes?.recommended?.workers || 0,
        recommendDrones: updateData.recommendDrones || updateData.planSchemes?.recommended?.drones || 0,
        recommendTrucks: updateData.recommendTrucks || updateData.planSchemes?.recommended?.trucks || 0,
        recommendPackers: updateData.recommendPackers || Math.ceil((updateData.estimatedWeight || 0) / 100) || 0,
        recommendShippers: updateData.recommendShippers || Math.ceil((updateData.estimatedWeight || 0) / 150) || 0,
        recommendBoxes: updateData.recommendBoxes || updateData.planSchemes?.recommended?.boxes || 0,
        recommendDays: updateData.recommendDays || updateData.planSchemes?.recommended?.days || 1,
        estimatedTotal: updateData.estimatedTotal || updateData.estimatedWeight,
        estimatedLoad: updateData.estimatedLoad || updateData.estimatedWeight,
        startTime: updateData.startTime,
        endTime: updateData.endTime,
        archiveTime: updateData.archiveTime,
        demandContent: updateData.taskName,
        totalTaskQuantity: updateData.estimatedWeight,
        planStatus: updateData.planStatus || updateData.status, // 使用 planStatus 字段
        executeRemark: updateData.executeRemark,
        createUserId: currentUserId,
        createTime: updateData.createTime
      };

      // 调用更新计划接口
      const result = await xmApi.taskApi.updatePlan(backendData);
      console.log('更新计划结果:', result);

      // 更新成功后重新加载数据
      await fetchTaskList();
      message.success('规划更新成功');
    } catch (error: any) {
      console.error('更新计划失败:', error);
      message.error('更新规划失败，请重试');
    } finally {
      setLoading(false);
    }
  }, [setLoading, fetchTaskList]);

  // 删除规划
  const deletePlan = useCallback(async (planId: string) => {
    setLoading(true);
    try {
      // 调用删除计划接口
      const result = await xmApi.taskApi.deletePlan(planId);
      console.log('删除计划结果:', result);

      // 删除成功后重新加载数据
      await fetchTaskList();
      message.success('规划删除成功');
    } catch (error: any) {
      console.error('删除计划失败:', error);
      message.error('删除规划失败，请重试');
    } finally {
      setLoading(false);
    }
  }, [setLoading, fetchTaskList]);

  return {
    addPlan,
    updatePlan,
    deletePlan
  };
};
