// Mock API 接口
import {
  mockTasks,
  mockTaskPlans,
  mockProgressReports,
  mockDashboardStats,
  mockFinanceRecords,
  mockSalaryRecords,
  mockPartners,
  mockPartnerSettlements,
  mockSalaryRules,
  TaskItem,
  ProgressReport,
  FinanceRecord,
  FinanceReport,
  SalaryRecord,
  Partner,
  PartnerSettlement,
  SalaryRule,
} from './data-new';

// ==================== 认证相关API ====================
export const authAPI = {
  // 登录
  login: (data: { account: string; password: string; code?: string; uuid?: string }) => {
    // 模拟用户数据
    const mockUser = {
      userId: 'U001',
      userName: '管理员',
      account: 'admin',
      password: '123456',
      phone: '13800138000',
      userStatus: 1,
      roleId: 'R001',
      roleName: '管理员',
    };

    if (data.account === mockUser.account && data.password === mockUser.password) {
      return {
        success: true,
        message: '登录成功',
        data: {
          userId: mockUser.userId,
          userName: mockUser.userName,
          account: mockUser.account,
          roleId: mockUser.roleId,
          roleName: mockUser.roleName,
          phone: mockUser.phone,
          userStatus: mockUser.userStatus,
          token: 'mock-token-' + Date.now(),
        },
      };
    }

    return {
      success: false,
      message: '账号或密码错误',
      data: null,
    };
  },

  // 登出
  logout: () => {
    return {
      success: true,
      message: '登出成功',
      data: null,
    };
  },

  // 注册
  register: (username: string, password: string, phone: string) => {
    // 模拟注册成功
    return {
      success: true,
      message: '注册成功',
      data: {
        userId: 'U' + Math.floor(Math.random() * 1000).toString().padStart(3, '0'),
        userName: username,
        account: username,
        phone: phone,
        userStatus: 1,
        roleId: 'R002',
        roleName: '普通用户',
      },
    };
  },

  // 获取当前用户信息
  getCurrentUser: (userId: string) => {
    // 模拟用户数据
    const mockUser = {
      userId: 'U001',
      userName: '管理员',
      account: 'admin',
      password: '123456',
      phone: '13800138000',
      userStatus: 1,
      roleId: 'R001',
      roleName: '管理员',
    };

    if (userId === mockUser.userId) {
      return {
        success: true,
        message: '获取用户信息成功',
        data: {
          userId: mockUser.userId,
          userName: mockUser.userName,
          account: mockUser.account,
          roleId: mockUser.roleId,
          roleName: mockUser.roleName,
          phone: mockUser.phone,
          userStatus: mockUser.userStatus,
        },
      };
    }

    return {
      success: false,
      message: '用户不存在',
      data: null,
    };
  },
};

