// Mock数据接口定义 - 基于数据库设计



// ==================== 任务规划数据（xm_task_plan表） ====================
// 字段命名统一使用 camelCase，与 Java 后端 Jackson 序列化输出保持一致
export interface TaskPlan {
  planId: string;                   // plan_id
  demandContent: string;            // demand_content
  totalTaskQuantity: number;        // total_task_quantity
  planStatus: '草稿' | '已下达' | '已完成';  // plan_status
  planCreateTime?: string;          // plan_create_time
  createUserId: string;             // create_user_id
  updateTime?: string;              // update_time
  // 扩展字段用于前端展示
  planName?: string;
  totalQuantity?: number;
  planType?: string;
  fruitType?: string;
  area?: string;
  priority?: 'high' | 'medium' | 'low';
  startDate?: string;
  endDate?: string;
  blocks?: string[];
  description?: string;
  createUserName?: string;
  receiveTime?: string;
}

export const mockTaskPlans: TaskPlan[] = [
  {
    planId: 'P001',
    planName: 'A区苹果采摘任务',
    demandContent: 'A区苹果采摘任务',
    totalTaskQuantity: 5,
    totalQuantity: 500,
    planType: '采摘',
    fruitType: '苹果',
    area: 'A区',
    priority: 'high',
    planStatus: '已下达',
    startDate: '2024-01-15',
    endDate: '2024-01-25',
    blocks: ['A1地块', 'A2地块', 'A3地块'],
    description: 'A区苹果采摘任务，预计采摘量500公斤',
    createUserId: 'U005',
    createUserName: '孙七',
    planCreateTime: '2024-01-15 10:00:00',
    updateTime: '2024-01-20 10:00:00',
  },
  {
    planId: 'P002',
    planName: 'B区草莓采摘任务',
    demandContent: 'B区草莓采摘任务',
    totalTaskQuantity: 3,
    totalQuantity: 300,
    planType: '采摘',
    fruitType: '草莓',
    area: 'B区',
    priority: 'medium',
    planStatus: '已完成',
    startDate: '2024-01-10',
    endDate: '2024-01-15',
    blocks: ['B1地块', 'B2地块'],
    description: 'B区草莓采摘任务，预计采摘量300公斤',
    createUserId: 'U005',
    createUserName: '孙七',
    planCreateTime: '2024-01-10 10:00:00',
    updateTime: '2024-01-15 10:00:00',
  },
  {
    planId: 'P003',
    planName: 'C区葡萄采摘任务',
    demandContent: 'C区葡萄采摘任务',
    totalTaskQuantity: 4,
    totalQuantity: 400,
    planType: '采摘',
    fruitType: '葡萄',
    area: 'C区',
    priority: 'high',
    planStatus: '草稿',
    startDate: '2024-01-20',
    endDate: '2024-01-30',
    blocks: ['C1地块', 'C2地块', 'C3地块', 'C4地块'],
    description: 'C区葡萄采摘任务，预计采摘量400公斤',
    createUserId: 'U005',
    createUserName: '孙七',
    planCreateTime: '2024-01-18 10:00:00',
    updateTime: '2024-01-18 10:00:00',
  },
];

// ==================== 任务数据（xm_task表） ====================
export interface TaskItem {
  // 数据库核心字段（camelCase，与 Java 后端 Jackson 序列化一致）
  taskId: string;
  taskName: string;
  taskType: string;
  taskQuantity: number;
  taskStatus: string;               // 数据库存中文：待分配/进行中/已完成
  // 扩展字段（用于前端展示和关联查询）
  taskDetailId?: string;
  principalId?: string;
  principalName?: string;
  planId?: string;
  planName?: string;
  createTime?: string;
  updateTime?: string;
  fruitType?: string;
  area?: string;
  progress?: number;
  startDate?: string;
  endDate?: string;
  priority?: 'high' | 'medium' | 'low';
  description?: string;
}

export const mockTasks: TaskItem[] = [
  {
    taskId: 'T001',
    taskName: '苹果采摘任务A区-子任务1',
    taskType: '采摘',
    taskQuantity: 200,
    taskStatus: '进行中',
    principalId: 'U001',
    principalName: '张三',
    planId: 'P001',
    planName: 'A区苹果采摘任务',
    createTime: '2024-01-15 10:00:00',
    updateTime: '2024-01-20 10:00:00',
    fruitType: '苹果',
    area: 'A区',
    progress: 75,
    startDate: '2024-01-15',
    endDate: '2024-01-20',
    priority: 'high',
    description: 'A区苹果采摘任务，预计采摘量200公斤',
  },
  {
    taskId: 'T002',
    taskName: '草莓采摘任务B区-子任务1',
    taskType: '采摘',
    taskQuantity: 170,
    taskStatus: '已完成',
    principalId: 'U002',
    principalName: '李四',
    planId: 'P002',
    planName: 'B区草莓采摘任务',
    createTime: '2024-01-10 10:00:00',
    updateTime: '2024-01-15 10:00:00',
    fruitType: '草莓',
    area: 'B区',
    progress: 100,
    startDate: '2024-01-10',
    endDate: '2024-01-12',
    priority: 'medium',
    description: 'B区草莓采摘任务，预计采摘量170公斤',
  },
  {
    taskId: 'T003',
    taskName: '葡萄采摘任务C区-子任务1',
    taskType: '采摘',
    taskQuantity: 160,
    taskStatus: '进行中',
    principalId: 'U004',
    principalName: '赵六',
    planId: 'P001',
    planName: 'A区苹果采摘任务',
    createTime: '2024-01-18 10:00:00',
    updateTime: '2024-01-20 10:00:00',
    fruitType: '葡萄',
    area: 'C区',
    progress: 30,
    startDate: '2024-01-18',
    endDate: '2024-01-25',
    priority: 'high',
    description: 'C区葡萄采摘任务，预计采摘量160公斤',
  },
  {
    taskId: 'T004',
    taskName: '桃子采摘任务D区-子任务1',
    taskType: '采摘',
    taskQuantity: 150,
    taskStatus: '待分配',
    principalId: 'U001',
    principalName: '张三',
    planId: 'P001',
    planName: 'A区苹果采摘任务',
    createTime: '2024-01-22 10:00:00',
    updateTime: '2024-01-22 10:00:00',
    fruitType: '桃子',
    area: 'D区',
    progress: 0,
    startDate: '2024-01-22',
    endDate: '2024-01-28',
    priority: 'low',
    description: 'D区桃子采摘任务，预计采摘量150公斤',
  },
  {
    taskId: 'T005',
    taskName: '梨子采摘任务E区-子任务1',
    taskType: '采摘',
    taskQuantity: 140,
    taskStatus: '进行中',
    principalId: 'U004',
    principalName: '赵六',
    planId: 'P001',
    planName: 'A区苹果采摘任务',
    createTime: '2024-01-19 10:00:00',
    updateTime: '2024-01-20 10:00:00',
    fruitType: '梨子',
    area: 'E区',
    progress: 50,
    startDate: '2024-01-19',
    endDate: '2024-01-24',
    priority: 'medium',
    description: 'E区梨子采摘任务，预计采摘量140公斤',
  },
];



// ==================== 进度报表数据（xm_daily_report 和 xm_task_progress_record 表） ====================
// 注意：下方另有前端展示用 DailyReport 接口（行 ~1668），此处用 DB 前缀区分
export interface DailyReportDB {
  // 数据库核心字段（来自 xm_daily_report 表，camelCase）
  reportId?: string;
  planId?: string;
  reportDate?: string;
  teamId?: string;
  plotId?: string;
  totalQuantity?: number;
  badQuantity?: number;
  reportUserId?: string;
  reportTime?: string;
  remark?: string;
  reportStatus?: string;
  directorId?: string;
  directorName?: string;
  submitTime?: string;
  reviewTime?: string;
  reviewResult?: string;
  createTime?: string;
  updateTime?: string;
}

