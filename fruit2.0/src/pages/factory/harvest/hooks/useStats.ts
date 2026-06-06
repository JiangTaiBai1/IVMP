import { useMemo } from 'react';

export const useStats = (plans: any[]) => {
  const stats = useMemo(() => {
    if (!plans || plans.length === 0) {
      return {
        pendingPlans: 0,
        activePlans: 0,
        inProgressPlans: 0,
        archivedPlans: 0,
        completedTasks: 0,
        totalWorkers: 0,
        avgEfficiency: 0,
        availableCapacity: 0,
        totalEstimatedWeight: 0,
        avgPrecision: 0.85,
      };
    }

    const pending = plans.filter(p => {
      const s = p.status || p.planStatus || '';
      return s === '待处理' || s === '待执行' || s === '已下达' || s === '草稿';
    });

    const active = plans.filter(p => {
      const s = p.status || p.planStatus || '';
      return s === '执行中' || s === '进行中';
    });

    const archived = plans.filter(p => {
      const s = p.status || p.planStatus || '';
      return s === '已归档' || s === '已完成';
    });

    // 今日可用运力：待处理+执行中任务的推荐人力总和
    const availableCapacity = [...pending, ...active].reduce((acc, p) => {
      const workers =
        p.planSchemes?.recommended?.workers ||
        p.schemes?.recommended?.workers ||
        p.recommendWorkers ||
        0;
      return acc + Number(workers);
    }, 0);

    // 总预计产量
    const totalEstimatedWeight = plans.reduce((acc, p) => {
      return acc + Number(p.estimatedWeight || 0);
    }, 0);

    // 平均效率（从已完成任务中计算）
    const completedWithData = archived.filter(p =>
      p.recommendWorkers > 0 && p.estimatedWeight > 0 && p.recommendDays > 0
    );
    const avgEfficiency = completedWithData.length > 0
      ? completedWithData.reduce((acc, p) => {
          return acc + (p.estimatedWeight / (p.recommendWorkers * p.recommendDays));
        }, 0) / completedWithData.length
      : 18.5;

    // 总工人数（所有计划推荐工人数的最大值，代表峰值需求）
    const totalWorkers = plans.reduce((max, p) => {
      const w = p.planSchemes?.recommended?.workers || p.recommendWorkers || 0;
      return Math.max(max, Number(w));
    }, 0);

    return {
      pendingPlans: pending.length,
      activePlans: active.length,
      inProgressPlans: active.length,
      archivedPlans: archived.length,
      completedTasks: archived.length,
      totalWorkers,
      avgEfficiency: Number(avgEfficiency.toFixed(1)),
      availableCapacity,
      totalEstimatedWeight,
      avgPrecision: 0.85,
    };
  }, [plans]);

  return stats;
};
