import xmApi from '@/services/xm';
import { HarvestingTask } from '@/types/harvesting';
import { message } from 'antd';
import { statusMap } from '../constants';

export const fetchPlanList = async (): Promise<HarvestingTask[]> => {
  try {
    const res = await xmApi.taskApi.getPlanList({
      pageNum: 1,
      pageSize: 1000,
    });

    const rawList = (res.list || res.records || res.data || []);
    const parsedList = rawList.map((plan: any) => {
      let parsedPlanSchemes = {
        recommended: {
          workers: plan.recommendWorkers || 0,
          drones: plan.recommendDrones || 0,
          trucks: plan.recommendTrucks || 0,
          boxes: plan.recommendBoxes || 0,
          days: plan.recommendDays || 1,
          packers: plan.recommendPackers || 0,
          shippers: plan.recommendShippers || 0,
          weight: plan.estimatedWeight ? plan.estimatedWeight.toString() : '0'
        }
      };
      let parsedInputData = {
        large: plan.fruitLarge || 0,
        mid: plan.fruitMid || 0,
        small: plan.fruitSmall || 0,
        terrainLabel: plan.harvestArea || plan.terrainFactor || '平原',
        weather: plan.weatherForecast || '晴天'
      };

      let createTime = plan.planCreateTime || plan.reportTime || plan.createTime || plan.create_time || '';
      if (createTime) {
        try {
          let date: Date;
          if (createTime.includes('T')) {
            date = new Date(createTime);
          } else if (createTime.includes('-') && !createTime.includes('/')) {
            date = new Date(createTime.replace(/-/g, '/'));
          } else {
            date = new Date(createTime);
          }
          if (!isNaN(date.getTime())) {
            const year = date.getFullYear();
            const month = String(date.getMonth() + 1).padStart(2, '0');
            const day = String(date.getDate()).padStart(2, '0');
            createTime = `${year}-${month}-${day}`;
          }
        } catch (e) {
          console.warn('时间格式化失败:', createTime);
        }
      }

      const taskName = plan.demandContent || plan.planName || `采摘计划_${plan.planId}`;

      const backendStatus = plan.planStatus || '草稿';
      let status = '待处理';
      if (plan.actualData) {
        status = '已归档';
      } else {
        status = statusMap[backendStatus] || '待处理';
      }

      let managerName = plan.managerName;
      if (!managerName) {
        if (plan.principalId === 'CZZF001') {
          managerName = '张明';
        } else if (plan.principalId === 'CZZF002') {
          managerName = '李华';
        } else {
          managerName = '未分配';
        }
      }

      let parsedActualData;
      if (plan.actualData) {
        if (typeof plan.actualData === 'string') {
          try {
            parsedActualData = JSON.parse(plan.actualData);
          } catch (e) {
            console.warn('解析 actualData 失败:', e);
            parsedActualData = null;
          }
        } else {
          parsedActualData = plan.actualData;
        }
      } else {
        parsedActualData = null;
      }

      return {
        ...plan,
        // ⚠️ 修复：不再把 planId 赋给 taskId，plan 和 task 是两个不同实体
        planId: plan.planId,
        id: plan.planId,
        taskName: taskName,
        createTime: createTime,
        status: status,
        planSchemes: parsedPlanSchemes,
        schemes: parsedPlanSchemes,
        inputData: parsedInputData,
        actualData: parsedActualData,
        harvestArea: plan.harvestArea || '未指定',
        area: plan.harvestArea || '未指定',
        manager: managerName,
        priority: plan.priority || '中',
        estimatedOutput: plan.totalTaskQuantity || plan.estimatedWeight || 0,
        estimatedWeight: plan.estimatedWeight || plan.totalTaskQuantity || 0,
        principalId: plan.principalId,
        executeRemark: plan.executeRemark
      };
    });

    message.success('计划列表加载成功');
    return parsedList;
  } catch (error) {
    console.error('加载计划列表失败：', error);
    message.error('加载计划列表失败，请稍后重试');
    return [];
  }
};

export const savePlan = async (plan: HarvestingTask): Promise<boolean> => {
  try {
    // 保存计划到服务器
    await xmApi.taskApi.savePlan(plan);
    message.success('计划保存成功');
    return true;
  } catch (error) {
    console.error('保存计划失败：', error);
    message.error('保存计划失败，请稍后重试');
    return false;
  }
};

export const updatePlanStatus = async (planId: string, status: string): Promise<boolean> => {
  try {
    await xmApi.taskApi.updatePlanStatus({ planId, status });
    message.success('状态更新成功');
    return true;
  } catch (error) {
    console.error('更新状态失败：', error);
    message.error('更新状态失败，请稍后重试');
    return false;
  }
};