export interface ProgressRecordDB {
  // 数据库核心字段（来自 xm_task_progress_record 表，camelCase）
  recordId?: string;
  planId?: string;
  taskId?: string;
  userId?: string;
  progressQuantity?: number;
  progressStatus?: string;
  recordTime?: string;
  remark?: string;
  createTime?: string;
  updateTime?: string;
}

// 前端展示用的组合类型（不继承，避免与下方同名 DailyReport 冲突）
export interface ProgressReport extends DailyReportDB, ProgressRecordDB {

  // 扩展字段（用于前端展示）
  id?: string;
  taskName?: string;
  fruitType?: string;
  area?: string;
  currentStage?: string;
  quantity?: number;
  completedAmount?: number;
  totalAmount?: number;
  qualityScore?: number;
  notes?: string;
  description?: string;
  images?: string[];
  reporter?: string;
  reporterId?: string;
  reporterName?: string;
  harvestingDetails?: {
    startTime?: string;
    endTime?: string;
    orchardArea?: string;
    operatorId?: string;
    operatorName?: string;
  };
  sortingDetails?: {
    roughId?: string;
    bigWeight?: number;
    mediumWeight?: number;
    smallWeight?: number;
    badWeight?: number;
  };
}

export const mockProgressReports: ProgressReport[] = [
  {
    id: '1',
    taskId: 'T001',
    taskName: '苹果采摘任务A区-子任务1',
    fruitType: '苹果',
    area: 'A区',
    currentStage: 'picking',
    quantity: 75,
    completedAmount: 75,
    totalAmount: 100,
    qualityScore: 95,
    notes: '采摘进度良好，天气晴朗',
    images: [],
    reportDate: '2024-01-18',
    reportTime: '10:30:00',
    reporter: '张三',
    reporterId: 'U001',
    reporterName: '张三',
    harvestingDetails: {
      startTime: '2024-01-18 08:00:00',
      endTime: '2024-01-18 12:00:00',
      orchardArea: 'A区',
      operatorId: 'U001',
      operatorName: '张三',
    },
  },
  {
    id: '2',
    taskId: 'T002',
    taskName: '草莓采摘任务B区-子任务1',
    fruitType: '草莓',
    area: 'B区',
    currentStage: 'completed',
    quantity: 50,
    completedAmount: 50,
    totalAmount: 50,
    qualityScore: 98,
    notes: '任务完成，质量优秀',
    images: [],
    reportDate: '2024-01-15',
    reportTime: '14:20:00',
    reporter: '李四',
    reporterId: 'U002',
    reporterName: '李四',
    harvestingDetails: {
      startTime: '2024-01-15 09:00:00',
      endTime: '2024-01-15 15:00:00',
      orchardArea: 'B区',
      operatorId: 'U002',
      operatorName: '李四',
    },
  },
  {
    id: '3',
    taskId: 'T003',
    taskName: '葡萄采摘任务C区-子任务1',
    fruitType: '葡萄',
    area: 'C区',
    currentStage: 'quality_check',
    quantity: 30,
    completedAmount: 30,
    totalAmount: 80,
    qualityScore: 92,
    notes: '部分果实需要重新筛选',
    images: [],
    reportDate: '2024-01-19',
    reportTime: '09:15:00',
    reporter: '王五',
    reporterId: 'U003',
    reporterName: '王五',
    harvestingDetails: {
      startTime: '2024-01-19 08:00:00',
      endTime: '2024-01-19 11:00:00',
      orchardArea: 'C区',
      operatorId: 'U004',
      operatorName: '赵六',
    },
    sortingDetails: {
      roughId: 'R001',
      bigWeight: 20,
      mediumWeight: 8,
      smallWeight: 2,
      badWeight: 0,
    },
  },
  {
    id: '4',
    taskId: 'T004',
    taskName: '桃子采摘任务D区-子任务1',
    fruitType: '桃子',
    area: 'D区',
    currentStage: 'preparation',
    quantity: 0,
    completedAmount: 0,
    totalAmount: 60,
    qualityScore: 100,
    notes: '准备阶段，设备检查完成',
    images: [],
    reportDate: '2024-01-20',
    reportTime: '08:00:00',
    reporter: '赵六',
    reporterId: 'U004',
    reporterName: '赵六',
  },
];

// ==================== 统计数据 ====================
export interface DashboardStats {
  totalTasks: number;
  completedTasks: number;
  inProgressTasks: number;
  pendingTasks: number;
  totalProduction: number;
  todayProduction: number;
  qualityScore: number;
  totalReports: number;
  totalSales: number;
  fruitProduction: {
    apple: number;
    strawberry: number;
    grape: number;
    peach: number;
    orange: number;
    watermelon: number;
  };
}

export const mockDashboardStats: DashboardStats = {
  totalTasks: 20,
  completedTasks: 12,
  inProgressTasks: 5,
  pendingTasks: 3,
  totalProduction: 5000,
  todayProduction: 350,
  qualityScore: 95,
  totalReports: 25,
  totalSales: 42300,
  fruitProduction: {
    apple: 1200,
    strawberry: 800,
    grape: 950,
    peach: 700,
    orange: 850,
    watermelon: 500,
  },
};

// ==================== 水果类型枚举 ====================
export const fruitTypes = [
  { label: '苹果', value: '苹果' },
  { label: '草莓', value: '草莓' },
  { label: '葡萄', value: '葡萄' },
  { label: '桃子', value: '桃子' },
  { label: '梨子', value: '梨子' },
  { label: '橙子', value: '橙子' },
  { label: '西瓜', value: '西瓜' },
  { label: '樱桃', value: '樱桃' },
];

// ==================== 区域枚举 ====================
export const areas = [
  { label: 'A区', value: 'A区' },
  { label: 'B区', value: 'B区' },
  { label: 'C区', value: 'C区' },
  { label: 'D区', value: 'D区' },
  { label: 'E区', value: 'E区' },
  { label: 'F区', value: 'F区' },
];

// ==================== 任务阶段枚举（基于数据库任务执行域） ====================
export const stages = [
  { key: 'preparation', label: '准备阶段' },
  { key: 'picking', label: '采摘阶段' },
  { key: 'sorting_rough', label: '分果粗记录' },
  { key: 'sorting_fine', label: '分果精记录' },
  { key: 'quality_check', label: '质检阶段' },
  { key: 'packaging', label: '包装阶段' },
  { key: 'transport_orchard_factory', label: '运输(园区-工厂)' },
  { key: 'transport_factory_plant', label: '运输(工厂-种植点)' },
  { key: 'completed', label: '完成' },
];

// ==================== 角色枚举（基于数据库sys_role表） ====================
export const roles = [
  { label: '采摘工', value: 'picker' },
  { label: '无人机操作员', value: 'operator' },
  { label: '搬运工', value: 'porter' },
  { label: '管理员', value: 'admin' },
  { label: '质检员', value: 'inspector' },
];

// ==================== 部门枚举 ====================
export const departments = [
  { label: '采摘部', value: '采摘部' },
  { label: '分拣部', value: '分拣部' },
  { label: '包装部', value: '包装部' },
  { label: '运输部', value: '运输部' },
  { label: '质检部', value: '质检部' },
  { label: '管理部', value: '管理部' },
];

// ==================== 岗位枚举 ====================
export const positions = {
  '采摘部': ['采摘工', '采摘组长', '采摘主管'],
  '分拣部': ['分拣工', '分拣组长', '分拣主管'],
  '包装部': ['包装工', '包装组长', '包装主管'],
  '运输部': ['司机', '运输组长', '运输主管'],
  '质检部': ['质检员', '质检组长', '质检主管'],
  '管理部': ['管理员', '主管', '经理'],
};

