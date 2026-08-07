import dayjs from 'dayjs';
import { message } from 'antd';

export const handleHistorySearch = (values: any, plans: any[]) => {
  const { keyword, manager, status, priority, dateRange } = values;

  let filtered = [...plans];

  // 关键词搜索
  if (keyword) {
    const lowerKeyword = keyword.toLowerCase();
    filtered = filtered.filter(plan =>
      plan.taskName?.toLowerCase().includes(lowerKeyword) ||
      plan.planId?.toLowerCase().includes(lowerKeyword) ||
      plan.area?.toLowerCase().includes(lowerKeyword) ||
      plan.harvestArea?.toLowerCase().includes(lowerKeyword)
    );
  }

  // 负责人筛选（兼容姓名字符串匹配，trim 防止空格问题）
  if (manager) {
    filtered = filtered.filter(plan => {
      const planManager = (plan.manager || plan.managerName || '').trim();
      return planManager === manager.trim();
    });
  }

  // 状态筛选
  if (status) {
    filtered = filtered.filter(plan => {
      const s = plan.taskStatus || plan.status || '';
      return s === status;
    });
  }

  // 优先级筛选
  if (priority) {
    filtered = filtered.filter(plan => {
      const p = plan.priority || '中';
      return p === priority;
    });
  }

  // 时间范围筛选（用 isSameOrAfter / isSameOrBefore 避免边界丢失）
  if (dateRange && dateRange[0] && dateRange[1]) {
    const startDate = dayjs(dateRange[0]).startOf('day');
    const endDate = dayjs(dateRange[1]).endOf('day');

    filtered = filtered.filter(plan => {
      const rawTime = plan.createTime || plan.planCreateTime || '';
      if (!rawTime) return false;
      const planDate = dayjs(rawTime);
      if (!planDate.isValid()) return false;
      return !planDate.isBefore(startDate) && !planDate.isAfter(endDate);
    });
  }

  // 按创建时间倒序排序
  filtered.sort((a, b) => {
    const timeA = a.createTime || '';
    const timeB = b.createTime || '';
    return new Date(timeB).getTime() - new Date(timeA).getTime();
  });

  return filtered;
};

export const handleHistoryReset = (historySearchForm: any, plans: any[]) => {
  historySearchForm.resetFields();

  // 按创建时间倒序排序
  const sortedPlans = [...plans].sort((a, b) => {
    const timeA = a.createTime || '';
    const timeB = b.createTime || '';
    return new Date(timeB).getTime() - new Date(timeA).getTime();
  });

  return sortedPlans;
};

export const parseTaskList = (rawList: any[]) => {
  return rawList.map((plan: any) => {
    let taskStatus = '待处理';
    if (plan.planStatus === '已完成') taskStatus = '已归档';
    else if (plan.planStatus === '执行中') taskStatus = '执行中';

    return {
      taskId: plan.planId,
      taskName: plan.taskName || plan.demandContent || plan.planName || `采摘计划_${plan.planId}`,
      area: plan.harvestArea || plan.allocationArea || '未知区域',
      totalWeight: plan.totalTaskQuantity || plan.estimatedYield || 0,
      create_time: plan.reportTime || plan.createTime || plan.planCreateTime,
      plan_status: taskStatus,
      weather: plan.weather || '',
      terrain: plan.terrainFactor || '',
      days: plan.recommendDays || plan.days || 0,
      workers: plan.recommendWorkers || plan.totalWorkers || 0,
      cost: plan.estimatedCost || 0,
      manager: plan.managerName || '未分配',
      priority: plan.priority || '中',
      planSchemes: plan.schemes
    };
  });
};

export const calculateTaskStats = (plans: any[]) => {
  const getTaskStatus = (task: any) => {
    if (task.planStatus === '已完成' || task.status === '已归档') return '已归档';
    if (task.planStatus === '执行中' || task.status === '执行中') return '执行中';
    return '待处理';
  };

  const isStatus = (task: any, targetStatus: string) => {
    return getTaskStatus(task) === targetStatus;
  };

  const pendingPlans = plans.filter((p) => isStatus(p, '待处理')).length;
  const activePlans = plans.filter((p) => isStatus(p, '执行中')).length;
  const archivedPlans = plans.filter((p) => isStatus(p, '已归档')).length;

  // 计算平均准确率
  const archivedTasks = plans.filter((p) => isStatus(p, '已归档'));
  let avgPrecision = 0;

  if (archivedTasks.length > 0) {
    const totalDeviation = archivedTasks.reduce((acc, r) => {
      // 模拟计算偏差
      return acc + 5;
    }, 0);
    avgPrecision = Math.max(0, 100 - totalDeviation / archivedTasks.length);
  }

  return {
    pendingPlans,
    activePlans,
    archivedPlans,
    avgPrecision
  };
};