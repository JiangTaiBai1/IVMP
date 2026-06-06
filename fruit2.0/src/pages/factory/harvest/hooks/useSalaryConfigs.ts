import { useState, useCallback, useEffect } from 'react';
import xmApi from '@/services/xm';

const DEFAULT_CONFIGS = [
  { id: 'default-1', position: '普通工人', level: '普通工人', baseSalary: 120, bonusRate: 0.05, maxSalary: 300 },
  { id: 'default-2', position: '熟练工人', level: '熟练工人', baseSalary: 150, bonusRate: 0.08, maxSalary: 400 },
  { id: 'default-3', position: '技术工人', level: '技术工人', baseSalary: 200, bonusRate: 0.1,  maxSalary: 500 },
];

export const useSalaryConfigs = () => {
  const [salaryConfigs, setSalaryConfigs] = useState<any[]>(DEFAULT_CONFIGS);
  const [loadingSalaryConfigs, setLoadingSalaryConfigs] = useState(false);

  const fetchSalaryConfigs = useCallback(async () => {
    setLoadingSalaryConfigs(true);
    try {
      const res = await xmApi.salaryApi.getConfigList({ pageNum: 1, pageSize: 100 });
      const list: any[] = res?.list || res?.rows || res?.data || [];

      if (list.length > 0) {
        // 将后端薪资配置映射为预测算法所需格式
        const mapped = list.map((item: any) => ({
          id: item.configId || item.id || String(Math.random()),
          position: item.configName || item.roleName || item.positionName || '普通工人',
          configId: item.configId || item.id,
          level: item.configName || item.roleName || '普通工人',
          baseSalary: Number(item.baseSalary || item.dailyWage || 120),
          bonusRate: Number(item.bonusRate || 0.05),
          maxSalary: Number(item.maxSalary || 300),
          // 保留原始字段
          ...item,
        }));
        setSalaryConfigs(mapped);
      } else {
        setSalaryConfigs(DEFAULT_CONFIGS);
      }
    } catch (error) {
      console.error('获取薪资配置失败，使用默认配置:', error);
      setSalaryConfigs(DEFAULT_CONFIGS);
    } finally {
      setLoadingSalaryConfigs(false);
    }
  }, []);

  useEffect(() => {
    fetchSalaryConfigs();
  }, [fetchSalaryConfigs]);

  return {
    salaryConfigs,
    loadingSalaryConfigs,
    fetchSalaryConfigs,
  };
};