// ==================== 岗位计薪规则接口 ====================
export interface SalaryRule {
  id: string;
  department: string;
  position: string;
  baseSalary: number;
  performanceBonus: number;
  overtimeRate: number;
  unitPrice: number;
  lateDeduction: number;
  earlyLeaveDeduction: number;
  absentDeduction: number;
  socialInsuranceRate: number;
  housingFundRate: number;
  createTime: string;
  updateTime: string;
  creator: string;
  status: 'active' | 'inactive';
}

// ==================== 岗位计薪规则模拟数据 ====================
export const mockSalaryRules: SalaryRule[] = [
  {
    id: 'rule_001',
    department: '采摘部',
    position: '采摘工',
    baseSalary: 3500,
    performanceBonus: 1000,
    overtimeRate: 20,
    unitPrice: 2.5,
    lateDeduction: 50,
    earlyLeaveDeduction: 30,
    absentDeduction: 100,
    socialInsuranceRate: 8,
    housingFundRate: 5,
    createTime: '2024-01-01 00:00:00',
    updateTime: '2024-01-01 00:00:00',
    creator: 'admin',
    status: 'active',
  },
  {
    id: 'rule_002',
    department: '分拣部',
    position: '分拣工',
    baseSalary: 3000,
    performanceBonus: 800,
    overtimeRate: 18,
    unitPrice: 1.8,
    lateDeduction: 40,
    earlyLeaveDeduction: 25,
    absentDeduction: 80,
    socialInsuranceRate: 8,
    housingFundRate: 5,
    createTime: '2024-01-01 00:00:00',
    updateTime: '2024-01-01 00:00:00',
    creator: 'admin',
    status: 'active',
  },
  {
    id: 'rule_003',
    department: '包装部',
    position: '包装工',
    baseSalary: 3200,
    performanceBonus: 900,
    overtimeRate: 18,
    unitPrice: 1.5,
    lateDeduction: 45,
    earlyLeaveDeduction: 28,
    absentDeduction: 90,
    socialInsuranceRate: 8,
    housingFundRate: 5,
    createTime: '2024-01-01 00:00:00',
    updateTime: '2024-01-01 00:00:00',
    creator: 'admin',
    status: 'active',
  },
  {
    id: 'rule_004',
    department: '运输部',
    position: '司机',
    baseSalary: 4000,
    performanceBonus: 1200,
    overtimeRate: 25,
    unitPrice: 0,
    lateDeduction: 60,
    earlyLeaveDeduction: 35,
    absentDeduction: 120,
    socialInsuranceRate: 8,
    housingFundRate: 5,
    createTime: '2024-01-01 00:00:00',
    updateTime: '2024-01-01 00:00:00',
    creator: 'admin',
    status: 'active',
  },
  {
    id: 'rule_005',
    department: '管理部',
    position: '管理员',
    baseSalary: 5000,
    performanceBonus: 2000,
    overtimeRate: 30,
    unitPrice: 0,
    lateDeduction: 80,
    earlyLeaveDeduction: 50,
    absentDeduction: 150,
    socialInsuranceRate: 8,
    housingFundRate: 5,
    createTime: '2024-01-01 00:00:00',
    updateTime: '2024-01-01 00:00:00',
    creator: 'admin',
    status: 'active',
  },
];

// ==================== 任务类型枚举 ====================
export const taskTypes = [
  { label: '采摘', value: '采摘' },
  { label: '分拣', value: '分拣' },
  { label: '包装', value: '包装' },
  { label: '运输', value: '运输' },
  { label: '质检', value: '质检' },
];

// ==================== 任务状态枚举（与数据库 xm_task.task_status 一致） ====================
export const taskStatuses = [
  { label: '待分配', value: '待分配' },
  { label: '进行中', value: '进行中' },
  { label: '已完成', value: '已完成' },
  { label: '已取消', value: '已取消' },
];

// ==================== 用户状态枚举 ====================
export const userStatuses = [
  { label: '在职', value: 'active' },
  { label: '离职', value: 'inactive' },
  { label: '锁定', value: 'locked' },
];

// ==================== 财务收支数据 ====================
export interface FinanceRecord {
  id: string;
  type: 'income' | 'expense';
  category: string;
  amount: number;
  description: string;
  date: string;
  createTime: string;
  operator: string;
  operatorId: string;
  relatedTaskId?: string;
  relatedTaskName?: string;
  status: 'normal' | 'deleted';
  // 数据来源标记
  source: 'auto' | 'manual'; // auto: 系统自动归集, manual: 手动录入
  sourceType?: string; // 具体来源类型，如：salary, task, manual_entry等
  // 附件信息
  attachments?: {
    name: string;
    url: string;
    type: string;
  }[];
  // 审核信息
  reviewStatus?: 'pending' | 'approved' | 'rejected'; // 审核状态
  reviewer?: string;
  reviewTime?: string;
  reviewComment?: string;
  // 关联业务信息
  businessType?: string; // 业务类型：采摘、分拣、包装、运输等
  businessId?: string; // 关联业务ID
}