// ==================== 任务相关API ====================
export const taskAPI = {
  // 获取任务列表
  getTaskList: (params?: any) => {
    let filteredData = [...mockTasks];

    // 根据查询参数过滤数据
    if (params) {
      // 按任务名称搜索
      if (params.taskName) {
        const searchText = params.taskName;
        filteredData = filteredData.filter(item =>
          item.taskName.toLowerCase().includes(searchText.toLowerCase())
        );
      }
      // 按任务类型筛选
      if (params.taskType) {
        const taskType = params.taskType;
        filteredData = filteredData.filter(item =>
          item.taskType === taskType
        );
      }
      // 按水果类型筛选
      if (params.fruitType) {
        const fruitType = params.fruitType;
        filteredData = filteredData.filter(item =>
          item.fruitType === fruitType
        );
      }
      // 按采摘区域筛选
      if (params.area) {
        filteredData = filteredData.filter(item =>
          item.area === params.area
        );
      }
      // 按负责人搜索
      if (params.principalName) {
        const searchText = params.principalName;
        filteredData = filteredData.filter(item =>
          item.principalName.toLowerCase().includes(searchText.toLowerCase())
        );
      }
      // 按状态筛选
      if (params.taskStatus) {
        const status = params.taskStatus;
        filteredData = filteredData.filter(item =>
          item.taskStatus === status
        );
      }
      // 按优先级筛选
      if (params.priority) {
        filteredData = filteredData.filter(item =>
          item.priority === params.priority
        );
      }
      // 按开始日期筛选
      if (params.startDate) {
        const startDate = params.startDate;
        filteredData = filteredData.filter(item =>
          item.startDate && item.startDate >= startDate
        );
      }
      // 按结束日期筛选
      if (params.endDate) {
        const endDate = params.endDate;
        filteredData = filteredData.filter(item =>
          item.endDate && item.endDate <= endDate
        );
      }
    }

    return {
      success: true,
      data: filteredData,
      message: '获取任务列表成功',
    };
  },

  // 获取采摘计划列表（支持分页）
  getPlanList: (params?: any) => {
    let filteredData = [...mockTaskPlans];

    // 根据查询参数过滤数据
    if (params) {
      // 按任务名称搜索
      if (params.taskName) {
        const searchText = params.taskName;
        filteredData = filteredData.filter(item =>
          item.planName && item.planName.toLowerCase().includes(searchText.toLowerCase())
        );
      }
      // 按状态筛选
      if (params.planStatus) {
        const status = params.planStatus;
        filteredData = filteredData.filter(item =>
          item.planStatus === status
        );
      }
    }

    // 处理分页
    const pageNum = params?.pageNum || 1;
    const pageSize = params?.pageSize || 10;
    const total = filteredData.length;
    const start = (pageNum - 1) * pageSize;
    const end = start + pageSize;
    const paginatedData = filteredData.slice(start, end);

    return {
      success: true,
      list: paginatedData,
      total: total,
      message: '获取采摘计划列表成功',
    };
  },

  // 获取任务详情
  getTaskDetail: (id: string) => {
    const task = mockTasks.find(t => t.taskId === id);
    return {
      success: !!task,
      data: task,
      message: task ? '获取任务详情成功' : '任务不存在',
    };
  },

  // 创建任务
  createTask: (task: Partial<TaskItem>) => {
    const newTask: TaskItem = {
      taskId: String(mockTasks.length + 1),
      taskName: task.taskName || '',
      taskType: task.taskType || '',
      taskQuantity: task.taskQuantity || 0,
      taskStatus: task.taskStatus || '待分配',
      principalId: task.principalId || '',
      principalName: task.principalName || '',
      planId: task.planId || '',
      planName: task.planName || '',
      createTime: new Date().toLocaleString('zh-CN', { hour12: false }).replace(/\//g, '-'),
      updateTime: new Date().toLocaleString('zh-CN', { hour12: false }).replace(/\//g, '-'),
      ...task,
    };
    mockTasks.push(newTask);
    return {
      success: true,
      data: newTask,
      message: '创建任务成功',
    };
  },

  // 更新任务
  updateTask: (id: string, task: Partial<TaskItem>) => {
    const index = mockTasks.findIndex(t => t.taskId === id);
    if (index !== -1) {
      mockTasks[index] = {
        ...mockTasks[index],
        ...task,
        updateTime: new Date().toLocaleString('zh-CN', { hour12: false }).replace(/\//g, '-'),
      };
      return {
        success: true,
        data: mockTasks[index],
        message: '更新任务成功',
      };
    }
    return {
      success: false,
      message: '任务不存在',
    };
  },

  // 删除任务
  deleteTask: (id: string) => {
    const index = mockTasks.findIndex(t => t.taskId === id);
    if (index !== -1) {
      mockTasks.splice(index, 1);
      return {
        success: true,
        message: '删除任务成功',
      };
    }
    return {
      success: false,
      message: '任务不存在',
    };
  },

  // 批量删除任务
  batchDeleteTasks: (ids: string[]) => {
    ids.forEach(id => {
      const index = mockTasks.findIndex(t => t.taskId === id);
      if (index !== -1) {
        mockTasks.splice(index, 1);
      }
    });
    return {
      success: true,
      message: '批量删除任务成功',
    };
  },

  // ============ 接收规划相关 ============
  // 获取规划列表
  getTaskPlans: (params?: any) => {
    let filteredData = [...mockTaskPlans];
    if (params) {
      if (params.fruitType) {
        const fruitType = params.fruitType;
        filteredData = filteredData.filter(item => item.fruitType === fruitType);
      }
      if (params.area) {
        filteredData = filteredData.filter(item => item.area === params.area);
      }
      if (params.planStatus) {
        const status = params.planStatus;
        filteredData = filteredData.filter(item => item.planStatus === status);
      }
    }
    return {
      success: true,
      data: filteredData,
      message: '获取规划列表成功',
    };
  },

  // 接收规划
  receivePlan: (planId: string) => {
    const plan = mockTaskPlans.find(p => p.planId === planId);
    if (plan) {
      plan.planStatus = '已下达';
      plan.receiveTime = new Date().toLocaleString('zh-CN', { hour12: false }).replace(/\//g, '-');
      return {
        success: true,
        data: plan,
        message: '规划接收成功',
      };
    }
    return {
      success: false,
      message: '规划不存在',
    };
  },

  // 生成拆分建议
  generateSplitSuggestion: (planId: string) => {
    const plan = mockTaskPlans.find(p => p.planId === planId);
    if (plan && plan.blocks && plan.blocks.length > 0) {
      const suggestions = (plan.blocks || []).map((blockName, index) => ({
        key: index,
        blockName: blockName,
        area: plan.area,
        quantity: Math.floor((plan.totalQuantity || 0) / (plan.blocks?.length || 1)),
        team: '',
        priority: plan.priority,
      }));
      return {
        success: true,
        data: suggestions,
        message: '生成拆分建议成功',
      };
    }
    return {
      success: false,
      message: '规划不存在或无地块信息',
    };
  },

  // 提交拆分任务
  submitSplitTasks: (planId: string, splitData: any[]) => {
    const plan = mockTaskPlans.find(p => p.planId === planId);
    if (plan) {
      // 为每个拆分项创建子任务
      splitData.forEach((item, index) => {
        const newTask: TaskItem = {
          taskId: `${planId}-T${String(index + 1).padStart(2, '0')}`,
          taskName: `${plan.planName}-${item.blockName}`,
          taskType: '采摘',
          taskQuantity: item.quantity,
          taskStatus: '待分配',
          fruitType: plan.fruitType,
          area: plan.area,
          principalId: 'U001', // 添加默认的 principalId
          principalName: item.team,
          priority: item.priority,
          planId: planId,
          planName: plan.planName,
          startDate: plan.startDate,
          endDate: plan.endDate,
          createTime: new Date().toLocaleString('zh-CN', { hour12: false }).replace(/\//g, '-'),
          updateTime: new Date().toLocaleString('zh-CN', { hour12: false }).replace(/\//g, '-'),
        };
        mockTasks.push(newTask);
      });

      // 更新规划状态
      plan.planStatus = '已下达';

      return {
        success: true,
        message: `成功创建 ${splitData.length} 个任务`,
      };
    }
    return {
      success: false,
      message: '规划不存在',
    };
  },
};

// ==================== 人员相关API ====================


// ==================== 进度报表相关API ====================
export const progressReportAPI = {
  // 获取进度报表列表
  getProgressReportList: (params?: any) => {
    let filteredData = [...mockProgressReports];

    // 根据查询参数过滤数据
    if (params) {
      // 按报表ID搜索
      if (params.id) {
        filteredData = filteredData.filter(item =>
          item.id?.includes(params.id)
        );
      }
      // 按任务名称搜索
      if (params.taskName) {
        const searchText = params.taskName;
        filteredData = filteredData.filter(item =>
          item.taskName?.toLowerCase().includes(searchText.toLowerCase())
        );
      }
      // 按水果类型筛选
      if (params.fruitType) {
        const fruitType = params.fruitType;
        filteredData = filteredData.filter(item =>
          item.fruitType === fruitType
        );
      }
      // 按采摘区域筛选
      if (params.area) {
        filteredData = filteredData.filter(item =>
          item.area === params.area
        );
      }
      // 按当前阶段筛选
      if (params.currentStage) {
        const stage = params.currentStage;
        filteredData = filteredData.filter(item =>
          item.currentStage === stage
        );
      }
      // 按上报人搜索
      if (params.reporter) {
        filteredData = filteredData.filter(item =>
          item.reporter?.toLowerCase().includes(params.reporter.toLowerCase())
        );
      }
      // 按上报日期筛选
      if (params.reportDate) {
        const reportDate = params.reportDate;
        filteredData = filteredData.filter(item =>
          item.reportDate === reportDate
        );
      }
    }

    return {
      success: true,
      data: filteredData,
      message: '获取进度报表列表成功',
    };
  },

  // 获取进度报表详情
  getProgressReportDetail: (id: string) => {
    const report = mockProgressReports.find(r => r.id === id);
    return {
      success: !!report,
      data: report,
      message: report ? '获取进度报表详情成功' : '报表不存在',
    };
  },

  // 创建进度报表
  createProgressReport: (report: Partial<Omit<ProgressReport, 'id' | 'reportTime'>>) => {
    const newReport: ProgressReport = {
      ...report,
      id: String(mockProgressReports.length + 1),
      reportTime: new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' }),
      // 为必填字段提供默认值
      taskName: report.taskName || '',
      taskId: report.taskId || '',
      fruitType: report.fruitType || '',
      area: report.area || '',
      currentStage: report.currentStage || '',
      quantity: report.quantity || 0,
      reporterName: report.reporterName || '',
      images: report.images || [],
      description: report.description || report.remark || '',
      remark: report.remark || report.description || '',
    };
    mockProgressReports.push(newReport);
    return {
      success: true,
      data: newReport,
      message: '创建进度报表成功',
    };
  },

  // 更新进度报表
  updateProgressReport: (id: string, report: Partial<ProgressReport>) => {
    const index = mockProgressReports.findIndex(r => r.id === id);
    if (index !== -1) {
      mockProgressReports[index] = { ...mockProgressReports[index], ...report };
      return {
        success: true,
        data: mockProgressReports[index],
        message: '更新进度报表成功',
      };
    }
    return {
      success: false,
      message: '报表不存在',
    };
  },

  // 删除进度报表
  deleteProgressReport: (id: string) => {
    const index = mockProgressReports.findIndex(r => r.id === id);
    if (index !== -1) {
      mockProgressReports.splice(index, 1);
      return {
        success: true,
        message: '删除进度报表成功',
      };
    }
    return {
      success: false,
      message: '报表不存在',
    };
  },

  // 批量删除进度报表
  batchDeleteProgressReports: (ids: string[]) => {
    ids.forEach(id => {
      const index = mockProgressReports.findIndex(r => r.id === id);
      if (index !== -1) {
        mockProgressReports.splice(index, 1);
      }
    });
    return {
      success: true,
      message: '批量删除进度报表成功',
    };
  },
};

// ==================== 仪表盘统计API ====================
export const dashboardAPI = {
  // 获取统计数据
  getDashboardStats: () => {
    return {
      success: true,
      data: mockDashboardStats,
      message: '获取统计数据成功',
    };
  },

  // 获取最近的任务
  getRecentTasks: (limit: number = 5) => {
    return {
      success: true,
      data: mockTasks.slice(0, limit),
      message: '获取最近任务成功',
    };
  },

  // 获取最近的进度报表
  getRecentReports: (limit: number = 5) => {
    return {
      success: true,
      data: mockProgressReports.slice(0, limit),
      message: '获取最近报表成功',
    };
  },
};

// ==================== 财务管理API ====================
export const financeAPI = {
  // 获取收支记录列表
  getFinanceList: (params?: any) => {
    let filteredData = mockFinanceRecords.filter(r => r.status === 'normal');

    // 根据查询参数过滤数据
    if (params) {
      // 按类型筛选（收入/支出）
      if (params.type) {
        filteredData = filteredData.filter(item => item.type === params.type);
      }
      // 按分类筛选
      if (params.category) {
        filteredData = filteredData.filter(item => item.category === params.category);
      }
      // 按日期范围筛选
      if (params.startDate) {
        filteredData = filteredData.filter(item => item.date >= params.startDate);
      }
      if (params.endDate) {
        filteredData = filteredData.filter(item => item.date <= params.endDate);
      }
      // 按描述搜索
      if (params.description) {
        filteredData = filteredData.filter(item =>
          item.description.toLowerCase().includes(params.description.toLowerCase())
        );
      }
      // 按关联任务搜索
      if (params.relatedTaskName) {
        filteredData = filteredData.filter(item =>
          item.relatedTaskName?.toLowerCase().includes(params.relatedTaskName.toLowerCase())
        );
      }
    }

    // 按日期降序排序
    filteredData.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    return {
      success: true,
      data: filteredData,
      message: '获取收支记录列表成功',
    };
  },

  // 获取收支记录详情
  getFinanceDetail: (id: string) => {
    const record = mockFinanceRecords.find(r => r.id === id);
    return {
      success: !!record,
      data: record,
      message: record ? '获取收支记录详情成功' : '记录不存在',
    };
  },

  // 创建收支记录
  createFinance: (record: Partial<FinanceRecord>) => {
    const newRecord: FinanceRecord = {
      id: `F${String(mockFinanceRecords.length + 1).padStart(3, '0')}`,
      type: record.type || 'income',
      category: record.category || '',
      amount: record.amount || 0,
      description: record.description || '',
      date: record.date || new Date().toISOString().split('T')[0],
      createTime: new Date().toLocaleString('zh-CN', { hour12: false }).replace(/\//g, '-'),
      operator: record.operator || '系统管理员',
      operatorId: record.operatorId || 'U001',
      relatedTaskId: record.relatedTaskId,
      relatedTaskName: record.relatedTaskName,
      status: 'normal',
      source: record.source || 'manual',
      sourceType: record.sourceType || 'manual_entry',
    };
    mockFinanceRecords.push(newRecord);
    return {
      success: true,
      data: newRecord,
      message: '创建收支记录成功',
    };
  },

  // 更新收支记录
  updateFinance: (id: string, record: Partial<FinanceRecord>) => {
    const index = mockFinanceRecords.findIndex(r => r.id === id);
    if (index !== -1) {
      mockFinanceRecords[index] = { ...mockFinanceRecords[index], ...record };
      return {
        success: true,
        data: mockFinanceRecords[index],
        message: '更新收支记录成功',
      };
    }
    return {
      success: false,
      message: '记录不存在',
    };
  },

  // 删除收支记录（软删除）
  deleteFinance: (id: string) => {
    const index = mockFinanceRecords.findIndex(r => r.id === id);
    if (index !== -1) {
      mockFinanceRecords[index].status = 'deleted';
      return {
        success: true,
        message: '删除收支记录成功',
      };
    }
    return {
      success: false,
      message: '记录不存在',
    };
  },

  // 批量删除收支记录
  batchDeleteFinance: (ids: string[]) => {
    ids.forEach(id => {
      const index = mockFinanceRecords.findIndex(r => r.id === id);
      if (index !== -1) {
        mockFinanceRecords[index].status = 'deleted';
      }
    });
    return {
      success: true,
      message: '批量删除收支记录成功',
    };
  },

  // 获取财务报表
  getFinanceReport: (params?: any) => {
    let filteredData = mockFinanceRecords.filter(r => r.status === 'normal');

    // 根据查询参数过滤数据
    if (params) {
      if (params.startDate) {
        filteredData = filteredData.filter(item => item.date >= params.startDate);
      }
      if (params.endDate) {
        filteredData = filteredData.filter(item => item.date <= params.endDate);
      }
    }

    // 计算总收入和总支出
    const totalIncome = filteredData
      .filter(r => r.type === 'income')
      .reduce((sum, r) => sum + r.amount, 0);
    const totalExpense = filteredData
      .filter(r => r.type === 'expense')
      .reduce((sum, r) => sum + r.amount, 0);
    const profit = totalIncome - totalExpense;
    const profitRate = totalIncome > 0 ? (profit / totalIncome) * 100 : 0;

    // 按分类统计收入和支出
    const incomeByCategory: Record<string, number> = {};
    const expenseByCategory: Record<string, number> = {};

    filteredData.forEach(r => {
      if (r.type === 'income') {
        incomeByCategory[r.category] = (incomeByCategory[r.category] || 0) + r.amount;
      } else {
        expenseByCategory[r.category] = (expenseByCategory[r.category] || 0) + r.amount;
      }
    });

    // 生成月度数据
    const monthlyDataMap: Record<string, { income: number; expense: number }> = {};
    filteredData.forEach(r => {
      const month = r.date.substring(0, 7); // YYYY-MM
      if (!monthlyDataMap[month]) {
        monthlyDataMap[month] = { income: 0, expense: 0 };
      }
      if (r.type === 'income') {
        monthlyDataMap[month].income += r.amount;
      } else {
        monthlyDataMap[month].expense += r.amount;
      }
    });

    const monthlyData = Object.keys(monthlyDataMap)
      .sort()
      .map(month => ({
        month,
        income: monthlyDataMap[month].income,
        expense: monthlyDataMap[month].expense,
        profit: monthlyDataMap[month].income - monthlyDataMap[month].expense,
      }));

    // 生成资产负债表数据
    const balanceSheet = {
      assets: [
        { item: '货币资金', amount: 1200000 },
        { item: '应收账款', amount: 850000 },
        { item: '存货', amount: 1500000 },
        { item: '固定资产', amount: 3000000 },
        { item: '累计折旧', amount: -500000 },
        { item: '总资产', amount: 6050000 },
      ],
      liabilities: [
        { item: '应付账款', amount: 600000 },
        { item: '短期借款', amount: 800000 },
        { item: '总负债', amount: 1400000 },
      ],
      equity: [
        { item: '实收资本', amount: 3000000 },
        { item: '未分配利润', amount: 1650000 },
        { item: '所有者权益', amount: 4650000 },
      ],
    };

    // 生成现金流量表数据
    const cashFlow = {
      operating: [
        { item: '销售商品、提供劳务收到的现金', amount: 5200000 },
        { item: '购买商品、接受劳务支付的现金', amount: -3100000 },
        { item: '支付给职工以及为职工支付的现金', amount: -800000 },
        { item: '支付的各项税费', amount: -300000 },
        { item: '经营活动现金流量净额', amount: 1000000 },
      ],
      investing: [
        { item: '购建固定资产支付的现金', amount: -500000 },
        { item: '投资活动现金流量净额', amount: -500000 },
      ],
      financing: [
        { item: '取得短期借款收到的现金', amount: 800000 },
        { item: '偿还债务支付的现金', amount: -300000 },
        { item: '分配股利、利润或偿付利息支付的现金', amount: -100000 },
        { item: '筹资活动现金流量净额', amount: 400000 },
      ],
      netChange: 900000,
      beginningBalance: 300000,
      endingBalance: 1200000,
    };

    const report: FinanceReport = {
      period: params?.startDate && params?.endDate
        ? `${params.startDate} 至 ${params.endDate}`
        : '全部时间',
      totalIncome,
      totalExpense,
      profit,
      profitRate,
      incomeByCategory,
      expenseByCategory,
      monthlyData,
      balanceSheet,
      cashFlow,
    };

    return {
      success: true,
      data: report,
      message: '获取财务报表成功',
    };
  },

  // 生成收支明细表
  generateIncomeExpenseDetail: (params?: any) => {
    let filteredData = mockFinanceRecords.filter(r => r.status === 'normal');

    // 根据查询参数过滤数据
    if (params) {
      if (params.startDate) {
        filteredData = filteredData.filter(item => item.date >= params.startDate);
      }
      if (params.endDate) {
        filteredData = filteredData.filter(item => item.date <= params.endDate);
      }
      if (params.type) {
        filteredData = filteredData.filter(item => item.type === params.type);
      }
      if (params.source) {
        filteredData = filteredData.filter(item => item.source === params.source);
      }
      if (params.category) {
        filteredData = filteredData.filter(item => item.category === params.category);
      }
    }

    // 按日期排序
    filteredData.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

    // 计算小计和合计
    let incomeSubtotal = 0;
    let expenseSubtotal = 0;
    const detailList = filteredData.map(record => {
      if (record.type === 'income') {
        incomeSubtotal += record.amount;
      } else {
        expenseSubtotal += record.amount;
      }
      return {
        ...record,
        income: record.type === 'income' ? record.amount : 0,
        expense: record.type === 'expense' ? record.amount : 0,
        balance: incomeSubtotal - expenseSubtotal,
      };
    });

    return {
      success: true,
      data: {
        period: params?.startDate && params?.endDate
          ? `${params.startDate} 至 ${params.endDate}`
          : '全部时间',
        records: detailList,
        summary: {
          totalIncome: incomeSubtotal,
          totalExpense: expenseSubtotal,
          netAmount: incomeSubtotal - expenseSubtotal,
          recordCount: detailList.length,
        },
      },
      message: '生成收支明细表成功',
    };
  },

  // 生成利润表
  generateProfitStatement: (params?: any) => {
    let filteredData = mockFinanceRecords.filter(r => r.status === 'normal');

    // 根据查询参数过滤数据
    if (params) {
      if (params.startDate) {
        filteredData = filteredData.filter(item => item.date >= params.startDate);
      }
      if (params.endDate) {
        filteredData = filteredData.filter(item => item.date <= params.endDate);
      }
    }

    // 收入项目
    const incomeItems = [
      { item: '销售收入', amount: 0, description: '水果销售收入' },
      { item: '线下收入', amount: 0, description: '线下渠道收入' },
      { item: '合作方分成', amount: 0, description: '合作方分成收入' },
      { item: '政府补贴', amount: 0, description: '政府补贴收入' },
      { item: '其他收入', amount: 0, description: '其他收入' },
    ];

    // 成本项目
    const costItems = [
      { item: '人工成本', amount: 0, description: '员工工资、奖金等' },
      { item: '设备维护', amount: 0, description: '设备维修费用' },
      { item: '运输成本', amount: 0, description: '物流运输费用' },
      { item: '包装材料', amount: 0, description: '包装材料费用' },
    ];

    // 费用项目
    const expenseItems = [
      { item: '租金', amount: 0, description: '场地租金' },
      { item: '水电费', amount: 0, description: '水电费用' },
      { item: '办公用品', amount: 0, description: '办公用品采购' },
      { item: '差旅费', amount: 0, description: '差旅费用' },
      { item: '招待费', amount: 0, description: '业务招待费用' },
      { item: '保险费', amount: 0, description: '保险费用' },
      { item: '税费', amount: 0, description: '税费支出' },
      { item: '其他支出', amount: 0, description: '其他支出' },
    ];

    // 统计各项金额
    filteredData.forEach(r => {
      if (r.type === 'income') {
        const incomeItem = incomeItems.find(i => i.item === r.category);
        if (incomeItem) {
          incomeItem.amount += r.amount;
        } else {
          const otherIncome = incomeItems.find(i => i.item === '其他收入');
          if (otherIncome) otherIncome.amount += r.amount;
        }
      } else {
        const costItem = costItems.find(i => i.item === r.category);
        if (costItem) {
          costItem.amount += r.amount;
        } else {
          const expenseItem = expenseItems.find(i => i.item === r.category);
          if (expenseItem) {
            expenseItem.amount += r.amount;
          } else {
            const otherExpense = expenseItems.find(i => i.item === '其他支出');
            if (otherExpense) otherExpense.amount += r.amount;
          }
        }
      }
    });

    const totalIncome = incomeItems.reduce((sum, i) => sum + i.amount, 0);
    const totalCost = costItems.reduce((sum, i) => sum + i.amount, 0);
    const grossProfit = totalIncome - totalCost;
    const grossProfitRate = totalIncome > 0 ? (grossProfit / totalIncome) * 100 : 0;
    const totalExpense = expenseItems.reduce((sum, i) => sum + i.amount, 0);
    const operatingProfit = grossProfit - totalExpense;
    const operatingProfitRate = totalIncome > 0 ? (operatingProfit / totalIncome) * 100 : 0;

    return {
      success: true,
      data: {
        period: params?.startDate && params?.endDate
          ? `${params.startDate} 至 ${params.endDate}`
          : '全部时间',
        income: {
          items: incomeItems.filter(i => i.amount > 0),
          total: totalIncome,
        },
        cost: {
          items: costItems.filter(i => i.amount > 0),
          total: totalCost,
        },
        grossProfit,
        grossProfitRate,
        operatingExpense: {
          items: expenseItems.filter(i => i.amount > 0),
          total: totalExpense,
        },
        operatingProfit,
        operatingProfitRate,
        netProfit: operatingProfit,
      },
      message: '生成利润表成功',
    };
  },

  // 生成环节成本分析表
  generateCostAnalysisByStage: (params?: any) => {
    let filteredData = mockFinanceRecords.filter(r => r.status === 'normal' && r.type === 'expense');

    // 根据查询参数过滤数据
    if (params) {
      if (params.startDate) {
        filteredData = filteredData.filter(item => item.date >= params.startDate);
      }
      if (params.endDate) {
        filteredData = filteredData.filter(item => item.date <= params.endDate);
      }
    }

    // 定义各环节成本分类
    const stageCategories = {
      采摘环节: ['人工成本', '设备维护'],
      分拣环节: ['人工成本', '设备维护'],
      包装环节: ['人工成本', '包装材料'],
      运输环节: ['人工成本', '运输成本'],
      管理环节: ['租金', '水电费', '办公用品', '差旅费', '招待费', '保险费', '税费', '其他支出'],
    };

    // 统计各环节成本
    const stageAnalysis = Object.keys(stageCategories).map(stage => {
      const categories = stageCategories[stage as keyof typeof stageCategories];
      const stageExpenses = filteredData.filter(r => categories.includes(r.category));
      const costByCategory: Record<string, number> = {};

      stageExpenses.forEach(r => {
        costByCategory[r.category] = (costByCategory[r.category] || 0) + r.amount;
      });

      const totalCost = stageExpenses.reduce((sum, r) => sum + r.amount, 0);
      const recordCount = stageExpenses.length;
      const avgCost = recordCount > 0 ? totalCost / recordCount : 0;

      return {
        stage,
        categories: Object.keys(costByCategory).map(cat => ({
          category: cat,
          amount: costByCategory[cat],
        })),
        totalCost,
        recordCount,
        avgCost,
      };
    });

    const totalCost = stageAnalysis.reduce((sum, s) => sum + s.totalCost, 0);

    // 计算各环节占比
    const stageAnalysisWithRatio = stageAnalysis.map(s => ({
      ...s,
      ratio: totalCost > 0 ? (s.totalCost / totalCost) * 100 : 0,
    }));

    // 按成本金额排序
    stageAnalysisWithRatio.sort((a, b) => b.totalCost - a.totalCost);

    return {
      success: true,
      data: {
        period: params?.startDate && params?.endDate
          ? `${params.startDate} 至 ${params.endDate}`
          : '全部时间',
        stages: stageAnalysisWithRatio,
        summary: {
          totalCost,
          stageCount: stageAnalysis.length,
          avgCostPerStage: stageAnalysis.length > 0 ? totalCost / stageAnalysis.length : 0,
          highestCostStage: stageAnalysisWithRatio[0]?.stage || '',
          highestCostAmount: stageAnalysisWithRatio[0]?.totalCost || 0,
        },
      },
      message: '生成环节成本分析表成功',
    };
  },

  // 审核收支记录
  reviewFinanceRecord: (id: string, reviewer: string, status: 'approved' | 'rejected', comment?: string) => {
    const index = mockFinanceRecords.findIndex(r => r.id === id);
    if (index !== -1) {
      mockFinanceRecords[index] = {
        ...mockFinanceRecords[index],
        reviewStatus: status,
        reviewer,
        reviewTime: new Date().toLocaleString('zh-CN', { hour12: false }).replace(/\//g, '-'),
        reviewComment: comment,
      };
      return {
        success: true,
        data: mockFinanceRecords[index],
        message: status === 'approved' ? '审核通过' : '审核驳回',
      };
    }
    return {
      success: false,
      message: '记录不存在',
    };
  },

  // 获取待审核记录列表
  getPendingReviewList: () => {
    const pendingRecords = mockFinanceRecords.filter(
      r => r.status === 'normal' && r.source === 'manual' && r.reviewStatus === 'pending'
    );
    return {
      success: true,
      data: pendingRecords,
      message: '获取待审核记录成功',
    };
  },

  // 盈亏自动核算
  calculateProfitLoss: (params?: any) => {
    const { startDate, endDate, category } = params || {};
    let filteredData = mockFinanceRecords.filter(r => r.status === 'normal');

    if (startDate) {
      filteredData = filteredData.filter(r => r.date >= startDate);
    }
    if (endDate) {
      filteredData = filteredData.filter(r => r.date <= endDate);
    }
    if (category) {
      filteredData = filteredData.filter(r => r.category === category);
    }

    // 计算总收入和总支出
    const totalIncome = filteredData
      .filter(r => r.type === 'income')
      .reduce((sum, r) => sum + r.amount, 0);

    const totalExpense = filteredData
      .filter(r => r.type === 'expense')
      .reduce((sum, r) => sum + r.amount, 0);

    // 计算盈亏
    const profit = totalIncome - totalExpense;
    const profitRate = totalIncome > 0 ? (profit / totalIncome) * 100 : 0;

    // 按类别统计收支
    const incomeByCategory: Record<string, number> = {};
    const expenseByCategory: Record<string, number> = {};

    filteredData.forEach(r => {
      if (r.type === 'income') {
        incomeByCategory[r.category] = (incomeByCategory[r.category] || 0) + r.amount;
      } else {
        expenseByCategory[r.category] = (expenseByCategory[r.category] || 0) + r.amount;
      }
    });

    // 按月份统计
    const monthlyDataMap: Record<string, { income: number; expense: number; profit: number }> = {};

    filteredData.forEach(r => {
      const month = r.date.substring(0, 7); // YYYY-MM
      if (!monthlyDataMap[month]) {
        monthlyDataMap[month] = { income: 0, expense: 0, profit: 0 };
      }
      if (r.type === 'income') {
        monthlyDataMap[month].income += r.amount;
      } else {
        monthlyDataMap[month].expense += r.amount;
      }
      monthlyDataMap[month].profit = monthlyDataMap[month].income - monthlyDataMap[month].expense;
    });

    const monthlyData = Object.entries(monthlyDataMap)
      .map(([month, data]) => ({
        month,
        ...data,
      }))
      .sort((a, b) => a.month.localeCompare(b.month));

    // 收支明细
    const details = filteredData.map(record => ({
      id: record.id,
      date: record.date,
      category: record.category,
      amount: record.amount,
      type: record.type,
      description: record.description,
    }));

    return {
      success: true,
      data: {
        totalIncome,
        totalExpense,
        profit,
        profitRate,
        incomeByCategory,
        expenseByCategory,
        monthlyData,
        details,
      },
      message: '盈亏核算成功',
    };
  },
};

// ==================== 岗位计薪规则API ====================
export const salaryRulesAPI = {
  // 获取计薪规则列表
  getSalaryRules: (params?: any) => {
    let filteredRules = [...mockSalaryRules];
    if (params) {
      if (params.department) {
        filteredRules = filteredRules.filter(rule => rule.department === params.department);
      }
      if (params.position) {
        filteredRules = filteredRules.filter(rule => rule.position === params.position);
      }
      if (params.status) {
        filteredRules = filteredRules.filter(rule => rule.status === params.status);
      }
    }
    return {
      success: true,
      data: filteredRules,
    };
  },

  // 创建计薪规则
  createSalaryRule: (data: Partial<SalaryRule>) => {
    const newRule: SalaryRule = {
      id: `rule_${String(mockSalaryRules.length + 1).padStart(3, '0')}`,
      department: data.department || '',
      position: data.position || '',
      baseSalary: data.baseSalary || 0,
      performanceBonus: data.performanceBonus || 0,
      overtimeRate: data.overtimeRate || 0,
      unitPrice: data.unitPrice || 0,
      lateDeduction: data.lateDeduction || 0,
      earlyLeaveDeduction: data.earlyLeaveDeduction || 0,
      absentDeduction: data.absentDeduction || 0,
      socialInsuranceRate: data.socialInsuranceRate || 0,
      housingFundRate: data.housingFundRate || 0,
      createTime: new Date().toLocaleString('zh-CN', { hour12: false }).replace(/\//g, '-'),
      updateTime: new Date().toLocaleString('zh-CN', { hour12: false }).replace(/\//g, '-'),
      creator: 'admin',
      status: data.status || 'active',
    };
    mockSalaryRules.push(newRule);
    return {
      success: true,
      data: newRule,
      message: '创建成功',
    };
  },

  // 更新计薪规则
  updateSalaryRule: (id: string, data: Partial<SalaryRule>) => {
    const index = mockSalaryRules.findIndex(rule => rule.id === id);
    if (index !== -1) {
      mockSalaryRules[index] = {
        ...mockSalaryRules[index],
        ...data,
        updateTime: new Date().toLocaleString('zh-CN', { hour12: false }).replace(/\//g, '-'),
      };
      return {
        success: true,
        data: mockSalaryRules[index],
        message: '更新成功',
      };
    }
    return {
      success: false,
      message: '规则不存在',
    };
  },

  // 删除计薪规则
  deleteSalaryRule: (id: string) => {
    const index = mockSalaryRules.findIndex(rule => rule.id === id);
    if (index !== -1) {
      mockSalaryRules.splice(index, 1);
      return {
        success: true,
        message: '删除成功',
      };
    }
    return {
      success: false,
      message: '规则不存在',
    };
  },
};

// ==================== 薪资管理API ====================
export const salaryAPI = {
  // 获取工资记录列表
  getSalaryList: (params?: any) => {
    let filteredData = [...mockSalaryRecords];

    // 根据查询参数过滤数据
    if (params) {
      // 按员工姓名搜索
      if (params.employeeName) {
        filteredData = filteredData.filter(item =>
          item.employeeName.toLowerCase().includes(params.employeeName.toLowerCase())
        );
      }
      // 按部门筛选
      if (params.department) {
        filteredData = filteredData.filter(item =>
          item.department === params.department
        );
      }
      // 按职位筛选
      if (params.position) {
        filteredData = filteredData.filter(item =>
          item.position === params.position
        );
      }
      // 按月份筛选
      if (params.month) {
        filteredData = filteredData.filter(item =>
          item.month === params.month
        );
      }
      // 按状态筛选
      if (params.status) {
        filteredData = filteredData.filter(item =>
          item.status === params.status
        );
      }
    }

    return {
      success: true,
      data: filteredData,
      message: '获取工资记录列表成功',
    };
  },

  // 获取工资记录详情
  getSalaryDetail: (id: string) => {
    const record = mockSalaryRecords.find(r => r.id === id);
    return {
      success: !!record,
      data: record,
      message: record ? '获取工资记录详情成功' : '记录不存在',
    };
  },

  // 创建工资记录
  createSalary: (record: Partial<SalaryRecord>) => {
    const totalSalary = (record.baseSalary || 0) + (record.performanceBonus || 0) +
      (record.overtimePay || 0) - (record.deduction || 0);
    const netSalary = totalSalary - (record.socialInsurance || 0) -
      (record.housingFund || 0) - (record.tax || 0);

    const newRecord: SalaryRecord = {
      id: `S${String(mockSalaryRecords.length + 1).padStart(3, '0')}`,
      employeeId: record.employeeId || '',
      employeeName: record.employeeName || '',
      department: record.department || '',
      position: record.position || '',
      month: record.month || '',
      workDays: record.workDays || 0,
      normalDays: record.normalDays || 0,
      lateDays: record.lateDays || 0,
      earlyLeaveDays: record.earlyLeaveDays || 0,
      absentDays: record.absentDays || 0,
      totalWorkingHours: record.totalWorkingHours || 0,
      overtimeHours: record.overtimeHours || 0,
      workQuantity: record.workQuantity || 0,
      unitPrice: record.unitPrice || 0,
      quantityAmount: record.quantityAmount || 0,
      baseSalary: record.baseSalary || 0,
      performanceBonus: record.performanceBonus || 0,
      overtimePay: record.overtimePay || 0,
      deduction: record.deduction || 0,
      lateDeduction: record.lateDeduction || 0,
      absentDeduction: record.absentDeduction || 0,
      otherDeduction: record.otherDeduction || 0,
      totalSalary,
      socialInsurance: record.socialInsurance || 0,
      housingFund: record.housingFund || 0,
      tax: record.tax || 0,
      netSalary,
      status: record.status || 'draft',
      createTime: new Date().toLocaleString('zh-CN', { hour12: false }).replace(/\//g, '-'),
      updateTime: new Date().toLocaleString('zh-CN', { hour12: false }).replace(/\//g, '-'),
      creator: record.creator || '系统管理员',
      bankAccount: record.bankAccount,
      remark: record.remark,
    };
    mockSalaryRecords.push(newRecord);
    return {
      success: true,
      data: newRecord,
      message: '创建工资记录成功',
    };
  },

  // 更新工资记录
  updateSalary: (id: string, record: Partial<SalaryRecord>) => {
    const index = mockSalaryRecords.findIndex(r => r.id === id);
    if (index !== -1) {
      const current = mockSalaryRecords[index];
      const totalSalary = (record.baseSalary ?? current.baseSalary) +
        (record.performanceBonus ?? current.performanceBonus) +
        (record.overtimePay ?? current.overtimePay) -
        (record.deduction ?? current.deduction);
      const netSalary = totalSalary - (record.socialInsurance ?? current.socialInsurance) -
        (record.housingFund ?? current.housingFund) -
        (record.tax ?? current.tax);

      mockSalaryRecords[index] = {
        ...current,
        ...record,
        totalSalary,
        netSalary,
        updateTime: new Date().toLocaleString('zh-CN', { hour12: false }).replace(/\//g, '-'),
      };
      return {
        success: true,
        data: mockSalaryRecords[index],
        message: '更新工资记录成功',
      };
    }
    return {
      success: false,
      message: '记录不存在',
    };
  },

  // 删除工资记录
  deleteSalary: (id: string) => {
    const index = mockSalaryRecords.findIndex(r => r.id === id);
    if (index !== -1) {
      mockSalaryRecords.splice(index, 1);
      return {
        success: true,
        message: '删除工资记录成功',
      };
    }
    return {
      success: false,
      message: '记录不存在',
    };
  },

  // 批量删除工资记录
  batchDeleteSalary: (ids: string[]) => {
    ids.forEach(id => {
      const index = mockSalaryRecords.findIndex(r => r.id === id);
      if (index !== -1) {
        mockSalaryRecords.splice(index, 1);
      }
    });
    return {
      success: true,
      message: '批量删除工资记录成功',
    };
  },

  // 提交工资复核
  submitForReview: (id: string) => {
    const index = mockSalaryRecords.findIndex(r => r.id === id);
    if (index !== -1) {
      mockSalaryRecords[index].status = 'pending';
      mockSalaryRecords[index].updateTime = new Date().toLocaleString('zh-CN', { hour12: false }).replace(/\//g, '-');
      return {
        success: true,
        data: mockSalaryRecords[index],
        message: '提交复核成功',
      };
    }
    return {
      success: false,
      message: '记录不存在',
    };
  },

  // 复核工资
  reviewSalary: (id: string, reviewer: string) => {
    const index = mockSalaryRecords.findIndex(r => r.id === id);
    if (index !== -1) {
      mockSalaryRecords[index].status = 'approved';
      mockSalaryRecords[index].reviewer = reviewer;
      mockSalaryRecords[index].reviewTime = new Date().toLocaleString('zh-CN', { hour12: false }).replace(/\//g, '-');
      mockSalaryRecords[index].updateTime = new Date().toLocaleString('zh-CN', { hour12: false }).replace(/\//g, '-');
      return {
        success: true,
        data: mockSalaryRecords[index],
        message: '工资复核通过',
      };
    }
    return {
      success: false,
      message: '记录不存在',
    };
  },

  // 审批通过工资（别名，与reviewSalary功能相同）
  approveSalary: (id: string, reviewer: string) => {
    const index = mockSalaryRecords.findIndex(r => r.id === id);
    if (index !== -1) {
      mockSalaryRecords[index].status = 'approved';
      mockSalaryRecords[index].reviewer = reviewer;
      mockSalaryRecords[index].reviewTime = new Date().toLocaleString('zh-CN', { hour12: false }).replace(/\//g, '-');
      mockSalaryRecords[index].updateTime = new Date().toLocaleString('zh-CN', { hour12: false }).replace(/\//g, '-');
      return {
        success: true,
        data: mockSalaryRecords[index],
        message: '工资审批通过',
      };
    }
    return {
      success: false,
      message: '记录不存在',
    };
  },

  // 驳回工资记录
  rejectSalary: (id: string, reviewer: string, rejectReason: string) => {
    const index = mockSalaryRecords.findIndex(r => r.id === id);
    if (index !== -1) {
      mockSalaryRecords[index] = {
        ...mockSalaryRecords[index],
        status: 'rejected',
        reviewer,
        reviewTime: new Date().toLocaleString('zh-CN', { hour12: false }).replace(/\//g, '-'),
        updateTime: new Date().toLocaleString('zh-CN', { hour12: false }).replace(/\//g, '-'),
        rejectReason,
      };
      return {
        success: true,
        data: mockSalaryRecords[index],
        message: '驳回成功',
      };
    }
    return {
      success: false,
      message: '记录不存在',
    };
  },

  // 发放工资
  paySalary: (id: string, settler: string) => {
    const index = mockSalaryRecords.findIndex(r => r.id === id);
    if (index !== -1) {
      mockSalaryRecords[index].status = 'paid';
      mockSalaryRecords[index].settler = settler;
      mockSalaryRecords[index].paymentTime = new Date().toLocaleString('zh-CN', { hour12: false }).replace(/\//g, '-');
      mockSalaryRecords[index].updateTime = new Date().toLocaleString('zh-CN', { hour12: false }).replace(/\//g, '-');
      return {
        success: true,
        data: mockSalaryRecords[index],
        message: '工资发放成功',
      };
    }
    return {
      success: false,
      message: '记录不存在',
    };
  },

  // 获取工资统计
  getSalaryStats: (params?: any) => {
    let filteredData = [...mockSalaryRecords];

    if (params?.month) {
      filteredData = filteredData.filter(item => item.month === params.month);
    }

    const totalBaseSalary = filteredData.reduce((sum, r) => sum + r.baseSalary, 0);
    const totalBonus = filteredData.reduce((sum, r) => sum + r.performanceBonus, 0);
    const totalOvertime = filteredData.reduce((sum, r) => sum + r.overtimePay, 0);
    const totalDeduction = filteredData.reduce((sum, r) => sum + r.deduction, 0);
    const totalInsurance = filteredData.reduce((sum, r) => sum + r.socialInsurance, 0);
    const totalHousingFund = filteredData.reduce((sum, r) => sum + r.housingFund, 0);
    const totalTax = filteredData.reduce((sum, r) => sum + r.tax, 0);
    const totalNetSalary = filteredData.reduce((sum, r) => sum + r.netSalary, 0);

    // 按部门统计
    const byDepartment: Record<string, { count: number; totalNetSalary: number }> = {};
    filteredData.forEach(r => {
      if (!byDepartment[r.department]) {
        byDepartment[r.department] = { count: 0, totalNetSalary: 0 };
      }
      byDepartment[r.department].count += 1;
      byDepartment[r.department].totalNetSalary += r.netSalary;
    });

    // 按状态统计
    const byStatus: Record<string, number> = {};
    filteredData.forEach(r => {
      byStatus[r.status] = (byStatus[r.status] || 0) + 1;
    });

    return {
      success: true,
      data: {
        totalCount: filteredData.length,
        totalBaseSalary,
        totalBonus,
        totalOvertime,
        totalDeduction,
        totalInsurance,
        totalHousingFund,
        totalTax,
        totalNetSalary,
        byDepartment,
        byStatus,
      },
      message: '获取工资统计成功',
    };
  },

  // 工资自动核算 - 基于考勤和工作量计算工资
  calculateSalary: (month: string, operator: string) => {
    // 生成模拟考勤记录
    const attendanceRecords = mockStaffResources.flatMap(staff => {
      // 为每个员工生成20天的考勤记录
      return Array.from({ length: 20 }, (_, i) => {
        const date = `${month}-${String(i + 1).padStart(2, '0')}`;
        const workingHours = 8 + Math.random() * 4; // 8-12小时
        let status = 'normal';
        if (Math.random() < 0.1) status = 'late';
        if (Math.random() < 0.05) status = 'absent';

        return {
          employeeId: staff.id,
          employeeName: staff.name,
          department: staff.role === '管理员' ? '管理部' : '采摘部',
          date,
          workingHours: Math.round(workingHours * 10) / 10,
          status
        };
      });
    });

    // 按员工分组统计考勤数据
    const employeeStats: Record<string, {
      employeeId: string;
      employeeName: string;
      department: string;
      position: string;
      normalDays: number;
      lateDays: number;
      earlyLeaveDays: number;
      absentDays: number;
      holidayDays: number;
      totalWorkingHours: number;
      overtimeHours: number;
    }> = {};

    attendanceRecords.forEach(record => {
      if (!employeeStats[record.employeeId]) {
        employeeStats[record.employeeId] = {
          employeeId: record.employeeId,
          employeeName: record.employeeName,
          department: record.department,
          position: '员工', // 默认职位
          normalDays: 0,
          lateDays: 0,
          earlyLeaveDays: 0,
          absentDays: 0,
          holidayDays: 0,
          totalWorkingHours: 0,
          overtimeHours: 0,
        };
      }

      const stats = employeeStats[record.employeeId];
      stats.totalWorkingHours += record.workingHours;

      // 计算加班时长（超过8小时的部分）
      const overtime = record.workingHours > 8 ? record.workingHours - 8 : 0;
      stats.overtimeHours += overtime;

      switch (record.status) {
        case 'normal':
          stats.normalDays++;
          break;
        case 'late':
          stats.lateDays++;
          break;
        case 'early_leave':
          stats.earlyLeaveDays++;
          break;
        case 'absent':
          stats.absentDays++;
          break;
        case 'holiday':
          stats.holidayDays++;
          break;
      }
    });

    // 获取配置的计薪规则
    const { data: salaryRules } = salaryRulesAPI.getSalaryRules();

    // 模拟工作量数据（实际应从任务系统获取）
    const workQuantities: Record<string, number> = {
      'E001': 1500, // 张三 - 采摘1500公斤
      'E002': 1200, // 李四 - 采摘1200公斤
      'E003': 3000, // 王五 - 分拣3000件
      'E004': 2000, // 赵六 - 包装2000件
    };

    // 生成工资记录
    const calculatedRecords: SalaryRecord[] = [];
    const now = new Date().toLocaleString('zh-CN', { hour12: false }).replace(/\//g, '-');

    Object.values(employeeStats).forEach((stats, index) => {
      // 查找对应部门和职位的计薪规则
      const rule = salaryRules.find(r => r.department === stats.department && r.position === stats.position) ||
        salaryRules.find(r => r.department === stats.department) ||
        salaryRules[0]; // 默认规则

      const workDays = stats.normalDays + stats.lateDays + stats.earlyLeaveDays;
      const baseSalary = rule.baseSalary;
      const performanceBonus = rule.performanceBonus;
      const overtimePay = Math.round(stats.overtimeHours * rule.overtimeRate);

      // 计算考勤扣款
      const lateDeduction = stats.lateDays * rule.lateDeduction;
      const earlyLeaveDeduction = stats.earlyLeaveDays * rule.earlyLeaveDeduction;
      const absentDeduction = stats.absentDays * rule.absentDeduction;
      const otherDeduction = 0;
      const totalDeduction = lateDeduction + earlyLeaveDeduction + absentDeduction + otherDeduction;

      // 计算计件工资
      const workQuantity = workQuantities[stats.employeeId] || 0;
      const unitPrice = rule.unitPrice;
      const quantityAmount = Math.round(workQuantity * unitPrice);

      // 计算应发工资
      const totalSalary = baseSalary + performanceBonus + overtimePay + quantityAmount - totalDeduction;

      // 计算社保公积金
      const socialInsurance = Math.round(baseSalary * rule.socialInsuranceRate);
      const housingFund = Math.round(baseSalary * rule.housingFundRate);

      // 计算个税（简化计算）
      const taxableIncome = totalSalary - socialInsurance - housingFund - 5000;
      let tax = 0;
      if (taxableIncome > 0) {
        if (taxableIncome <= 3000) {
          tax = Math.round(taxableIncome * 0.03);
        } else if (taxableIncome <= 12000) {
          tax = Math.round(taxableIncome * 0.1 - 210);
        } else if (taxableIncome <= 25000) {
          tax = Math.round(taxableIncome * 0.2 - 1410);
        } else {
          tax = Math.round(taxableIncome * 0.25 - 2660);
        }
      }

      // 实发工资
      const netSalary = totalSalary - socialInsurance - housingFund - tax;

      const salaryRecord: SalaryRecord = {
        id: `S${String(mockSalaryRecords.length + index + 1).padStart(3, '0')}`,
        employeeId: stats.employeeId,
        employeeName: stats.employeeName,
        department: stats.department,
        position: stats.position,
        month,
        // 考勤数据
        workDays,
        normalDays: stats.normalDays,
        lateDays: stats.lateDays,
        earlyLeaveDays: stats.earlyLeaveDays,
        absentDays: stats.absentDays,
        totalWorkingHours: stats.totalWorkingHours,
        overtimeHours: stats.overtimeHours,
        // 工作量数据
        workQuantity,
        unitPrice,
        quantityAmount,
        // 工资明细
        baseSalary,
        performanceBonus,
        overtimePay,
        deduction: totalDeduction,
        lateDeduction,
        absentDeduction,
        otherDeduction,
        totalSalary,
        socialInsurance,
        housingFund,
        tax,
        netSalary,
        status: 'draft',
        createTime: now,
        updateTime: now,
        creator: operator,
        calculatedAt: now,
        calculatedBy: operator,
        calculationRules: `使用${rule.department}-${rule.position}计薪规则: 基本工资${baseSalary}+绩效${performanceBonus}+计件${quantityAmount}+加班${overtimePay}-考勤扣款${totalDeduction}`,
      };

      calculatedRecords.push(salaryRecord);
      mockSalaryRecords.push(salaryRecord);
    });

    return {
      success: true,
      data: calculatedRecords,
      message: `成功核算${calculatedRecords.length}条工资记录`,
    };
  },

  // 批量核算工资
  batchCalculateSalary: (month: string, employeeIds: string[], operator: string) => {
    const results: SalaryRecord[] = [];

    // 获取配置的计薪规则
    const { data: salaryRules } = salaryRulesAPI.getSalaryRules();

    // 生成模拟考勤记录
    const allAttendanceRecords = mockStaffResources.flatMap(staff => {
      // 为每个员工生成20天的考勤记录
      return Array.from({ length: 20 }, (_, i) => {
        const date = `${month}-${String(i + 1).padStart(2, '0')}`;
        const workingHours = 8 + Math.random() * 4; // 8-12小时
        let status = 'normal';
        if (Math.random() < 0.1) status = 'late';
        if (Math.random() < 0.05) status = 'absent';

        return {
          employeeId: staff.id,
          employeeName: staff.name,
          department: staff.role === '管理员' ? '管理部' : '采摘部',
          date,
          workingHours: Math.round(workingHours * 10) / 10,
          status
        };
      });
    });

    employeeIds.forEach(employeeId => {
      // 获取员工考勤数据
      const attendanceRecords = allAttendanceRecords.filter((r: any) =>
        r.employeeId === employeeId && r.date.startsWith(month)
      );

      if (attendanceRecords.length === 0) {
        return;
      }

      // 统计考勤数据
      const stats = {
        normalDays: attendanceRecords.filter((r: any) => r.status === 'normal').length,
        lateDays: attendanceRecords.filter((r: any) => r.status === 'late').length,
        earlyLeaveDays: attendanceRecords.filter((r: any) => r.status === 'early_leave').length,
        absentDays: attendanceRecords.filter((r: any) => r.status === 'absent').length,
        totalWorkingHours: attendanceRecords.reduce((sum: number, r: any) => sum + r.workingHours, 0),
        overtimeHours: attendanceRecords.reduce((sum: number, r: any) => {
          const overtime = r.workingHours > 8 ? r.workingHours - 8 : 0;
          return sum + overtime;
        }, 0),
      };

      const workDays = stats.normalDays + stats.lateDays + stats.earlyLeaveDays;
      const firstRecord = attendanceRecords[0];

      // 查找对应部门和职位的计薪规则
      const rule = salaryRules.find(r => r.department === firstRecord.department && r.position === '员工') ||
        salaryRules.find(r => r.department === firstRecord.department) ||
        salaryRules[0]; // 默认规则

      const baseSalary = rule.baseSalary;
      const performanceBonus = rule.performanceBonus;
      const overtimePay = Math.round(stats.overtimeHours * rule.overtimeRate);

      const lateDeduction = stats.lateDays * rule.lateDeduction;
      const earlyLeaveDeduction = stats.earlyLeaveDays * rule.earlyLeaveDeduction;
      const absentDeduction = stats.absentDays * rule.absentDeduction;
      const totalDeduction = lateDeduction + earlyLeaveDeduction + absentDeduction;

      // 模拟工作量
      const workQuantity = Math.floor(Math.random() * 1000) + 1000;
      const unitPrice = rule.unitPrice;
      const quantityAmount = Math.round(workQuantity * unitPrice);

      const totalSalary = baseSalary + performanceBonus + overtimePay + quantityAmount - totalDeduction;
      const socialInsurance = Math.round(baseSalary * rule.socialInsuranceRate);
      const housingFund = Math.round(baseSalary * rule.housingFundRate);

      const taxableIncome = totalSalary - socialInsurance - housingFund - 5000;
      let tax = 0;
      if (taxableIncome > 0) {
        if (taxableIncome <= 3000) {
          tax = Math.round(taxableIncome * 0.03);
        } else if (taxableIncome <= 12000) {
          tax = Math.round(taxableIncome * 0.1 - 210);
        } else {
          tax = Math.round(taxableIncome * 0.2 - 1410);
        }
      }

      const netSalary = totalSalary - socialInsurance - housingFund - tax;
      const now = new Date().toLocaleString('zh-CN', { hour12: false }).replace(/\//g, '-');

      const salaryRecord: SalaryRecord = {
        id: `S${String(mockSalaryRecords.length + 1).padStart(3, '0')}`,
        employeeId,
        employeeName: firstRecord.employeeName,
        department: firstRecord.department,
        position: '员工',
        month,
        workDays,
        normalDays: stats.normalDays,
        lateDays: stats.lateDays,
        earlyLeaveDays: stats.earlyLeaveDays,
        absentDays: stats.absentDays,
        totalWorkingHours: stats.totalWorkingHours,
        overtimeHours: stats.overtimeHours,
        workQuantity,
        unitPrice,
        quantityAmount,
        baseSalary,
        performanceBonus,
        overtimePay,
        deduction: totalDeduction,
        lateDeduction,
        absentDeduction,
        otherDeduction: 0,
        totalSalary,
        socialInsurance,
        housingFund,
        tax,
        netSalary,
        status: 'draft',
        createTime: now,
        updateTime: now,
        creator: operator,
        calculatedAt: now,
        calculatedBy: operator,
        calculationRules: `使用${rule.department}-${rule.position}计薪规则: 基本工资${baseSalary}+绩效${performanceBonus}+计件${quantityAmount}+加班${overtimePay}-考勤扣款${totalDeduction}`,
      };

      results.push(salaryRecord);
      mockSalaryRecords.push(salaryRecord);
    });

    return {
      success: true,
      data: results,
      message: `成功核算${results.length}条工资记录`,
    };
  },
};

// ==================== 合作方管理API ====================
export const partnerAPI = {
  // 获取合作方列表
  getPartnerList: (params?: any) => {
    let filteredData = [...mockPartners];

    // 根据查询参数过滤数据
    if (params) {
      // 按名称搜索
      if (params.name) {
        filteredData = filteredData.filter(item =>
          item.name.toLowerCase().includes(params.name.toLowerCase())
        );
      }
      // 按类型筛选
      if (params.type) {
        filteredData = filteredData.filter(item =>
          item.type === params.type
        );
      }
      // 按状态筛选
      if (params.status) {
        filteredData = filteredData.filter(item =>
          item.status === params.status
        );
      }
    }

    return {
      success: true,
      data: filteredData,
      message: '获取合作方列表成功',
    };
  },

  // 获取合作方详情
  getPartnerDetail: (id: string) => {
    const partner = mockPartners.find(p => p.id === id);
    return {
      success: !!partner,
      data: partner,
      message: partner ? '获取合作方详情成功' : '合作方不存在',
    };
  },

  // 创建合作方
  createPartner: (partner: Partial<Partner>) => {
    const newPartner: Partner = {
      id: `P${String(mockPartners.length + 1).padStart(3, '0')}`,
      name: partner.name || '',
      type: partner.type || 'other',
      contact: partner.contact || '',
      phone: partner.phone || '',
      contactName: partner.contactName || '',
      contactPhone: partner.contactPhone || '',
      address: partner.address || '',
      bankName: partner.bankName || '',
      bankAccount: partner.bankAccount || '',
      creditLimit: partner.creditLimit || 0,
      status: partner.status || 'active',
      createTime: new Date().toLocaleString('zh-CN', { hour12: false }).replace(/\//g, '-'),
      remark: partner.remark,
    };
    mockPartners.push(newPartner);
    return {
      success: true,
      data: newPartner,
      message: '创建合作方成功',
    };
  },

  // 更新合作方
  updatePartner: (id: string, partner: Partial<Partner>) => {
    const index = mockPartners.findIndex(p => p.id === id);
    if (index !== -1) {
      mockPartners[index] = { ...mockPartners[index], ...partner };
      return {
        success: true,
        data: mockPartners[index],
        message: '更新合作方成功',
      };
    }
    return {
      success: false,
      message: '合作方不存在',
    };
  },

  // 删除合作方
  deletePartner: (id: string) => {
    const index = mockPartners.findIndex(p => p.id === id);
    if (index !== -1) {
      mockPartners.splice(index, 1);
      return {
        success: true,
        message: '删除合作方成功',
      };
    }
    return {
      success: false,
      message: '合作方不存在',
    };
  },
};

// ==================== 合作方对账结算API ====================
export const settlementAPI = {
  // 获取结算列表
  getSettlementList: (params?: any) => {
    let filteredData = [...mockPartnerSettlements];

    // 根据查询参数过滤数据
    if (params) {
      // 按合作方名称搜索
      if (params.partnerName) {
        filteredData = filteredData.filter(item =>
          item.partnerName.toLowerCase().includes(params.partnerName.toLowerCase())
        );
      }
      // 按合作方类型筛选
      if (params.partnerType) {
        filteredData = filteredData.filter(item =>
          item.partnerType === params.partnerType
        );
      }
      // 按结算周期筛选
      if (params.period) {
        filteredData = filteredData.filter(item =>
          item.period === params.period
        );
      }
      // 按状态筛选
      if (params.status) {
        filteredData = filteredData.filter(item =>
          item.status === params.status
        );
      }
    }

    return {
      success: true,
      data: filteredData,
      message: '获取结算列表成功',
    };
  },

  // 获取结算详情
  getSettlementDetail: (id: string) => {
    const settlement = mockPartnerSettlements.find(s => s.id === id);
    return {
      success: !!settlement,
      data: settlement,
      message: settlement ? '获取结算详情成功' : '结算单不存在',
    };
  },

  // 创建结算单
  createSettlement: (settlement: Partial<PartnerSettlement>) => {
    const totalAmount = settlement.items?.reduce((sum, item) => sum + item.amount, 0) || 0;

    const newSettlement: PartnerSettlement = {
      id: `ST${String(mockPartnerSettlements.length + 1).padStart(3, '0')}`,
      partnerId: settlement.partnerId || '',
      partnerName: settlement.partnerName || '',
      partnerType: settlement.partnerType || '',
      period: settlement.period || '',
      startDate: settlement.startDate || '',
      endDate: settlement.endDate || '',
      totalAmount,
      paidAmount: 0,
      unpaidAmount: totalAmount,
      invoiceAmount: 0,
      status: 'unreconciled',
      items: settlement.items || [],
      createTime: new Date().toLocaleString('zh-CN', { hour12: false }).replace(/\//g, '-'),
      updateTime: new Date().toLocaleString('zh-CN', { hour12: false }).replace(/\//g, '-'),
      creator: settlement.creator || '系统管理员',
      remark: settlement.remark,
    };
    mockPartnerSettlements.push(newSettlement);
    return {
      success: true,
      data: newSettlement,
      message: '创建结算单成功',
    };
  },

  // 更新结算单
  updateSettlement: (id: string, settlement: Partial<PartnerSettlement>) => {
    const index = mockPartnerSettlements.findIndex(s => s.id === id);
    if (index !== -1) {
      const current = mockPartnerSettlements[index];
      const items = settlement.items || current.items;
      const totalAmount = items.reduce((sum, item) => sum + item.amount, 0);

      mockPartnerSettlements[index] = {
        ...current,
        ...settlement,
        items,
        totalAmount,
        unpaidAmount: totalAmount - (current.paidAmount || 0),
        updateTime: new Date().toLocaleString('zh-CN', { hour12: false }).replace(/\//g, '-'),
      };
      return {
        success: true,
        data: mockPartnerSettlements[index],
        message: '更新结算单成功',
      };
    }
    return {
      success: false,
      message: '结算单不存在',
    };
  },

  // 删除结算单
  deleteSettlement: (id: string) => {
    const index = mockPartnerSettlements.findIndex(s => s.id === id);
    if (index !== -1) {
      mockPartnerSettlements.splice(index, 1);
      return {
        success: true,
        message: '删除结算单成功',
      };
    }
    return {
      success: false,
      message: '结算单不存在',
    };
  },

  // 开始对账
  startReconcile: (id: string, reconciler: string) => {
    const index = mockPartnerSettlements.findIndex(s => s.id === id);
    if (index !== -1) {
      mockPartnerSettlements[index].status = 'reconciling';
      mockPartnerSettlements[index].reconciler = reconciler;
      mockPartnerSettlements[index].reconcileTime = new Date().toLocaleString('zh-CN', { hour12: false }).replace(/\//g, '-');
      mockPartnerSettlements[index].updateTime = new Date().toLocaleString('zh-CN', { hour12: false }).replace(/\//g, '-');
      return {
        success: true,
        data: mockPartnerSettlements[index],
        message: '开始对账',
      };
    }
    return {
      success: false,
      message: '结算单不存在',
    };
  },

  // 完成对账
  completeReconcile: (id: string) => {
    const index = mockPartnerSettlements.findIndex(s => s.id === id);
    if (index !== -1) {
      mockPartnerSettlements[index].status = 'reconciled';
      mockPartnerSettlements[index].updateTime = new Date().toLocaleString('zh-CN', { hour12: false }).replace(/\//g, '-');
      return {
        success: true,
        data: mockPartnerSettlements[index],
        message: '对账完成',
      };
    }
    return {
      success: false,
      message: '结算单不存在',
    };
  },

  // 结算付款
  settlePayment: (id: string, settler: string, paymentAmount: number) => {
    const index = mockPartnerSettlements.findIndex(s => s.id === id);
    if (index !== -1) {
      const current = mockPartnerSettlements[index];
      const newPaidAmount = current.paidAmount + paymentAmount;
      const newUnpaidAmount = current.totalAmount - newPaidAmount;

      mockPartnerSettlements[index].paidAmount = newPaidAmount;
      mockPartnerSettlements[index].unpaidAmount = newUnpaidAmount;

      if (newUnpaidAmount <= 0) {
        mockPartnerSettlements[index].status = 'settled';
        mockPartnerSettlements[index].settler = settler;
        mockPartnerSettlements[index].settleTime = new Date().toLocaleString('zh-CN', { hour12: false }).replace(/\//g, '-');
      }

      mockPartnerSettlements[index].updateTime = new Date().toLocaleString('zh-CN', { hour12: false }).replace(/\//g, '-');

      return {
        success: true,
        data: mockPartnerSettlements[index],
        message: '结算付款成功',
      };
    }
    return {
      success: false,
      message: '结算单不存在',
    };
  },

  // 获取结算统计
  getSettlementStats: () => {
    // 模拟数据
    const mockStats = {
      totalSettlements: 120,
      totalAmount: 1500000,
      settledAmount: 1200000,
      pendingAmount: 300000,
      settlementRate: 80,
      monthlySettlements: [
        { month: '1月', amount: 120000 },
        { month: '2月', amount: 150000 },
        { month: '3月', amount: 180000 },
        { month: '4月', amount: 130000 },
        { month: '5月', amount: 160000 },
        { month: '6月', amount: 140000 },
        { month: '7月', amount: 170000 },
        { month: '8月', amount: 190000 },
        { month: '9月', amount: 150000 },
        { month: '10月', amount: 160000 },
        { month: '11月', amount: 140000 },
        { month: '12月', amount: 170000 },
      ],
      partnerSettlements: [
        { partnerName: '合作伙伴A', totalAmount: 500000, settledAmount: 400000, pendingAmount: 100000 },
        { partnerName: '合作伙伴B', totalAmount: 300000, settledAmount: 300000, pendingAmount: 0 },
        { partnerName: '合作伙伴C', totalAmount: 200000, settledAmount: 150000, pendingAmount: 50000 },
        { partnerName: '合作伙伴D', totalAmount: 500000, settledAmount: 350000, pendingAmount: 150000 },
      ],
    };

    return {
      success: true,
      data: mockStats,
    };
  },
};

// ==================== 数据统计相关API ====================
export const dataStatisticsAPI = {
  // 获取统计数据
  getStatisticsData: () => {
    // 模拟数据
    const mockData = {
      totalHarvest: 15000,
      totalFruitTypes: 6,
      totalAreas: 8,
      totalTasks: 120,
      totalWorkers: 25,
      totalRevenue: 450000,
      fruitTypeDistribution: [
        { name: '苹果', value: 4500 },
        { name: '香蕉', value: 3000 },
        { name: '橙子', value: 2500 },
        { name: '草莓', value: 2000 },
        { name: '葡萄', value: 1500 },
        { name: '其他', value: 1500 },
      ],
      areaDistribution: [
        { name: '东区', value: 3500 },
        { name: '西区', value: 3000 },
        { name: '南区', value: 2500 },
        { name: '北区', value: 2000 },
        { name: '中心区', value: 2000 },
        { name: '其他', value: 2000 },
      ],
      monthlyTrend: [
        { month: '1月', quantity: 800 },
        { month: '2月', quantity: 1000 },
        { month: '3月', quantity: 1200 },
        { month: '4月', quantity: 1500 },
        { month: '5月', quantity: 1800 },
        { month: '6月', quantity: 2000 },
        { month: '7月', quantity: 2200 },
        { month: '8月', quantity: 1900 },
        { month: '9月', quantity: 1600 },
        { month: '10月', quantity: 1400 },
        { month: '11月', quantity: 1100 },
        { month: '12月', quantity: 900 },
      ],
      qualityDistribution: [
        { name: '优', value: 8000 },
        { name: '良', value: 4500 },
        { name: '中', value: 2000 },
        { name: '差', value: 500 },
      ],
      taskCompletionRate: 85.5,
      revenueTrend: [
        { month: '1月', revenue: 25000 },
        { month: '2月', revenue: 30000 },
        { month: '3月', revenue: 35000 },
        { month: '4月', revenue: 40000 },
        { month: '5月', revenue: 45000 },
        { month: '6月', revenue: 50000 },
        { month: '7月', revenue: 55000 },
        { month: '8月', revenue: 50000 },
        { month: '9月', revenue: 45000 },
        { month: '10月', revenue: 40000 },
        { month: '11月', revenue: 35000 },
        { month: '12月', revenue: 30000 },
      ],
      fruitTypeStats: [
        { fruitType: '苹果', totalQuantity: 4500, averagePrice: 30, totalRevenue: 135000, qualityScore: 9.2 },
        { fruitType: '香蕉', totalQuantity: 3000, averagePrice: 15, totalRevenue: 45000, qualityScore: 8.5 },
        { fruitType: '橙子', totalQuantity: 2500, averagePrice: 20, totalRevenue: 50000, qualityScore: 8.8 },
        { fruitType: '草莓', totalQuantity: 2000, averagePrice: 40, totalRevenue: 80000, qualityScore: 9.0 },
        { fruitType: '葡萄', totalQuantity: 1500, averagePrice: 25, totalRevenue: 37500, qualityScore: 8.6 },
        { fruitType: '其他', totalQuantity: 1500, averagePrice: 22, totalRevenue: 33000, qualityScore: 8.2 },
      ],
      areaStats: [
        { area: '东区', totalQuantity: 3500, totalTasks: 25, completionRate: 90.5 },
        { area: '西区', totalQuantity: 3000, totalTasks: 20, completionRate: 88.0 },
        { area: '南区', totalQuantity: 2500, totalTasks: 18, completionRate: 85.0 },
        { area: '北区', totalQuantity: 2000, totalTasks: 15, completionRate: 82.0 },
        { area: '中心区', totalQuantity: 2000, totalTasks: 22, completionRate: 92.0 },
        { area: '其他', totalQuantity: 2000, totalTasks: 20, completionRate: 80.0 },
      ],
      taskStats: [
        { taskId: 'T001', taskName: '苹果采摘任务1', fruitType: '苹果', area: '东区', targetQuantity: 1000, completedQuantity: 1000, completionRate: 100, status: '已完成', startDate: '2024-01-01', endDate: '2024-01-07' },
        { taskId: 'T002', taskName: '香蕉采摘任务1', fruitType: '香蕉', area: '西区', targetQuantity: 800, completedQuantity: 750, completionRate: 93.75, status: '进行中', startDate: '2024-01-05', endDate: '2024-01-12' },
        { taskId: 'T003', taskName: '橙子采摘任务1', fruitType: '橙子', area: '南区', targetQuantity: 600, completedQuantity: 600, completionRate: 100, status: '已完成', startDate: '2024-01-03', endDate: '2024-01-09' },
        { taskId: 'T004', taskName: '草莓采摘任务1', fruitType: '草莓', area: '北区', targetQuantity: 500, completedQuantity: 450, completionRate: 90, status: '进行中', startDate: '2024-01-08', endDate: '2024-01-15' },
        { taskId: 'T005', taskName: '葡萄采摘任务1', fruitType: '葡萄', area: '中心区', targetQuantity: 400, completedQuantity: 400, completionRate: 100, status: '已完成', startDate: '2024-01-02', endDate: '2024-01-08' },
        { taskId: 'T006', taskName: '苹果采摘任务2', fruitType: '苹果', area: '东区', targetQuantity: 900, completedQuantity: 850, completionRate: 94.44, status: '进行中', startDate: '2024-01-10', endDate: '2024-01-17' },
        { taskId: 'T007', taskName: '香蕉采摘任务2', fruitType: '香蕉', area: '西区', targetQuantity: 700, completedQuantity: 700, completionRate: 100, status: '已完成', startDate: '2024-01-04', endDate: '2024-01-10' },
        { taskId: 'T008', taskName: '橙子采摘任务2', fruitType: '橙子', area: '南区', targetQuantity: 550, completedQuantity: 500, completionRate: 90.91, status: '进行中', startDate: '2024-01-09', endDate: '2024-01-16' },
        { taskId: 'T009', taskName: '草莓采摘任务2', fruitType: '草莓', area: '北区', targetQuantity: 450, completedQuantity: 450, completionRate: 100, status: '已完成', startDate: '2024-01-01', endDate: '2024-01-07' },
        { taskId: 'T010', taskName: '葡萄采摘任务2', fruitType: '葡萄', area: '中心区', targetQuantity: 350, completedQuantity: 320, completionRate: 91.43, status: '进行中', startDate: '2024-01-11', endDate: '2024-01-18' },
      ],
    };

    return {
      success: true,
      data: mockData,
    };
  },
};

// ==================== 资源调度相关API ====================
import {
  mockStaffResources,
  mockDroneResources,
  mockVehicleResources,
  mockTaskAssignments,
  mockDailyReports,
  mockTaskReviews,
  type StaffResource,
  type DroneResource,
  type VehicleResource,
  type TaskAssignment,
  type DailyReport,
  type TaskReview,
} from './data-new';

export const resourceAPI = {
  // ============ 人员资源管理 ============
  // 获取人员列表
  getStaffList: (params?: any) => {
    let filteredData = [...mockStaffResources];
    if (params) {
      if (params.name) {
        filteredData = filteredData.filter(item =>
          item.name.toLowerCase().includes(params.name.toLowerCase())
        );
      }
      if (params.role) {
        filteredData = filteredData.filter(item => item.role === params.role);
      }
      if (params.status) {
        filteredData = filteredData.filter(item => item.status === params.status);
      }
    }
    return {
      success: true,
      data: filteredData,
      message: '获取人员列表成功',
    };
  },

  // 获取人员详情
  getStaffDetail: (id: string) => {
    const staff = mockStaffResources.find(s => s.id === id);
    return {
      success: !!staff,
      data: staff,
      message: staff ? '获取人员详情成功' : '人员不存在',
    };
  },

  // 创建人员
  createStaff: (staff: Partial<StaffResource>) => {
    const newStaff: StaffResource = {
      id: `S${String(mockStaffResources.length + 1).padStart(3, '0')}`,
      name: staff.name || '',
      role: staff.role || '',
      phone: staff.phone || '',
      status: staff.status || 'available',
      skills: staff.skills || [],
      efficiency: staff.efficiency || 5,
      workDays: 0,
      completedTasks: 0,
    };
    mockStaffResources.push(newStaff);
    return {
      success: true,
      data: newStaff,
      message: '创建人员成功',
    };
  },

  // 更新人员
  updateStaff: (id: string, staff: Partial<StaffResource>) => {
    const index = mockStaffResources.findIndex(s => s.id === id);
    if (index !== -1) {
      mockStaffResources[index] = { ...mockStaffResources[index], ...staff };
      return {
        success: true,
        data: mockStaffResources[index],
        message: '更新人员成功',
      };
    }
    return {
      success: false,
      message: '人员不存在',
    };
  },

  // 删除人员
  deleteStaff: (id: string) => {
    const index = mockStaffResources.findIndex(s => s.id === id);
    if (index !== -1) {
      mockStaffResources.splice(index, 1);
      return {
        success: true,
        message: '删除人员成功',
      };
    }
    return {
      success: false,
      message: '人员不存在',
    };
  },

  // ============ 无人机资源管理 ============
  // 获取无人机列表
  getDroneList: (params?: any) => {
    let filteredData = [...mockDroneResources];
    if (params) {
      if (params.name) {
        filteredData = filteredData.filter(item =>
          item.name.toLowerCase().includes(params.name.toLowerCase())
        );
      }
      if (params.status) {
        filteredData = filteredData.filter(item => item.status === params.status);
      }
      if (params.model) {
        filteredData = filteredData.filter(item => item.model === params.model);
      }
    }
    return {
      success: true,
      data: filteredData,
      message: '获取无人机列表成功',
    };
  },

  // 获取无人机详情
  getDroneDetail: (id: string) => {
    const drone = mockDroneResources.find(d => d.id === id);
    return {
      success: !!drone,
      data: drone,
      message: drone ? '获取无人机详情成功' : '无人机不存在',
    };
  },

  // 创建无人机
  createDrone: (drone: Partial<DroneResource>) => {
    const newDrone: DroneResource = {
      id: `D${String(mockDroneResources.length + 1).padStart(3, '0')}`,
      name: drone.name || '',
      model: drone.model || '',
      status: drone.status || 'available',
      batteryLevel: 100,
      flightHours: 0,
      maxPayload: drone.maxPayload || 30,
      lastMaintenanceDate: new Date().toISOString().split('T')[0],
      nextMaintenanceDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    };
    mockDroneResources.push(newDrone);
    return {
      success: true,
      data: newDrone,
      message: '创建无人机成功',
    };
  },

  // 更新无人机
  updateDrone: (id: string, drone: Partial<DroneResource>) => {
    const index = mockDroneResources.findIndex(d => d.id === id);
    if (index !== -1) {
      mockDroneResources[index] = { ...mockDroneResources[index], ...drone };
      return {
        success: true,
        data: mockDroneResources[index],
        message: '更新无人机成功',
      };
    }
    return {
      success: false,
      message: '无人机不存在',
    };
  },

  // 删除无人机
  deleteDrone: (id: string) => {
    const index = mockDroneResources.findIndex(d => d.id === id);
    if (index !== -1) {
      mockDroneResources.splice(index, 1);
      return {
        success: true,
        message: '删除无人机成功',
      };
    }
    return {
      success: false,
      message: '无人机不存在',
    };
  },

  // ============ 车辆资源管理 ============
  // 获取车辆列表
  getVehicleList: (params?: any) => {
    let filteredData = [...mockVehicleResources];
    if (params) {
      if (params.name) {
        filteredData = filteredData.filter(item =>
          item.name.toLowerCase().includes(params.name.toLowerCase())
        );
      }
      if (params.status) {
        filteredData = filteredData.filter(item => item.status === params.status);
      }
      if (params.type) {
        filteredData = filteredData.filter(item => item.type === params.type);
      }
    }
    return {
      success: true,
      data: filteredData,
      message: '获取车辆列表成功',
    };
  },

  // 获取车辆详情
  getVehicleDetail: (id: string) => {
    const vehicle = mockVehicleResources.find(v => v.id === id);
    return {
      success: !!vehicle,
      data: vehicle,
      message: vehicle ? '获取车辆详情成功' : '车辆不存在',
    };
  },

  // 创建车辆
  createVehicle: (vehicle: Partial<VehicleResource>) => {
    const newVehicle: VehicleResource = {
      id: `V${String(mockVehicleResources.length + 1).padStart(3, '0')}`,
      name: vehicle.name || '',
      type: vehicle.type || 'truck',
      licensePlate: vehicle.licensePlate || '',
      status: vehicle.status || 'available',
      capacity: vehicle.capacity || 3000,
      driverName: vehicle.driverName,
      driverPhone: vehicle.driverPhone,
      mileage: 0,
      lastMaintenanceDate: new Date().toISOString().split('T')[0],
      nextMaintenanceDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    };
    mockVehicleResources.push(newVehicle);
    return {
      success: true,
      data: newVehicle,
      message: '创建车辆成功',
    };
  },

  // 更新车辆
  updateVehicle: (id: string, vehicle: Partial<VehicleResource>) => {
    const index = mockVehicleResources.findIndex(v => v.id === id);
    if (index !== -1) {
      mockVehicleResources[index] = { ...mockVehicleResources[index], ...vehicle };
      return {
        success: true,
        data: mockVehicleResources[index],
        message: '更新车辆成功',
      };
    }
    return {
      success: false,
      message: '车辆不存在',
    };
  },

  // 删除车辆
  deleteVehicle: (id: string) => {
    const index = mockVehicleResources.findIndex(v => v.id === id);
    if (index !== -1) {
      mockVehicleResources.splice(index, 1);
      return {
        success: true,
        message: '删除车辆成功',
      };
    }
    return {
      success: false,
      message: '车辆不存在',
    };
  },

  // ============ 任务分配管理 ============
  // 获取任务分配列表
  getTaskAssignmentList: (params?: any) => {
    let filteredData = [...mockTaskAssignments];
    if (params) {
      if (params.taskId) {
        filteredData = filteredData.filter(item => item.taskId === params.taskId);
      }
      if (params.assignType) {
        filteredData = filteredData.filter(item => item.assignType === params.assignType);
      }
      if (params.status) {
        filteredData = filteredData.filter(item => item.status === params.status);
      }
    }
    return {
      success: true,
      data: filteredData,
      message: '获取任务分配列表成功',
    };
  },

  // 分配资源到任务
  assignResource: (assignment: Partial<TaskAssignment>) => {
    const newAssignment: TaskAssignment = {
      id: `TA${String(mockTaskAssignments.length + 1).padStart(3, '0')}`,
      taskId: assignment.taskId || '',
      taskName: assignment.taskName || '',
      assignType: assignment.assignType || 'staff',
      resourceId: assignment.resourceId || '',
      resourceName: assignment.resourceName || '',
      assignTime: new Date().toLocaleString('zh-CN', { hour12: false }).replace(/\//g, '-'),
      expectedEndTime: assignment.expectedEndTime || '',
      status: 'assigned',
      notes: assignment.notes,
    };
    mockTaskAssignments.push(newAssignment);

    // 更新资源状态
    if (assignment.assignType === 'staff') {
      const staff = mockStaffResources.find(s => s.id === assignment.resourceId);
      if (staff) {
        staff.status = 'busy';
        staff.currentTaskId = assignment.taskId;
        staff.currentTaskName = assignment.taskName;
      }
    } else if (assignment.assignType === 'drone') {
      const drone = mockDroneResources.find(d => d.id === assignment.resourceId);
      if (drone) {
        drone.status = 'in_use';
        drone.currentTaskId = assignment.taskId;
        drone.currentTaskName = assignment.taskName;
      }
    } else if (assignment.assignType === 'vehicle') {
      const vehicle = mockVehicleResources.find(v => v.id === assignment.resourceId);
      if (vehicle) {
        vehicle.status = 'in_use';
        vehicle.currentTaskId = assignment.taskId;
        vehicle.currentTaskName = assignment.taskName;
      }
    }

    return {
      success: true,
      data: newAssignment,
      message: '资源分配成功',
    };
  },

  // 取消资源分配
  cancelAssignment: (id: string) => {
    const index = mockTaskAssignments.findIndex(a => a.id === id);
    if (index !== -1) {
      const assignment = mockTaskAssignments[index];
      assignment.status = 'cancelled';

      // 更新资源状态为可用
      if (assignment.assignType === 'staff') {
        const staff = mockStaffResources.find(s => s.id === assignment.resourceId);
        if (staff) {
          staff.status = 'available';
          staff.currentTaskId = undefined;
          staff.currentTaskName = undefined;
        }
      } else if (assignment.assignType === 'drone') {
        const drone = mockDroneResources.find(d => d.id === assignment.resourceId);
        if (drone) {
          drone.status = 'available';
          drone.currentTaskId = undefined;
          drone.currentTaskName = undefined;
        }
      } else if (assignment.assignType === 'vehicle') {
        const vehicle = mockVehicleResources.find(v => v.id === assignment.resourceId);
        if (vehicle) {
          vehicle.status = 'available';
          vehicle.currentTaskId = undefined;
          vehicle.currentTaskName = undefined;
        }
      }

      return {
        success: true,
        message: '取消分配成功',
      };
    }
    return {
      success: false,
      message: '分配记录不存在',
    };
  },

  // ============ 日报管理 ============
  // 获取日报列表
  getDailyReportList: (params?: any) => {
    let filteredData = [...mockDailyReports];
    if (params) {
      if (params.taskId) {
        filteredData = filteredData.filter(item => item.taskId === params.taskId);
      }
      if (params.date) {
        filteredData = filteredData.filter(item => item.date === params.date);
      }
      if (params.reporterId) {
        filteredData = filteredData.filter(item => item.reporterId === params.reporterId);
      }
    }
    return {
      success: true,
      data: filteredData,
      message: '获取日报列表成功',
    };
  },

  // 获取日报详情
  getDailyReportDetail: (id: string) => {
    const report = mockDailyReports.find(r => r.id === id);
    return {
      success: !!report,
      data: report,
      message: report ? '获取日报详情成功' : '日报不存在',
    };
  },

  // 创建日报
  createDailyReport: (report: Partial<DailyReport>) => {
    const newReport: DailyReport = {
      id: `DR${String(mockDailyReports.length + 1).padStart(3, '0')}`,
      date: report.date || new Date().toISOString().split('T')[0],
      reporterId: report.reporterId || '',
      reporterName: report.reporterName || '',
      taskId: report.taskId || '',
      taskName: report.taskName || '',
      completedQuantity: report.completedQuantity || 0,
      workingHours: report.workingHours || 0,
      staffCount: report.staffCount || 0,
      droneCount: report.droneCount || 0,
      vehicleCount: report.vehicleCount || 0,
      issues: report.issues || '',
      suggestions: report.suggestions || '',
      weather: report.weather || '',
      temperature: report.temperature || '',
      images: report.images || [],
      createTime: new Date().toLocaleString('zh-CN', { hour12: false }).replace(/\//g, '-'),
      updateTime: new Date().toLocaleString('zh-CN', { hour12: false }).replace(/\//g, '-'),
    };
    mockDailyReports.push(newReport);
    return {
      success: true,
      data: newReport,
      message: '创建日报成功',
    };
  },

  // 更新日报
  updateDailyReport: (id: string, report: Partial<DailyReport>) => {
    const index = mockDailyReports.findIndex(r => r.id === id);
    if (index !== -1) {
      mockDailyReports[index] = {
        ...mockDailyReports[index],
        ...report,
        updateTime: new Date().toLocaleString('zh-CN', { hour12: false }).replace(/\//g, '-'),
      };
      return {
        success: true,
        data: mockDailyReports[index],
        message: '更新日报成功',
      };
    }
    return {
      success: false,
      message: '日报不存在',
    };
  },

  // 删除日报
  deleteDailyReport: (id: string) => {
    const index = mockDailyReports.findIndex(r => r.id === id);
    if (index !== -1) {
      mockDailyReports.splice(index, 1);
      return {
        success: true,
        message: '删除日报成功',
      };
    }
    return {
      success: false,
      message: '日报不存在',
    };
  },

  // ============ 复盘管理 ============
  // 获取复盘列表
  getTaskReviewList: (params?: any) => {
    let filteredData = [...mockTaskReviews];
    if (params) {
      if (params.taskId) {
        filteredData = filteredData.filter(item => item.taskId === params.taskId);
      }
      if (params.status) {
        filteredData = filteredData.filter(item => item.status === params.status);
      }
    }
    return {
      success: true,
      data: filteredData,
      message: '获取复盘列表成功',
    };
  },

  // 获取复盘详情
  getTaskReviewDetail: (id: string) => {
    const review = mockTaskReviews.find(r => r.id === id);
    return {
      success: !!review,
      data: review,
      message: review ? '获取复盘详情成功' : '复盘不存在',
    };
  },

  // 创建复盘
  createTaskReview: (review: Partial<TaskReview>) => {
    const newReview: TaskReview = {
      id: `TR${String(mockTaskReviews.length + 1).padStart(3, '0')}`,
      taskId: review.taskId || '',
      taskName: review.taskName || '',
      planQuantity: review.planQuantity || 0,
      actualQuantity: review.actualQuantity || 0,
      completionRate: review.completionRate || 0,
      planStartDate: review.planStartDate || '',
      planEndDate: review.planEndDate || '',
      actualStartDate: review.actualStartDate,
      actualEndDate: review.actualEndDate,
      durationVariance: review.durationVariance || 0,
      qualityScore: review.qualityScore || 0,
      costVariance: review.costVariance || 0,
      efficiencyScore: review.efficiencyScore || 0,
      safetyIncidents: review.safetyIncidents || 0,
      lessonsLearned: review.lessonsLearned || '',
      improvements: review.improvements || '',
      reviewerId: review.reviewerId || '',
      reviewerName: review.reviewerName || '',
      reviewTime: new Date().toLocaleString('zh-CN', { hour12: false }).replace(/\//g, '-'),
      status: 'completed',
    };
    mockTaskReviews.push(newReview);
    return {
      success: true,
      data: newReview,
      message: '创建复盘成功',
    };
  },

  // 更新复盘
  updateTaskReview: (id: string, review: Partial<TaskReview>) => {
    const index = mockTaskReviews.findIndex(r => r.id === id);
    if (index !== -1) {
      mockTaskReviews[index] = { ...mockTaskReviews[index], ...review };
      return {
        success: true,
        data: mockTaskReviews[index],
        message: '更新复盘成功',
      };
    }
    return {
      success: false,
      message: '复盘不存在',
    };
  },

  // 删除复盘
  deleteTaskReview: (id: string) => {
    const index = mockTaskReviews.findIndex(r => r.id === id);
    if (index !== -1) {
      mockTaskReviews.splice(index, 1);
      return {
        success: true,
        message: '删除复盘成功',
      };
    }
    return {
      success: false,
      message: '复盘不存在',
    };
  },

  // ============ 资源统计 ============
  // 获取资源统计
  getResourceStats: () => {
    const staffStats = {
      total: mockStaffResources.length,
      available: mockStaffResources.filter(s => s.status === 'available').length,
      busy: mockStaffResources.filter(s => s.status === 'busy').length,
      offline: mockStaffResources.filter(s => s.status === 'offline').length,
    };

    const droneStats = {
      total: mockDroneResources.length,
      available: mockDroneResources.filter(d => d.status === 'available').length,
      inUse: mockDroneResources.filter(d => d.status === 'in_use').length,
      maintenance: mockDroneResources.filter(d => d.status === 'maintenance').length,
      offline: mockDroneResources.filter(d => d.status === 'offline').length,
    };

    const vehicleStats = {
      total: mockVehicleResources.length,
      available: mockVehicleResources.filter(v => v.status === 'available').length,
      inUse: mockVehicleResources.filter(v => v.status === 'in_use').length,
      maintenance: mockVehicleResources.filter(v => v.status === 'maintenance').length,
      offline: mockVehicleResources.filter(v => v.status === 'offline').length,
    };

    return {
      success: true,
      data: {
        staff: staffStats,
        drone: droneStats,
        vehicle: vehicleStats,
      },
      message: '获取资源统计成功',
    };
  },
};