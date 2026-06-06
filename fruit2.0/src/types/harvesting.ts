/**
 * 采摘任务类型 - 强绑定ID前缀
 * pred: 预测规划（ID前缀pred-） | act: 实际执行（ID前缀act-）
 */
export type TaskType = "pred" | "act";
/**
 * 采摘任务状态
 */
export type TaskStatus = "待处理" | "执行中" | "已归档";

/**
 * 单规划方案核心结构
 */
export interface Scheme {
  // 人力/无人机/运输车辆/包装箱数量
  workers: number;
  drones: number;
  trucks: number;
  boxes: number;
  // 预估工期(天)/预估总重量(kg)
  days: number;
  weight: string;
}

/**
 * 预测规划方案集（JSON序列化存储到后端）
 */
export interface PlanSchemes {
  efficiency: Scheme; // 高效方案
  stable: Scheme; // 稳健方案
  recommended: Scheme; // 智能推荐方案
  // 方案权重配比
  weightRatio: {
    efficiency: number;
    stable: number;
    accuracy: number;
  };
}

/**
 * 实际执行数据（JSON序列化存储到后端）
 */
export interface ActualData {
  // 实际使用的人力/无人机/车辆/包装箱
  usedWorkers: number;
  usedDrones: number;
  usedTrucks: number;
  usedBoxes: number;
  // 实际工期(天)/实际总耗时(小时)
  usedDays: number;
  usedTime: number;
  // 偏差原因（可选）
  driftReason?: string;
  // 反馈状态标识
  feedbackStatus: boolean;
}

/**
 * 采摘任务实体（贴合后端XmTaskHarvesting，ID规则：pred-随机串/act-随机串）
 */
export interface HarvestingTask {
  // 主键ID：pred-xxx | act-xxx（varchar32，随机串为UUID截短）
  taskId: string;
  // 任务名称
  taskName: string;
  // 任务类型（与ID前缀一致）
  taskType: TaskType;
  // 关联ID：实际执行任务关联的预测规划ID（仅act任务有值，格式pred-xxx）
  relationTaskId?: string;
  // 规划方案集（仅pred任务/act任务继承，解析后JSON）
  planSchemes?: PlanSchemes;
  // 实际执行数据（仅act任务反馈后有值，解析后JSON）
  actualData?: ActualData;
  // 任务状态
  status: TaskStatus;
  // 负责人名称/ID（贴合xm_sys_user.user_id，字符串类型）
  manager: string;
  managerId: string;
  // 作业区域/任务优先级
  area: string;
  priority: string;
  // 预估总重量(kg)
  estimatedWeight: number;
  // 时间字段（前端展示用）
  createTime: string;
  startTime?: string;
  archiveTime?: string;
  // 扩展字段（兼容后端新增字段）
  [key: string]: any;
}

/**
 * 规划参数输入结构
 */
export interface PlanInput {
  // 大/中/小果数量(kg)
  large: number;
  mid: number;
  small: number;
  // 作业地形/任务优先级/负责人ID
  terrainLabel: string;
  priority: string;
  managerId: string;
  // 负责人名称（前端回显用）
  manager?: string;
}

/**
 * 打包任务类型
 */
export type PackingTaskType = "packing";

/**
 * 打包任务状态
 */
export type PackingTaskStatus = "待处理" | "执行中" | "已完成";

/**
 * 打包方案结构
 */
export interface PackingScheme {
  // 人力/包材/物流车辆数量
  workers: number;
  boxes: number;
  trucks: number;
  // 预估打包时间(小时)
  hours: number;
  // 预估总重量(kg)
  weight: string;
}

/**
 * 打包任务实体（贴合后端XmTaskPacking）
 */
export interface PackingTask {
  // 主键ID
  packingId: string;
  // 任务名称
  packingName: string;
  // 任务类型
  taskType: PackingTaskType;
  // 关联采摘任务ID
  harvestingTaskId: string;
  // 打包方案
  packingScheme?: PackingScheme;
  // 任务状态
  status: PackingTaskStatus;
  // 负责人名称/ID
  manager: string;
  managerId: string;
  // 优先级
  priority: string;
  // 预估总重量(kg)
  estimatedWeight: number;
  // 时间字段
  createTime: string;
  startTime?: string;
  completeTime?: string;
  // 扩展字段
  [key: string]: any;
}

/**
 * 打包任务输入结构
 */
export interface PackingInput {
  // 大/中/小果数量(kg)
  large: number;
  mid: number;
  small: number;
  // 优先级/负责人ID
  priority: string;
  managerId: string;
  // 负责人名称（前端回显用）
  manager?: string;
  // 关联采摘任务ID
  harvestingTaskId?: string;
}

/**
 * 分果任务状态
 */
export type SortingTaskStatus = "待处理" | "执行中" | "已完成" | "已复核";

/**
 * 分果任务接口
 */
export interface SortingTask {
  taskId: string;
  taskName: string;
  fruitType: string;
  batchNo: string;
  sortStatus: SortingTaskStatus;
  assignUserId: string;
  assignUserName: string;
  estimatedWeight: number;
  completedWeight: number;
  badWeight: number;
  badRate: number;
  createTime: string;
  startTime?: string;
  endTime?: string;
  [key: string]: any;
}

/**
 * 分果结果接口
 */
export interface SortingResult {
  resultId?: string;
  taskId: string;
  gradeId: string;
  gradeName?: string;
  quantity: number;
  weight: number;
  badWeight: number;
  remark?: string;
  recordUserId?: string;
  recordUserName?: string;
  recordTime?: string;
}

/**
 * 等级配置接口
 */
export interface GradeConfig {
  gradeId: string;
  gradeName: string;
  gradeCode: string;
  minWeight: number;
  maxWeight: number;
  enableFlag: number;
  sortOrder: number;
}

/**
 * 员工接口
 */
export interface Employee {
  userId: string;
  userName: string;
  account: string;
  roleId: string;
  roleName: string;
  phone?: string;
  email?: string;
  status: number;
}

/**
 * 质检复核接口
 */
export interface QualityReview {
  reviewId?: string;
  taskId: string;
  gradeId: string;
  gradeName?: string;
  reviewResult: "通过" | "不通过" | "部分通过";
  problemDesc?: string;
  reviewerUserId?: string;
  reviewerUserName?: string;
  reviewTime?: string;
}

/**
 * 分果任务详情聚合
 */
export interface SortingTaskFullDetail {
  task: SortingTask;
  gradeConfigs: GradeConfig[];
  results: SortingResult[];
  gradeSummary: Array<{
    gradeId: string;
    gradeName: string;
    totalQuantity: number;
    totalWeight: number;
    totalBadWeight: number;
    badRate: number;
  }>;
  qualityReviews: QualityReview[];
  totalWeight: number;
  totalBadWeight: number;
  badRate: number;
}