export const mockFinanceRecords: FinanceRecord[] = [
  {
    id: 'F001',
    type: 'income',
    category: '销售收入',
    amount: 15000,
    description: '苹果销售收入',
    date: '2024-01-15',
    createTime: '2024-01-15 10:00:00',
    operator: '孙七',
    operatorId: 'U005',
    relatedTaskId: 'T001',
    relatedTaskName: '苹果采摘任务A区-子任务1',
    status: 'normal',
    source: 'auto',
    sourceType: 'task',
    businessType: '采摘',
    businessId: 'T001',
  },
  {
    id: 'F002',
    type: 'income',
    category: '销售收入',
    amount: 8500,
    description: '草莓销售收入',
    date: '2024-01-12',
    createTime: '2024-01-12 14:30:00',
    operator: '孙七',
    operatorId: 'U005',
    relatedTaskId: 'T002',
    relatedTaskName: '草莓采摘任务B区-子任务1',
    status: 'normal',
    source: 'auto',
    sourceType: 'task',
    businessType: '采摘',
    businessId: 'T002',
  },
  {
    id: 'F003',
    type: 'expense',
    category: '人工成本',
    amount: 5000,
    description: '采摘工人工资',
    date: '2024-01-15',
    createTime: '2024-01-15 16:00:00',
    operator: '孙七',
    operatorId: 'U005',
    status: 'normal',
    source: 'auto',
    sourceType: 'salary',
  },
  {
    id: 'F004',
    type: 'expense',
    category: '设备维护',
    amount: 2000,
    description: '无人机维护费用',
    date: '2024-01-10',
    createTime: '2024-01-10 09:00:00',
    operator: '孙七',
    operatorId: 'U005',
    status: 'normal',
    source: 'auto',
    sourceType: 'equipment',
  },
  {
    id: 'F005',
    type: 'income',
    category: '销售收入',
    amount: 12000,
    description: '葡萄销售收入',
    date: '2024-01-18',
    createTime: '2024-01-18 11:00:00',
    operator: '孙七',
    operatorId: 'U005',
    relatedTaskId: 'T003',
    relatedTaskName: '葡萄采摘任务C区-子任务1',
    status: 'normal',
    source: 'auto',
    sourceType: 'task',
    businessType: '采摘',
    businessId: 'T003',
  },
  {
    id: 'F006',
    type: 'expense',
    category: '运输成本',
    amount: 1500,
    description: '运输费用',
    date: '2024-01-15',
    createTime: '2024-01-15 18:00:00',
    operator: '孙七',
    operatorId: 'U005',
    status: 'normal',
    source: 'auto',
    sourceType: 'transport',
  },
  {
    id: 'F007',
    type: 'expense',
    category: '包装材料',
    amount: 800,
    description: '包装箱采购',
    date: '2024-01-08',
    createTime: '2024-01-08 10:30:00',
    operator: '孙七',
    operatorId: 'U005',
    status: 'normal',
    source: 'auto',
    sourceType: 'packaging',
  },
  {
    id: 'F008',
    type: 'income',
    category: '销售收入',
    amount: 6800,
    description: '桃子销售收入',
    date: '2024-01-20',
    createTime: '2024-01-20 15:00:00',
    operator: '孙七',
    operatorId: 'U005',
    relatedTaskId: 'T004',
    relatedTaskName: '桃子采摘任务D区-子任务1',
    status: 'normal',
    source: 'auto',
    sourceType: 'task',
    businessType: '采摘',
    businessId: 'T004',
  },
  // 手动录入的线下收入记录
  {
    id: 'F009',
    type: 'income',
    category: '线下收入',
    amount: 3500,
    description: '线下渠道苹果销售',
    date: '2024-01-22',
    createTime: '2024-01-22 09:30:00',
    operator: '财务管理员',
    operatorId: 'U001',
    status: 'normal',
    source: 'manual',
    sourceType: 'manual_entry',
    reviewStatus: 'approved',
    reviewer: '财务主管',
    reviewTime: '2024-01-22 10:00:00',
  },
  // 手动录入的非自动归集支出记录
  {
    id: 'F010',
    type: 'expense',
    category: '租金',
    amount: 5000,
    description: '1月份场地租金',
    date: '2024-01-05',
    createTime: '2024-01-05 08:00:00',
    operator: '财务管理员',
    operatorId: 'U001',
    status: 'normal',
    source: 'manual',
    sourceType: 'manual_entry',
    reviewStatus: 'approved',
    reviewer: '财务主管',
    reviewTime: '2024-01-05 09:00:00',
  },
  {
    id: 'F011',
    type: 'expense',
    category: '水电费',
    amount: 1200,
    description: '1月份水电费用',
    date: '2024-01-25',
    createTime: '2024-01-25 14:00:00',
    operator: '财务管理员',
    operatorId: 'U001',
    status: 'normal',
    source: 'manual',
    sourceType: 'manual_entry',
    reviewStatus: 'pending',
  },
  {
    id: 'F012',
    type: 'expense',
    category: '办公用品',
    amount: 350,
    description: '办公用品采购',
    date: '2024-01-18',
    createTime: '2024-01-18 11:30:00',
    operator: '财务管理员',
    operatorId: 'U001',
    status: 'normal',
    source: 'manual',
    sourceType: 'manual_entry',
    reviewStatus: 'approved',
    reviewer: '财务主管',
    reviewTime: '2024-01-18 12:00:00',
  },
];

// ==================== 财务分类枚举 ====================
export const financeCategories = {
  // 收入分类
  income: [
    { label: '销售收入', value: '销售收入', description: '水果销售产生的收入' },
    { label: '线下收入', value: '线下收入', description: '线下渠道产生的收入' },
    { label: '合作方分成', value: '合作方分成', description: '与合作方分成收入' },
    { label: '政府补贴', value: '政府补贴', description: '政府补贴收入' },
    { label: '其他收入', value: '其他收入', description: '其他收入' },
  ],
  // 支出分类 - 自动归集（系统根据业务数据自动计算）
  expense: {
    // 自动归集支出
    auto: [
      { label: '人工成本', value: '人工成本', description: '员工工资、奖金等（自动归集）', autoCollect: true },
      { label: '设备维护', value: '设备维护', description: '设备维修费用（自动归集）', autoCollect: true },
      { label: '运输成本', value: '运输成本', description: '物流运输费用（自动归集）', autoCollect: true },
      { label: '包装材料', value: '包装材料', description: '包装材料采购费用（自动归集）', autoCollect: true },
    ],
    // 非自动归集支出（需要手动录入）
    manual: [
      { label: '租金', value: '租金', description: '场地租金（手动录入）', autoCollect: false },
      { label: '设备采购', value: '设备采购', description: '设备采购费用（手动录入）', autoCollect: false },
      { label: '水电费', value: '水电费', description: '水电费用（手动录入）', autoCollect: false },
      { label: '办公用品', value: '办公用品', description: '办公用品采购（手动录入）', autoCollect: false },
      { label: '差旅费', value: '差旅费', description: '差旅费用（手动录入）', autoCollect: false },
      { label: '招待费', value: '招待费', description: '业务招待费用（手动录入）', autoCollect: false },
      { label: '保险费', value: '保险费', description: '保险费用（手动录入）', autoCollect: false },
      { label: '税费', value: '税费', description: '税费支出（手动录入）', autoCollect: false },
      { label: '其他支出', value: '其他支出', description: '其他支出（手动录入）', autoCollect: false },
    ],
  },
};

// 获取所有支出分类（用于选择器）
export const getAllExpenseCategories = () => {
  return [...financeCategories.expense.auto, ...financeCategories.expense.manual];
};

// 检查分类是否为自动归集
export const isAutoCollectCategory = (category: string) => {
  return financeCategories.expense.auto.some(c => c.value === category);
};

// ==================== 工资管理数据 ====================
export interface SalaryRecord {
  id: string;
  employee_id: string;
  employee_name: string;
  department: string;
  position: string;
  month: string; // 工资月份 YYYY-MM
  // 考勤关联字段
  work_days: number; // 工作天数
  normal_days: number; // 正常出勤天数
  late_days: number; // 迟到天数
  early_leave_days: number; // 早退天数
  absent_days: number; // 缺勤天数
  total_working_hours: number; // 总工作时长
  overtime_hours: number; // 加班时长
  // 工作量关联字段
  work_quantity: number; // 工作量（采摘公斤数/分拣件数等）
  unit_price: number; // 单价
  quantity_amount: number; // 计件金额
  // 工资明细
  base_salary: number; // 基本工资
  performance_bonus: number; // 绩效奖金
  overtime_pay: number; // 加班费
  deduction: number; // 扣款（考勤扣款）
  late_deduction: number; // 迟到扣款
  absent_deduction: number; // 缺勤扣款
  other_deduction: number; // 其他扣款
  total_salary: number; // 应发工资
  social_insurance: number; // 社保
  housing_fund: number; // 公积金
  tax: number; // 个税
  net_salary: number; // 实发工资
  status: 'draft' | 'pending' | 'approved' | 'paid' | 'rejected'; // 状态：草稿、待复核、已复核、已发放、已驳回
  create_time: string;
  update_time: string;
  creator: string;
  reviewer?: string;
  review_time?: string;
  reject_reason?: string; // 驳回原因
  payment_time?: string;
  bank_account?: string;
  settler?: string;
  remark?: string;
  // 核算信息
  calculated_at?: string; // 核算时间
  calculated_by?: string; // 核算人
  calculation_rules?: string; // 应用的核算规则说明
}

