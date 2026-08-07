import React, { useState, useEffect, useRef } from 'react';
import request from "@/utils/request";
import MapChart from './MapChart';
import BarChart from './BarChart';
import PieChart from './PieChart';
import LineChart from './LineChart';
import './index.css';

const ComprehensiveDashboard = () => {
  // State management
  const [provinces, setProvinces] = useState([]);
  const [metrics, setMetrics] = useState({
    totalOrders: 0,
    avgPrice: 0,
    totalRevenue: 0,
    totalWeight: 0
  });
  const [orderLogs, setOrderLogs] = useState([]);
  const [financialData, setFinancialData] = useState({
    revenue: 0,
    expenses: 0,
    profit: 0,
    trend: {
      months: [],
      revenue: [],
      expenses: [],
      profit: []
    }
  });
  const [landPlots, setLandPlots] = useState([]);
  const [inventory, setInventory] = useState([]);
  const [lossRate, setLossRate] = useState([]);
  const [employees, setEmployees] = useState({});
  const [loading, setLoading] = useState(true);
  const [hoveredRegion, setHoveredRegion] = useState(null);
  const [refreshInterval, setRefreshInterval] = useState(60);
  const [financeAnalysisType, setFinanceAnalysisType] = useState('month'); // 'month' 或 'day'

  // ========== 轮播相关状态 ==========
  const [isUserInteracting, setIsUserInteracting] = useState(false); // 用户是否在操作
  const [carouselIndex, setCarouselIndex] = useState(0); // 当前轮播索引
  const inactivityTimerRef = useRef(null);
  const carouselIntervalRef = useRef(null);

  // 固定的轮播顺序（null 代表全局）
  const carouselSequence = [null, 'A', 'B', 'C', 'D'];

  // 重置计时器
  const resetInactivityTimer = () => {
    // 清除旧计时器
    if (inactivityTimerRef.current) clearTimeout(inactivityTimerRef.current);
    if (carouselIntervalRef.current) {
      clearInterval(carouselIntervalRef.current);
      carouselIntervalRef.current = null;
    }

    // 标记用户正在交互
    setIsUserInteracting(true);
    // 不要清除 hoveredRegion，保持悬停状态
    setCarouselIndex(0);

    // 5秒后开启轮播
    inactivityTimerRef.current = setTimeout(() => {
      console.log('5秒无操作 → 开始轮播');
      setIsUserInteracting(false); // 用户无操作，开始轮播
    }, 5000);
  };

  // 监听用户活动（鼠标移动、点击、键盘等）
  useEffect(() => {
    const handleActivity = () => resetInactivityTimer();

    window.addEventListener('mousemove', handleActivity);
    window.addEventListener('click', handleActivity);
    window.addEventListener('keydown', handleActivity);
    window.addEventListener('scroll', handleActivity);
    window.addEventListener('touchstart', handleActivity);

    return () => {
      window.removeEventListener('mousemove', handleActivity);
      window.removeEventListener('click', handleActivity);
      window.removeEventListener('keydown', handleActivity);
      window.removeEventListener('scroll', handleActivity);
      window.removeEventListener('touchstart', handleActivity);

      if (inactivityTimerRef.current) clearTimeout(inactivityTimerRef.current);
      if (carouselIntervalRef.current) clearInterval(carouselIntervalRef.current);
    };
  }, []);

  // 轮播逻辑（每3秒切换）
  useEffect(() => {
    // 条件：用户未交互 && 无悬停区域
    const shouldCarousel = !isUserInteracting && !hoveredRegion;

    if (!shouldCarousel) {
      if (carouselIntervalRef.current) {
        clearInterval(carouselIntervalRef.current);
        carouselIntervalRef.current = null;
      }
      return;
    }

    console.log('启动自动轮播');
    // 每3秒切换一次
    carouselIntervalRef.current = setInterval(() => {
      setCarouselIndex(prev => {
        const next = (prev + 1) % carouselSequence.length;
        const currentRegion = carouselSequence[next];
        console.log('轮播：', currentRegion ? `${currentRegion}区域` : '全局');
        return next;
      });
    }, 3000);

    return () => {
      if (carouselIntervalRef.current) clearInterval(carouselIntervalRef.current);
    };
  }, [isUserInteracting, hoveredRegion]);

  // 获取当前显示区域
  const getCurrentDisplayRegion = () => {
    // 1. 鼠标悬停优先
    if (hoveredRegion) {
      console.log('🔍 区域调试 - 优先使用悬停区域:', hoveredRegion);
      return hoveredRegion;
    }

    // 2. 用户操作中 → 显示全局
    if (isUserInteracting) {
      console.log('🔍 区域调试 - 用户操作中，显示全局');
      return null;
    }

    // 3. 轮播状态
    const currentRegion = carouselSequence[carouselIndex];
    const region = currentRegion ? `${currentRegion}区域` : null;
    console.log('🔍 区域调试 - 轮播状态:', region);
    return region;
  };

  // 筛选地块
  const getFilteredPlots = () => {
    const region = getCurrentDisplayRegion();
    console.log('🔍 筛选调试 - 当前显示区域:', region);

    // 全局视图 → 显示所有地块
    if (!region) {
      console.log('🔍 筛选调试 - 显示全局地块');
      return landPlots;
    }

    // 提取区域字母（移除"区域"后缀）
    const regionLetter = region.replace('区域', '');
    console.log('🔍 筛选调试 - 提取的区域字母:', regionLetter);

    // 区域视图 → 根据用户提供的对应关系筛选
    const regionMap = {
      'A': '一号脐橙种植园',
      'B': '二号柑橘培育地',
      'C': '东区果园',
      'D': '西区果园'
    };

    const plotName = regionMap[regionLetter];
    console.log('🔍 筛选调试 - 对应的地块名称:', plotName);

    if (!plotName) {
      console.log('🔍 筛选调试 - 未找到对应的地块名称');
      return [];
    }

    const filtered = landPlots.filter(plot => plot.name === plotName);
    console.log('🔍 筛选调试 - 筛选结果:', filtered);

    return filtered;
  };

  // 获取所有订单的辅助函数
  const getAllOrders = async () => {
    let allOrders = [];
    let pageNum = 1;
    const pageSize = 100;

    try {
      const firstPage = await request({
        url: "/main/list",
        method: "get",
        params: { pageNum: 1, pageSize: pageSize }
      });

      const total = firstPage.total || 0;
      allOrders = firstPage.list || [];

      const totalPages = Math.ceil(total / pageSize);

      if (totalPages > 1) {
        const remainingRequests = [];
        for (let i = 2; i <= totalPages; i++) {
          remainingRequests.push(
            request({
              url: "/main/list",
              method: "get",
              params: { pageNum: i, pageSize: pageSize }
            })
          );
        }

        const remainingPages = await Promise.all(remainingRequests);
        remainingPages.forEach(page => {
          if (page.list && page.list.length) {
            allOrders = [...allOrders, ...page.list];
          }
        });
      }

      console.log(`获取到订单总数: ${allOrders.length} (数据库总数: ${total})`);
      return { list: allOrders, total };
    } catch (error) {
      console.error('获取订单数据失败:', error);
      return { list: [], total: 0 };
    }
  };

  // 获取所有员工的辅助函数
  const getAllUsers = async () => {
    let allUsers = [];
    let pageNum = 1;
    const pageSize = 100;

    try {
      const firstPage = await request({
        url: "/user/list",
        method: "get",
        params: { pageNum: 1, pageSize: pageSize }
      });

      const total = firstPage.total || 0;
      allUsers = firstPage.list || [];

      const totalPages = Math.ceil(total / pageSize);

      if (totalPages > 1) {
        const remainingRequests = [];
        for (let i = 2; i <= totalPages; i++) {
          remainingRequests.push(
            request({
              url: "/user/list",
              method: "get",
              params: { pageNum: i, pageSize: pageSize }
            })
          );
        }

        const remainingPages = await Promise.all(remainingRequests);
        remainingPages.forEach(page => {
          if (page.list && page.list.length) {
            allUsers = [...allUsers, ...page.list];
          }
        });
      }

      console.log(`获取到员工总数: ${allUsers.length} (数据库总数: ${total})`);
      return { list: allUsers, total };
    } catch (error) {
      console.error('获取员工数据失败:', error);
      return { list: [], total: 0 };
    }
  };

  // 获取所有计划的辅助函数
  const getAllPlans = async () => {
    let allPlans = [];
    let pageNum = 1;
    const pageSize = 100;

    try {
      const firstPage = await request({
        url: "/plan/list",
        method: "get",
        params: { pageNum: 1, pageSize: pageSize }
      });

      const total = firstPage.total || 0;
      allPlans = firstPage.list || [];

      const totalPages = Math.ceil(total / pageSize);

      if (totalPages > 1) {
        const remainingRequests = [];
        for (let i = 2; i <= totalPages; i++) {
          remainingRequests.push(
            request({
              url: "/plan/list",
              method: "get",
              params: { pageNum: i, pageSize: pageSize }
            })
          );
        }

        const remainingPages = await Promise.all(remainingRequests);
        remainingPages.forEach(page => {
          if (page.list && page.list.length) {
            allPlans = [...allPlans, ...page.list];
          }
        });
      }

      console.log(`获取到计划总数: ${allPlans.length} (数据库总数: ${total})`);
      return { list: allPlans, total };
    } catch (error) {
      console.error('获取计划数据失败:', error);
      return { list: [], total: 0 };
    }
  };

  // 获取所有财务记录的辅助函数
  const getAllFinanceRecords = async () => {
    let allRecords = [];
    let pageNum = 1;
    const pageSize = 100;

    try {
      const firstPage = await request({
        url: "/finance/ledger/list",
        method: "get",
        params: { pageNum: 1, pageSize: pageSize }
      });

      const total = firstPage.total || 0;
      allRecords = firstPage.list || [];

      const totalPages = Math.ceil(total / pageSize);

      if (totalPages > 1) {
        const remainingRequests = [];
        for (let i = 2; i <= totalPages; i++) {
          remainingRequests.push(
            request({
              url: "/finance/ledger/list",
              method: "get",
              params: { pageNum: i, pageSize: pageSize }
            })
          );
        }

        const remainingPages = await Promise.all(remainingRequests);
        remainingPages.forEach(page => {
          if (page.list && page.list.length) {
            allRecords = [...allRecords, ...page.list];
          }
        });
      }

      console.log(`获取到财务记录总数: ${allRecords.length} (数据库总数: ${total})`);
      return { list: allRecords, total };
    } catch (error) {
      console.error('获取财务记录数据失败:', error);
      return { list: [], total: 0 };
    }
  };

  // 数据获取
  const fetchData = async () => {
    try {
      setLoading(true);
      // 使用app2.0的若依API获取真实数据
      const [dashboardKpi, landPlotList, orderData, userList, fruitInventory, plansData, financeData] = await Promise.all([
        request({ url: "/dashboard/kpi", method: "get" }),
        request({ url: "/plot/list", method: "get" }),
        getAllOrders(),
        getAllUsers(),
        request({ url: "/fruit_inventory/list", method: "get" }),
        getAllPlans(),
        getAllFinanceRecords()
      ]);

      // 处理地块数据
      console.log('地块数据原始响应:', landPlotList);
      const plots = landPlotList.list || landPlotList || [];
      console.log('地块数据列表:', plots);

      const processedPlots = plots.map((plot: any) => ({
        id: plot.id || plot.plotId || plot.plot_id || `plot_${Math.random()}`,
        name: plot.plotName || plot.plot_name || plot.name || `地块 ${Math.floor(Math.random() * 1000)}`,
        area: plot.plotArea || plot.area || 0,
        yield: plot.yield || 0,
        fruitType: plot.fruitType || plot.fruit_type || '未知',
        status: plot.status || '正常'
      }));

      console.log('处理后的地块数据:', processedPlots);
      setLandPlots(processedPlots);

      // 处理订单分布数据（基于收货地址的市）
      const orderList = orderData.list || [];
      console.log('实际获取到的订单数量:', orderList.length);
      console.log('第一条订单完整数据:', JSON.stringify(orderList[0], null, 2));
      console.log('订单数据示例:', orderList.slice(0, 3));
      const cityDistribution = {};

      orderList.forEach(order => {
        let province = '';
        let city = '';

        // 从收货地址中提取省份和城市
        if (order.receiverAddress) {
          const address = order.receiverAddress;

          // 匹配省：海南省 -> 海南省
          const provinceMatch = address.match(/([^省]+省)/);
          if (provinceMatch) {
            province = provinceMatch[1];
          }

          // 匹配市：海口市 -> 海口市
          const cityMatch = address.match(/([^市]+市)/);
          if (cityMatch) {
            city = cityMatch[1];
          }
        }

        // 使用省份作为分布统计的维度
        const regionName = province || city || '未知';
        if (regionName && regionName !== '未知') {
          if (!cityDistribution[regionName]) {
            cityDistribution[regionName] = 0;
          }
          cityDistribution[regionName]++;
        }
      });

      const provinceData = Object.entries(cityDistribution).map(([name, value]) => ({
        name,
        value
      }));
      console.log('省份订单分布:', provinceData);
      setProvinces(provinceData);

      // 处理指标数据
      const totalOrders = orderList.length;
      const totalRevenue = orderList.reduce((sum, order) => sum + (Number(order.totalAmount) || 0), 0);
      console.log('总订单金额计算:', { totalOrders, totalRevenue, avgPrice: totalOrders > 0 ? totalRevenue / totalOrders : 0 });
      const avgPrice = totalOrders > 0 ? totalRevenue / totalOrders : 0;

      // 处理总重量：基于已完成的计划任务的总任务量
      const plans = plansData.list || [];
      console.log('计划数据:', plans);
      if (plans.length > 0) {
        console.log('计划第一条数据:', JSON.stringify(plans[0], null, 2));
        console.log('计划第一条数据的字段:', Object.keys(plans[0]));
      }
      // 过滤已完成的计划
      const completedPlans = plans.filter((plan: any) =>
        plan.status === '已完成' || plan.planStatus === '已完成'
      );
      console.log('已完成的计划:', completedPlans);
      // 计算总重量（从总任务量字段）
      const totalWeight = completedPlans.reduce((sum: number, plan: any) =>
        sum + (Number(plan.totalTaskQuantity) || Number(plan.totalWeight) || Number(plan.totalQuantity) || 0), 0);
      console.log('计划总重量计算:', { totalPlans: plans.length, completedPlans: completedPlans.length, totalWeight });

      setMetrics({
        totalOrders: totalOrders,
        avgPrice: avgPrice,
        totalRevenue: totalRevenue,
        totalWeight: totalWeight
      });

      // 处理财务数据
      const kpiData = dashboardKpi || {};

      // 处理财务记录数据
      const financeRecords = financeData.list || [];
      console.log('财务记录数据:', financeRecords);
      if (financeRecords.length > 0) {
        console.log('财务记录第一条数据:', JSON.stringify(financeRecords[0], null, 2));
      }

      // 计算财务趋势（支持按月或按日）
      const timeMap = new Map();
      financeRecords.forEach(record => {
        if (record.bizDate) {
          let timeKey;
          const date = new Date(record.bizDate);

          if (financeAnalysisType === 'month') {
            // 按月
            timeKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
          } else {
            // 按日
            timeKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
          }

          if (!timeMap.has(timeKey)) {
            timeMap.set(timeKey, { revenue: 0, expenses: 0 });
          }

          const timeData = timeMap.get(timeKey);
          if (record.entryType === 'INCOME') {
            timeData.revenue += Number(record.amount) || 0;
          } else if (record.entryType === 'EXPENSE') {
            timeData.expenses += Number(record.amount) || 0;
          }
        }
      });

      // 生成趋势数据
      const timeData = Array.from(timeMap.entries())
        .sort(([a], [b]) => a.localeCompare(b));

      // 限制数据点数量
      const limit = financeAnalysisType === 'month' ? 6 : 14; // 按月显示6个月，按日显示14天
      const limitedTimeData = timeData.slice(-limit);

      const labels = limitedTimeData.map(([time]) => {
        if (financeAnalysisType === 'month') {
          const [year, monthNum] = time.split('-');
          return `${monthNum}月`;
        } else {
          const [year, month, day] = time.split('-');
          return `${month}-${day}`;
        }
      });

      const revenueTrend = limitedTimeData.map(([_, data]) => data.revenue);
      const expensesTrend = limitedTimeData.map(([_, data]) => data.expenses);
      const profitTrend = limitedTimeData.map(([_, data]) => data.revenue - data.expenses);

      console.log('财务趋势数据:', { labels, revenueTrend, expensesTrend, profitTrend, type: financeAnalysisType });

      setFinancialData({
        revenue: Number(kpiData.orderTotalAmount) || totalRevenue,
        expenses: Math.floor((Number(kpiData.orderTotalAmount) || totalRevenue) * 0.6),
        profit: (Number(kpiData.orderTotalAmount) || totalRevenue) - Math.floor((Number(kpiData.orderTotalAmount) || totalRevenue) * 0.6),
        trend: {
          months: labels.length > 0 ? labels : financeAnalysisType === 'month' ? ['1月', '2月', '3月', '4月', '5月', '6月'] : ['01-01', '01-02', '01-03', '01-04', '01-05', '01-06', '01-07', '01-08', '01-09', '01-10', '01-11', '01-12', '01-13', '01-14'],
          revenue: revenueTrend.length > 0 ? revenueTrend : Array(limit).fill(0),
          expenses: expensesTrend.length > 0 ? expensesTrend : Array(limit).fill(0),
          profit: profitTrend.length > 0 ? profitTrend : Array(limit).fill(0)
        }
      });

      // 处理库存数据 - 使用真实API数据
      const inventoryData = fruitInventory.list || fruitInventory || [];
      console.log('库存数据:', inventoryData);
      if (inventoryData.length > 0) {
        console.log('库存第一条数据:', JSON.stringify(inventoryData[0], null, 2));
        console.log('库存字段:', Object.keys(inventoryData[0]));
      }
      setInventory(inventoryData.map((item, index) => ({
        id: item.inventoryId || item.id || `inv_${index + 1}`,
        name: item.fruitGrade || item.fruit_name || item.grade || item.name || '未知',
        current: Number(item.fruitQuantity) || Number(item.current_stock) || Number(item.quantity) || 0,
        threshold: Number(item.min_stock || item.threshold || 1000),
        unit: 'kg',
        storageLocation: item.storageLocation || '未知',
        updateTime: item.updateTime || ''
      })));

      // 处理损耗率数据 - 使用真实API数据
      const lossRateValue = Number(kpiData.lossQuantityTotal || 0);
      const inventoryTotal = inventoryData.reduce((sum, item) => sum + Number(item.fruit_quantity || item.current_stock || 0), 0);
      const calculatedLossRate = inventoryTotal > 0 ? (lossRateValue / inventoryTotal * 100).toFixed(2) : 0;
      setLossRate(provinceData.map(item => ({
        name: item.name,
        value: Number(calculatedLossRate)
      })));

      // 处理员工数据
      const userData = userList.list || [];
      const employeeTypes = {
        '分果总负责人': 0,
        '分果员': 0,
        '采摘员': 0,
        '司机': 0,
        '无人机操作员': 0,
        '财务': 0,
        '包装工': 0,
        '水果分拣厂合作伙伴': 0,
        '搬运工': 0,
        '其他': 0
      };

      console.log('获取到的员工数据:', userData);

      userData.forEach(user => {
        const role = user.roleName || user.role || '';
        const account = user.account || user.userName || '';

        // 跳过管理员账号
        if (account === 'admin' || account === 'administrator') {
          return;
        }

        let roleName = '其他';

        // 基于账号前缀判断角色
        if (account.startsWith('BYG')) {
          roleName = '搬运工';
        } else if (account.startsWith('FGY')) {
          roleName = '分果员';
        } else if (account.startsWith('DBG')) {
          roleName = '包装工';
        } else if (account.startsWith('CW')) {
          roleName = '财务';
        } else if (account.startsWith('CZZF')) {
          roleName = '分果总负责人';
        } else if (account.startsWith('CZY')) {
          roleName = '采摘员';
        } else if (account.startsWith('SJ')) {
          roleName = '司机';
        } else if (account.startsWith('WRJ')) {
          roleName = '无人机操作员';
        }

        // 基于角色名称判断
        if (role.includes('分果') && role.includes('总负责')) {
          roleName = '分果总负责人';
        } else if (role.includes('分果')) {
          roleName = '分果员';
        } else if (role.includes('采摘')) {
          roleName = '采摘员';
        } else if (role.includes('司机')) {
          roleName = '司机';
        } else if (role.includes('无人机')) {
          roleName = '无人机操作员';
        } else if (role.includes('财务')) {
          roleName = '财务';
        } else if (role.includes('包装')) {
          roleName = '包装工';
        } else if (role.includes('合作伙伴')) {
          roleName = '水果分拣厂合作伙伴';
        } else if (role.includes('搬运')) {
          roleName = '搬运工';
        }

        employeeTypes[roleName]++;
      });

      console.log('员工角色分布:', employeeTypes);
      console.log('员工总数:', Object.values(employeeTypes).reduce((sum, count) => sum + count, 0));

      setEmployees(employeeTypes);
      setOrderLogs(orderList);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching data:', error);
      // 错误时使用默认数据
      setProvinces([
        { name: '北京市', value: 1200 },
        { name: '上海市', value: 900 },
        { name: '广州市', value: 800 },
        { name: '深圳市', value: 700 }
      ]);
      setMetrics({
        totalOrders: 0,
        avgPrice: 0,
        totalRevenue: 0,
        totalWeight: 0
      });
      setFinancialData({
        revenue: 0,
        expenses: 0,
        profit: 0,
        trend: {
          months: ['1月', '2月', '3月', '4月', '5月', '6月'],
          revenue: [0, 0, 0, 0, 0, 0],
          expenses: [0, 0, 0, 0, 0, 0],
          profit: [0, 0, 0, 0, 0, 0]
        }
      });
      setLandPlots([]);
      setInventory([]);
      setLossRate([]);
      setEmployees({});
      setOrderLogs([]);
      setLoading(false);
    }
  };

  const handleImmediateFetch = () => fetchData();
  const handleIntervalChange = (e) => setRefreshInterval(parseInt(e.target.value));

  useEffect(() => {
    fetchData();
    const intervalId = setInterval(fetchData, refreshInterval * 1000);
    return () => clearInterval(intervalId);
  }, [refreshInterval]);

  // 当财务分析类型变化时重新获取数据
  useEffect(() => {
    fetchData();
  }, [financeAnalysisType]);

  // 库存状态
  const getInventoryStatus = (current, threshold) => {
    if (current < threshold * 0.5) return '严重';
    if (current < threshold) return '警告';
    return '正常';
  };
  const getInventoryStatusColor = (status) => {
    switch (status) {
      case '严重': return '#ff4d4f';
      case '警告': return '#faad14';
      case '正常': return '#52c41a';
      default: return '#1890ff';
    }
  };

  // ====================== 核心修复：移开立刻显示全局，5秒后轮播 ======================
  const handleRegionHover = (regionName) => {
    console.log('🔍 悬停调试 - 接收到的区域:', regionName, '类型:', typeof regionName);

    // 兼容两种格式：'A' 或 'A区域'
    let normalizedRegion = regionName;

    // 如果是单个字母（A、B、C、D），加上"区域"后缀
    if (regionName && ['A', 'B', 'C', 'D'].includes(regionName)) {
      normalizedRegion = `${regionName}区域`;
    }

    // 验证是否是有效区域
    if (!normalizedRegion || !['A区域', 'B区域', 'C区域', 'D区域'].includes(normalizedRegion)) {
      setHoveredRegion(null);
      return;
    }

    console.log('设置悬停区域:', normalizedRegion);
    setHoveredRegion(normalizedRegion);
    resetInactivityTimer();  // 重置5秒计时器
  };
  // ================================================================================

  // 状态文本
  const getCarouselStatusText = () => {
    const total = carouselSequence.length;
    const currentRegion = carouselSequence[carouselIndex];

    if (hoveredRegion) return `📌 查看：${hoveredRegion}（移开显示全局，5秒后轮播）`;
    if (isUserInteracting) return `⏸️ 操作中，5秒无操作自动轮播`;
    if (currentRegion) return `🎠 轮播：${currentRegion}区域 (${carouselIndex + 1}/${total})`;
    if (!currentRegion) return `🎠 轮播：全局 (${carouselIndex + 1}/${total})`;
    return `🌍 全局视图`;
  };

  const displayRegion = getCurrentDisplayRegion();
  const filteredPlots = getFilteredPlots();

  return (
    <div className="comprehensive-dashboard">
      <div className="dashboard-header" style={{
        display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '20px',
        backgroundColor: '#020308', borderBottom: '1px solid rgba(255,255,255,0.1)'
      }}>
        <h1 style={{ color: 'rgba(255,255,255,0.9)', margin: 0, fontSize: '24px' }}>
          果蔬产销一体化智能管理与规划系统
        </h1>
        <div className="refresh-controls" style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
          <div style={{ padding: '6px 12px', backgroundColor: '#1a1a2e', borderRadius: '20px', fontSize: '12px', color: '#4facfe', border: '1px solid rgba(79,172,254,0.3)' }}>
            {getCarouselStatusText()}
          </div>

          <div className="refresh-interval-control" style={{ display: 'flex', alignItems: 'center' }}>
            <label htmlFor="refresh-interval" style={{ color: 'rgba(255,255,255,0.7)', marginRight: '10px' }}>
              数据刷新间隔：
            </label>
            <select
              id="refresh-interval"
              value={refreshInterval}
              onChange={handleIntervalChange}
              style={{ padding: '5px 10px', backgroundColor: '#1a1a2e', color: 'rgba(255,255,255,0.7)', border: '1px solid rgba(255,255,255,0.3)', borderRadius: '4px', outline: 'none' }}
            >
              <option value="10">10秒</option>
              <option value="30">30秒</option>
              <option value="60">1分钟</option>
              <option value="120">2分钟</option>
              <option value="300">5分钟</option>
            </select>
          </div>
          <button
            onClick={handleImmediateFetch}
            disabled={loading}
            style={{
              padding: '8px 20px',
              backgroundColor: loading ? '#4a4a6a' : '#4facfe',
              color: '#fff', border: 'none', borderRadius: '4px',
              cursor: loading ? 'not-allowed' : 'pointer', fontWeight: 'bold', transition: 'background-color 0.3s ease'
            }}
            onMouseEnter={(e) => { !loading && (e.target.style.backgroundColor = '#00f2fe') }}
            onMouseLeave={(e) => { !loading && (e.target.style.backgroundColor = '#4facfe') }}
          >
            {loading ? '刷新中...' : '立即抓取'}
          </button>
        </div>
      </div>

      <div style={{
        backgroundColor: '#0a0a1a', padding: '6px 20px', borderBottom: '1px solid rgba(255,255,255,0.05)',
        fontSize: '12px', color: 'rgba(255,255,255,0.6)', textAlign: 'center'
      }}>
        💡 提示：
        {hoveredRegion ? (
          <span> 当前查看 {hoveredRegion} 数据，移开后**立即显示全局**，5秒后恢复轮播</span>
        ) : isUserInteracting ? (
          <span> 检测到操作，当前显示全局数据，5秒无操作后自动轮播</span>
        ) : (
          <span> 鼠标悬停查看区域数据，移开立即显示全局，5秒后自动轮播</span>
        )}
        {carouselSequence.length > 0 && (
          <span style={{ marginLeft: '15px' }}>
            轮播顺序：{carouselSequence.filter(r => r).join('→')}→全局
          </span>
        )}
      </div>

      <div className="main-content">
        <div className="top-section">
          <div className="company-profile">
            <h2>公司简介</h2>
            <div className="company-profile-content">
              <p>
                本公司是一家专业的果蔬产销一体化企业，拥有先进的水果加工设施和完善的供应链管理系统。我们致力于为消费者提供新鲜、优质的水果产品，同时确保种植和加工技术，保证产品质量和安全。
              </p>
              <p>
                公司现有员工 <strong>{Object.values(employees).reduce((sum, count) => sum + count, 0)}</strong> 人，包括：分果总负责人、分果员、采摘员、司机、无人机操作员、财务、包装工和水果分拣厂合作伙伴等多个岗位。我们拥有一支专业的团队，致力于为消费者提供最优质的水果产品。
              </p>
            </div>
          </div>

          <div className="metrics-panel">
            <h2>核心指标</h2>
            <div className="metrics-grid">
              <div className="metric-card">
                <div className="metric-value">{metrics.totalOrders.toLocaleString()}</div>
                <div className="metric-label">总订单数</div>
              </div>
              <div className="metric-card">
                <div className="metric-value">¥{Math.round(metrics.avgPrice).toLocaleString()}</div>
                <div className="metric-label">平均客单价</div>
              </div>
              <div className="metric-card">
                <div className="metric-value">¥{Math.round(financialData.profit).toLocaleString()}</div>
                <div className="metric-label">总利润</div>
              </div>
              <div className="metric-card">
                <div className="metric-value">{Math.round(metrics.totalWeight).toLocaleString()} kg</div>
                <div className="metric-label">总重量</div>
              </div>
            </div>
          </div>
        </div>

        <div className="middle-section">
          <div className="left-panel">
            <h2>数据概览</h2>
            <div className="chart-section">
              <h3>各区域订单分布</h3>
              <BarChart data={provinces} />
            </div>
            <div className="comparison-section">
              <h3>区域比较分析</h3>
              <PieChart data={provinces} />
            </div>
          </div>

          <div className="map-panel">
            <h2>全国地块分布
              {displayRegion && <span style={{ fontSize: '14px', color: '#4facfe' }}> - {displayRegion}</span>}
              {!displayRegion && <span style={{ fontSize: '14px', color: '#52c41a' }}> - 全局视图</span>}
            </h2>
            <div className="map-wrapper">
              {loading ? <div className="loading">Loading...</div> : <MapChart landPlots={landPlots} onRegionHover={handleRegionHover} highlightedRegion={displayRegion} />}
            </div>
            <div className="land-plot-info">
              <h3>地块详细信息{displayRegion ? ` - ${displayRegion}` : ' - 全部地块'}</h3>
              <div className="data-table-container">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>地块名称</th>
                      <th>面积 (亩)</th>
                      <th>产量 (kg)</th>
                      <th>水果类型</th>
                      <th>状态</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredPlots.length === 0 ? (
                      <tr key="empty">
                        <td colSpan="5" style={{ textAlign: 'center', padding: '20px', color: 'rgba(255,255,255,0.7)' }}>
                          暂无数据
                        </td>
                      </tr>
                    ) : (
                      filteredPlots.map(plot => (
                        <tr key={plot.id}>
                          <td>{plot.name}</td>
                          <td>{plot.area}</td>
                          <td>{plot.yield}</td>
                          <td>{plot.fruitType}</td>
                          <td>
                            <span style={{ backgroundColor: getInventoryStatusColor(plot.status), color: '#fff', padding: '4px 8px', borderRadius: '4px', fontSize: '12px' }}>
                              {plot.status}
                            </span>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          <div className="right-panel">
            <h2>环境产量分析
              {displayRegion && <span style={{ fontSize: '14px', color: '#4facfe' }}> - {displayRegion}</span>}
              {!displayRegion && <span style={{ fontSize: '14px', color: '#52c41a' }}> - 全局视图</span>}
            </h2>
            <div className="chart-section">
              <h3>损耗率分析</h3>
              <PieChart data={lossRate} />
            </div>
            <div className="comparison-section">
              <h3>地块产量分析</h3>
              {filteredPlots.length === 0 ? (
                <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '200px', color: 'rgba(255,255,255,0.7)' }}>暂无产量数据</div>
              ) : (
                <BarChart data={filteredPlots.map(p => ({ name: p.name, value: p.yield }))} />
              )}
            </div>
          </div>
        </div>

        {/* ========== 彻底无滚动 · 全屏自动高度 ========== */}
        <div className="bottom-section" style={{ display: 'flex', gap: '20px', height: 'auto', minHeight: '400px' }}>

          {/* 财务分析：100% 自动高度 */}
          <div className="financial-analysis" style={{ flex: 1, marginBottom: '0' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
              <h2>财务分析</h2>
              <div style={{ display: 'flex', gap: '10px' }}>
                <button
                  onClick={() => setFinanceAnalysisType('month')}
                  style={{
                    padding: '6px 16px',
                    backgroundColor: financeAnalysisType === 'month' ? '#4facfe' : '#1a1a2e',
                    color: '#fff',
                    border: '1px solid rgba(255,255,255,0.3)',
                    borderRadius: '4px',
                    cursor: 'pointer',
                    fontSize: '14px'
                  }}
                >
                  按月
                </button>
                <button
                  onClick={() => setFinanceAnalysisType('day')}
                  style={{
                    padding: '6px 16px',
                    backgroundColor: financeAnalysisType === 'day' ? '#4facfe' : '#1a1a2e',
                    color: '#fff',
                    border: '1px solid rgba(255,255,255,0.3)',
                    borderRadius: '4px',
                    cursor: 'pointer',
                    fontSize: '14px'
                  }}
                >
                  按日
                </button>
              </div>
            </div>
            <div className="chart-section" style={{ marginBottom: '5px' }}>
              <h3 style={{ marginBottom: '-25px' }}>财务趋势分析</h3>
              <LineChart data={{ months: financialData.trend.months, values: financialData.trend.profit }} />
            </div>


          </div>

          {/* 库存管理：100% 完整展示 · 无任何滚动条 */}
          <div className="inventory-management" style={{ flex: 1, marginBottom: '0' }}>
            <h2>库存管理</h2>
            {/* 安全库存预警横幅 */}
            {(() => {
              const warningItems = inventory.filter(item => item.current < item.threshold);
              if (warningItems.length === 0) return null;
              return (
                <div style={{
                  background: 'linear-gradient(135deg, #fff1f0 0%, #ffccc7 100%)',
                  border: '1px solid #ff4d4f',
                  borderRadius: '8px',
                  padding: '12px 16px',
                  marginBottom: '16px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px'
                }}>
                  <span style={{ fontSize: '20px' }}>⚠️</span>
                  <div style={{ flex: 1 }}>
                    <strong style={{ color: '#cf1322' }}>安全库存预警</strong>
                    <span style={{ color: '#595959', marginLeft: '8px' }}>
                      共 {warningItems.length} 项库存低于安全阈值：
                      {warningItems.slice(0, 3).map((item, i) => (
                        <span key={item.id}>
                          {i > 0 && '、'}
                          <strong>{item.name}</strong>({item.current}/{item.threshold}{item.unit})
                        </span>
                      ))}
                      {warningItems.length > 3 && ` ...等${warningItems.length}项`}
                    </span>
                  </div>
                </div>
              );
            })()}
            <div style={{ overflow: 'visible' }}>
              <table className="data-table">
                <thead>
                  <tr>
                    <th>产品名称</th>
                    <th>当前库存</th>
                    <th>阈值</th>
                    <th>单位</th>
                    <th>存储位置</th>
                    <th>更新时间</th>
                    <th>状态</th>
                  </tr>
                </thead>
                <tbody>
                  {inventory.map(item => (
                    <tr key={item.id}>
                      <td>{item.name}</td>
                      <td>{item.current}</td>
                      <td>{item.threshold}</td>
                      <td>{item.unit}</td>
                      <td>{item.storageLocation}</td>
                      <td>{item.updateTime}</td>
                      <td>
                        <span style={{
                          backgroundColor: getInventoryStatusColor(getInventoryStatus(item.current, item.threshold)),
                          padding: '4px 8px', borderRadius: '4px', color: '#fff', fontSize: '12px'
                        }}>
                          {getInventoryStatus(item.current, item.threshold)}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ComprehensiveDashboard;