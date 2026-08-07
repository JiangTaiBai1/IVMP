import xmApi from '@/services/xm';
import dayjs from 'dayjs';
import { serializeJson } from '@/utils/harvestingUtil';

// 解析任务数据
export const parseTaskList = (taskList: any[]) => {
  return taskList.map((plan: any) => {
    // 从后端数据中提取字段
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

    // 查找并格式化时间字段（只保留日期）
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

    // 确保任务名称有默认值
    const taskName = plan.demandContent || plan.planName || `采摘计划_${plan.planId}`;

    // 处理状态字段（后端使用 planStatus）
    const backendStatus = plan.planStatus || '草稿';
    // 映射后端状态到前端状态
    let status = '待处理';
    if (plan.actualData) {
      status = '已归档';
    } else {
      const statusMap: Record<string, string> = {
        '已下达': '待处理',
        '执行中': '执行中',
        '已完成': '已归档',
        '草稿': '待处理',
        '待执行': '待处理',
        '待处理': '待处理',
        '已归档': '已归档',
      };
      status = statusMap[backendStatus] || '待处理';
    }

    // 根据principalId设置managerName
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

    // 解析 actualData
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
      planId: plan.planId,
      id: plan.planId,
      taskId: plan.planId,
      taskName: taskName,
      createTime: createTime,
      create_time: createTime,
      status: status,
      plan_status: status,
      planSchemes: parsedPlanSchemes,
      schemes: parsedPlanSchemes,
      inputData: parsedInputData,
      actualData: parsedActualData,
      harvestArea: plan.harvestArea || '未指定',
      area: plan.harvestArea || plan.allocationArea || '未知区域',
      manager: managerName,
      priority: plan.priority || '中',
      estimatedOutput: plan.totalTaskQuantity || plan.estimatedWeight || 0,
      estimatedWeight: plan.estimatedWeight || plan.totalTaskQuantity || 0,
      totalWeight: plan.totalTaskQuantity || plan.estimatedYield || 0,
      weather: plan.weatherForecast || plan.weather || '',
      terrain: plan.terrainFactor || '',
      days: plan.recommendDays || plan.days || 0,
      workers: plan.recommendWorkers || plan.totalWorkers || 0,
      cost: plan.estimatedCost || 0,
      principalId: plan.principalId,
      executeRemark: plan.executeRemark
    };
  });
};

// 获取任务列表
export const fetchTaskList = async () => {
  try {
    // 获取所有数据（设置足够大的 pageSize）
    const res = await xmApi.taskApi.getPlanList({
      pageNum: 1,
      pageSize: 1000,
    });

    // 解析每个计划的 JSON 字符串字段
    const rawList = (res.list || res.records || res.data || []);
    const parsedList = parseTaskList(rawList);

    return parsedList;
  } catch (error) {
    console.error('加载计划列表失败：', error);
    throw error;
  }
};

// 获取采摘负责人列表
export const fetchHarvestingManagers = async () => {
  try {
    const res = await xmApi.userApi.getUserListDetail({ pageNum: 1, pageSize: 200 });
    const allUsers: any[] = res?.list || res?.rows || res?.data || [];

    // 优先按角色名筛选
    let managers = allUsers.filter((u: any) => {
      const role = u.roleName || '';
      return role.includes('采摘总负责') || role.includes('负责人');
    });

    // 兜底：按已知ID筛选
    if (managers.length === 0) {
      managers = allUsers.filter((u: any) => {
        const id = String(u.userId || u.id || '');
        return id === 'CZZF001' || id === 'CZZF002';
      });
    }

    if (managers.length > 0) {
      return managers.map((u: any) => ({
        userId: u.userId || u.id,
        userName: u.userName || u.name,
        role: u.roleName,
      }));
    }

    // 最终兜底
    return [
      { userId: 'CZZF001', userName: '张明', role: '采摘总负责人' },
      { userId: 'CZZF002', userName: '李华', role: '采摘总负责人' },
    ];
  } catch (error) {
    console.error('加载采摘负责人列表失败：', error);
    return [
      { userId: 'CZZF001', userName: '张明', role: '采摘总负责人' },
      { userId: 'CZZF002', userName: '李华', role: '采摘总负责人' },
    ];
  }
};

// 获取后端数据（供预测算法使用）
export const fetchBackendData = async () => {
  try {
    const [taskRes, userRes] = await Promise.all([
      xmApi.taskApi.getPlanList({ pageNum: 1, pageSize: 1000 }),
      xmApi.userApi.getUserListDetail({ pageNum: 1, pageSize: 500 }),
    ]);

    const taskList: any[] = taskRes?.list || taskRes?.rows || taskRes?.data || [];
    const userList: any[] = userRes?.list || userRes?.rows || userRes?.data || [];

    const parsedList = parseTaskList(taskList);

    const managers = userList
      .filter((u: any) => {
        const role = u.roleName || '';
        return role.includes('采摘总负责') || role.includes('负责人');
      })
      .map((u: any) => ({
        userId: u.userId || u.id,
        userName: u.userName || u.name,
      }));

    return { tasks: parsedList, managers };
  } catch (error) {
    console.error('获取后端数据失败:', error);
    return { tasks: [], managers: [] };
  }
};

// 添加新规划
export const addPlan = async (planData: any) => {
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
    return planId;
  } catch (error: any) {
    console.error('=== 创建计划失败 ===');
    console.error('错误类型:', error.constructor.name);
    console.error('错误消息:', error.message);
    console.error('完整错误对象:', error);
    console.error('响应数据:', error.response?.data);
    console.error('响应状态:', error.response?.status);
    throw error;
  }
};