export const mockSalaryRecords: SalaryRecord[] = [
  {
    id: 'S001',
    employee_id: 'E001',
    employee_name: '张三',
    department: '采摘部',
    position: '采摘工',
    month: '2024-01',
    // 考勤数据
    work_days: 22,
    normal_days: 20,
    late_days: 1,
    early_leave_days: 1,
    absent_days: 0,
    total_working_hours: 176,
    overtime_hours: 10,
    // 工作量数据
    work_quantity: 1500,
    unit_price: 2.5,
    quantity_amount: 3750,
    // 工资明细
    base_salary: 3500,
    performance_bonus: 800,
    overtime_pay: 500,
    deduction: 50,
    late_deduction: 30,
    absent_deduction: 0,
    other_deduction: 20,
    total_salary: 4800,
    social_insurance: 380,
    housing_fund: 280,
    tax: 0,
    net_salary: 4140,
    status: 'paid',
    create_time: '2024-01-25 10:00:00',
    update_time: '2024-01-30 14:00:00',
    creator: '财务管理员',
    reviewer: '财务主管',
    review_time: '2024-01-28 16:00:00',
    payment_time: '2024-01-30 14:00:00',
    bank_account: '6222021234567890123',
    remark: '表现优秀',
    calculated_at: '2024-01-25 10:00:00',
    calculated_by: '系统管理员',
    calculation_rules: '基本工资+计件工资+加班费-考勤扣款',
  },
  {
    id: 'S002',
    employee_id: 'E002',
    employee_name: '李四',
    department: '采摘部',
    position: '采摘工',
    month: '2024-01',
    work_days: 21,
    normal_days: 19,
    late_days: 1,
    early_leave_days: 0,
    absent_days: 1,
    total_working_hours: 168,
    overtime_hours: 6,
    work_quantity: 1200,
    unit_price: 2.5,
    quantity_amount: 3000,
    base_salary: 3500,
    performance_bonus: 600,
    overtime_pay: 300,
    deduction: 100,
    late_deduction: 30,
    absent_deduction: 200,
    other_deduction: 0,
    total_salary: 4300,
    social_insurance: 380,
    housing_fund: 280,
    tax: 0,
    net_salary: 3640,
    status: 'approved',
    create_time: '2024-01-25 10:30:00',
    update_time: '2024-01-28 16:00:00',
    creator: '财务管理员',
    reviewer: '财务主管',
    review_time: '2024-01-28 16:00:00',
    bank_account: '6222021234567890124',
    calculated_at: '2024-01-25 10:30:00',
    calculated_by: '系统管理员',
    calculation_rules: '基本工资+计件工资+加班费-考勤扣款',
  },
  {
    id: 'S003',
    employee_id: 'E003',
    employee_name: '王五',
    department: '分拣部',
    position: '分拣员',
    month: '2024-01',
    work_days: 22,
    normal_days: 22,
    late_days: 0,
    early_leave_days: 0,
    absent_days: 0,
    total_working_hours: 176,
    overtime_hours: 8,
    work_quantity: 3000,
    unit_price: 1.2,
    quantity_amount: 3600,
    base_salary: 3800,
    performance_bonus: 900,
    overtime_pay: 400,
    deduction: 0,
    late_deduction: 0,
    absent_deduction: 0,
    other_deduction: 0,
    total_salary: 5100,
    social_insurance: 400,
    housing_fund: 300,
    tax: 15,
    net_salary: 4385,
    status: 'pending',
    create_time: '2024-01-25 11:00:00',
    update_time: '2024-01-25 11:00:00',
    creator: '财务管理员',
    bank_account: '6222021234567890125',
    calculated_at: '2024-01-25 11:00:00',
    calculated_by: '系统管理员',
    calculation_rules: '基本工资+计件工资+加班费-考勤扣款',
  },
  {
    id: 'S004',
    employee_id: 'E004',
    employee_name: '赵六',
    department: '包装部',
    position: '包装员',
    month: '2024-01',
    work_days: 20,
    normal_days: 19,
    late_days: 0,
    early_leave_days: 1,
    absent_days: 0,
    total_working_hours: 160,
    overtime_hours: 4,
    work_quantity: 2000,
    unit_price: 1.5,
    quantity_amount: 3000,
    base_salary: 3600,
    performance_bonus: 700,
    overtime_pay: 200,
    deduction: 50,
    late_deduction: 0,
    absent_deduction: 0,
    other_deduction: 50,
    total_salary: 4450,
    social_insurance: 390,
    housing_fund: 290,
    tax: 0,
    net_salary: 3770,
    status: 'draft',
    create_time: '2024-01-26 09:00:00',
    update_time: '2024-01-26 09:00:00',
    creator: '财务管理员',
    bank_account: '6222021234567890126',
    calculated_at: '2024-01-26 09:00:00',
    calculated_by: '系统管理员',
    calculation_rules: '基本工资+计件工资+加班费-考勤扣款',
  },
  {
    id: 'S005',
    employee_id: 'E001',
    employee_name: '张三',
    department: '采摘部',
    position: '采摘工',
    month: '2024-02',
    work_days: 20,
    normal_days: 20,
    late_days: 0,
    early_leave_days: 0,
    absent_days: 0,
    total_working_hours: 160,
    overtime_hours: 12,
    work_quantity: 1600,
    unit_price: 2.5,
    quantity_amount: 4000,
    base_salary: 3500,
    performance_bonus: 1000,
    overtime_pay: 600,
    deduction: 0,
    late_deduction: 0,
    absent_deduction: 0,
    other_deduction: 0,
    total_salary: 5100,
    social_insurance: 380,
    housing_fund: 280,
    tax: 15,
    net_salary: 4425,
    status: 'draft',
    create_time: '2024-02-25 10:00:00',
    update_time: '2024-02-25 10:00:00',
    creator: '财务管理员',
    bank_account: '6222021234567890123',
    calculated_at: '2024-02-25 10:00:00',
    calculated_by: '系统管理员',
    calculation_rules: '基本工资+计件工资+加班费-考勤扣款',
  },
];

// 部门枚举
export const salaryDepartments = [
  { label: '采摘部', value: '采摘部' },
  { label: '分拣部', value: '分拣部' },
  { label: '包装部', value: '包装部' },
  { label: '运输部', value: '运输部' },
  { label: '质检部', value: '质检部' },
  { label: '管理部', value: '管理部' },
];

// 职位枚举
export const salaryPositions = [
  { label: '采摘工', value: '采摘工' },
  { label: '分拣员', value: '分拣员' },
  { label: '包装员', value: '包装员' },
  { label: '运输司机', value: '运输司机' },
  { label: '质检员', value: '质检员' },
  { label: '仓库管理员', value: '仓库管理员' },
  { label: '部门主管', value: '部门主管' },
  { label: '财务人员', value: '财务人员' },
];

// 工资状态枚举
export const salaryStatuses = [
  { label: '草稿', value: 'draft', color: 'default' },
  { label: '待复核', value: 'pending', color: 'processing' },
  { label: '已复核', value: 'approved', color: 'success' },
  { label: '已发放', value: 'paid', color: 'blue' },
];

// ==================== 合作方对账结算数据 ====================
export interface Partner {
  id: string;
  name: string;
  type: 'supplier' | 'customer' | 'logistics' | 'other'; // 供应商、客户、物流商、其他
  contact: string;
  phone: string;
  contactName: string;
  contactPhone: string;
  address: string;
  bankName: string;
  bankAccount: string;
  creditLimit: number;
  status: 'active' | 'inactive';
  createTime: string;
  remark?: string;
}

export interface PartnerSettlement {
  id: string;
  partnerId: string;
  partnerName: string;
  partnerType: string;
  period: string; // 结算周期 YYYY-MM
  startDate: string;
  endDate: string;
  totalAmount: number; // 总金额
  paidAmount: number; // 已付金额
  unpaidAmount: number; // 未付金额
  invoiceAmount: number; // 开票金额
  status: 'unreconciled' | 'reconciling' | 'reconciled' | 'settled'; // 未对账、对账中、已对账、已结算
  items: PartnerSettlementItem[];
  createTime: string;
  updateTime: string;
  creator: string;
  reconciler?: string;
  reconcileTime?: string;
  settler?: string;
  settleTime?: string;
  settlementDate?: string;
  type?: 'income' | 'expense';
  remark?: string;
}

export interface PartnerSettlementItem {
  id: string;
  date: string;
  type: 'income' | 'expense';
  description: string;
  amount: number;
  quantity?: number;
  unitPrice?: number;
  referenceNo?: string; // 关联单号
  category?: string; // 类别
}

