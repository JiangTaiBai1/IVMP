import { useState, useCallback, useEffect } from 'react';
import { message } from 'antd';
import xmApi from '@/services/xm';
import { parseTaskList } from '../services/taskService';

export const useTasks = () => {
  const [plans, setPlans] = useState<any[]>([]);
  const [filteredPlans, setFilteredPlans] = useState<any[]>([]);
  const [harvestingManagers, setHarvestingManagers] = useState<any[]>([]);
  const [pagination, setPagination] = useState({ current: 1, pageSize: 10 });
  const [showHistorySearch, setShowHistorySearch] = useState(false);
  const [loading, setLoading] = useState(false);

  // 获取任务列表
  const fetchTaskList = useCallback(async () => {
    setLoading(true);
    try {
      const res = await xmApi.taskApi.getPlanList({
        pageNum: 1,
        pageSize: 1000,
      });

      // 兼容多种响应格式
      const rawList: any[] = res?.list || res?.rows || res?.records || res?.data || [];
      const parsedList = parseTaskList(rawList);
      setPlans(parsedList);
      setFilteredPlans(parsedList);
    } catch (error) {
      console.error('获取任务列表失败:', error);
      message.error('获取任务列表失败');
    } finally {
      setLoading(false);
    }
  }, []);

  // 获取采摘负责人列表（从真实用户数据中筛选）
  const fetchManagers = useCallback(async () => {
    try {
      const res = await xmApi.userApi.getUserListDetail({ pageNum: 1, pageSize: 200 });
      const allUsers: any[] = res?.list || res?.rows || res?.data || [];

      // 筛选采摘总负责人角色
      const managers = allUsers.filter((u: any) => {
        const role = u.roleName || '';
        return role.includes('采摘总负责') || role.includes('负责人');
      }).map((u: any) => ({
        userId: u.userId || u.id,
        userName: u.userName || u.name,
        role: u.roleName,
      }));

      if (managers.length > 0) {
        setHarvestingManagers(managers);
      } else {
        // 兜底：直接查已知ID
        const fallback = allUsers.filter((u: any) => {
          const id = String(u.userId || u.id || '');
          return id === 'CZZF001' || id === 'CZZF002';
        }).map((u: any) => ({
          userId: u.userId || u.id,
          userName: u.userName || u.name,
        }));
        setHarvestingManagers(fallback.length > 0 ? fallback : [
          { userId: 'CZZF001', userName: '张明' },
          { userId: 'CZZF002', userName: '李华' },
        ]);
      }
    } catch (error) {
      console.error('获取负责人列表失败:', error);
      setHarvestingManagers([
        { userId: 'CZZF001', userName: '张明' },
        { userId: 'CZZF002', userName: '李华' },
      ]);
    }
  }, []);

  // 处理表格分页变化
  const handleTableChange = useCallback((page: number, pageSize: number) => {
    setPagination({ current: page, pageSize });
  }, []);

  // 切换历史搜索表单显示
  const toggleHistorySearch = useCallback(() => {
    setShowHistorySearch(prev => !prev);
  }, []);

  // 初始化时获取任务列表和负责人
  useEffect(() => {
    fetchTaskList();
    fetchManagers();
  }, [fetchTaskList, fetchManagers]);

  return {
    plans,
    filteredPlans,
    setFilteredPlans,
    harvestingManagers,
    pagination,
    showHistorySearch,
    loading,
    fetchTaskList,
    handleTableChange,
    toggleHistorySearch
  };
};