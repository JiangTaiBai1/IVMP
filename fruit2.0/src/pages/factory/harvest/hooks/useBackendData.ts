import { useState, useCallback, useEffect } from 'react';
import xmApi from '@/services/xm';

/**
 * 从真实后端聚合采摘预测所需的环境/资源/历史数据
 */
export const useBackendData = () => {
  const [backendData, setBackendData] = useState<any>(null);
  const [loadingBackendData, setLoadingBackendData] = useState(false);

  const fetchBackendData = useCallback(async () => {
    setLoadingBackendData(true);
    try {
      // 并行拉取：计划列表、设备列表、车辆列表、用户列表
      const [planRes, deviceRes, vehicleRes, userRes] = await Promise.allSettled([
        xmApi.taskApi.getPlanList({ pageNum: 1, pageSize: 200 }),
        xmApi.harvestingApi.getDeviceList({ pageNum: 1, pageSize: 100 }),
        xmApi.harvestingApi.getVehicleList({ pageNum: 1, pageSize: 100 }),
        xmApi.userApi.getUserListDetail({ pageNum: 1, pageSize: 500 }),
      ]);

      // 解析计划数据
      const plans: any[] = planRes.status === 'fulfilled'
        ? (planRes.value?.list || planRes.value?.rows || planRes.value?.data || [])
        : [];

      // 解析设备（无人机）数据
      const devices: any[] = deviceRes.status === 'fulfilled'
        ? (deviceRes.value?.list || deviceRes.value?.rows || deviceRes.value?.data || [])
        : [];

      // 解析车辆数据
      const vehicles: any[] = vehicleRes.status === 'fulfilled'
        ? (vehicleRes.value?.list || vehicleRes.value?.rows || vehicleRes.value?.data || [])
        : [];

      // 解析用户数据，统计各角色人数
      const users: any[] = userRes.status === 'fulfilled'
        ? (userRes.value?.list || userRes.value?.rows || userRes.value?.data || [])
        : [];

      const workerCount = users.filter((u: any) =>
        (u.roleName || '').includes('采摘')
      ).length;

      // 从历史计划中提取效率数据
      const completedPlans = plans.filter((p: any) =>
        (p.planStatus || '').includes('完成') || (p.planStatus || '').includes('归档')
      );

      const historicalEfficiency = completedPlans.slice(0, 10).map((p: any) => ({
        date: (p.planCreateTime || p.createTime || '').slice(0, 10),
        efficiency: p.recommendWorkers > 0
          ? Number(((p.estimatedWeight || 0) / (p.recommendWorkers * (p.recommendDays || 1))).toFixed(1))
          : 18.5,
        weatherIndex: p.weatherForecast === '晴天' ? 3 : p.weatherForecast === '多云' ? 2 : 1,
        terrainComplexity: p.terrainFactor === '山地' ? 3 : p.terrainFactor === '丘陵' ? 2 : 1,
      }));

      // 从历史计划中提取成本数据
      const historicalCost = completedPlans.slice(0, 10).map((p: any) => ({
        date: (p.planCreateTime || p.createTime || '').slice(0, 10),
        costFactor: 0.65,
        laborUnitPrice: p.salaryStandard || 160,
        energyUnitPrice: 8.5,
      }));

      // 统计当前资源可用量
      const availableWorkers = workerCount || 50;
      const availableDrones = devices.filter((d: any) =>
        (d.deviceStatus || d.status || '').includes('可用') || !d.deviceStatus
      ).length || devices.length || 5;
      const availableTrucks = vehicles.filter((v: any) =>
        (v.vehicleStatus || v.status || '').includes('可用') || !v.vehicleStatus
      ).length || vehicles.length || 3;

      // 构建后端数据对象
      const data = {
        status: 'success',
        data: {
          sciwParams: {
            efficiency: historicalEfficiency.length > 0
              ? Number((historicalEfficiency.reduce((s, e) => s + e.efficiency, 0) / historicalEfficiency.length).toFixed(1))
              : 18.5,
            costFactor: 0.65,
          },
          environmentalData: {
            current: {
              weatherIndex: 2,
              terrainComplexity: 1,
              fruitRipeness: 75,
            },
            forecast: [],
          },
          costData: {
            laborUnitPrice: 160,
            energyUnitPrice: 8.5,
            lossRate: 4.5,
            fixedCost: 500,
          },
          varietyData: {
            currentMonth: new Date().getMonth() + 1,
            defaultRatios: { '红富士': 0.4, '嘎啦': 0.2, '金冠': 0.2, '其他': 0.2 },
            historicalRatios: [],
          },
          historicalEfficiency: historicalEfficiency.length > 0 ? historicalEfficiency : [
            { date: '', efficiency: 18.5, weatherIndex: 2, terrainComplexity: 1 },
          ],
          historicalCost: historicalCost.length > 0 ? historicalCost : [
            { date: '', costFactor: 0.65, laborUnitPrice: 160, energyUnitPrice: 8.5 },
          ],
          resourceAvailability: {
            workers: availableWorkers,
            drones: availableDrones,
            trucks: availableTrucks,
            boxes: 1000,
          },
          // 原始数据，供其他地方使用
          _raw: { plans, devices, vehicles, users },
        },
        message: '数据获取成功',
        timestamp: new Date().toISOString(),
      };

      setBackendData(data);
    } catch (error) {
      console.error('获取后端数据失败:', error);
      // 失败时保持 null，让调用方使用默认值
    } finally {
      setLoadingBackendData(false);
    }
  }, []);

  useEffect(() => {
    fetchBackendData();
  }, [fetchBackendData]);

  return {
    backendData,
    loadingBackendData,
    fetchBackendData,
  };
};