export const mockPartners: Partner[] = [
  {
    id: 'P001',
    name: '绿源农资公司',
    type: 'supplier',
    contact: '张经理',
    phone: '13800138001',
    contactName: '张经理',
    contactPhone: '13800138001',
    address: '北京市朝阳区农业路1号',
    bankName: '中国农业银行北京分行',
    bankAccount: '6228480012345678901',
    creditLimit: 100000,
    status: 'active',
    createTime: '2023-01-15 09:00:00',
    remark: '优质供应商',
  },
  {
    id: 'P002',
    name: '华联超市集团',
    type: 'customer',
    contact: '李采购',
    phone: '13800138002',
    contactName: '李采购',
    contactPhone: '13800138002',
    address: '北京市海淀区商业路2号',
    bankName: '中国工商银行北京分行',
    bankAccount: '6222020012345678902',
    creditLimit: 200000,
    status: 'active',
    createTime: '2023-02-20 10:00:00',
    remark: '大客户',
  },
  {
    id: 'P003',
    name: '顺丰速运',
    type: 'logistics',
    contact: '王经理',
    phone: '13800138003',
    contactName: '王经理',
    contactPhone: '13800138003',
    address: '北京市通州区物流路3号',
    bankName: '中国建设银行北京分行',
    bankAccount: '6227000012345678903',
    creditLimit: 50000,
    status: 'active',
    createTime: '2023-03-10 11:00:00',
  },
  {
    id: 'P004',
    name: '大兴果蔬批发市场',
    type: 'customer',
    contact: '赵老板',
    phone: '13800138004',
    contactName: '赵老板',
    contactPhone: '13800138004',
    address: '北京市大兴区批发路4号',
    bankName: '中国银行北京分行',
    bankAccount: '6216610012345678904',
    creditLimit: 150000,
    status: 'active',
    createTime: '2023-04-05 14:00:00',
  },
  {
    id: 'P005',
    name: '河北化肥厂',
    type: 'supplier',
    contact: '刘销售',
    phone: '13800138005',
    contactName: '刘销售',
    contactPhone: '13800138005',
    address: '河北省石家庄市化工路5号',
    bankName: '中国农业银行石家庄分行',
    bankAccount: '6228480056789012345',
    creditLimit: 80000,
    status: 'active',
    createTime: '2023-05-12 09:30:00',
  },
];

export const mockPartnerSettlements: PartnerSettlement[] = [
  {
    id: 'ST001',
    partnerId: 'P001',
    partnerName: '绿源农资公司',
    partnerType: 'supplier',
    period: '2024-01',
    startDate: '2024-01-01',
    endDate: '2024-01-31',
    totalAmount: 45000,
    paidAmount: 30000,
    unpaidAmount: 15000,
    invoiceAmount: 45000,
    status: 'reconciled',
    items: [
      {
        id: 'SI001',
        date: '2024-01-05',
        type: 'expense',
        description: '采购化肥',
        amount: 15000,
        quantity: 100,
        unitPrice: 150,
        referenceNo: 'CG20240105001',
      },
      {
        id: 'SI002',
        date: '2024-01-15',
        type: 'expense',
        description: '采购农药',
        amount: 8000,
        quantity: 50,
        unitPrice: 160,
        referenceNo: 'CG20240115002',
      },
      {
        id: 'SI003',
        date: '2024-01-20',
        type: 'expense',
        description: '采购种子',
        amount: 22000,
        quantity: 200,
        unitPrice: 110,
        referenceNo: 'CG20240120003',
      },
    ],
    createTime: '2024-02-01 09:00:00',
    updateTime: '2024-02-05 16:00:00',
    creator: '财务管理员',
    reconciler: '财务主管',
    reconcileTime: '2024-02-05 16:00:00',
    remark: '1月份农资采购',
  },
  {
    id: 'ST002',
    partnerId: 'P002',
    partnerName: '华联超市集团',
    partnerType: 'customer',
    period: '2024-01',
    startDate: '2024-01-01',
    endDate: '2024-01-31',
    totalAmount: 128000,
    paidAmount: 100000,
    unpaidAmount: 28000,
    invoiceAmount: 128000,
    status: 'settled',
    items: [
      {
        id: 'SI004',
        date: '2024-01-08',
        type: 'income',
        description: '销售苹果',
        amount: 50000,
        quantity: 1000,
        unitPrice: 50,
        referenceNo: 'XS20240108001',
      },
      {
        id: 'SI005',
        date: '2024-01-18',
        type: 'income',
        description: '销售橙子',
        amount: 48000,
        quantity: 800,
        unitPrice: 60,
        referenceNo: 'XS20240118002',
      },
      {
        id: 'SI006',
        date: '2024-01-25',
        type: 'income',
        description: '销售葡萄',
        amount: 30000,
        quantity: 500,
        unitPrice: 60,
        referenceNo: 'XS20240125003',
      },
    ],
    createTime: '2024-02-01 10:00:00',
    updateTime: '2024-02-10 14:00:00',
    creator: '财务管理员',
    reconciler: '财务主管',
    reconcileTime: '2024-02-05 11:00:00',
    settler: '财务主管',
    settleTime: '2024-02-10 14:00:00',
  },
  {
    id: 'ST003',
    partnerId: 'P003',
    partnerName: '顺丰速运',
    partnerType: 'logistics',
    period: '2024-01',
    startDate: '2024-01-01',
    endDate: '2024-01-31',
    totalAmount: 15000,
    paidAmount: 15000,
    unpaidAmount: 0,
    invoiceAmount: 15000,
    status: 'settled',
    items: [
      {
        id: 'SI007',
        date: '2024-01-10',
        type: 'expense',
        description: '物流配送费',
        amount: 8000,
        referenceNo: 'WL20240110001',
      },
      {
        id: 'SI008',
        date: '2024-01-20',
        type: 'expense',
        description: '物流配送费',
        amount: 7000,
        referenceNo: 'WL20240120002',
      },
    ],
    createTime: '2024-02-01 11:00:00',
    updateTime: '2024-02-08 10:00:00',
    creator: '财务管理员',
    reconciler: '财务主管',
    reconcileTime: '2024-02-05 14:00:00',
    settler: '财务主管',
    settleTime: '2024-02-08 10:00:00',
  },
  {
    id: 'ST004',
    partnerId: 'P004',
    partnerName: '大兴果蔬批发市场',
    partnerType: 'customer',
    period: '2024-01',
    startDate: '2024-01-01',
    endDate: '2024-01-31',
    totalAmount: 85000,
    paidAmount: 0,
    unpaidAmount: 85000,
    invoiceAmount: 0,
    status: 'unreconciled',
    items: [
      {
        id: 'SI009',
        date: '2024-01-12',
        type: 'income',
        description: '批发苹果',
        amount: 35000,
        quantity: 700,
        unitPrice: 50,
        referenceNo: 'XS20240112001',
      },
      {
        id: 'SI010',
        date: '2024-01-22',
        type: 'income',
        description: '批发梨',
        amount: 25000,
        quantity: 500,
        unitPrice: 50,
        referenceNo: 'XS20240122002',
      },
      {
        id: 'SI011',
        date: '2024-01-28',
        type: 'income',
        description: '批发桃子',
        amount: 25000,
        quantity: 400,
        unitPrice: 62.5,
        referenceNo: 'XS20240128003',
      },
    ],
    createTime: '2024-02-01 14:00:00',
    updateTime: '2024-02-01 14:00:00',
    creator: '财务管理员',
  },
  {
    id: 'ST005',
    partnerId: 'P002',
    partnerName: '华联超市集团',
    partnerType: 'customer',
    period: '2024-02',
    startDate: '2024-02-01',
    endDate: '2024-02-29',
    totalAmount: 95000,
    paidAmount: 0,
    unpaidAmount: 95000,
    invoiceAmount: 0,
    status: 'reconciling',
    items: [
      {
        id: 'SI012',
        date: '2024-02-05',
        type: 'income',
        description: '销售苹果',
        amount: 45000,
        quantity: 900,
        unitPrice: 50,
        referenceNo: 'XS20240205001',
      },
      {
        id: 'SI013',
        date: '2024-02-15',
        type: 'income',
        description: '销售草莓',
        amount: 50000,
        quantity: 500,
        unitPrice: 100,
        referenceNo: 'XS20240215002',
      },
    ],
    createTime: '2024-03-01 09:00:00',
    updateTime: '2024-03-03 11:00:00',
    creator: '财务管理员',
    reconciler: '财务主管',
    reconcileTime: '2024-03-03 11:00:00',
  },
];

