// 定义财务相关数据类型
// 对应数据库表 xm_finance_ledger_entry

export interface FinanceRecord {
  entryId: string;           // 记录ID (entry_id)
  entryType: 'INCOME' | 'EXPENSE'; // 类型 INCOME=收入, EXPENSE=支出
  amount: number;            // 金额
  entryDate: string;         // 日期 (entry_date)
  description: string;       // 描述
  category: string;          // 类别
  operatorId: string;        // 操作人ID (operator_id)
  operatorName?: string;     // 操作人姓名（关联查询）
  relatedTaskId?: string;    // 关联任务ID (related_task_id)
  relatedTaskName?: string;  // 关联任务名称（关联查询）
  source: 'AUTO' | 'MANUAL'; // 来源 AUTO=自动, MANUAL=手动
  status: 'normal' | 'deleted'; // 状态
  createTime: string;        // 创建时间
  updateTime: string;        // 更新时间
}

export interface FinanceReport {
  period: string;
  totalIncome: number;
  totalExpense: number;
  profit: number;
  profitRate: number;
  incomeByCategory: Record<string, number>;
  expenseByCategory: Record<string, number>;
  monthlyData: {
    month: string;
    income: number;
    expense: number;
    profit: number;
  }[];
  balanceSheet: {
    assets: {
      item: string;
      amount: number;
    }[];
    liabilities: {
      item: string;
      amount: number;
    }[];
    equity: {
      item: string;
      amount: number;
    }[];
  };
  cashFlow: {
    operating: {
      item: string;
      amount: number;
    }[];
    investing: {
      item: string;
      amount: number;
    }[];
    financing: {
      item: string;
      amount: number;
    }[];
    netChange: number;
    beginningBalance: number;
    endingBalance: number;
  };
}

// 定义采摘管理相关数据类型
export interface HarvestingTask {
  id: number;
  name: string;
  status: 'pending' | 'in_progress' | 'completed' | 'cancelled';
  assignTo: string;
  deadline: string;
  createTime: string;
  updateTime: string;
  description: string;
  priority: 'low' | 'medium' | 'high';
}

export interface Resource {
  id: number;
  name: string;
  type: 'worker' | 'equipment';
  status: 'available' | 'busy' | 'maintenance';
  skill?: string;
  location?: string;
}

// 定义进度报告相关数据类型
export interface ProgressReport {
  id: number;
  taskId: number;
  taskName: string;
  reporter: string;
  reportTime: string;
  progress: number;
  status: 'pending' | 'in_progress' | 'completed' | 'cancelled';
  description: string;
  images?: string[];
  issues?: string[];
  nextSteps?: string[];
  createTime: string;
  updateTime: string;
}

// 水果类型
export const fruitTypes = [
  { value: 'apple', label: '苹果' },
  { value: 'orange', label: '橘子' },
  { value: 'banana', label: '香蕉' },
  { value: 'grape', label: '葡萄' },
  { value: 'peach', label: '桃子' },
];

// 区域列表
export const areas = [
  { value: 'area1', label: '区域1' },
  { value: 'area2', label: '区域2' },
  { value: 'area3', label: '区域3' },
  { value: 'area4', label: '区域4' },
  { value: 'area5', label: '区域5' },
];

// 模拟数据
export const mockFinanceRecords: FinanceRecord[] = [
  {
    entryId: '1',
    entryType: 'INCOME',
    amount: 50000,
    entryDate: '2024-01-01',
    description: '销售收入',
    category: '销售',
    operatorId: 'admin',
    operatorName: '管理员',
    source: 'MANUAL',
    status: 'normal',
    createTime: '2024-01-01 10:00:00',
    updateTime: '2024-01-01 10:00:00',
  },
  {
    entryId: '2',
    entryType: 'EXPENSE',
    amount: 10000,
    entryDate: '2024-01-02',
    description: '采购成本',
    category: '采购',
    operatorId: 'admin',
    operatorName: '管理员',
    source: 'MANUAL',
    status: 'normal',
    createTime: '2024-01-02 14:00:00',
    updateTime: '2024-01-02 14:00:00',
  },
  {
    entryId: '3',
    entryType: 'EXPENSE',
    amount: 5000,
    entryDate: '2024-01-03',
    description: '员工工资',
    category: '工资',
    operatorId: 'admin',
    operatorName: '管理员',
    source: 'MANUAL',
    status: 'normal',
    createTime: '2024-01-03 09:00:00',
    updateTime: '2024-01-03 09:00:00',
  },
];

