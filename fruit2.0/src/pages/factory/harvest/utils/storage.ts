import { message } from 'antd';

// ===================== 持久化存储工具（内置）=====================
interface PersistPlan {
  taskId: string;
  planId: string;
  taskName: string;
  harvestArea: string;
  estimatedOutput: number;
  priority: string;
  manager: string;
  inputData: {
    large: number;
    mid: number;
    small: number;
  };
  schemes: {
    recommended: {
      workers: number;
      drones: number;
      trucks: number;
      boxes: number;
      days: number;
      weight: string;
    };
  };
  taskStatus: '待执行' | '执行中' | '已完成' | '已归档';
  actualData?: {
    usedWorkers: number;
    usedDrones: number;
    usedTrucks: number;
    usedBoxes: number;
    usedDays: number;
    usedTime: number;
    driftReason?: string;
    feedbackStatus: boolean;
  };
  createTime: string;
  startTime?: string;
  archiveTime?: string;
  id?: number;
}

const PLAN_STORAGE_KEY = 'pick_plans_v2';

const getPersistPlans = (): PersistPlan[] => {
  try {
    const data = localStorage.getItem(PLAN_STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('读取规划数据失败:', error);
    return [];
  }
};

const savePersistPlans = (plans: PersistPlan[]) => {
  try {
    localStorage.setItem(PLAN_STORAGE_KEY, JSON.stringify(plans));
  } catch (error) {
    console.error('保存规划数据失败:', error);
    message.error('数据保存失败');
  }
};

const generateId = () => {
  const plans = getPersistPlans();
  return plans.length > 0 ? Math.max(...plans.map((p) => p.id || 0)) + 1 : 1;
};

export type { PersistPlan };
export { PLAN_STORAGE_KEY, getPersistPlans, savePersistPlans, generateId };