// 合作方类型枚举
export const partnerTypes = [
  { label: '供应商', value: 'supplier', color: 'blue' },
  { label: '客户', value: 'customer', color: 'green' },
  { label: '物流商', value: 'logistics', color: 'orange' },
  { label: '其他', value: 'other', color: 'default' },
];

// 结算状态枚举
export const settlementStatuses = [
  { label: '未对账', value: 'unreconciled', color: 'default' },
  { label: '对账中', value: 'reconciling', color: 'processing' },
  { label: '已对账', value: 'reconciled', color: 'warning' },
  { label: '已结算', value: 'settled', color: 'success' },
];

// ==================== 资源调度数据 ====================

// 人员资源
export interface StaffResource {
  id: string;
  name: string;
  role: string;
  phone: string;
  status: 'available' | 'busy' | 'offline';
  currentTaskId?: string;
  currentTaskName?: string;
  skills: string[];
  efficiency: number; // 效率评分 1-10
  workDays: number;
  completedTasks: number;
}

// 无人机资源
export interface DroneResource {
  id: string;
  name: string;
  model: string;
  status: 'available' | 'in_use' | 'maintenance' | 'offline';
  batteryLevel: number; // 电量百分比
  currentTaskId?: string;
  currentTaskName?: string;
  flightHours: number;
  maxPayload: number; // 最大载重 kg
  lastMaintenanceDate: string;
  nextMaintenanceDate: string;
}

// 车辆资源
export interface VehicleResource {
  id: string;
  name: string;
  type: 'truck' | 'van' | 'electric';
  licensePlate: string;
  status: 'available' | 'in_use' | 'maintenance' | 'offline';
  currentTaskId?: string;
  currentTaskName?: string;
  capacity: number; // 载重 kg
  driverName?: string;
  driverPhone?: string;
  mileage: number;
  lastMaintenanceDate: string;
  nextMaintenanceDate: string;
}

// 任务分配记录
export interface TaskAssignment {
  id: string;
  taskId: string;
  taskName: string;
  assignType: 'staff' | 'drone' | 'vehicle';
  resourceId: string;
  resourceName: string;
  assignTime: string;
  expectedEndTime: string;
  actualEndTime?: string;
  status: 'assigned' | 'in_progress' | 'completed' | 'cancelled';
  notes?: string;
}

// 日报数据
export interface DailyReport {
  id: string;
  date: string;
  reporterId: string;
  reporterName: string;
  taskId: string;
  taskName: string;
  completedQuantity: number;
  workingHours: number;
  staffCount: number;
  droneCount: number;
  vehicleCount: number;
  issues: string;
  suggestions: string;
  weather: string;
  temperature: string;
  images: string[];
  createTime: string;
  updateTime: string;
}

// 复盘分析数据
export interface TaskReview {
  id: string;
  taskId: string;
  taskName: string;
  planQuantity: number;
  actualQuantity: number;
  completionRate: number;
  planStartDate: string;
  planEndDate: string;
  actualStartDate?: string;
  actualEndDate?: string;
  durationVariance: number; // 工期偏差天数
  qualityScore: number; // 质量评分 1-100
  costVariance: number; // 成本偏差
  efficiencyScore: number; // 效率评分 1-100
  safetyIncidents: number; // 安全事故数
  lessonsLearned: string;
  improvements: string;
  reviewerId: string;
  reviewerName: string;
  reviewTime: string;
  status: 'pending' | 'completed';
}

// 模拟人员数据
export const mockStaffResources: StaffResource[] = [
  {
    id: 'S001',
    name: '张三',
    role: '采摘组长',
    phone: '13800138001',
    status: 'busy',
    currentTaskId: 'T001',
    currentTaskName: '苹果采摘任务A区-子任务1',
    skills: ['苹果采摘', '质量检验', '团队管理'],
    efficiency: 9,
    workDays: 22,
    completedTasks: 15,
  },
  {
    id: 'S002',
    name: '李四',
    role: '采摘工',
    phone: '13800138002',
    status: 'available',
    skills: ['草莓采摘', '包装'],
    efficiency: 8,
    workDays: 20,
    completedTasks: 12,
  },
  {
    id: 'S003',
    name: '王五',
    role: '采摘工',
    phone: '13800138003',
    status: 'available',
    skills: ['葡萄采摘', '分拣'],
    efficiency: 7,
    workDays: 18,
    completedTasks: 10,
  },
  {
    id: 'S004',
    name: '赵六',
    role: '无人机操作员',
    phone: '13800138004',
    status: 'busy',
    currentTaskId: 'T003',
    currentTaskName: '葡萄采摘任务C区-子任务1',
    skills: ['无人机操作', '航拍监测', '农药喷洒'],
    efficiency: 9,
    workDays: 25,
    completedTasks: 20,
  },
  {
    id: 'S005',
    name: '钱七',
    role: '司机',
    phone: '13800138005',
    status: 'available',
    skills: ['货车驾驶', '叉车操作'],
    efficiency: 8,
    workDays: 24,
    completedTasks: 18,
  },
  {
    id: 'S006',
    name: '孙八',
    role: '采摘工',
    phone: '13800138006',
    status: 'available',
    skills: ['桃子采摘', '梨子采摘'],
    efficiency: 8,
    workDays: 21,
    completedTasks: 14,
  },
  {
    id: 'S007',
    name: '周九',
    role: '质检员',
    phone: '13800138007',
    status: 'available',
    skills: ['质量检验', '分级标准', '包装规范'],
    efficiency: 9,
    workDays: 22,
    completedTasks: 16,
  },
];

// 模拟无人机数据
export const mockDroneResources: DroneResource[] = [
  {
    id: 'D001',
    name: '无人机-01',
    model: 'DJI T40',
    status: 'in_use',
    batteryLevel: 65,
    currentTaskId: 'T001',
    currentTaskName: '苹果采摘任务A区-子任务1',
    flightHours: 120,
    maxPayload: 40,
    lastMaintenanceDate: '2024-01-01',
    nextMaintenanceDate: '2024-02-01',
  },
  {
    id: 'D002',
    name: '无人机-02',
    model: 'DJI T30',
    status: 'available',
    batteryLevel: 100,
    flightHours: 80,
    maxPayload: 30,
    lastMaintenanceDate: '2024-01-05',
    nextMaintenanceDate: '2024-02-05',
  },
  {
    id: 'D003',
    name: '无人机-03',
    model: 'DJI T40',
    status: 'maintenance',
    batteryLevel: 0,
    flightHours: 200,
    maxPayload: 40,
    lastMaintenanceDate: '2024-01-20',
    nextMaintenanceDate: '2024-01-22',
  },
  {
    id: 'D004',
    name: '无人机-04',
    model: 'DJI T20',
    status: 'available',
    batteryLevel: 90,
    flightHours: 60,
    maxPayload: 20,
    lastMaintenanceDate: '2024-01-10',
    nextMaintenanceDate: '2024-02-10',
  },
];

