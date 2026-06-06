import { useState, useCallback, useRef } from 'react';
import { HarvestingTask } from '@/types/harvesting';
import { fetchPlanList, savePlan, updatePlanStatus } from '../services/planService';

interface UsePlansReturn {
  plans: HarvestingTask[];
  loading: boolean;
  error: string | null;
  isLoadingRef: React.MutableRefObject<boolean>;
  fetchPlans: () => Promise<void>;
  savePlanData: (plan: HarvestingTask) => Promise<boolean>;
  updatePlanStatusData: (planId: string, status: string) => Promise<boolean>;
}

export const usePlans = (): UsePlansReturn => {
  const [plans, setPlans] = useState<HarvestingTask[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const isLoadingRef = useRef(false);

  const fetchPlans = useCallback(async () => {
    if (isLoadingRef.current) return;

    isLoadingRef.current = true;
    setLoading(true);
    setError(null);

    try {
      const data = await fetchPlanList();
      setPlans(data);
    } catch (err) {
      setError('加载计划列表失败');
    } finally {
      setLoading(false);
      isLoadingRef.current = false;
    }
  }, []);

  const savePlanData = useCallback(async (plan: HarvestingTask): Promise<boolean> => {
    return await savePlan(plan);
  }, []);

  const updatePlanStatusData = useCallback(async (planId: string, status: string): Promise<boolean> => {
    const success = await updatePlanStatus(planId, status);
    if (success) {
      setPlans(prev => prev.map(p => p.planId === planId ? { ...p, status } : p));
    }
    return success;
  }, []);

  return {
    plans,
    loading,
    error,
    isLoadingRef,
    fetchPlans,
    savePlanData,
    updatePlanStatusData
  };
};