export const mockHarvestingTasks: HarvestingTask[] = [
  {
    id: 1,
    name: '采摘任务1',
    status: 'pending',
    assignTo: '张三',
    deadline: '2024-01-10',
    createTime: '2024-01-01 10:00:00',
    updateTime: '2024-01-01 10:00:00',
    description: '采摘苹果',
    priority: 'high',
  },
  {
    id: 2,
    name: '采摘任务2',
    status: 'in_progress',
    assignTo: '李四',
    deadline: '2024-01-15',
    createTime: '2024-01-02 14:00:00',
    updateTime: '2024-01-02 14:00:00',
    description: '采摘橘子',
    priority: 'medium',
  },
  {
    id: 3,
    name: '采摘任务3',
    status: 'completed',
    assignTo: '王五',
    deadline: '2024-01-05',
    createTime: '2024-01-03 09:00:00',
    updateTime: '2024-01-05 16:00:00',
    description: '采摘香蕉',
    priority: 'low',
  },
];

export const mockProgressReports: ProgressReport[] = [
  {
    id: 1,
    taskId: 1,
    taskName: '采摘任务1',
    reporter: '张三',
    reportTime: '2024-01-02 10:00:00',
    progress: 30,
    status: 'in_progress',
    description: '已完成30%的采摘任务',
    images: [],
    issues: ['天气不佳'],
    nextSteps: ['明天继续采摘'],
    createTime: '2024-01-02 10:00:00',
    updateTime: '2024-01-02 10:00:00',
  },
  {
    id: 2,
    taskId: 1,
    taskName: '采摘任务1',
    reporter: '张三',
    reportTime: '2024-01-03 10:00:00',
    progress: 60,
    status: 'in_progress',
    description: '已完成60%的采摘任务',
    images: [],
    issues: [],
    nextSteps: ['后天完成剩余任务'],
    createTime: '2024-01-03 10:00:00',
    updateTime: '2024-01-03 10:00:00',
  },
  {
    id: 3,
    taskId: 1,
    taskName: '采摘任务1',
    reporter: '张三',
    reportTime: '2024-01-04 10:00:00',
    progress: 100,
    status: 'completed',
    description: '已完成100%的采摘任务',
    images: [],
    issues: [],
    nextSteps: [],
    createTime: '2024-01-04 10:00:00',
    updateTime: '2024-01-04 10:00:00',
  },
];

// 任务阶段
export const stages = [
  { label: '待分配', value: 'pending' },
  { label: '进行中', value: 'in_progress' },
  { label: '已完成', value: 'completed' },
  { label: '已取消', value: 'cancelled' },
];

// 模拟任务计划数据
export const mockTaskPlans = [
  {
    id: 1,
    name: '苹果采摘计划',
    fruitType: '苹果',
    area: '区域1',
    totalQuantity: 10000,
    plannedStartDate: '2024-01-01',
    plannedEndDate: '2024-01-10',
    actualStartDate: '2024-01-01',
    actualEndDate: '2024-01-09',
    status: 'completed',
    progress: 100,
    workers: 5,
    equipment: 2,
    estimatedCost: 5000,
    actualCost: 4800,
    createTime: '2023-12-25 10:00:00',
    updateTime: '2024-01-09 18:00:00',
  },
  {
    id: 2,
    name: '橘子采摘计划',
    fruitType: '橘子',
    area: '区域2',
    totalQuantity: 8000,
    plannedStartDate: '2024-01-05',
    plannedEndDate: '2024-01-15',
    actualStartDate: '2024-01-05',
    actualEndDate: null,
    status: 'in_progress',
    progress: 60,
    workers: 4,
    equipment: 1,
    estimatedCost: 4000,
    actualCost: 2500,
    createTime: '2023-12-28 10:00:00',
    updateTime: '2024-01-10 18:00:00',
  },
  {
    id: 3,
    name: '桃子采摘计划',
    fruitType: '桃子',
    area: '区域3',
    totalQuantity: 6000,
    plannedStartDate: '2024-01-10',
    plannedEndDate: '2024-01-20',
    actualStartDate: null,
    actualEndDate: null,
    status: 'pending',
    progress: 0,
    workers: 3,
    equipment: 1,
    estimatedCost: 3000,
    actualCost: 0,
    createTime: '2024-01-01 10:00:00',
    updateTime: '2024-01-01 10:00:00',
  },
];