// 模拟车辆数据
export const mockVehicleResources: VehicleResource[] = [
  {
    id: 'V001',
    name: '货车-01',
    type: 'truck',
    licensePlate: '京A12345',
    status: 'in_use',
    currentTaskId: 'T001',
    currentTaskName: '苹果采摘任务A区-子任务1',
    capacity: 5000,
    driverName: '钱七',
    driverPhone: '13800138005',
    mileage: 50000,
    lastMaintenanceDate: '2024-01-01',
    nextMaintenanceDate: '2024-02-01',
  },
  {
    id: 'V002',
    name: '货车-02',
    type: 'truck',
    licensePlate: '京A12346',
    status: 'available',
    capacity: 3000,
    driverName: '郑十',
    driverPhone: '13800138008',
    mileage: 35000,
    lastMaintenanceDate: '2024-01-08',
    nextMaintenanceDate: '2024-02-08',
  },
  {
    id: 'V003',
    name: '面包车-01',
    type: 'van',
    licensePlate: '京B12345',
    status: 'available',
    capacity: 1000,
    driverName: '王十一',
    driverPhone: '13800138009',
    mileage: 20000,
    lastMaintenanceDate: '2024-01-05',
    nextMaintenanceDate: '2024-02-05',
  },
  {
    id: 'V004',
    name: '电动车-01',
    type: 'electric',
    licensePlate: '京C12345',
    status: 'available',
    capacity: 500,
    mileage: 8000,
    lastMaintenanceDate: '2024-01-12',
    nextMaintenanceDate: '2024-02-12',
  },
];

// 模拟任务分配数据
export const mockTaskAssignments: TaskAssignment[] = [
  {
    id: 'TA001',
    taskId: 'T001',
    taskName: '苹果采摘任务A区-子任务1',
    assignType: 'staff',
    resourceId: 'S001',
    resourceName: '张三',
    assignTime: '2024-01-15 08:00:00',
    expectedEndTime: '2024-01-20 18:00:00',
    status: 'in_progress',
  },
  {
    id: 'TA002',
    taskId: 'T001',
    taskName: '苹果采摘任务A区-子任务1',
    assignType: 'drone',
    resourceId: 'D001',
    resourceName: '无人机-01',
    assignTime: '2024-01-15 08:00:00',
    expectedEndTime: '2024-01-20 18:00:00',
    status: 'in_progress',
  },
  {
    id: 'TA003',
    taskId: 'T001',
    taskName: '苹果采摘任务A区-子任务1',
    assignType: 'vehicle',
    resourceId: 'V001',
    resourceName: '货车-01',
    assignTime: '2024-01-15 08:00:00',
    expectedEndTime: '2024-01-20 18:00:00',
    status: 'in_progress',
  },
];

// 模拟日报数据
export const mockDailyReports: DailyReport[] = [
  {
    id: 'DR001',
    date: '2024-01-15',
    reporterId: 'U001',
    reporterName: '张三',
    taskId: 'T001',
    taskName: '苹果采摘任务A区-子任务1',
    completedQuantity: 50,
    workingHours: 8,
    staffCount: 5,
    droneCount: 1,
    vehicleCount: 1,
    issues: '部分果树位置较高，人工采摘困难',
    suggestions: '建议使用无人机配合采摘',
    weather: '晴',
    temperature: '15-22°C',
    images: [],
    createTime: '2024-01-15 18:30:00',
    updateTime: '2024-01-15 18:30:00',
  },
  {
    id: 'DR002',
    date: '2024-01-16',
    reporterId: 'U001',
    reporterName: '张三',
    taskId: 'T001',
    taskName: '苹果采摘任务A区-子任务1',
    completedQuantity: 60,
    workingHours: 8,
    staffCount: 6,
    droneCount: 1,
    vehicleCount: 1,
    issues: '无',
    suggestions: '继续保持当前进度',
    weather: '多云',
    temperature: '12-20°C',
    images: [],
    createTime: '2024-01-16 18:30:00',
    updateTime: '2024-01-16 18:30:00',
  },
];

// 模拟复盘数据
export const mockTaskReviews: TaskReview[] = [
  {
    id: 'TR001',
    taskId: 'T002',
    taskName: '草莓采摘任务B区-子任务1',
    planQuantity: 170,
    actualQuantity: 175,
    completionRate: 102.9,
    planStartDate: '2024-01-10',
    planEndDate: '2024-01-12',
    actualStartDate: '2024-01-10',
    actualEndDate: '2024-01-11',
    durationVariance: -1,
    qualityScore: 95,
    costVariance: -500,
    efficiencyScore: 92,
    safetyIncidents: 0,
    lessonsLearned: '提前完成采摘任务，团队协作效率高',
    improvements: '可以进一步优化人员配置',
    reviewerId: 'U005',
    reviewerName: '孙七',
    reviewTime: '2024-01-15 10:00:00',
    status: 'completed',
  },
];

// 资源类型枚举
export const resourceTypes = [
  { label: '人员', value: 'staff', color: 'blue' },
  { label: '无人机', value: 'drone', color: 'green' },
  { label: '车辆', value: 'vehicle', color: 'orange' },
];

// 资源状态枚举
export const resourceStatuses = {
  staff: [
    { label: '空闲', value: 'available', color: 'success' },
    { label: '忙碌', value: 'busy', color: 'processing' },
    { label: '离线', value: 'offline', color: 'default' },
  ],
  drone: [
    { label: '可用', value: 'available', color: 'success' },
    { label: '使用中', value: 'in_use', color: 'processing' },
    { label: '维护中', value: 'maintenance', color: 'warning' },
    { label: '离线', value: 'offline', color: 'default' },
  ],
  vehicle: [
    { label: '可用', value: 'available', color: 'success' },
    { label: '使用中', value: 'in_use', color: 'processing' },
    { label: '维护中', value: 'maintenance', color: 'warning' },
    { label: '离线', value: 'offline', color: 'default' },
  ],
};

// 车辆类型枚举
export const vehicleTypes = [
  { label: '货车', value: 'truck', color: 'blue' },
  { label: '面包车', value: 'van', color: 'green' },
  { label: '电动车', value: 'electric', color: 'cyan' },
];

// 天气枚举
export const weatherTypes = [
  { label: '晴', value: '晴', icon: '☀️' },
  { label: '多云', value: '多云', icon: '⛅' },
  { label: '阴', value: '阴', icon: '☁️' },
  { label: '小雨', value: '小雨', icon: '🌧️' },
  { label: '大雨', value: '大雨', icon: '⛈️' },
];

// ==================== 财务报表数据 ====================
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
    // 为了兼容代码中的使用，添加以下属性
    operatingActivities?: {
      item: string;
      amount: number;
    }[];
    investingActivities?: {
      item: string;
      amount: number;
    }[];
    financingActivities?: {
      item: string;
      amount: number;
    }[];
    netCashFlow?: number;
  };
  // 添加缺失的属性
  incomeStatement?: {
    revenue: number;
    costOfSales: number;
    grossProfit: number;
    operatingExpenses: number;
    operatingProfit: number;
    otherIncome: number;
    otherExpenses: number;
    ebit: number;
    interestExpense: number;
    taxExpense: number;
    netProfit: number;
    nonOperatingIncome?: number;
    nonOperatingExpense?: number;
  };
  incomeDetails?: {
    date: string;
    category: string;
    amount: number;
    description: string;
  }[];
  expenseDetails?: {
    date: string;
    category: string;
    amount: number;
    description: string;
  }[];
  costAnalysis?: {
    category: string;
    amount: number;
    percentage?: number;
  }[];
}