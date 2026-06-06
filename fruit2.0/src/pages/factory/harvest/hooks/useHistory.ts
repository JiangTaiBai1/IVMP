import { useCallback, useState } from 'react';
import { message } from 'antd';
import { FormInstance } from 'antd/es/form';
import { handleHistorySearch, handleHistoryReset } from '../utils/history';
import { HarvestingTask } from '@/types/harvesting';

export const useHistory = (plans: any[], setFilteredPlans: (plans: any[]) => void, setPagination: (page: number, pageSize: number) => void) => {
  const [currentHistory, setCurrentHistory] = useState<HarvestingTask | null>(null);
  const [showHistorySearch, setShowHistorySearch] = useState(false);

  // 历史回溯筛选逻辑
  const onHistorySearch = useCallback((values: any) => {
    const filtered = handleHistorySearch(values, plans);
    setFilteredPlans(filtered);
    setPagination(1, 10); // 重置到第一页
    message.success(`找到 ${filtered.length} 条记录`);
  }, [plans, setFilteredPlans, setPagination]);

  const onHistoryReset = useCallback(() => {
    const sortedPlans = [...plans].sort((a, b) => {
      const timeA = a.create_time || a.createTime || '';
      const timeB = b.create_time || b.createTime || '';
      return new Date(timeB).getTime() - new Date(timeA).getTime();
    });
    setFilteredPlans(sortedPlans);
    setPagination(1, 10); // 重置到第一页
    message.info('已重置筛选条件');
  }, [plans, setFilteredPlans, setPagination]);

  const onHistoryView = useCallback((record: HarvestingTask) => {
    setCurrentHistory(record);
  }, []);

  const onHistoryEdit = useCallback((record: HarvestingTask) => {
    setCurrentHistory(record);
    // 这里可以添加编辑逻辑，比如打开编辑模态框等
  }, []);

  const onHistoryDelete = useCallback((record: HarvestingTask) => {
    // 这里可以添加删除逻辑，比如显示删除确认模态框等
  }, []);

  const toggleHistorySearch = useCallback(() => {
    setShowHistorySearch(prev => !prev);
  }, []);

  return {
    currentHistory,
    setCurrentHistory,
    showHistorySearch,
    onHistorySearch,
    onHistoryReset,
    onHistoryView,
    onHistoryEdit,
    onHistoryDelete,
    toggleHistorySearch
  };
};
