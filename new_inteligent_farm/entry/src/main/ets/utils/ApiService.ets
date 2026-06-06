import http from '@ohos.net.http';
import UserManager from './UserManager';

// 后端API基础URL
const BASE_URL = 'http://47.108.159.202/prod-api';

// 通用任务接口
export interface Task {
  id: string;
  name: string;
  status: string;
}

// API响应接口
export interface ApiResponse<T> {
  code: number;
  msg: string;
  data: T;
}

// 空对象接口
interface EmptyObject {
}

// 空对象常量
const EMPTY_OBJECT: EmptyObject = {};

// 运输任务接口返回数据结构
export interface TransportItem {
  id: number;
  vehicleId: number;
  driverId: number;
  taskId: number;
  status: string;
  startTime: string;
  endTime: string;
  distance: number;
  fuel: number;
}

// 无人机运输任务接口返回数据结构
export interface DroneTaskItem {
  taskId: string;
  planId: string;
  startTime: string | null;
  endTime: string | null;
  takeoffLandAddr: string;
  flightRoute: string;
  droneId: string;
  operatorId: string;
  salaryStandard: number;
  laborFee: number;
  taskStatus: string;
  reportUserId: string;
  reportTime: string | null;
  remark: string | null;
  createBy: string | null;
  createTime: string | null;
  updateBy: string | null;
  updateTime: string | null;
}

// 无人机任务列表响应
export type DroneTaskListResponse = PaginatedResponse<DroneTaskItem>;

// 无人机任务操作请求
export interface UpdateDroneTaskRequest {
  taskId: string;
  planId: string | null;
  startTime: string | null;
  endTime: string | null;
  takeoffLandAddr: string | null;
  flightRoute: string | null;
  droneId: string | null;
  operatorId: string | null;
  salaryStandard: number | null;
  laborFee: number | null;
  taskStatus: string;
  reportUserId: string | null;
  reportTime: string | null;
  remark: string | null;
}

// 采摘任务接口返回数据结构
export interface HarvestItem {
  taskId: string;
  planId: string;
  harvestArea: string;
  harvestRoute?: string;
  taskStatus: string;
  reportTime: string;
  salaryStandard: number;
  laborFee: number;
  startTime?: string;
  endTime?: string;
  droneId?: string;
  operatorId?: string;
  reportUserId?: string;
  assignUserId?: string;
  userId?: string;
  remark?: string;
  createBy?: string;
  createTime?: string;
  updateBy?: string;
  updateTime?: string;
}

// 搬运任务更新请求接口
export interface UpdateHandlingTaskRequest {
  taskId: string;
  taskStatus: string;
  reportUserId?: string;
}

// 无人机设备接口返回数据结构
export interface DroneDeviceItem {
  droneId: string;
  droneModel: string;
  status: string;
  maintenanceLog: string;
  operatorId: string;
  createBy: string | null;
  createTime: string | null;
  updateBy: string | null;
  updateTime: string;
  remark: string | null;
}

// 无人机信息接口
export interface DroneInfo {
  createBy: string | null;
  createTime: string | null;
  updateBy: string | null;
  updateTime: string;
  remark: string | null;
  droneId: string;
  droneModel: string;
  status: string;
  maintenanceLog: string;
  operatorId: string;
}

// 无人机设备更新请求
export interface DroneUpdateRequest {
  droneId: string;
  status: string;
  maintenanceLog: string;
  updateTime: string;
}

// 无人机列表响应接口
export interface DroneListResponse {
  code: number;
  msg: string;
  rows: DroneInfo[];
}

// 分页响应结构
export interface PaginatedResponse<T> {
  code: number;
  msg: string;
  total: number;
  rows: T[];
  pageNum?: number;
  pageSize?: number;
}

// 运输任务列表响应
export type TransportListResponse = PaginatedResponse<TransportTaskItem>;

// 采摘任务列表响应
export type HarvestListResponse = PaginatedResponse<HarvestItem>;

// 设备列表响应
export type DeviceListResponse = PaginatedResponse<DroneDeviceItem>;

// 工厂信息接口返回数据结构
export interface FactoryItem {
  id: number;
  factoryName: string;
  address: string;
  contactName: string;
  contactPhone: string;
  status: string;
  createTime: string;
}

// 工厂列表响应
export type FactoryListResponse = PaginatedResponse<FactoryItem>;

// 运输任务接口返回数据结构
export interface TransportTaskItem {
  createBy: string | null;
  createTime: string | null;
  updateBy: string | null;
  updateTime: string | null;
  remark: string;
  taskId: string;
  planId: string;
  startTime: string | null;
  endTime: string | null;
  transportRoute: string;
  carLicense: string;
  driverId: string;
  salaryStandard: number;
  laborFee: number;
  taskStatus: string;
  reportUserId: string;
  reportTime: string | null;
  principalName?: string; // 负责人名称
  taskName?: string; // 任务名称
  startLocation?: string; // 起始位置
  endLocation?: string; // 结束位置
  recordUserId?: string; // 记录用户ID
  // 无人机任务特有字段
  takeoffLandAddr?: string; // 起降地址
  flightRoute?: string; // 飞行路线
  droneId?: string; // 无人机ID
  operatorId?: string; // 操作员ID
}

// 搬运任务接口返回数据结构
export interface HandlingTaskItem {
  createBy: string | null;
  createTime: string | null;
  updateBy: string | null;
  updateTime: string | null;
  remark: string;
  taskId: string;
  planId: string;
  startTime: string;
  endTime: string;
  handlingType: string;
  sourceLocation: string;
  targetLocation: string;
  handlingQuantity: number;
  unitWeight: number;
  totalWeight: number;
  equipmentUsed: string;
  taskStatus: string;
  reportUserId: string;
  reportTime: string;
  salary?: number; // 薪资
  assignUserId?: string; // 分配的用户ID
  goodsName?: string; // 货物名称
}

// 运输任务列表响应
export type TransportTaskListResponse = PaginatedResponse<TransportTaskItem>;

// 耗材使用接口返回数据结构
export interface UsageItem {
  id: number;
  usageNo: string;
  consumableId: number;
  consumableName: string;
  usageQuantity: number;
  usageDate: string;
  usageType: string;
  operatorId: string;
  operatorName: string;
  remark: string | null;
  createTime: string;
  updateTime: string;
}

// 耗材使用列表响应
export type UsageListResponse = PaginatedResponse<UsageItem>;

// 打包任务
export interface PackingTaskItem {
  taskId: string;
  taskName?: string;
  taskStatus?: string;
  sortStatus?: string;
  fruitType?: string;
  batchNo?: string;
  assignUserId?: string;
  startTime?: string;
  endTime?: string;
  remark?: string;
}

// 接受打包任务请求参数
export interface AcceptPackingTaskRequest {
  taskId: string;
  recordUserId: string;
  taskStatus: string;
}

// 完成打包任务请求参数
export interface CompletePackingTaskRequest {
  taskId: string;
  taskStatus: string;
  completeTime: string;
  recordUserId: string;
  remark: string;
}

// 删除打包任务请求参数
export interface DeletePackingTaskRequest {
  detailIds: string[];
}

export type PackingTaskListResponse = PaginatedResponse<PackingTaskItem>;

// 打包箱单
export interface PackingBoxItem {
  boxId?: string;
  boxCode?: string;
  taskId?: string;
  boxStatus?: string;
  currentHolderUserId?: string;
  createTime?: string;
}

// 耗材库存
export interface ConsumableInventoryItem {
  inventoryId: string;
  consumableName?: string;
  consumableType?: string;
  quantity?: number;
  unit?: string;
  status?: string;
}

export type ConsumableInventoryListResponse = PaginatedResponse<ConsumableInventoryItem>;

// 按库存上报耗材使用
export interface UsageByInventoryRequest {
  inventoryId: string;
  taskId: string;
  consumableQuantity: number;
  uploadUserId?: string;
}

export interface UsageByInventoryResult {
  inventoryId?: string;
  usageId?: string;
  requestQuantity?: number;
  deductedQuantity?: number;
  shortageQuantity?: number;
  beforeQuantity?: number;
  afterQuantity?: number;
  replenishCreated?: boolean;
  replenishApplyId?: string;
}

// 扫码交接请求
export interface BoxHandoverScanRequest {
  boxCode: string;
  transportTaskId?: string;
  fromUserId?: string;
  toUserId?: string;
  scanType?: string;
  scanTime?: string;
  location?: string;
  scanUserId?: string;
}

interface PackingBoxManifestWrapper {
  data?: PackingBoxItem[];
}

// 扫码交接数据
export interface HandoverData {
  handoverId?: string;
  boxId?: string;
  transportTaskId?: string;
  status?: string;
  handoverTime?: string;
}

// 司机扫码交接响应
export interface HandoverResponse {
  code: number;
  msg: string;
  data?: HandoverData;
}

// 运输节点数据
export interface TransportNodeItem {
  nodeId?: string;
  transportTaskId?: string;
  nodeType?: string;
  nodeName?: string;
  nodeTime?: string;
  location?: string;
  operator?: string;
  remark?: string;
}

// 运输节点响应
export interface TransportNodesResponse {
  code: number;
  msg: string;
  data?: TransportNodeItem[];
}

// 回单POD数据
export interface TransportPODItem {
  podId?: string;
  transportTaskId?: string;
  signTime?: string;
  signerName?: string;
  signerPhone?: string;
  signImage?: string;
  remark?: string;
  status?: string;
}

// 回单POD响应
export interface TransportPODResponse {
  code: number;
  msg: string;
  data?: TransportPODItem;
}

// 交接记录数据
export interface HandoverRecordItem {
  handoverId?: string;
  boxId?: string;
  status?: string;
  handoverTime?: string;
}

// 运输闭环数据
export interface TransportChainData {
  transportTask?: TransportTaskItem;
  handoverRecords?: HandoverRecordItem[];
  nodes?: TransportNodeItem[];
  pod?: TransportPODItem;
}

// 运输闭环响应
export interface TransportChainResponse {
  code: number;
  msg: string;
  data?: TransportChainData;
}

// 考勤打卡请求参数
export interface AttendancePunchRequest {
  punchType: string; // "IN" 上班打卡, "OUT" 下班打卡
  latitude: number;
  longitude: number;
  address: string;
  deviceInfo: string;
  source: string; // "MOBILE"
}

// 考勤打卡响应数据
export interface AttendancePunchData {
  recordId?: string;
  punchTime?: string;
  punchType?: string;
  status?: string;
}

// 考勤打卡响应
export interface AttendancePunchResponse {
  code: number;
  msg: string;
  data?: AttendancePunchData;
}

// 考勤月统计数据
export interface AttendanceMonthStat {
  attendanceDays: number;
  punches: number;
}

// 异常上报请求参数
export interface ExceptionReportRequest {
  taskId: string;
  taskName?: string;
  exceptionType: string;
  exceptionDetail: string;
  reporterName?: string;
  reportTime?: string;
}

// 异常上报提交载荷（兼容旧字段）
interface ExceptionAddPayload extends ExceptionReportRequest {
  status?: string;
  title?: string;
  description?: string;
  type?: string;
}

// 异常上报数据接口
export interface ExceptionAddData {
  taskId: string;
  taskName?: string;
  exceptionType: string;
  exceptionDetail: string;
  reporterName?: string;
  reportTime?: string;
  status?: string;
  remark?: string;
}

// 异常修改数据接口
export interface ExceptionUpdateData {
  exceptionId: string;
  taskId: string;
  taskName?: string;
  exceptionType: string;
  exceptionDetail: string;
  reporterName?: string;
  reportTime?: string;
  status?: string;
  remark?: string;
}

// 异常上报记录项（对齐后端返回）
export interface ExceptionItem {
  exceptionId: string;
  taskId: string;
  taskName?: string;
  exceptionType: string;
  exceptionDetail: string;
  reporterName?: string;
  reportTime: string;
  status: string;
  createBy?: string | null;
  createTime?: string | null;
  updateBy?: string | null;
  updateTime?: string | null;
  remark?: string | null;
}

// 异常上报列表响应
export interface ExceptionListResponse {
  total: number;
  rows: ExceptionItem[];
  code: number;
  msg: string;
}

// ==================== 采摘工相关接口定义 ====================

// 采摘计划项
export interface HarvestPlanItem {
  planId: string;
  taskId?: string;
  planName?: string;
  demandContent?: string;
  orchardId?: string;
  orchardName?: string;
  fruitType?: string;
  treeVarietyName?: string;
  targetQuantity?: number;
  totalTaskQuantity?: number;
  completedQuantity?: number;
  plannedYield?: number;
  planDate?: string;
  planCreateTime?: string;
  deadline?: string;
  startTime?: string;
  endTime?: string;
  status?: string;
  planStatus?: string;
  createBy?: string;
  createTime?: string;
  updateBy?: string;
  updateTime?: string;
  remark?: string;
  reportUserId?: string;
  operatorId?: string;
  assignUserId?: string;
  userId?: string;
}

// 采摘计划列表响应
export interface HarvestPlanResponse {
  total: number;
  rows: HarvestPlanItem[];
  code: number;
  msg: string;
}

// 排班信息
export interface ScheduleInfo {
  scheduleId: string;
  planId: string;
  workerId: string;
  workerName: string;
  workDate: string;
  startTime: string;
  endTime: string;
  area: string;
  status: string;
}

// 班组信息
export interface TeamInfo {
  teamId: string;
  teamName: string;
  leaderId: string;
  leaderName: string;
  members: string[];
}

// 地块信息
export interface PlotInfo {
  plotId: string;
  plotName: string;
  area: number;
  fruitType: string;
  status: string;
}

// 进度记录
export interface ProgressRecord {
  recordId: string;
  planId: string;
  workerId: string;
  workerName: string;
  weight: number;
  photoUrls: string[];
  recordTime: string;
}

// 日报信息
export interface DailyReport {
  reportId: string;
  planId: string;
  reportDate: string;
  totalWeight: number;
  workerCount: number;
  status: string;
}

// 采摘计划完整信息数据
export interface HarvestPlanFullData {
  plan: HarvestPlanItem;
  schedules: ScheduleInfo[];
  teams: TeamInfo[];
  plots: PlotInfo[];
  progressRecords: ProgressRecord[];
  dailyReports: DailyReport[];
}

// 采摘计划完整信息响应
export interface HarvestPlanFullResponse {
  code: number;
  msg: string;
  data: HarvestPlanFullData;
}

// 采摘计划进度数据
export interface HarvestPlanProgressData {
  planId: string;
  targetQuantity: number;
  completedQuantity: number;
  progress: number;
  remainingQuantity: number;
  estimatedCompletionDate: string;
}

// 采摘计划进度响应
export interface HarvestPlanProgressResponse {
  code: number;
  msg: string;
  data: HarvestPlanProgressData;
}

// ==================== 薪资相关接口定义 ====================

// 工作统计数据
export interface WorkStatsData {
  attendanceDays: number;
  completedTasks: number;
  totalWorkHours: number;
}

// 工资单数据
// 工作统计数据
export interface WorkStats {
  key: string;
  count: number;
}

// 工资组件数据
export interface SalaryComponent {
  componentName: string;
  amount: number;
}

// 工资单数据
export interface SalaryPayrollData {
  salaryId: string;
  userId: string;
  account: string;
  userName: string;
  roleId: string;
  roleName: string;
  salaryMonth: string;
  workStats: WorkStats[];
  salaryComponents: SalaryComponent[];
  totalSalary: number;
  taskBonus: number;
  actualSalary: number;
  salaryStatus: string;
}

// 工资单列表响应
export interface SalaryPayrollResponse {
  code: number;
  msg: string;
  data: SalaryPayrollData[];
}

// 工资单详情响应
export interface SalaryPayrollDetailResponse {
  code: number;
  msg: string;
  data: SalaryPayrollData;
}

// ==================== 考勤相关接口定义 ====================

// 打卡记录
export interface AttendanceRecord {
  recordId: string;
  userId: string;
  userName: string;
  punchType: 'IN' | 'OUT';
  punchTime: string;
  punchDate: string;
  latitude: number;
  longitude: number;
  address: string;
  deviceInfo: string;
  source: string;
  status: string;
  createBy?: string;
  createTime?: string;
  updateBy?: string;
  updateTime?: string;
  remark?: string;
}

// 考勤记录列表响应
export interface AttendanceListResponse {
  code: number;
  msg: string;
  rows: AttendanceRecord[];
  total: number;
}

// 考勤统计响应
export interface AttendanceStatResponse {
  code: number;
  msg: string;
  data: AttendanceMonthStat;
}

// 打卡请求参数
export interface PunchRequest {
  punchType: string;
  latitude: number;
  longitude: number;
  address: string;
  deviceInfo: string;
  source: string;
}

// 登录请求参数
export interface LoginRequest {
  username: string;
  password: string;
}

// 回单上传数据接口
export interface PODData {
  signerName: string;
  signerPhone: string;
  remark: string;
  signImages: string[];
  status: string;
}

// 送达数据接口
export interface DeliveryData {
  status: string;
  deliveryTime: string;
  receiver: string;
}

// 异常数据接口
export interface ExceptionData {
  taskId: string;
  taskName?: string;
  exceptionType: string;
  exceptionDetail: string;
  reporterName?: string;
  reportTime: string;
}

// 登录请求数据（用于extraData）
interface LoginExtraData {
  account: string;
  password: string;
}

// 登录响应数据中的data字段
export interface LoginResponseData {
  token?: string;
  userId?: string;
  userName?: string;
  nickName?: string;
  realName?: string;
  role?: string;
  account?: string;
  roleId?: string;
  permissions?: string[];
}

// 登录响应数据
export interface LoginResponse {
  code: number;
  msg: string;
  // 后端返回的数据在data字段中
  data?: LoginResponseData;
  // 兼容旧格式（直接返回在根级别）
  token?: string;
  userId?: string;
  userName?: string;
  nickName?: string;
  realName?: string;
  role?: string;
  account?: string;
  roleId?: string;
  permissions?: string[];
  // 可能的其他token字段名
  accessToken?: string;
  authToken?: string;
  bearerToken?: string;
}

// 用户详情数据
export interface UserDetailData {
  userId: string;
  userName: string;
  nickName?: string;
  realName?: string;
  role: string;
  roleName?: string;
  email?: string;
  phone?: string;
  avatar?: string;
  status?: string;
  createTime?: string;
}

// 用户详情响应
export interface UserDetailResponse {
  code: number;
  msg: string;
  data?: UserDetailData;
}

// ==================== 排班相关接口定义 ====================

// 排班信息
export interface ScheduleData {
  scheduleId: string;
  teamId: string;
  teamName?: string;
  userId: string;
  userName?: string;
  scheduleDate: string;
  startTime: string;
  endTime: string;
  area: string;
  routeNo?: string;
  status: string;
  remark?: string;
  createTime?: string;
  updateTime?: string;
}

// 排班列表响应
export interface ScheduleListResponse {
  code: number;
  msg: string;
  rows: ScheduleData[];
  total: number;
}

// 班组信息
export interface TeamData {
  teamId: string;
  teamName: string;
  leaderUserId?: string;
  teamLeaderName?: string;
  memberCount?: number;
  status?: string;
  createTime?: string;
  remark?: string;
}

// 班组列表响应
export interface TeamListResponse {
  code: number;
  msg: string;
  rows: TeamData[];
  total: number;
}

// 班组成员信息
export interface MemberData {
  id: string;
  teamId: string;
  teamName?: string;
  userId: string;
  userName?: string;
  realName?: string;
  phone?: string;
  roleInTeam?: string;
  joinTime?: string;
  status?: string;
}

// 班组成员列表响应
export interface MemberListResponse {
  code: number;
  msg: string;
  rows: MemberData[];
  total: number;
}

// 班组报告信息
export interface TeamReportData {
  reportId: string;
  teamId: string;
  teamName?: string;
  reportDate: string;
  workContent?: string;
  completedWeight?: number;
  memberCount?: number;
  status?: string;
  createTime?: string;
}

// 班组报告列表响应
export interface TeamReportListResponse {
  code: number;
  msg: string;
  rows: TeamReportData[];
  total: number;
}

// ==================== 分果相关接口定义 ====================

// 分果任务
export interface SortingTask {
  taskId: string;
  taskName?: string;
  taskType?: string;
  taskQuantity?: number;
  taskDetailId?: string;
  taskStatus?: string;
  principalId?: string;
  planId?: string;
  createTime: string;
  updateTime: string;
  fruitType?: string;
  batchNo?: string;
  sortStatus?: string;
  assignUserId?: string;
  startTime?: string;
  endTime?: string;
  remark?: string;
  createBy?: string;
  updateBy?: string;
  target?: number;
  sortedWeight?: number;
  progress?: number;
}

// 分果等级配置
export interface SortingGrade {
  gradeId: string;
  gradeName: string;
  gradeCode: string;
  minWeight: number;
  maxWeight: number;
  sortOrder: number;
  createTime: string;
  updateTime: string;
}

// 分果结果
export interface SortingResult {
  resultId: string;
  taskId: string;
  gradeId: string;
  gradeName: string;
  quantity: number;
  weight: number;
  badWeight?: number; // 坏果/损耗重量
  recordUserId: string;
  recordTime: string;
  remark: string;
  updateTime?: string; // 更新时间
  createTime?: string; // 创建时间
  createBy?: string; // 创建人
  updateBy?: string; // 更新人
}

// 分果质检复核
export interface SortingReview {
  reviewId: string;
  taskId: string;
  gradeId: string;
  reviewStatus: string;
  reviewComment: string;
  reviewerUserId: string;
  reviewTime: string;
}

// 审核数据接口
export interface ReviewData {
  taskId: string;
  gradeId: string;
  reviewResult: string;
  remark: string;
  reviewerUserId: string;
  reviewTime: string;
  issueDesc?: string;
}

// 复核更新请求
export interface SortingReviewUpdateRequest {
  reviewId: string;
  taskId: string;
  gradeId: string;
  reviewStatus: string;
  reviewComment: string;
  reviewerUserId: string;
  reviewTime: string;
}

// 复核列表接口的包装结构兼容
export interface SortingReviewListDataWrapper {
  rows?: SortingReview[];
  total?: number;
}

export interface SortingReviewListWrapper {
  code?: number;
  msg?: string;
  rows?: SortingReview[];
  total?: number;
  data?: SortingReviewListDataWrapper;
}

// 复核详情接口包装结构兼容
export interface SortingReviewDetailWrapper {
  data?: SortingReview;
}

// 导出分果等级配置参数
export interface ExportSortingGradeParams {
  gradeIds?: string[];
  gradeName?: string;
  createTimeStart?: string;
  createTimeEnd?: string;
}

// 导出分果结果参数
export interface ExportSortingResultParams {
  taskIds?: string[];
  gradeIds?: string[];
  recordTimeStart?: string;
  recordTimeEnd?: string;
}

// 导出分果质检复核参数
export interface ExportSortingReviewParams {
  reviewIds?: string[];
  taskIds?: string[];
  reviewStatus?: string;
  reviewTimeStart?: string;
  reviewTimeEnd?: string;
}

// 损耗记录
export interface LossRecord {
  lossId: string;
  taskId: string;
  lossType: string;
  lossQuantity: number;
  lossReason: string;
  recordUserId: string;
  recordTime: string;
}

// 等级汇总
export interface GradeSummary {
  gradeId: string;
  gradeName: string;
  totalQuantity: number;
  totalWeight: number;
  badWeight: number;
  badRate: number;
}

// 质检复核明细
export interface QualityReviewDetail {
  reviewId: string;
  taskId: string;
  gradeId: string;
  gradeName: string;
  reviewStatus: string;
  reviewComment: string;
  reviewerUserId: string;
  reviewerUserName: string;
  reviewTime: string;
}

// 采摘规划
export interface XmTaskPlan {
  planId: string;
  planName: string;
  planStatus: string;
  createTime: string;
  updateTime: string;
}

// 采摘任务
export interface XmTaskHarvesting {
  taskId: string;
  taskName: string;
  taskStatus: string;
  planId: string;
  startTime?: string;
  endTime?: string;
  reportTime?: string;
  reportUserId?: string;
  laborFee?: number;
}

// 采摘规划进度汇总
export interface PlanProgress {
  plan: XmTaskPlan;
  harvestingTasks: XmTaskHarvesting[];
  taskCount: number;
  reportedCount: number;
  completedCount: number;
  totalLaborFee: number;
  earliestStartTime?: string;
  latestEndTime?: string;
}

// 粗分汇总
export interface RoughSummary {
  taskId: string;
  bigWeight?: number;
  mediumWeight?: number;
  smallWeight?: number;
  badWeight: number;
  totalWeight: number;
  badRate: number;
  summary?: string;
}

// 粗分果记录
export interface RoughRecord {
  roughId: string;
  taskId: string;
  bigWeight?: number;
  mediumWeight?: number;
  smallWeight?: number;
  badWeight?: number;
  recordUserId?: string;
  recordTime?: string;
  remark?: string;
  createBy?: string;
  createTime?: string;
  updateBy?: string;
  updateTime?: string;
}

// 粗分果记录列表响应
export interface RoughRecordListResponse {
  code: number;
  msg: string;
  total: number;
  rows: RoughRecord[];
}

// 分果Full聚合数据
export interface SortingFullData {
  task?: SortingTask;
  taskDetail?: SortingTask;
  gradeConfigs: SortingGrade[];
  results: SortingResult[];
  gradeSummary: GradeSummary[];
  qualityReviews?: QualityReviewDetail[];
  review?: SortingReview | null;
  totalWeight: number;
  totalBadWeight: number;
  badRate: number;
  lossRate?: number;
  // 等级果重量和数量
  specialWeight?: number;
  specialQuantity?: number;
  firstWeight?: number;
  firstQuantity?: number;
  secondWeight?: number;
  secondQuantity?: number;
  subWeight?: number;
  subQuantity?: number;
  badWeight?: number;
  badQuantity?: number;
}

// 分果任务列表响应
export type SortingTaskListResponse = PaginatedResponse<SortingTask>;

// 分果等级列表响应
export type SortingGradeListResponse = PaginatedResponse<SortingGrade>;

// 采摘任务扫码交接请求数据接口
export interface HarvestHandoverRequest {
  planId: string;
  qrCode: string;
  handoverTime: string;
}

// 上报采摘工作量请求数据接口
export interface ReportHarvestWorkRequest {
  planId: string;
  weight: number;
  photoUrls: string;
  reportTime: string;
}



// 接收采摘任务请求数据接口
export interface AcceptHarvestTaskRequest {
  planId: string;
  taskId: string;
  taskStatus: string;
  operatorId: string;
}

// 完成采摘任务请求数据接口
export interface CompleteHarvestTaskRequest {
  taskId: string;
  planId: string;
  taskStatus: string;
  photoUrls: string;
  completeTime: string;
}

// 合作方对账结算
export interface PartnerSettlement {
  settlementId: string;
  partnerId?: string;
  month?: string;
  amount?: number;
  status?: string;
  confirmTime?: string;
  payTime?: string;
  invoiceNo?: string;
  invoiceTime?: string;
  remark?: string;
  createTime?: string;
  updateTime?: string;
}

export interface SettlementGenerateResponse {
  code: number;
  msg: string;
  data?: PartnerSettlement;
}

export interface PartnerSettlementDetailWrapper {
  data?: PartnerSettlement;
}

// ==================== 司机相关接口定义 ====================

// 配送任务
export interface DeliveryTask {
  taskId: string;
  taskName: string;
  status: string;
  createTime: string;
  deadline: string;
  location: string;
  description: string;
  priority: string;
}

// 异常上报
export interface ExceptionReport {
  id: string;
  taskId: string;
  title: string;
  description: string;
  type: string;
  status: string;
  reportDate: string;
}

// ==================== 无人机相关接口定义 ====================

// 飞行任务
export interface FlightTask {
  taskId: string;
  planId: string;
  flightRoute: string;
  flightHeight: number;
  flightSpeed: number;
  startTime: string | null;
  endTime: string | null;
  status: string;
  batteryLevel: number;
  weatherCondition: string;
}

// 飞行计划
export interface FlightPlan {
  planId: string;
  planName: string;
  flightArea: string;
  flightDate: string;
  estimatedDuration: number;
  status: string;
  createTime: string;
}

// ==================== 合作伙伴相关接口定义 ====================

// 合作项目
export interface PartnerProject {
  projectId: string;
  projectName: string;
  orchardName: string;
  startDate: string;
  endDate: string;
  status: string;
  totalInvestment: number;
  expectedReturn: number;
}

// 果园信息
export interface OrchardInfo {
  orchardId: string;
  orchardName: string;
  location: string;
  area: number;
  fruitType: string;
  plantingDate: string;
  status: string;
}

// 收益记录
export interface RevenueRecord {
  recordId: string;
  projectId: string;
  projectName: string;
  revenueDate: string;
  amount: number;
  type: string;
  description: string;
}

// 请求头接口
interface RequestHeader {
  'Content-Type': string;
  Authorization?: string;
}

// 请求选项接口
// 任务操作请求参数接口
interface TaskOperationRequest {
  taskId: string;
}

// 完成任务请求参数接口
interface CompleteTaskRequest {
  taskId: string;
  proofUrl: string;
}

interface UpdateTransportTaskRequest {
  taskId: string;
  planId: string | null;
  startTime: string | null;
  endTime: string | null;
  transportRoute: string | null;
  carLicense: string | null;
  driverId: string | null;
  salaryStandard: number | null;
  laborFee: number | null;
  taskStatus: string;
  reportUserId: string | null;
  reportTime: string;
  remark: string | null;
}

interface RequestOptions {
  method: http.RequestMethod;
  header: RequestHeader;
  extraData?: object | string;
}

/**
 * API服务类 - 用于处理所有网络请求
 */
export class ApiService {
  /**
   * 辅助方法：创建成功的ApiResponse对象
   * @param msg 消息
   * @param data 数据
   * @returns ApiResponse<object> 成功响应对象
   */
  private static createSuccessResponse(msg: string = '操作成功', data?: object): ApiResponse<object> {
    let responseData: object;
    if (data !== undefined) {
      responseData = data;
    } else {
      responseData = EMPTY_OBJECT;
    }
    const response: ApiResponse<object> = {
      code: 200,
      msg: msg,
      data: responseData
    };
    return response;
  }

  /**
   * 获取运输任务列表（果园→工厂）
   * @param pageNum 页码
   * @param pageSize 每页数量
   * @returns Promise<TransportListResponse> 运输任务列表
   */
  static async getTransportList(pageNum: number = 1, pageSize: number = 10): Promise<TransportListResponse> {
    return new Promise((resolve, reject) => {
      try {
        // 创建HTTP请求对象
        const httpRequest = http.createHttp();
        
        // 构建请求URL - 使用工厂任务接口
        const url = `${BASE_URL}/xm/factory/list?pageNum=${pageNum}&pageSize=${pageSize}`;
        
        // 设置请求选项
        const requestOptions: RequestOptions = {
          method: http.RequestMethod.GET,
          header: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${UserManager.getAuthToken()}`
          }
        };
        
        console.info(`请求运输任务列表: ${url}`);
        
        // 发送请求
        httpRequest.request(url, requestOptions, (err, response) => {
          // 关闭请求
          httpRequest.destroy();
          
          if (err) {
            console.error('获取运输任务列表失败:', err);
            reject(err);
            return;
          }
          
          if (response && response.responseCode === 200) {
            try {
              // 解析响应数据
              const result = response.result.toString();
              console.info('获取运输任务列表原始数据:', result);
              const data = JSON.parse(result) as TransportListResponse;
              console.info('获取运输任务列表成功:', data);
              resolve(data);
            } catch (parseError) {
              console.error('解析响应数据失败:', parseError);
              reject(parseError);
            }
          } else {
            const errorMessage = `请求失败，状态码: ${response?.responseCode || '未知'}`;
            console.error(errorMessage);
            reject(new Error(errorMessage));
          }
        });
      } catch (error) {
        console.error('API请求异常:', error);
        reject(error);
      }
    });
  }

  /**
   * 获取运输任务列表（工厂→种植地）
   * @param pageNum 页码
   * @param pageSize 每页数量
   * @returns Promise<TransportListResponse> 运输任务列表
   */
  static async getPlantTransportList(pageNum: number = 1, pageSize: number = 10): Promise<TransportListResponse> {
    return new Promise((resolve, reject) => {
      try {
        // 创建HTTP请求对象
        const httpRequest = http.createHttp();
        
        // 构建请求URL - 使用种植地接口获取运输任务
        const url = `${BASE_URL}/xm/plant/list?pageNum=${pageNum}&pageSize=${pageSize}`;
        
        // 设置请求选项
        const requestOptions: RequestOptions = {
          method: http.RequestMethod.GET,
          header: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${UserManager.getAuthToken()}`
          }
        };
        
        console.info(`请求种植地运输任务列表: ${url}`);
        
        // 发送请求
        httpRequest.request(url, requestOptions, (err, response) => {
          // 关闭请求
          httpRequest.destroy();
          
          if (err) {
            console.error('获取种植地运输任务列表失败:', err);
            reject(err);
            return;
          }
          
          if (response && response.responseCode === 200) {
            try {
              // 解析响应数据
              const result = response.result.toString();
              console.info('获取种植地运输任务列表原始数据:', result);
              const data = JSON.parse(result) as TransportListResponse;
              console.info('获取种植地运输任务列表成功:', data);
              resolve(data);
            } catch (parseError) {
              console.error('解析响应数据失败:', parseError);
              reject(parseError);
            }
          } else {
            const errorMessage = `请求失败，状态码: ${response?.responseCode || '未知'}`;
            console.error(errorMessage);
            reject(new Error(errorMessage));
          }
        });
      } catch (error) {
        console.error('API请求异常:', error);
        reject(error);
      }
    });
  }

  /**
   * 获取无人机任务列表
   * @param pageNum 页码
   * @param pageSize 每页数量
   * @returns Promise<DroneTaskListResponse> 无人机任务列表
   */
  static async getDroneTaskList(pageNum: number = 1, pageSize: number = 10): Promise<DroneTaskListResponse> {
    return new Promise((resolve, reject) => {
      try {
        // 创建HTTP请求对象
        const httpRequest = http.createHttp();
        
        // 构建请求URL - 使用无人机任务接口
        const url = `${BASE_URL}/xm/transport/list?pageNum=${pageNum}&pageSize=${pageSize}`;
        
        // 设置请求选项
        const requestOptions: RequestOptions = {
          method: http.RequestMethod.GET,
          header: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${UserManager.getAuthToken()}`
          }
        };
        
        console.info(`请求无人机任务列表: ${url}`);
        
        // 发送请求
        httpRequest.request(url, requestOptions, (err, response) => {
          // 关闭请求
          httpRequest.destroy();
          
          if (err) {
            console.error('获取无人机任务列表失败:', err);
            reject(err);
            return;
          }
          
          if (response && response.responseCode === 200) {
            try {
              // 解析响应数据
              const result = response.result.toString();
              console.info('获取无人机任务列表原始数据:', result);
              const data = JSON.parse(result) as DroneTaskListResponse;
              console.info('获取无人机任务列表成功:', data);
              resolve(data);
            } catch (parseError) {
              console.error('解析响应数据失败:', parseError);
              reject(parseError);
            }
          } else {
            const errorMessage = `请求失败，状态码: ${response?.responseCode || '未知'}`;
            console.error(errorMessage);
            reject(new Error(errorMessage));
          }
        });
      } catch (error) {
        console.error('API请求异常:', error);
        reject(error);
      }
    });
  }

  /**
   * 更新无人机任务状态
   * @param taskData 任务数据
   * @returns Promise<ApiResponse<object>> 响应结果
   */
  static async updateDroneTask(taskData: UpdateDroneTaskRequest): Promise<ApiResponse<object>> {
    return new Promise((resolve, reject) => {
      try {
        // 创建HTTP请求对象
        const httpRequest = http.createHttp();
        
        // 构建请求URL
        const url = `${BASE_URL}/xm/device`;
        
        // 设置请求选项
        const requestOptions: RequestOptions = {
          method: http.RequestMethod.PUT,
          header: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${UserManager.getAuthToken()}`
          },
          extraData: taskData
        };
        
        console.info(`更新无人机任务: ${url}, 数据:`, taskData);
        
        // 发送请求
        httpRequest.request(url, requestOptions, (err, response) => {
          // 关闭请求
          httpRequest.destroy();
          
          if (err) {
            console.error('更新无人机任务失败:', err);
            reject(err);
            return;
          }
          
          if (response && response.responseCode === 200) {
            try {
              // 解析响应数据
              const result = response.result.toString();
              console.info('更新无人机任务原始数据:', result);
              const data = JSON.parse(result) as ApiResponse<object>;
              console.info('更新无人机任务成功:', data);
              resolve(data);
            } catch (parseError) {
              console.error('解析响应数据失败:', parseError);
              reject(parseError);
            }
          } else {
            const errorMessage = `请求失败，状态码: ${response?.responseCode || '未知'}`;
            console.error(errorMessage);
            reject(new Error(errorMessage));
          }
        });
      } catch (error) {
        console.error('API请求异常:', error);
        reject(error);
      }
    });
  }

  /**
   * 接收无人机任务
   * @param taskId 任务ID
   * @param operatorId 操作员ID
   * @param droneId 无人机ID
   * @returns Promise<ApiResponse<object>> 响应结果
   */
  static async acceptDroneTask(taskId: string, operatorId: string, droneId?: string): Promise<ApiResponse<object>> {
    return new Promise((resolve, reject) => {
      try {
        // 创建HTTP请求对象
        const httpRequest = http.createHttp();
        
        // 构建请求URL - 使用修改运输任务接口
        const url = `${BASE_URL}/xm/transport`;
        
        // 构建请求数据
        const taskData: UpdateDroneTaskRequest = {
          taskId,
          planId: null,
          startTime: new Date().toISOString().split('T')[0], // 当前日期作为开始时间
          endTime: null,
          takeoffLandAddr: null,
          flightRoute: null,
          droneId: droneId || null,
          operatorId,
          salaryStandard: null,
          laborFee: null,
          taskStatus: '1', // 1表示进行中
          reportUserId: null,
          reportTime: null,
          remark: null
        };
        
        // 设置请求选项
        const requestOptions: RequestOptions = {
          method: http.RequestMethod.PUT,
          header: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${UserManager.getAuthToken()}`
          },
          extraData: taskData
        };
        
        console.info(`接收无人机任务: ${url}, 任务ID: ${taskId}, 操作员ID: ${operatorId}, 无人机ID: ${droneId}`);
        
        // 发送请求
        httpRequest.request(url, requestOptions, (err, response) => {
          // 关闭请求
          httpRequest.destroy();
          
          if (err) {
            console.error('接收无人机任务失败:', err);
            reject(err);
            return;
          }
          
          if (response && response.responseCode === 200) {
            try {
              // 解析响应数据
              const result = response.result.toString();
              console.info('接收无人机任务原始数据:', result);
              const data = JSON.parse(result) as ApiResponse<object>;
              console.info('接收无人机任务成功:', data);
              resolve(data);
            } catch (parseError) {
              console.error('解析响应数据失败:', parseError);
              reject(parseError);
            }
          } else {
            const errorMessage = `请求失败，状态码: ${response?.responseCode || '未知'}`;
            console.error(errorMessage);
            reject(new Error(errorMessage));
          }
        });
      } catch (error) {
        console.error('API请求异常:', error);
        reject(error);
      }
    });
  }

  /**
   * 完成无人机任务
   * @param taskId 任务ID
   * @param operatorId 操作员ID
   * @param endTime 结束时间
   * @returns Promise<ApiResponse<object>> 响应结果
   */
  /**
   * 获取未接收的任务（没有用户Id的任务）
   * @param userId 用户ID
   * @returns Promise<Task[]> 未接收的任务列表
   */
  static async getUnreceivedTasks(userId: string): Promise<Task[]> {
    return new Promise((resolve, reject) => {
      try {
        // 创建HTTP请求对象
        const httpRequest = http.createHttp();
        
        // 构建请求URL - 获取没有用户Id的任务
        const url = `${BASE_URL}/xm/task/list?userId=null`;
        
        // 设置请求选项
        const requestOptions: RequestOptions = {
          method: http.RequestMethod.GET,
          header: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${UserManager.getAuthToken()}`
          }
        };
        
        console.info(`请求未接收任务: ${url}`);
        
        // 发送请求
        httpRequest.request(url, requestOptions, (err, response) => {
          // 关闭请求
          httpRequest.destroy();
          
          if (err) {
            console.error('获取未接收任务失败:', err);
            reject(err);
            return;
          }
          
          if (response && response.responseCode === 200) {
            try {
              // 解析响应数据
              const result = response.result.toString();
              console.info('获取未接收任务原始数据:', result);
              const data = JSON.parse(result) as ApiResponse<Task[]>;
              // 假设响应格式为 {code: number, msg: string, data: Task[]}
              const tasks = data.data || [];
              console.info('获取未接收任务成功:', tasks);
              resolve(tasks);
            } catch (parseError) {
              console.error('解析响应数据失败:', parseError);
              reject(parseError);
            }
          } else {
            const errorMessage = `请求失败，状态码: ${response?.responseCode || '未知'}`;
            console.error(errorMessage);
            reject(new Error(errorMessage));
          }
        });
      } catch (error) {
        console.error('API请求异常:', error);
        reject(error);
      }
    });
  }

  /**
   * 获取分果员未接收任务
   * @param userId 用户ID
   * @returns Promise<Task[]> 未接收的分果任务列表
   */
  static async getUnreceivedSortingTasks(userId: string): Promise<Task[]> {
    return new Promise((resolve, reject) => {
      try {
        const httpRequest = http.createHttp();
        const url = `${BASE_URL}/xm/sorting/task/list?assignUserId=null&taskType=sorting`;
        const requestOptions: RequestOptions = {
          method: http.RequestMethod.GET,
          header: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${UserManager.getAuthToken()}`
          }
        };
        console.info(`请求分果员未接收任务: ${url}`);
        httpRequest.request(url, requestOptions, (err, response) => {
          httpRequest.destroy();
          if (err) {
            console.error('获取分果员未接收任务失败:', err);
            reject(err);
            return;
          }
          if (response && response.responseCode === 200) {
            try {
              const result = response.result.toString();
              console.info('获取分果员未接收任务原始数据:', result);
              const data = JSON.parse(result) as ApiResponse<Task[]>;
              const tasks = data.data || [];
              console.info('获取分果员未接收任务成功:', tasks);
              resolve(tasks);
            } catch (parseError) {
              console.error('解析响应数据失败:', parseError);
              reject(parseError);
            }
          } else {
            const errorMessage = `请求失败，状态码: ${response?.responseCode || '未知'}`;
            console.error(errorMessage);
            reject(new Error(errorMessage));
          }
        });
      } catch (error) {
        console.error('API请求异常:', error);
        reject(error);
      }
    });
  }

  /**
   * 获取无人机操作员未接收任务
   * @param userId 用户ID
   * @returns Promise<Task[]> 未接收的无人机任务列表
   */
  static async getUnreceivedDroneTasks(userId: string): Promise<Task[]> {
    return new Promise((resolve, reject) => {
      try {
        const httpRequest = http.createHttp();
        const url = `${BASE_URL}/xm/transport/list?operatorId=null&taskType=drone&status=0`;
        const requestOptions: RequestOptions = {
          method: http.RequestMethod.GET,
          header: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${UserManager.getAuthToken()}`
          }
        };
        console.info(`请求无人机操作员未接收任务: ${url}`);
        httpRequest.request(url, requestOptions, (err, response) => {
          httpRequest.destroy();
          if (err) {
            console.error('获取无人机操作员未接收任务失败:', err);
            reject(err);
            return;
          }
          if (response && response.responseCode === 200) {
            try {
              const result = response.result.toString();
              console.info('获取无人机操作员未接收任务原始数据:', result);
              const data = JSON.parse(result) as ApiResponse<Task[]>;
              const tasks = data.data || [];
              console.info('获取无人机操作员未接收任务成功:', tasks);
              resolve(tasks);
            } catch (parseError) {
              console.error('解析响应数据失败:', parseError);
              reject(parseError);
            }
          } else {
            const errorMessage = `请求失败，状态码: ${response?.responseCode || '未知'}`;
            console.error(errorMessage);
            reject(new Error(errorMessage));
          }
        });
      } catch (error) {
        console.error('API请求异常:', error);
        reject(error);
      }
    });
  }

  /**
   * 获取司机未接收任务
   * @param userId 用户ID
   * @returns Promise<Task[]> 未接收的运输任务列表
   */
  static async getUnreceivedTransportTasks(userId: string): Promise<Task[]> {
    return new Promise((resolve, reject) => {
      try {
        const httpRequest = http.createHttp();
        const url = `${BASE_URL}/xm/transport/list?driverId=null&taskType=transport`;
        const requestOptions: RequestOptions = {
          method: http.RequestMethod.GET,
          header: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${UserManager.getAuthToken()}`
          }
        };
        console.info(`请求司机未接收任务: ${url}`);
        httpRequest.request(url, requestOptions, (err, response) => {
          httpRequest.destroy();
          if (err) {
            console.error('获取司机未接收任务失败:', err);
            reject(err);
            return;
          }
          if (response && response.responseCode === 200) {
            try {
              const result = response.result.toString();
              console.info('获取司机未接收任务原始数据:', result);
              const data = JSON.parse(result) as ApiResponse<Task[]>;
              const tasks = data.data || [];
              console.info('获取司机未接收任务成功:', tasks);
              resolve(tasks);
            } catch (parseError) {
              console.error('解析响应数据失败:', parseError);
              reject(parseError);
            }
          } else {
            const errorMessage = `请求失败，状态码: ${response?.responseCode || '未知'}`;
            console.error(errorMessage);
            reject(new Error(errorMessage));
          }
        });
      } catch (error) {
        console.error('API请求异常:', error);
        reject(error);
      }
    });
  }

  /**
   * 获取采摘员未接收任务
   * @param userId 用户ID
   * @returns Promise<Task[]> 未接收的采摘任务列表
   */
  static async getUnreceivedHarvestTasks(userId: string): Promise<Task[]> {
    return new Promise((resolve, reject) => {
      try {
        const httpRequest = http.createHttp();
        const url = `${BASE_URL}/xm/harvesting/list?operatorId=null&taskType=harvest`;
        const requestOptions: RequestOptions = {
          method: http.RequestMethod.GET,
          header: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${UserManager.getAuthToken()}`
          }
        };
        console.info(`请求采摘员未接收任务: ${url}`);
        httpRequest.request(url, requestOptions, (err, response) => {
          httpRequest.destroy();
          if (err) {
            console.error('获取采摘员未接收任务失败:', err);
            reject(err);
            return;
          }
          if (response && response.responseCode === 200) {
            try {
              const result = response.result.toString();
              console.info('获取采摘员未接收任务原始数据:', result);
              const data = JSON.parse(result) as ApiResponse<Task[]>;
              const tasks = data.data || [];
              console.info('获取采摘员未接收任务成功:', tasks);
              resolve(tasks);
            } catch (parseError) {
              console.error('解析响应数据失败:', parseError);
              reject(parseError);
            }
          } else {
            const errorMessage = `请求失败，状态码: ${response?.responseCode || '未知'}`;
            console.error(errorMessage);
            reject(new Error(errorMessage));
          }
        });
      } catch (error) {
        console.error('API请求异常:', error);
        reject(error);
      }
    });
  }

  /**
   * 获取未完成的任务（用户接收的任务，状态为进行中）
   * @param userId 用户ID
   * @returns Promise<Task[]> 未完成的任务列表
   */
  static async getUnfinishedTasks(userId: string): Promise<Task[]> {
    return new Promise((resolve, reject) => {
      try {
        // 创建HTTP请求对象
        const httpRequest = http.createHttp();
        
        // 构建请求URL - 获取用户接收的进行中任务
        const url = `${BASE_URL}/xm/task/list?userId=${userId}&status=in_progress`;
        
        // 设置请求选项
        const requestOptions: RequestOptions = {
          method: http.RequestMethod.GET,
          header: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${UserManager.getAuthToken()}`
          }
        };
        
        console.info(`请求未完成任务: ${url}`);
        
        // 发送请求
        httpRequest.request(url, requestOptions, (err, response) => {
          // 关闭请求
          httpRequest.destroy();
          
          if (err) {
            console.error('获取未完成任务失败:', err);
            reject(err);
            return;
          }
          
          if (response && response.responseCode === 200) {
            try {
              // 解析响应数据
              const result = response.result.toString();
              console.info('获取未完成任务原始数据:', result);
              const data = JSON.parse(result) as ApiResponse<Task[]>;
              // 假设响应格式为 {code: number, msg: string, data: Task[]}
              const tasks = data.data || [];
              console.info('获取未完成任务成功:', tasks);
              resolve(tasks);
            } catch (parseError) {
              console.error('解析响应数据失败:', parseError);
              reject(parseError);
            }
          } else {
            const errorMessage = `请求失败，状态码: ${response?.responseCode || '未知'}`;
            console.error(errorMessage);
            reject(new Error(errorMessage));
          }
        });
      } catch (error) {
        console.error('API请求异常:', error);
        reject(error);
      }
    });
  }

  /**
   * 获取进行中的任务（按角色）
   * @param userId 用户ID
   * @param role 用户角色
   * @returns Promise<Task[]> 进行中的任务列表
   */
  static async getInProgressTasks(userId: string, role: string): Promise<Task[]> {
    return new Promise((resolve, reject) => {
      try {
        const httpRequest = http.createHttp();
        let url = '';
        
        // 根据不同角色构建不同的请求URL
        switch (role) {
          case '分果员':
            url = `${BASE_URL}/xm/sorting/task/list?assignUserId=${userId}&status=1`;
            break;
          case '无人机操作员':
            url = `${BASE_URL}/xm/transport/list?operatorId=${userId}&status=1`;
            break;
          case '司机':
            url = `${BASE_URL}/xm/transport/list?driverId=${userId}&status=1`;
            break;
          case '采摘员':
            url = `${BASE_URL}/xm/harvesting/list?operatorId=${userId}&status=1`;
            break;
          default:
            console.error('不支持的用户角色:', role);
            resolve([]);
            return;
        }
        
        const requestOptions: RequestOptions = {
          method: http.RequestMethod.GET,
          header: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${UserManager.getAuthToken()}`
          }
        };
        
        console.info(`请求${role}进行中任务: ${url}`);
        httpRequest.request(url, requestOptions, (err, response) => {
          httpRequest.destroy();
          if (err) {
            console.error('获取进行中任务失败:', err);
            reject(err);
            return;
          }
          if (response && response.responseCode === 200) {
            try {
              const result = response.result.toString();
              console.info('获取进行中任务原始数据:', result);
              const data = JSON.parse(result) as ApiResponse<Task[]>;
              const tasks = data.data || [];
              console.info('获取进行中任务成功:', tasks);
              resolve(tasks);
            } catch (parseError) {
              console.error('解析响应数据失败:', parseError);
              reject(parseError);
            }
          } else {
            const errorMessage = `请求失败，状态码: ${response?.responseCode || '未知'}`;
            console.error(errorMessage);
            reject(new Error(errorMessage));
          }
        });
      } catch (error) {
        console.error('API请求异常:', error);
        reject(error);
      }
    });
  }

  static async completeDroneTask(taskId: string, operatorId: string, endTime: string): Promise<ApiResponse<object>> {
    return new Promise((resolve, reject) => {
      try {
        // 创建HTTP请求对象
        const httpRequest = http.createHttp();
        
        // 构建请求URL - 使用修改运输任务接口
        const url = `${BASE_URL}/xm/transport`;
        
        // 构建请求数据
        const taskData: UpdateDroneTaskRequest = {
          taskId,
          planId: null,
          startTime: null,
          endTime: endTime.split('T')[0], // 只保留日期部分
          takeoffLandAddr: null,
          flightRoute: null,
          droneId: null,
          operatorId,
          salaryStandard: null,
          laborFee: null,
          taskStatus: '2', // 2表示已完成
          reportUserId: null,
          reportTime: null,
          remark: null
        };
        
        // 设置请求选项
        const requestOptions: RequestOptions = {
          method: http.RequestMethod.PUT,
          header: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${UserManager.getAuthToken()}`
          },
          extraData: taskData
        };
        
        console.info(`完成无人机任务: ${url}, 任务ID: ${taskId}, 操作员ID: ${operatorId}, 结束时间: ${endTime}`);
        
        // 发送请求
        httpRequest.request(url, requestOptions, (err, response) => {
          // 关闭请求
          httpRequest.destroy();
          
          if (err) {
            console.error('完成无人机任务失败:', err);
            reject(err);
            return;
          }
          
          if (response && response.responseCode === 200) {
            try {
              // 解析响应数据
              const result = response.result.toString();
              console.info('完成无人机任务原始数据:', result);
              const data = JSON.parse(result) as ApiResponse<object>;
              console.info('完成无人机任务成功:', data);
              resolve(data);
            } catch (parseError) {
              console.error('解析响应数据失败:', parseError);
              reject(parseError);
            }
          } else {
            const errorMessage = `请求失败，状态码: ${response?.responseCode || '未知'}`;
            console.error(errorMessage);
            reject(new Error(errorMessage));
          }
        });
      } catch (error) {
        console.error('API请求异常:', error);
        reject(error);
      }
    });
  }

  /**
   * 获取采摘任务列表
   * @param pageNum 页码
   * @param pageSize 每页数量
   * @returns Promise<HarvestListResponse> 采摘任务列表
   */
  static async getHarvestList(pageNum: number = 1, pageSize: number = 10): Promise<HarvestListResponse> {
    return new Promise((resolve, reject) => {
      try {
        const httpRequest = http.createHttp();
        
        const url = `${BASE_URL}/xm/harvesting/list?pageNum=${pageNum}&pageSize=${pageSize}`;
        
        const requestOptions: RequestOptions = {
          method: http.RequestMethod.GET,
          header: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${UserManager.getAuthToken()}`
          }
        };
        
        const token = UserManager.getAuthToken();
        console.info(`请求采摘任务列表: ${url}, token=${token ? '存在' : '缺失'}`);
        
        httpRequest.request(url, requestOptions, (err, response) => {
          httpRequest.destroy();
          
          if (err) {
            console.error('获取采摘任务列表失败:', err);
            reject(err);
            return;
          }
          
          if (response && response.responseCode === 200) {
            try {
              const result = response.result.toString();
              console.info(`采摘任务列表原始响应: ${result}`);
              const data = JSON.parse(result) as HarvestListResponse;
              console.info('获取采摘任务列表成功:', data);
              resolve(data);
            } catch (parseError) {
              console.error('解析响应数据失败:', parseError);
              reject(parseError);
            }
          } else {
            const result = response?.result ? response.result.toString() : '';
            const errorMessage = `请求失败，状态码: ${response?.responseCode || '未知'}, body: ${result}`;
            console.error(errorMessage);
            reject(new Error(errorMessage));
          }
        });
      } catch (error) {
        console.error('API请求异常:', error);
        reject(error);
      }
    });
  }

  /**
   * 获取设备列表
   * @param pageNum 页码
   * @param pageSize 每页数量
   * @returns Promise<DeviceListResponse> 设备列表
   */
  static async getDeviceList(pageNum: number = 1, pageSize: number = 10): Promise<DeviceListResponse> {
    return new Promise((resolve, reject) => {
      try {
        const httpRequest = http.createHttp();
        
        const url = `${BASE_URL}/xm/device/list?pageNum=${pageNum}&pageSize=${pageSize}`;
        
        const requestOptions: RequestOptions = {
          method: http.RequestMethod.GET,
          header: {
            'Content-Type': 'application/json'
          }
        };
        
        console.info(`请求设备列表: ${url}`);
        
        httpRequest.request(url, requestOptions, (err, response) => {
          httpRequest.destroy();
          
          if (err) {
            console.error('获取设备列表失败:', err);
            reject(err);
            return;
          }
          
          if (response && response.responseCode === 200) {
            try {
              const result = response.result.toString();
              console.info('获取设备列表原始数据:', result);
              const data = JSON.parse(result) as DeviceListResponse;
              console.info('获取设备列表成功:', data);
              resolve(data);
            } catch (parseError) {
              console.error('解析响应数据失败:', parseError);
              reject(parseError);
            }
          } else {
            const errorMessage = `请求失败，状态码: ${response?.responseCode || '未知'}`;
            console.error(errorMessage);
            reject(new Error(errorMessage));
          }
        });
      } catch (error) {
        console.error('API请求异常:', error);
        reject(error);
      }
    });
  }

  /**
   * 获取工厂列表
   * @param pageNum 页码
   * @param pageSize 每页数量
   * @returns Promise<FactoryListResponse> 工厂列表
   */
  static async getFactoryList(pageNum: number = 1, pageSize: number = 10): Promise<FactoryListResponse> {
    return new Promise((resolve, reject) => {
      try {
        const httpRequest = http.createHttp();
        
        const url = `${BASE_URL}/xm/factory/list?pageNum=${pageNum}&pageSize=${pageSize}`;
        
        const requestOptions: RequestOptions = {
          method: http.RequestMethod.GET,
          header: {
            'Content-Type': 'application/json'
          }
        };
        
        console.info(`请求工厂列表: ${url}`);
        
        httpRequest.request(url, requestOptions, (err, response) => {
          httpRequest.destroy();
          
          if (err) {
            console.error('获取工厂列表失败:', err);
            reject(err);
            return;
          }
          
          if (response && response.responseCode === 200) {
            try {
              const result = response.result.toString();
              console.info('获取工厂列表原始数据:', result);
              const data = JSON.parse(result) as FactoryListResponse;
              console.info('获取工厂列表成功:', data);
              resolve(data);
            } catch (parseError) {
              console.error('解析响应数据失败:', parseError);
              reject(parseError);
            }
          } else {
            const errorMessage = `请求失败，状态码: ${response?.responseCode || '未知'}`;
            console.error(errorMessage);
            reject(new Error(errorMessage));
          }
        });
      } catch (error) {
        console.error('API请求异常:', error);
        reject(error);
      }
    });
  }

  /**
   * 获取运输任务列表
   * @param pageNum 页码
   * @param pageSize 每页数量
   * @returns Promise<TransportTaskListResponse> 运输任务列表
   */
  static async getTransportTaskList(pageNum: number = 1, pageSize: number = 10): Promise<TransportTaskListResponse> {
    return new Promise((resolve, reject) => {
      try {
        const httpRequest = http.createHttp();

        // 使用司机专属的运输任务API: /xm/transport/list
        const url = `${BASE_URL}/xm/transport/list?pageNum=${pageNum}&pageSize=${pageSize}`;

        const requestOptions: RequestOptions = {
          method: http.RequestMethod.GET,
          header: {
            'Content-Type': 'application/json'
          }
        };

        console.info(`请求司机运输任务列表: ${url}`);

        httpRequest.request(url, requestOptions, (err, response) => {
          httpRequest.destroy();

          if (err) {
            console.error('获取运输任务列表失败:', err);
            reject(err);
            return;
          }

          if (response && response.responseCode === 200) {
            try {
              const result = response.result.toString();
              console.info('获取运输任务列表原始数据:', result);
              const jsonData: TransportTaskListResponse = JSON.parse(result);
              console.info('JSON解析后的数据:', jsonData);
              console.info('获取运输任务列表成功, 总数:', jsonData.total, '行数:', jsonData.rows?.length);
              resolve(jsonData);
            } catch (parseError) {
              console.error('解析响应数据失败:', parseError);
              reject(parseError);
            }
          } else {
            const errorMessage = `请求失败，状态码: ${response?.responseCode || '未知'}`;
            console.error(errorMessage);
            reject(new Error(errorMessage));
          }
        });
      } catch (error) {
        console.error('API请求异常:', error);
        reject(error);
      }
    });
  }

  /**
   * 接受打包任务
   * @param taskId 任务ID
   * @param userId 用户ID
   * @returns Promise<ApiResponse<object>> 响应结果
   */
  static async acceptPackingTask(taskId: string, userId: string): Promise<ApiResponse<object>> {
    return new Promise((resolve, reject) => {
      try {
        const httpRequest = http.createHttp();
        const url = `${BASE_URL}/xm/packing`;
        
        const headers: RequestHeader = {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${UserManager.getAuthToken()}`
        };
        
        const extraData: AcceptPackingTaskRequest = {
          taskId,
          recordUserId: userId,
          taskStatus: '1' // 1表示进行中
        };
        
        const requestOptions: RequestOptions = {
          method: http.RequestMethod.POST,
          header: headers,
          extraData: extraData
        };
        
        console.info(`接受打包任务: ${url}, taskId=${taskId}, userId=${userId}`);
        
        httpRequest.request(url, requestOptions, (err, response) => {
          httpRequest.destroy();
          
          if (err) {
            console.error('接受打包任务失败:', err);
            reject(err);
            return;
          }
          
          if (response && response.responseCode === 200) {
            try {
              const result = response.result.toString();
              console.info('接受打包任务响应:', result);
              const data = JSON.parse(result) as ApiResponse<object>;
              resolve(data);
            } catch (parseError) {
              console.error('解析响应数据失败:', parseError);
              reject(parseError);
            }
          } else {
            const errorMessage = `请求失败，状态码: ${response?.responseCode || '未知'}`;
            console.error(errorMessage);
            reject(new Error(errorMessage));
          }
        });
      } catch (error) {
        console.error('API请求异常:', error);
        reject(error);
      }
    });
  }

  /**
   * 完成打包任务
   * @param taskId 任务ID
   * @param proofUrl 凭证图片URL
   * @returns Promise<ApiResponse<object>> 响应结果
   */
  static async completePackingTask(taskId: string, proofUrl: string): Promise<ApiResponse<object>> {
    return new Promise((resolve, reject) => {
      try {
        const httpRequest = http.createHttp();
        const url = `${BASE_URL}/xm/packing`;
        
        const headers: RequestHeader = {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${UserManager.getAuthToken()}`
        };
        
        const extraData: CompletePackingTaskRequest = {
          taskId,
          taskStatus: '2', // 2表示已完成
          completeTime: new Date().toISOString().slice(0, 10),
          recordUserId: UserManager.getCurrentUser()?.userId || '',
          remark: '任务已完成，上传了凭证图片'
        };
        
        const requestOptions: RequestOptions = {
          method: http.RequestMethod.PUT,
          header: headers,
          extraData: extraData
        };
        
        console.info(`完成打包任务: ${url}, taskId=${taskId}`);
        
        httpRequest.request(url, requestOptions, (err, response) => {
          httpRequest.destroy();
          
          if (err) {
            console.error('完成打包任务失败:', err);
            reject(err);
            return;
          }
          
          if (response && response.responseCode === 200) {
            try {
              const result = response.result.toString();
              console.info('完成打包任务响应:', result);
              const data = JSON.parse(result) as ApiResponse<object>;
              resolve(data);
            } catch (parseError) {
              console.error('解析响应数据失败:', parseError);
              reject(parseError);
            }
          } else {
            const errorMessage = `请求失败，状态码: ${response?.responseCode || '未知'}`;
            console.error(errorMessage);
            reject(new Error(errorMessage));
          }
        });
      } catch (error) {
        console.error('API请求异常:', error);
        reject(error);
      }
    });
  }

  /**
   * 获取打包任务详情
   * @param detailId 详情ID
   * @returns Promise<PackingTaskItem> 打包任务详情
   */
  static async getPackingTaskDetail(detailId: string): Promise<PackingTaskItem> {
    return new Promise((resolve, reject) => {
      try {
        const httpRequest = http.createHttp();
        const url = `${BASE_URL}/xm/packing/${detailId}`;
        
        const headers: RequestHeader = {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${UserManager.getAuthToken()}`
        };
        
        const requestOptions: RequestOptions = {
          method: http.RequestMethod.GET,
          header: headers
        };
        
        console.info(`获取打包任务详情: ${url}`);
        
        httpRequest.request(url, requestOptions, (err, response) => {
          httpRequest.destroy();
          
          if (err) {
            console.error('获取打包任务详情失败:', err);
            reject(err);
            return;
          }
          
          if (response && response.responseCode === 200) {
            try {
              const result = response.result.toString();
              console.info('获取打包任务详情响应:', result);
              const data = JSON.parse(result) as PackingTaskItem;
              resolve(data);
            } catch (parseError) {
              console.error('解析响应数据失败:', parseError);
              reject(parseError);
            }
          } else {
            const errorMessage = `请求失败，状态码: ${response?.responseCode || '未知'}`;
            console.error(errorMessage);
            reject(new Error(errorMessage));
          }
        });
      } catch (error) {
        console.error('API请求异常:', error);
        reject(error);
      }
    });
  }

  /**
   * 删除打包任务
   * @param detailIds 详情ID列表
   * @returns Promise<ApiResponse<object>> 响应结果
   */
  static async deletePackingTask(detailIds: string[]): Promise<ApiResponse<object>> {
    return new Promise((resolve, reject) => {
      try {
        const httpRequest = http.createHttp();
        const url = `${BASE_URL}/xm/packing/detailIds`;
        
        const headers: RequestHeader = {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${UserManager.getAuthToken()}`
        };
        
        const extraData: DeletePackingTaskRequest = {
          detailIds
        };
        
        const requestOptions: RequestOptions = {
          method: http.RequestMethod.DELETE,
          header: headers,
          extraData: extraData
        };
        
        console.info(`删除打包任务: ${url}, detailIds=${detailIds}`);
        
        httpRequest.request(url, requestOptions, (err, response) => {
          httpRequest.destroy();
          
          if (err) {
            console.error('删除打包任务失败:', err);
            reject(err);
            return;
          }
          
          if (response && response.responseCode === 200) {
            try {
              const result = response.result.toString();
              console.info('删除打包任务响应:', result);
              const data = JSON.parse(result) as ApiResponse<object>;
              resolve(data);
            } catch (parseError) {
              console.error('解析响应数据失败:', parseError);
              reject(parseError);
            }
          } else {
            const errorMessage = `请求失败，状态码: ${response?.responseCode || '未知'}`;
            console.error(errorMessage);
            reject(new Error(errorMessage));
          }
        });
      } catch (error) {
        console.error('API请求异常:', error);
        reject(error);
      }
    });
  }

  /**
   * 完成运输任务
   * @param taskId 任务ID
   * @param proofUrl 凭证URL
   * @returns Promise<ApiResponse<object>> 响应结果
   */
  static async completeTransportTask(taskId: string, proofUrl: string): Promise<ApiResponse<object>> {
    return new Promise((resolve, reject) => {
      try {
        const httpRequest = http.createHttp();
        
        const url = `${BASE_URL}/xm/factory`;
        
        const extraData: UpdateTransportTaskRequest = {
          taskId: taskId,
          planId: null,
          startTime: null,
          endTime: null,
          transportRoute: null,
          carLicense: null,
          driverId: null,
          salaryStandard: null,
          laborFee: null,
          taskStatus: "已完成",
          reportUserId: null,
          reportTime: new Date().toISOString().slice(0, 19).replace('T', ' '),
          remark: null
        };
        
        const requestOptions: RequestOptions = {
          method: http.RequestMethod.PUT,
          header: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${UserManager.getAuthToken()}`
          },
          extraData: extraData
        };
        
        console.info(`完成运输任务: ${url}, taskId: ${taskId}`);
        
        httpRequest.request(url, requestOptions, (err, response) => {
          httpRequest.destroy();
          
          if (err) {
            console.error('完成运输任务失败:', err);
            reject(err);
            return;
          }
          
          if (response && response.responseCode === 200) {
            try {
              const result = response.result.toString();
              const jsonData: ApiResponse<object> = JSON.parse(result) as ApiResponse<object>;
              console.info('完成运输任务成功:', jsonData);
              resolve(jsonData);
            } catch (parseError) {
              console.error('解析响应数据失败:', parseError);
              reject(parseError);
            }
          } else {
            const errorMessage = `请求失败，状态码: ${response?.responseCode || '未知'}`;
            console.error(errorMessage);
            reject(new Error(errorMessage));
          }
        });
      } catch (error) {
        console.error('API请求异常:', error);
        reject(error);
      }
    });
  }

  /**
   * 扫码交接写入（联动箱单）
   */
  static async handoverScanByBoxCode(data: BoxHandoverScanRequest): Promise<ApiResponse<object>> {
    return new Promise<ApiResponse<object>>((resolve, reject) => {
      try {
        const httpRequest = http.createHttp();
        const url = `${BASE_URL}/xm/handover/scan/handover`;
        const requestOptions: RequestOptions = {
          method: http.RequestMethod.POST,
          header: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${UserManager.getAuthToken()}`
          },
          extraData: JSON.stringify(data)
        };

        httpRequest.request(url, requestOptions, (err, response) => {
          httpRequest.destroy();
          if (err) {
            reject(err);
            return;
          }
          if (response && response.responseCode === 200) {
            try {
              const jsonData: ApiResponse<object> = JSON.parse(response.result.toString()) as ApiResponse<object>;
              resolve(jsonData);
            } catch (parseError) {
              reject(parseError);
            }
          } else {
            reject(new Error(`请求失败，状态码: ${response?.responseCode || '未知'}`));
          }
        });
      } catch (error) {
        reject(error);
      }
    });
  }

  /**
   * 司机扫码交接
   * @param boxId 箱单ID
   * @param transportTaskId 运输任务ID
   * @returns Promise<HandoverResponse> 交接结果
   */
  static async driverHandoverScan(boxId: string, transportTaskId: string): Promise<HandoverResponse> {
    return new Promise<HandoverResponse>((resolve, reject) => {
      try {
        const httpRequest = http.createHttp();
        const url = `${BASE_URL}/xm/handover/scan/handover`;

        const requestOptions: RequestOptions = {
          method: http.RequestMethod.POST,
          header: {
            'Content-Type': 'application/json'
          },
          extraData: JSON.stringify({
            boxId: boxId,
            transportTaskId: transportTaskId
          })
        };

        console.info(`司机扫码交接: ${url}`);

        httpRequest.request(url, requestOptions, (err, response) => {
          httpRequest.destroy();

          if (err) {
            console.error('扫码交接失败:', err);
            reject(err);
            return;
          }

          if (response && response.responseCode === 200) {
            try {
              const result = response.result.toString();
              console.info('扫码交接成功:', result);
              resolve(JSON.parse(result));
            } catch (parseError) {
              console.error('解析响应数据失败:', parseError);
              reject(parseError);
            }
          } else {
            const errorMessage = `请求失败，状态码: ${response?.responseCode || '未知'}`;
            console.error(errorMessage);
            reject(new Error(errorMessage));
          }
        });
      } catch (error) {
        console.error('API请求异常:', error);
        reject(error);
      }
    });
  }

  /**
   * 获取运输节点时间轴
   * @param transportTaskId 运输任务ID
   * @returns Promise<TransportNodesResponse> 节点列表
   */
  static async getTransportNodes(transportTaskId: string): Promise<TransportNodesResponse> {
    return new Promise<TransportNodesResponse>((resolve, reject) => {
      try {
        const httpRequest = http.createHttp();
        const url = `${BASE_URL}/xm/transport/node/list?transportTaskId=${transportTaskId}`;

        const requestOptions: RequestOptions = {
          method: http.RequestMethod.GET,
          header: {
            'Content-Type': 'application/json'
          }
        };

        console.info(`获取运输节点: ${url}`);

        httpRequest.request(url, requestOptions, (err, response) => {
          httpRequest.destroy();

          if (err) {
            console.error('获取运输节点失败:', err);
            reject(err);
            return;
          }

          if (response && response.responseCode === 200) {
            try {
              const result = response.result.toString();
              console.info('获取运输节点成功:', result);
              resolve(JSON.parse(result));
            } catch (parseError) {
              console.error('解析响应数据失败:', parseError);
              reject(parseError);
            }
          } else {
            const errorMessage = `请求失败，状态码: ${response?.responseCode || '未知'}`;
            console.error(errorMessage);
            reject(new Error(errorMessage));
          }
        });
      } catch (error) {
        console.error('API请求异常:', error);
        reject(error);
      }
    });
  }

  /**
   * 获取回单POD信息
   * @param transportTaskId 运输任务ID
   * @returns Promise<TransportPODResponse> 回单信息
   */
  static async getTransportPOD(transportTaskId: string): Promise<TransportPODResponse> {
    return new Promise<TransportPODResponse>((resolve, reject) => {
      try {
        const httpRequest = http.createHttp();
        const url = `${BASE_URL}/xm/transport/pod/byTask/${transportTaskId}`;

        const requestOptions: RequestOptions = {
          method: http.RequestMethod.GET,
          header: {
            'Content-Type': 'application/json'
          }
        };

        console.info(`获取回单POD: ${url}`);

        httpRequest.request(url, requestOptions, (err, response) => {
          httpRequest.destroy();

          if (err) {
            console.error('获取回单POD失败:', err);
            reject(err);
            return;
          }

          if (response && response.responseCode === 200) {
            try {
              const result = response.result.toString();
              console.info('获取回单POD成功:', result);
              resolve(JSON.parse(result));
            } catch (parseError) {
              console.error('解析响应数据失败:', parseError);
              reject(parseError);
            }
          } else {
            const errorMessage = `请求失败，状态码: ${response?.responseCode || '未知'}`;
            console.error(errorMessage);
            reject(new Error(errorMessage));
          }
        });
      } catch (error) {
        console.error('API请求异常:', error);
        reject(error);
      }
    });
  }

  /**
   * 获取运输闭环聚合信息
   * @param transportTaskId 运输任务ID
   * @returns Promise<TransportChainResponse> 链路信息
   */
  static async getTransportChain(transportTaskId: string): Promise<TransportChainResponse> {
    return new Promise<TransportChainResponse>((resolve, reject) => {
      try {
        const httpRequest = http.createHttp();
        const url = `${BASE_URL}/xm/transport/chain/${transportTaskId}`;

        const requestOptions: RequestOptions = {
          method: http.RequestMethod.GET,
          header: {
            'Content-Type': 'application/json'
          }
        };

        console.info(`获取运输闭环: ${url}`);

        httpRequest.request(url, requestOptions, (err, response) => {
          httpRequest.destroy();

          if (err) {
            console.error('获取运输闭环失败:', err);
            reject(err);
            return;
          }

          if (response && response.responseCode === 200) {
            try {
              const result = response.result.toString();
              console.info('获取运输闭环成功:', result);
              resolve(JSON.parse(result));
            } catch (parseError) {
              console.error('解析响应数据失败:', parseError);
              reject(parseError);
            }
          } else {
            const errorMessage = `请求失败，状态码: ${response?.responseCode || '未知'}`;
            console.error(errorMessage);
            reject(new Error(errorMessage));
          }
        });
      } catch (error) {
        console.error('API请求异常:', error);
        reject(error);
      }
    });
  }

  /**
   * 接收运输任务
   * @param transportTaskId 运输任务ID
   * @param userId 用户ID
   * @returns Promise<ApiResponse<object>> 接收结果
   */
  static async acceptTransportTask(transportTaskId: string, userId: string): Promise<ApiResponse<object>> {
    return new Promise<ApiResponse<object>>((resolve, reject) => {
      try {
        const httpRequest = http.createHttp();
        // 使用PUT方法修改运输任务
        const url = `${BASE_URL}/xm/factory`;

        const extraData: UpdateTransportTaskRequest = {
          taskId: transportTaskId,
          planId: null,
          startTime: null,
          endTime: null,
          transportRoute: null,
          carLicense: null,
          driverId: userId,
          salaryStandard: null,
          laborFee: null,
          taskStatus: "进行中",
          reportUserId: null,
          reportTime: new Date().toISOString().slice(0, 19).replace('T', ' '),
          remark: null
        };

        const requestOptions: RequestOptions = {
          method: http.RequestMethod.PUT,
          header: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${UserManager.getAuthToken()}`
          },
          extraData: extraData
        };

        console.info(`接收运输任务: ${url}, taskId: ${transportTaskId}, userId: ${userId}`);

        httpRequest.request(url, requestOptions, (err, response) => {
          httpRequest.destroy();

          if (err) {
            console.error('接收运输任务失败:', err);
            reject(err);
            return;
          }

          if (response && response.responseCode === 200) {
            try {
              const resultStr = response.result.toString();
              console.info('接收运输任务成功:', resultStr);
              const jsonData: ApiResponse<object> = JSON.parse(resultStr) as ApiResponse<object>;
              resolve(jsonData);
            } catch (parseError) {
              console.error('解析响应数据失败:', parseError);
              reject(parseError);
            }
          } else {
            const errorMessage = `请求失败，状态码: ${response?.responseCode || '未知'}`;
            console.error(errorMessage);
            reject(new Error(errorMessage));
          }
        });
      } catch (error) {
        console.error('API请求异常:', error);
        reject(error);
      }
    });
  }



  /**
   * 上传回单
   * @param transportTaskId 运输任务ID
   * @param podData 回单数据
   * @returns Promise<ApiResponse<object>> 上传结果
   */
  static async uploadTransportPOD(transportTaskId: string, podData: PODData): Promise<ApiResponse<object>> {
    return new Promise<ApiResponse<object>>((resolve, reject) => {
      try {
        const httpRequest = http.createHttp();
        const url = `${BASE_URL}/xm/transport/pod`;

        const requestOptions: RequestOptions = {
          method: http.RequestMethod.POST,
          header: {
            'Content-Type': 'application/json'
          },
          extraData: JSON.stringify({
            transportTaskId: transportTaskId,
            signerName: podData.signerName,
            signerPhone: podData.signerPhone,
            remark: podData.remark,
            signImages: podData.signImages,
            status: podData.status
          })
        };

        console.info(`上传回单: ${url}`, podData);

        httpRequest.request(url, requestOptions, (err, response) => {
          httpRequest.destroy();

          if (err) {
            console.error('上传回单失败:', err);
            reject(err);
            return;
          }

          if (response && response.responseCode === 200) {
            try {
              const resultStr = response.result.toString();
              console.info('上传回单成功:', resultStr);
              const jsonData: ApiResponse<object> = JSON.parse(resultStr) as ApiResponse<object>;
              resolve(jsonData);
            } catch (parseError) {
              console.error('解析响应数据失败:', parseError);
              reject(parseError);
            }
          } else {
            const errorMessage = `请求失败，状态码: ${response?.responseCode || '未知'}`;
            console.error(errorMessage);
            reject(new Error(errorMessage));
          }
        });
      } catch (error) {
        console.error('API请求异常:', error);
        reject(error);
      }
    });
  }

  /**
   * 考勤打卡
   * @param punchData 打卡数据
   * @param token 认证token
   * @returns Promise<AttendancePunchResponse> 打卡结果
   */
  static async attendancePunch(punchData: AttendancePunchRequest, token: string): Promise<AttendancePunchResponse> {
    return new Promise<AttendancePunchResponse>((resolve, reject) => {
      try {
        const httpRequest = http.createHttp();
        const url = `${BASE_URL}/xm/attendance/punch`;

        const requestOptions: RequestOptions = {
          method: http.RequestMethod.POST,
          header: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          extraData: JSON.stringify(punchData)
        };

        console.info(`考勤打卡: ${url}, 类型: ${punchData.punchType}`);

        httpRequest.request(url, requestOptions, (err, response) => {
          httpRequest.destroy();

          if (err) {
            console.error('考勤打卡失败:', err);
            reject(err);
            return;
          }

          if (response && response.responseCode === 200) {
            try {
              const result = response.result.toString();
              console.info('考勤打卡成功:', result);
              resolve(JSON.parse(result));
            } catch (parseError) {
              console.error('解析响应数据失败:', parseError);
              reject(parseError);
            }
          } else {
            const errorMessage = `请求失败，状态码: ${response?.responseCode || '未知'}`;
            console.error(errorMessage);
            reject(new Error(errorMessage));
          }
        });
      } catch (error) {
        console.error('API请求异常:', error);
        reject(error);
      }
    });
  }

  /**
   * 获取考勤月统计
   * @param month 月份 (YYYY-MM格式)
   * @returns Promise<AttendanceStatResponse> 月统计
   */
  static async getAttendanceMonthStat(month: string): Promise<AttendanceStatResponse> {
    return new Promise<AttendanceStatResponse>((resolve, reject) => {
      try {
        const httpRequest = http.createHttp();
        const url = `${BASE_URL}/xm/attendance/my/stat?month=${month}`;

        // 获取用户token
        const token = UserManager.getAuthToken();

        const requestOptions: RequestOptions = {
          method: http.RequestMethod.GET,
          header: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          }
        };

        console.info(`获取考勤月统计: ${url}`);

        httpRequest.request(url, requestOptions, (err, response) => {
          httpRequest.destroy();

          if (err) {
            console.error('获取考勤月统计失败:', err);
            reject(err);
            return;
          }

          if (response && response.responseCode === 200) {
            try {
              const result = response.result.toString();
              console.info('获取考勤月统计成功:', result);
              resolve(JSON.parse(result));
            } catch (parseError) {
              console.error('解析响应数据失败:', parseError);
              reject(parseError);
            }
          } else {
            const errorMessage = `请求失败，状态码: ${response?.responseCode || '未知'}`;
            console.error(errorMessage);
            reject(new Error(errorMessage));
          }
        });
      } catch (error) {
        console.error('API请求异常:', error);
        reject(error);
      }
    });
  }

  /**
   * 通用GET请求方法
   * @param endpoint API端点
   * @param params 查询参数
   * @returns Promise<T> 响应数据
   */
  static async get<T>(endpoint: string, params?: Record<string, string | number | boolean>): Promise<T> {
    return new Promise((resolve, reject) => {
      try {
        // 构建带参数的URL
        let url = `${BASE_URL}${endpoint}`;
        if (params) {
          const queryParams: string[] = [];
          const keys = Object.keys(params);
          for (let i = 0; i < keys.length; i++) {
            const key = keys[i];
            const value = params[key];
            queryParams.push(`${encodeURIComponent(key)}=${encodeURIComponent(String(value))}`);
          }
          url += `?${queryParams.join('&')}`;
        }
        
        // 创建HTTP请求对象
        const httpRequest = http.createHttp();
        
        // 设置请求选项
        const requestOptions: RequestOptions = {
          method: http.RequestMethod.GET,
          header: {
            'Content-Type': 'application/json'
          }
        };
        
        console.info(`发送GET请求: ${url}`);
        
        // 发送请求
        httpRequest.request(url, requestOptions, (err, response) => {
          // 关闭请求
          httpRequest.destroy();
          
          if (err) {
            console.error('GET请求失败:', err);
            reject(err);
            return;
          }
          
          if (response && response.responseCode === 200) {
            try {
              const data = JSON.parse(response.result.toString()) as T;
              resolve(data);
            } catch (parseError) {
              console.error('解析响应数据失败:', parseError);
              reject(parseError);
            }
          } else {
            const errorMessage = `请求失败，状态码: ${response?.responseCode || '未知'}`;
            console.error(errorMessage);
            reject(new Error(errorMessage));
          }
        });
      } catch (error) {
        console.error('API请求异常:', error);
        reject(error);
      }
    });
  }
  
  /**
   * 通用POST请求方法
   * @param endpoint API端点
   * @param data 请求数据
   * @returns Promise<T> 响应数据
   */
  static async post<T>(endpoint: string, data?: Record<string, string | number | boolean | object>): Promise<T> {
    return new Promise((resolve, reject) => {
      try {
        // 构建URL
        const url = `${BASE_URL}${endpoint}`;
        
        // 创建HTTP请求对象
        const httpRequest = http.createHttp();
        
        // 设置请求选项
        const requestOptions: RequestOptions = {
          method: http.RequestMethod.POST,
          header: {
            'Content-Type': 'application/json'
          },
          extraData: data
        };
        
        console.info(`发送POST请求: ${url}`);
        
        // 发送请求
        httpRequest.request(url, requestOptions, (err, response) => {
          // 关闭请求
          httpRequest.destroy();
          
          if (err) {
            console.error('POST请求失败:', err);
            reject(err);
            return;
          }
          
          if (response && response.responseCode === 200) {
            try {
              const result = response.result.toString();
              const responseData = JSON.parse(result) as T;
              resolve(responseData);
            } catch (parseError) {
              console.error('解析响应数据失败:', parseError);
              reject(parseError);
            }
          } else {
            const errorMessage = `请求失败，状态码: ${response?.responseCode || '未知'}`;
            console.error(errorMessage);
            reject(new Error(errorMessage));
          }
        });
      } catch (error) {
        console.error('API请求异常:', error);
        reject(error);
      }
    });
  }

  /**
   * 获取耗材使用列表
   * @param pageNum 页码
   * @param pageSize 每页数量
   * @returns Promise<UsageListResponse> 耗材使用列表
   */
  static async getUsageList(pageNum: number = 1, pageSize: number = 10): Promise<UsageListResponse> {
    return new Promise((resolve, reject) => {
      try {
        const httpRequest = http.createHttp();

        const url = `${BASE_URL}/xm/usage/list?pageNum=${pageNum}&pageSize=${pageSize}`;

        const requestOptions: RequestOptions = {
          method: http.RequestMethod.GET,
          header: {
            'Content-Type': 'application/json'
          }
        };

        console.info(`请求耗材使用列表: ${url}`);

        httpRequest.request(url, requestOptions, (err, response) => {
          httpRequest.destroy();

          if (err) {
            console.error('获取耗材使用列表失败:', err);
            reject(err);
            return;
          }

          if (response && response.responseCode === 200) {
            try {
              const result = response.result.toString();
              console.info('获取耗材使用列表原始数据:', result);
              const jsonData: UsageListResponse = JSON.parse(result);
              console.info('JSON解析后的数据:', jsonData);
              console.info('获取耗材使用列表成功, 总数:', jsonData.total, '行数:', jsonData.rows?.length);
              resolve(jsonData);
            } catch (parseError) {
              console.error('解析响应数据失败:', parseError);
              reject(parseError);
            }
          } else {
            const errorMessage = `请求失败，状态码: ${response?.responseCode || '未知'}`;
            console.error(errorMessage);
            reject(new Error(errorMessage));
          }
        });
      } catch (error) {
        console.error('API请求异常:', error);
        reject(error);
      }
    });
  }

  /**
   * 用户登录
   * @param username 用户名
   * @param password 密码
   * @returns Promise<LoginResponse> 登录响应
   */
  static async login(username: string, password: string): Promise<LoginResponse> {
    return new Promise((resolve, reject) => {
      try {
        const httpRequest = http.createHttp();

        const url = `${BASE_URL}/xm/user/login`;

        const loginData: LoginExtraData = {
          account: username,
          password: password
        };

        const requestOptions: RequestOptions = {
          method: http.RequestMethod.POST,
          header: {
            'Content-Type': 'application/json'
          },
          extraData: JSON.stringify(loginData)
        };

        console.info(`发送登录请求: ${url}`);
        console.info('登录请求数据:', JSON.stringify(loginData));

        httpRequest.request(url, requestOptions, (err, response) => {
          httpRequest.destroy();

          if (err) {
            console.error('登录请求失败:', JSON.stringify(err));
            console.error('错误详情:', err);
            reject(err);
            return;
          }

          console.info('登录HTTP响应状态码:', response?.responseCode);
          console.info('登录HTTP响应头:', JSON.stringify(response?.header));

          if (response && response.responseCode === 200) {
            try {
              const result = response.result.toString();
              console.info('登录响应原始数据:', result);
              const jsonData: LoginResponse = JSON.parse(result);
              console.info('登录响应解析后:', JSON.stringify(jsonData));

              if (jsonData.code === 200) {
                console.info('登录成功, userId:', jsonData.userId);
                console.info('登录成功, userName:', jsonData.userName);
                console.info('登录成功, nickName:', jsonData.nickName);
                console.info('登录成功, realName:', jsonData.realName);
                console.info('登录成功, role:', jsonData.role);
                console.info('登录成功, token:', jsonData.token?.substring(0, 20) + '...');
                resolve(jsonData);
              } else {
                console.error('登录失败，服务器返回:', jsonData.msg, 'code:', jsonData.code);
                reject(new Error(jsonData.msg || '登录失败'));
              }
            } catch (parseError) {
              console.error('解析登录响应失败:', parseError);
              console.error('解析失败的原始数据:', response.result);
              reject(parseError);
            }
          } else {
            const errorMessage = `登录请求失败，状态码: ${response?.responseCode || '未知'}`;
            console.error(errorMessage);
            console.error('错误响应:', response?.result);
            reject(new Error(errorMessage));
          }
        });
      } catch (error) {
        console.error('登录API请求异常:', error);
        console.error('异常详情:', JSON.stringify(error));
        reject(error);
      }
    });
  }

  // ==================== 用户相关API方法 ====================

  /**
   * 获取用户详情
   * @param userId 用户ID
   * @param token 认证token
   * @returns Promise<UserDetailResponse> 用户详情
   */
  static async getUserDetail(userId: string, token: string): Promise<UserDetailResponse> {
    return new Promise((resolve, reject) => {
      try {
        const httpRequest = http.createHttp();
        const url = `${BASE_URL}/xm/user/detail/${userId}`;

        const requestOptions: RequestOptions = {
          method: http.RequestMethod.GET,
          header: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          }
        };

        console.info(`请求用户详情: ${url}`);

        httpRequest.request(url, requestOptions, (err, response) => {
          httpRequest.destroy();

          if (err) {
            console.error('获取用户详情失败:', err);
            reject(err);
            return;
          }

          if (response && response.responseCode === 200) {
            try {
              const result = response.result.toString();
              console.info('获取用户详情原始数据:', result);
              const jsonData: UserDetailResponse = JSON.parse(result);
              console.info('获取用户详情成功, 角色:', jsonData.data?.role);
              resolve(jsonData);
            } catch (parseError) {
              console.error('解析响应数据失败:', parseError);
              reject(parseError);
            }
          } else {
            const errorMessage = `请求失败，状态码: ${response?.responseCode || '未知'}`;
            console.error(errorMessage);
            reject(new Error(errorMessage));
          }
        });
      } catch (error) {
        console.error('API请求异常:', error);
        reject(error);
      }
    });
  }

  // ==================== 分果相关API方法 ====================

  /**
   * 获取分果任务列表
   * @param pageNum 页码
   * @param pageSize 每页数量
   * @returns Promise<SortingTaskListResponse> 分果任务列表
   */
  static async getSortingTaskList(pageNum: number = 1, pageSize: number = 20): Promise<SortingTaskListResponse> {
    return new Promise((resolve, reject) => {
      try {
        const httpRequest = http.createHttp();
        const url = `${BASE_URL}/xm/sorting/task/list?pageNum=${pageNum}&pageSize=${pageSize}`;

        const requestOptions: RequestOptions = {
          method: http.RequestMethod.GET,
          header: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${UserManager.getAuthToken()}`
          }
        };

        console.info(`请求分果任务列表: ${url}`);

        httpRequest.request(url, requestOptions, (err, response) => {
          httpRequest.destroy();

          if (err) {
            console.error('获取分果任务列表失败:', err);
            reject(err);
            return;
          }

          if (response && response.responseCode === 200) {
            try {
              const result = response.result.toString();
              console.info('获取分果任务列表原始数据:', result);
              const jsonData: SortingTaskListResponse = JSON.parse(result);
              console.info('获取分果任务列表成功, 总数:', jsonData.total);
              resolve(jsonData);
            } catch (parseError) {
              console.error('解析响应数据失败:', parseError);
              reject(parseError);
            }
          } else {
            const errorMessage = `请求失败，状态码: ${response?.responseCode || '未知'}`;
            console.error(errorMessage);
            reject(new Error(errorMessage));
          }
        });
      } catch (error) {
        console.error('API请求异常:', error);
        reject(error);
      }
    });
  }

  /**
   * 获取分果Full聚合数据
   * @param taskId 任务ID
   * @returns Promise<SortingFullData> 分果Full聚合数据
   */
  static async getSortingFullData(taskId: string): Promise<SortingFullData> {
    return new Promise((resolve, reject) => {
      try {
        const httpRequest = http.createHttp();
        const url = `${BASE_URL}/xm/sorting/full/${taskId}`;

        const requestOptions: RequestOptions = {
          method: http.RequestMethod.GET,
          header: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${UserManager.getAuthToken()}`
          }
        };

        console.info(`请求分果Full数据: ${url}`);

        httpRequest.request(url, requestOptions, (err, response) => {
          httpRequest.destroy();

          if (err) {
            console.error('获取分果Full数据失败:', err);
            reject(err);
            return;
          }

          if (response && response.responseCode === 200) {
            try {
              const result = response.result.toString();
              console.info('获取分果Full数据原始数据:', result);
              const jsonData: SortingFullData = JSON.parse(result);
              console.info('获取分果Full数据成功');
              resolve(jsonData);
            } catch (parseError) {
              console.error('解析响应数据失败:', parseError);
              reject(parseError);
            }
          } else {
            const errorMessage = `请求失败，状态码: ${response?.responseCode || '未知'}`;
            console.error(errorMessage);
            reject(new Error(errorMessage));
          }
        });
      } catch (error) {
        console.error('API请求异常:', error);
        reject(error);
      }
    });
  }

  /**
   * 上报分果结果
   * @param result 分果结果数据
   * @returns Promise<ApiResponse<object>> 上报结果
   */
  static async submitSortingResult(result: Partial<SortingResult>): Promise<ApiResponse<object>> {
    return new Promise<ApiResponse<object>>((resolve, reject) => {
      try {
        const httpRequest = http.createHttp();
        const url = `${BASE_URL}/xm/sorting/result`;

        // 构建包含简短resultId字段的对象
        const timestamp = Date.now().toString();
        const randomStr = Math.random().toString(36).substring(2, 8);
        const shortResultId = `SR${timestamp.substring(8)}${randomStr}`;

        const resultWithShortId: Partial<SortingResult> = {
          resultId: shortResultId,
          taskId: result.taskId,
          gradeId: result.gradeId,
          gradeName: result.gradeName,
          quantity: result.quantity,
          weight: result.weight,
          badWeight: result.badWeight,
          recordUserId: result.recordUserId,
          recordTime: result.recordTime,
          remark: result.remark
        };

        const requestOptions: RequestOptions = {
          method: http.RequestMethod.POST,
          header: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${UserManager.getAuthToken()}`
          },
          extraData: JSON.stringify(resultWithShortId)
        };

        console.info(`上报分果结果: ${url}`, resultWithShortId);

        httpRequest.request(url, requestOptions, (err, response) => {
          httpRequest.destroy();

          if (err) {
            console.error('上报分果结果失败:', err);
            reject(err);
            return;
          }

          if (response && response.responseCode === 200) {
            try {
              const resultStr = response.result.toString();
              console.info('上报分果结果成功:', resultStr);
              const jsonData: ApiResponse<object> = JSON.parse(resultStr) as ApiResponse<object>;
              resolve(jsonData);
            } catch (parseError) {
              console.error('解析响应数据失败:', parseError);
              reject(parseError);
            }
          } else {
            const errorMessage = `请求失败，状态码: ${response?.responseCode || '未知'}`;
            console.error(errorMessage);
            reject(new Error(errorMessage));
          }
        });
      } catch (error) {
        console.error('API请求异常:', error);
        reject(error);
      }
    });
  }

  /**
   * 提交质检复核
   * @param review 质检复核数据
   * @returns Promise<ApiResponse<object>> 提交结果
   */
  static async submitSortingReview(review: Partial<SortingReview>): Promise<ApiResponse<object>> {
    return new Promise<ApiResponse<object>>((resolve, reject) => {
      try {
        const httpRequest = http.createHttp();
        const url = `${BASE_URL}/xm/sorting/review`;

        const requestOptions: RequestOptions = {
          method: http.RequestMethod.POST,
          header: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${UserManager.getAuthToken()}`
          },
          extraData: JSON.stringify(review)
        };

        console.info(`提交质检复核: ${url}`, review);

        httpRequest.request(url, requestOptions, (err, response) => {
          httpRequest.destroy();

          if (err) {
            console.error('提交质检复核失败:', err);
            reject(err);
            return;
          }

          if (response && response.responseCode === 200) {
            try {
              const resultStr = response.result.toString();
              console.info('提交质检复核成功:', resultStr);
              const jsonData: ApiResponse<object> = JSON.parse(resultStr) as ApiResponse<object>;
              resolve(jsonData);
            } catch (parseError) {
              console.error('解析响应数据失败:', parseError);
              reject(parseError);
            }
          } else {
            const errorMessage = `请求失败，状态码: ${response?.responseCode || '未知'}`;
            console.error(errorMessage);
            reject(new Error(errorMessage));
          }
        });
      } catch (error) {
        console.error('API请求异常:', error);
        reject(error);
      }
    });
  }

  /**
   * 上报损耗记录
   * @param loss 损耗记录数据
   * @returns Promise<ApiResponse<object>> 上报结果
   */
  static async submitLossRecord(loss: Partial<LossRecord>): Promise<ApiResponse<object>> {
    return new Promise<ApiResponse<object>>((resolve, reject) => {
      try {
        const httpRequest = http.createHttp();
        const url = `${BASE_URL}/xm/loss_record`;

        const requestOptions: RequestOptions = {
          method: http.RequestMethod.POST,
          header: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${UserManager.getAuthToken()}`
          },
          extraData: JSON.stringify(loss)
        };

        console.info(`上报损耗记录: ${url}`, loss);

        httpRequest.request(url, requestOptions, (err, response) => {
          httpRequest.destroy();

          if (err) {
            console.error('上报损耗记录失败:', err);
            reject(err);
            return;
          }

          if (response && response.responseCode === 200) {
            try {
              const resultStr = response.result.toString();
              console.info('上报损耗记录成功:', resultStr);
              const jsonData: ApiResponse<object> = JSON.parse(resultStr) as ApiResponse<object>;
              resolve(jsonData);
            } catch (parseError) {
              console.error('解析响应数据失败:', parseError);
              reject(parseError);
            }
          } else {
            const errorMessage = `请求失败，状态码: ${response?.responseCode || '未知'}`;
            console.error(errorMessage);
            reject(new Error(errorMessage));
          }
        });
      } catch (error) {
        console.error('API请求异常:', error);
        reject(error);
      }
    });
  }

  /**
   * 获取粗分汇总与坏果率
   * @param taskId 任务ID
   * @returns Promise<RoughSummary> 粗分汇总数据
   */
  static async getRoughSummary(taskId: string): Promise<RoughSummary> {
    return new Promise((resolve, reject) => {
      try {
        const httpRequest = http.createHttp();
        const url = `${BASE_URL}/xm/rough/summary/${taskId}`;

        const requestOptions: RequestOptions = {
          method: http.RequestMethod.GET,
          header: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${UserManager.getAuthToken()}`
          }
        };

        console.info(`请求粗分汇总: ${url}`);

        httpRequest.request(url, requestOptions, (err, response) => {
          httpRequest.destroy();

          if (err) {
            console.error('获取粗分汇总失败:', err);
            reject(err);
            return;
          }

          if (response && response.responseCode === 200) {
            try {
              const result = response.result.toString();
              console.info('获取粗分汇总原始数据:', result);
              const jsonData: RoughSummary = JSON.parse(result);
              console.info('获取粗分汇总成功');
              resolve(jsonData);
            } catch (parseError) {
              console.error('解析响应数据失败:', parseError);
              reject(parseError);
            }
          } else {
            const errorMessage = `请求失败，状态码: ${response?.responseCode || '未知'}`;
            console.error(errorMessage);
            reject(new Error(errorMessage));
          }
        });
      } catch (error) {
        console.error('API请求异常:', error);
        reject(error);
      }
    });
  }

  /**
   * 接收分果任务（任务分配）
   * @param taskId 任务ID
   * @param assignUserId 负责人ID
   * @returns Promise<ApiResponse<object>> 分配结果
   */
  static async assignSortingTask(taskId: string, assignUserId: string): Promise<ApiResponse<object>> {
    return new Promise<ApiResponse<object>>((resolve, reject) => {
      try {
        const httpRequest = http.createHttp();
        // 使用通用的任务更新接口，与completeSortingTask相同
        const url = `${BASE_URL}/xm/sorting/task`;

        // 格式化日期为后端期望的格式：yyyy-MM-dd HH:mm:ss
        const now = new Date();
        const year = now.getFullYear();
        const month = String(now.getMonth() + 1).padStart(2, '0');
        const day = String(now.getDate()).padStart(2, '0');
        const hours = String(now.getHours()).padStart(2, '0');
        const minutes = String(now.getMinutes()).padStart(2, '0');
        const seconds = String(now.getSeconds()).padStart(2, '0');
        const formattedStartTime = `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;

        const requestOptions: RequestOptions = {
          method: http.RequestMethod.PUT,
          header: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${UserManager.getAuthToken()}`
          },
          extraData: JSON.stringify({
            taskId: taskId,
            sortStatus: '进行中',
            taskStatus: '进行中',
            assignUserId: assignUserId,
            startTime: formattedStartTime
          })
        };

        console.info(`接收分果任务: ${url}`, { taskId, assignUserId, sortStatus: '进行中', startTime: formattedStartTime });

        httpRequest.request(url, requestOptions, (err, response) => {
          httpRequest.destroy();

          if (err) {
            console.error('接收分果任务失败:', err);
            reject(err);
            return;
          }

          if (response && response.responseCode === 200) {
            try {
              const resultStr = response.result.toString();
              console.info('接收分果任务成功:', resultStr);
              const jsonData: ApiResponse<object> = JSON.parse(resultStr) as ApiResponse<object>;
              resolve(jsonData);
            } catch (parseError) {
              console.error('解析响应数据失败:', parseError);
              reject(parseError);
            }
          } else {
            const errorMessage = `请求失败，状态码: ${response?.responseCode || '未知'}`;
            console.error(errorMessage);
            reject(new Error(errorMessage));
          }
        });
      } catch (error) {
        console.error('API请求异常:', error);
        reject(error);
      }
    });
  }

  /**
   * 完成分果任务
   * 使用PUT /xm/sorting/task 接口更新任务状态为已完成
   * @param taskId 任务ID
   * @param userId 用户ID
   * @returns Promise<ApiResponse<object>> 完成结果
   */
  static async completeSortingTask(taskId: string, userId: string): Promise<ApiResponse<object>> {
    return new Promise<ApiResponse<object>>((resolve, reject) => {
      try {
        const httpRequest = http.createHttp();
        // 使用通用的任务更新接口
        const url = `${BASE_URL}/xm/sorting/task`;

        // 格式化日期为后端期望的格式：yyyy-MM-dd HH:mm:ss
        const now = new Date();
        const year = now.getFullYear();
        const month = String(now.getMonth() + 1).padStart(2, '0');
        const day = String(now.getDate()).padStart(2, '0');
        const hours = String(now.getHours()).padStart(2, '0');
        const minutes = String(now.getMinutes()).padStart(2, '0');
        const seconds = String(now.getSeconds()).padStart(2, '0');
        const formattedEndTime = `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;

        const requestOptions: RequestOptions = {
          method: http.RequestMethod.PUT,
          header: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${UserManager.getAuthToken()}`
          },
          extraData: JSON.stringify({
            taskId: taskId,
            sortStatus: '已完成',
            assignUserId: userId,
            endTime: formattedEndTime
          })
        };

        console.info(`完成分果任务: ${url}`, { taskId, userId, sortStatus: '已完成', endTime: formattedEndTime });

        httpRequest.request(url, requestOptions, (err, response) => {
          httpRequest.destroy();

          if (err) {
            console.error('完成分果任务失败:', err);
            reject(err);
            return;
          }

          if (response && response.responseCode === 200) {
            try {
              const resultStr = response.result.toString();
              console.info('完成分果任务成功:', resultStr);
              const jsonData: ApiResponse<object> = JSON.parse(resultStr) as ApiResponse<object>;
              resolve(jsonData);
            } catch (parseError) {
              console.error('解析响应数据失败:', parseError);
              reject(parseError);
            }
          } else {
            const errorMessage = `请求失败，状态码: ${response?.responseCode || '未知'}`;
            console.error(errorMessage);
            reject(new Error(errorMessage));
          }
        });
      } catch (error) {
        console.error('API请求异常:', error);
        reject(error);
      }
    });
  }

  /**
   * 审批分果任务
   * 使用PUT /xm/sorting/task 接口更新任务状态为已审批
   * @param taskId 任务ID
   * @param userId 审批人ID
   * @returns Promise<ApiResponse<object>> 审批结果
   */
  static async approveSortingTask(taskId: string, userId: string): Promise<ApiResponse<object>> {
    return new Promise<ApiResponse<object>>((resolve, reject) => {
      try {
        const httpRequest = http.createHttp();
        const url = `${BASE_URL}/xm/sorting/task`;

        const now = new Date();
        const year = now.getFullYear();
        const month = String(now.getMonth() + 1).padStart(2, '0');
        const day = String(now.getDate()).padStart(2, '0');
        const hours = String(now.getHours()).padStart(2, '0');
        const minutes = String(now.getMinutes()).padStart(2, '0');
        const seconds = String(now.getSeconds()).padStart(2, '0');
        const formattedTime = `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;

        const requestOptions: RequestOptions = {
          method: http.RequestMethod.PUT,
          header: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${UserManager.getAuthToken()}`
          },
          extraData: JSON.stringify({
            taskId: taskId,
            sortStatus: '已审批',
            assignUserId: userId,
            endTime: formattedTime
          })
        };

        console.info(`审批分果任务: ${url}`, { taskId, userId, sortStatus: '已审批', endTime: formattedTime });

        httpRequest.request(url, requestOptions, (err, response) => {
          httpRequest.destroy();

          if (err) {
            console.error('审批分果任务失败:', err);
            reject(err);
            return;
          }

          if (response && response.responseCode === 200) {
            try {
              const resultStr = response.result.toString();
              console.info('审批分果任务成功:', resultStr);
              const jsonData: ApiResponse<object> = JSON.parse(resultStr) as ApiResponse<object>;
              resolve(jsonData);
            } catch (parseError) {
              console.error('解析响应数据失败:', parseError);
              reject(parseError);
            }
          } else {
            const errorMessage = `请求失败，状态码: ${response?.responseCode || '未知'}`;
            console.error(errorMessage);
            reject(new Error(errorMessage));
          }
        });
      } catch (error) {
        console.error('API请求异常:', error);
        reject(error);
      }
    });
  }

  /**
   * 合作方结算列表
   */
  static async getPartnerSettlementList(pageNum: number = 1, pageSize: number = 20): Promise<PaginatedResponse<PartnerSettlement>> {
    return new Promise((resolve, reject) => {
      try {
        const httpRequest = http.createHttp();
        const url = `${BASE_URL}/xm/partner/settlement/list?pageNum=${pageNum}&pageSize=${pageSize}`;
        const requestOptions: RequestOptions = {
          method: http.RequestMethod.GET,
          header: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${UserManager.getAuthToken()}`
          }
        };

        httpRequest.request(url, requestOptions, (err, response) => {
          httpRequest.destroy();
          if (err) {
            reject(err);
            return;
          }
          if (response && response.responseCode === 200) {
            try {
              const jsonData = JSON.parse(response.result.toString()) as PaginatedResponse<PartnerSettlement>;
              resolve(jsonData);
            } catch (parseError) {
              reject(parseError);
            }
          } else {
            reject(new Error(`请求失败，状态码: ${response?.responseCode || '未知'}`));
          }
        });
      } catch (error) {
        reject(error);
      }
    });
  }

  /**
   * 合作方结算详情
   */
  static async getPartnerSettlementDetail(settlementId: string): Promise<PartnerSettlement> {
    return new Promise((resolve, reject) => {
      try {
        const httpRequest = http.createHttp();
        const url = `${BASE_URL}/xm/partner/settlement/${settlementId}`;
        const requestOptions: RequestOptions = {
          method: http.RequestMethod.GET,
          header: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${UserManager.getAuthToken()}`
          }
        };

        httpRequest.request(url, requestOptions, (err, response) => {
          httpRequest.destroy();
          if (err) {
            reject(err);
            return;
          }
          if (response && response.responseCode === 200) {
            try {
              const raw = JSON.parse(response.result.toString()) as object;
              const wrapper = raw as PartnerSettlementDetailWrapper;
              const detail = wrapper.data ? wrapper.data : (raw as PartnerSettlement);
              resolve(detail);
            } catch (parseError) {
              reject(parseError);
            }
          } else {
            reject(new Error(`请求失败，状态码: ${response?.responseCode || '未知'}`));
          }
        });
      } catch (error) {
        reject(error);
      }
    });
  }

  /**
   * 生成月度结算单
   */
  static async generatePartnerSettlement(partnerId: string, month: string, overwrite: boolean): Promise<ApiResponse<object>> {
    return new Promise<ApiResponse<object>>((resolve, reject) => {
      try {
        const httpRequest = http.createHttp();
        const url = `${BASE_URL}/xm/partner/settlement/generate?partnerId=${encodeURIComponent(partnerId)}&month=${encodeURIComponent(month)}&overwrite=${overwrite ? 'true' : 'false'}`;
        const requestOptions: RequestOptions = {
          method: http.RequestMethod.POST,
          header: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${UserManager.getAuthToken()}`
          }
        };

        httpRequest.request(url, requestOptions, (err, response) => {
          httpRequest.destroy();
          if (err) {
            reject(err);
            return;
          }
          if (response && response.responseCode === 200) {
            try {
              const jsonData: ApiResponse<object> = JSON.parse(response.result.toString()) as ApiResponse<object>;
              resolve(jsonData);
            } catch (parseError) {
              reject(parseError);
            }
          } else {
            reject(new Error(`请求失败，状态码: ${response?.responseCode || '未知'}`));
          }
        });
      } catch (error) {
        reject(error);
      }
    });
  }

  /**
   * 确认结算
   */
  static async confirmPartnerSettlement(settlementId: string): Promise<ApiResponse<object>> {
    return new Promise<ApiResponse<object>>((resolve, reject) => {
      try {
        const httpRequest = http.createHttp();
        const url = `${BASE_URL}/xm/partner/settlement/confirm`;
        const requestOptions: RequestOptions = {
          method: http.RequestMethod.POST,
          header: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${UserManager.getAuthToken()}`
          },
          extraData: JSON.stringify({ settlementId })
        };

        httpRequest.request(url, requestOptions, (err, response) => {
          httpRequest.destroy();
          if (err) {
            reject(err);
            return;
          }
          if (response && response.responseCode === 200) {
            try {
              const jsonData: ApiResponse<object> = JSON.parse(response.result.toString()) as ApiResponse<object>;
              resolve(jsonData);
            } catch (parseError) {
              reject(parseError);
            }
          } else {
            reject(new Error(`请求失败，状态码: ${response?.responseCode || '未知'}`));
          }
        });
      } catch (error) {
        reject(error);
      }
    });
  }

  /**
   * 付款
   */
  static async payPartnerSettlement(settlementId: string): Promise<ApiResponse<object>> {
    return new Promise<ApiResponse<object>>((resolve, reject) => {
      try {
        const httpRequest = http.createHttp();
        const url = `${BASE_URL}/xm/partner/settlement/pay`;
        const requestOptions: RequestOptions = {
          method: http.RequestMethod.POST,
          header: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${UserManager.getAuthToken()}`
          },
          extraData: JSON.stringify({ settlementId })
        };

        httpRequest.request(url, requestOptions, (err, response) => {
          httpRequest.destroy();
          if (err) {
            reject(err);
            return;
          }
          if (response && response.responseCode === 200) {
            try {
              const jsonData: ApiResponse<object> = JSON.parse(response.result.toString()) as ApiResponse<object>;
              resolve(jsonData);
            } catch (parseError) {
              reject(parseError);
            }
          } else {
            reject(new Error(`请求失败，状态码: ${response?.responseCode || '未知'}`));
          }
        });
      } catch (error) {
        reject(error);
      }
    });
  }

  /**
   * 开票
   */
  static async invoicePartnerSettlement(settlementId: string, invoiceNo: string): Promise<ApiResponse<object>> {
    return new Promise<ApiResponse<object>>((resolve, reject) => {
      try {
        const httpRequest = http.createHttp();
        const url = `${BASE_URL}/xm/partner/settlement/invoice`;
        const requestOptions: RequestOptions = {
          method: http.RequestMethod.POST,
          header: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${UserManager.getAuthToken()}`
          },
          extraData: JSON.stringify({ settlementId, invoiceNo })
        };

        httpRequest.request(url, requestOptions, (err, response) => {
          httpRequest.destroy();
          if (err) {
            reject(err);
            return;
          }
          if (response && response.responseCode === 200) {
            try {
              const jsonData: ApiResponse<object> = JSON.parse(response.result.toString()) as ApiResponse<object>;
              resolve(jsonData);
            } catch (parseError) {
              reject(parseError);
            }
          } else {
            reject(new Error(`请求失败，状态码: ${response?.responseCode || '未知'}`));
          }
        });
      } catch (error) {
        reject(error);
      }
    });
  }

  /**
   * 获取采摘规划进度汇总
   * @param planId 规划ID
   * @returns Promise<PlanProgress> 规划进度汇总数据
   */
  static async getPlanProgress(planId: string): Promise<PlanProgress> {
    return new Promise((resolve, reject) => {
      try {
        const httpRequest = http.createHttp();
        const url = `${BASE_URL}/xm/plan/progress/${planId}`;

        const requestOptions: RequestOptions = {
          method: http.RequestMethod.GET,
          header: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${UserManager.getAuthToken()}`
          }
        };

        console.info(`请求采摘规划进度汇总: ${url}`);

        httpRequest.request(url, requestOptions, (err, response) => {
          httpRequest.destroy();

          if (err) {
            console.error('获取采摘规划进度汇总失败:', err);
            reject(err);
            return;
          }

          if (response && response.responseCode === 200) {
            try {
              const result = response.result.toString();
              console.info('获取采摘规划进度汇总原始数据:', result);
              const jsonData: PlanProgress = JSON.parse(result);
              console.info('获取采摘规划进度汇总成功');
              resolve(jsonData);
            } catch (parseError) {
              console.error('解析响应数据失败:', parseError);
              reject(parseError);
            }
          } else {
            const errorMessage = `请求失败，状态码: ${response?.responseCode || '未知'}`;
            console.error(errorMessage);
            reject(new Error(errorMessage));
          }
        });
      } catch (error) {
        console.error('API请求异常:', error);
        reject(error);
      }
    });
  }

  /**
   * 修改密码
   * @param userId 用户ID
   * @param oldPassword 旧密码
   * @param password 新密码
   * @returns Promise<ApiResponse<object>> 修改结果
   */
  static async changePassword(userId: string, oldPassword: string, password: string): Promise<ApiResponse<object>> {
    return new Promise((resolve, reject) => {
      try {
        const httpRequest = http.createHttp();
        const url = `${BASE_URL}/xm/user/changePwd`;

        const token = UserManager.getAuthToken();
        console.info(`请求修改密码: ${url}, userId: ${userId}`);

        const requestOptions: RequestOptions = {
          method: http.RequestMethod.PUT,
          header: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          extraData: JSON.stringify({
            userId: userId,
            oldPassword: oldPassword,
            password: password
          })
        };

        httpRequest.request(url, requestOptions, (err, response) => {
          httpRequest.destroy();

          if (err) {
            console.error('修改密码失败:', err);
            reject(err);
            return;
          }

          if (response && response.responseCode === 200) {
            try {
              const result = response.result.toString();
              console.info('修改密码响应原始数据:', result);
              const jsonData: ApiResponse<object> = JSON.parse(result) as ApiResponse<object>;
              console.info('修改密码成功:', jsonData);
              resolve(jsonData);
            } catch (parseError) {
              console.error('解析响应数据失败:', parseError);
              reject(parseError);
            }
          } else {
            const errorMessage = `请求失败，状态码: ${response?.responseCode || '未知'}`;
            console.error(errorMessage);
            reject(new Error(errorMessage));
          }
        });
      } catch (error) {
        console.error('API请求异常:', error);
        reject(error);
      }
    });
  }


  // ==================== 分果等级配置维护API方法 ====================

  /**
   * 获取分果等级配置列表
   * @param pageNum 页码
   * @param pageSize 每页数量
   * @returns Promise<PaginatedResponse<SortingGrade>> 等级配置列表
   */
  static async getSortingGradeList(pageNum: number = 1, pageSize: number = 10): Promise<PaginatedResponse<SortingGrade>> {
    return new Promise((resolve, reject) => {
      try {
        const httpRequest = http.createHttp();
        const url = `${BASE_URL}/xm/sorting/grade/list?pageNum=${pageNum}&pageSize=${pageSize}`;

        const requestOptions: RequestOptions = {
          method: http.RequestMethod.GET,
          header: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${UserManager.getAuthToken()}`
          }
        };

        console.info(`请求分果等级配置列表: ${url}`);

        httpRequest.request(url, requestOptions, (err, response) => {
          httpRequest.destroy();

          if (err) {
            console.error('获取分果等级配置列表失败:', err);
            reject(err);
            return;
          }

          if (response && response.responseCode === 200) {
            try {
              const result = response.result.toString();
              console.info('获取分果等级配置列表原始数据:', result);
              const jsonData: PaginatedResponse<SortingGrade> = JSON.parse(result);
              console.info('获取分果等级配置列表成功, 总数:', jsonData.total);
              resolve(jsonData);
            } catch (parseError) {
              console.error('解析响应数据失败:', parseError);
              reject(parseError);
            }
          } else {
            const errorMessage = `请求失败，状态码: ${response?.responseCode || '未知'}`;
            console.error(errorMessage);
            reject(new Error(errorMessage));
          }
        });
      } catch (error) {
        console.error('API请求异常:', error);
        reject(error);
      }
    });
  }

  /**
   * 获取分果等级配置详情
   * @param gradeId 等级ID
   * @returns Promise<SortingGrade> 等级配置详情
   */
  static async getSortingGrade(gradeId: string): Promise<SortingGrade> {
    return new Promise((resolve, reject) => {
      try {
        const httpRequest = http.createHttp();
        const url = `${BASE_URL}/xm/sorting/grade/${gradeId}`;

        const requestOptions: RequestOptions = {
          method: http.RequestMethod.GET,
          header: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${UserManager.getAuthToken()}`
          }
        };

        console.info(`请求分果等级配置详情: ${url}`);

        httpRequest.request(url, requestOptions, (err, response) => {
          httpRequest.destroy();

          if (err) {
            console.error('获取分果等级配置详情失败:', err);
            reject(err);
            return;
          }

          if (response && response.responseCode === 200) {
            try {
              const result = response.result.toString();
              console.info('获取分果等级配置详情原始数据:', result);
              const jsonData: SortingGrade = JSON.parse(result);
              console.info('获取分果等级配置详情成功');
              resolve(jsonData);
            } catch (parseError) {
              console.error('解析响应数据失败:', parseError);
              reject(parseError);
            }
          } else {
            const errorMessage = `请求失败，状态码: ${response?.responseCode || '未知'}`;
            console.error(errorMessage);
            reject(new Error(errorMessage));
          }
        });
      } catch (error) {
        console.error('API请求异常:', error);
        reject(error);
      }
    });
  }

  /**
   * 创建分果等级配置
   * @param grade 等级配置数据
   * @returns Promise<ApiResponse<object>> 创建结果
   */
  static async createSortingGrade(grade: Partial<SortingGrade>): Promise<ApiResponse<object>> {
    return new Promise<ApiResponse<object>>((resolve, reject) => {
      try {
        const httpRequest = http.createHttp();
        const url = `${BASE_URL}/xm/sorting/grade`;

        const requestOptions: RequestOptions = {
          method: http.RequestMethod.POST,
          header: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${UserManager.getAuthToken()}`
          },
          extraData: JSON.stringify(grade)
        };

        console.info(`创建分果等级配置: ${url}`, grade);

        httpRequest.request(url, requestOptions, (err, response) => {
          httpRequest.destroy();

          if (err) {
            console.error('创建分果等级配置失败:', err);
            reject(err);
            return;
          }

          if (response && response.responseCode === 200) {
            try {
              const resultStr = response.result.toString();
              console.info('创建分果等级配置成功:', resultStr);
              const jsonData: ApiResponse<object> = JSON.parse(resultStr) as ApiResponse<object>;
              resolve(jsonData);
            } catch (parseError) {
              console.error('解析响应数据失败:', parseError);
              reject(parseError);
            }
          } else {
            const errorMessage = `请求失败，状态码: ${response?.responseCode || '未知'}`;
            console.error(errorMessage);
            reject(new Error(errorMessage));
          }
        });
      } catch (error) {
        console.error('API请求异常:', error);
        reject(error);
      }
    });
  }

  /**
   * 更新分果等级配置
   * @param grade 等级配置数据
   * @returns Promise<ApiResponse<object>> 更新结果
   */
  static async updateSortingGrade(grade: Partial<SortingGrade>): Promise<ApiResponse<object>> {
    return new Promise<ApiResponse<object>>((resolve, reject) => {
      try {
        const httpRequest = http.createHttp();
        const url = `${BASE_URL}/xm/sorting/grade`;

        const requestOptions: RequestOptions = {
          method: http.RequestMethod.PUT,
          header: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${UserManager.getAuthToken()}`
          },
          extraData: JSON.stringify(grade)
        };

        console.info(`更新分果等级配置: ${url}`, grade);

        httpRequest.request(url, requestOptions, (err, response) => {
          httpRequest.destroy();

          if (err) {
            console.error('更新分果等级配置失败:', err);
            reject(err);
            return;
          }

          if (response && response.responseCode === 200) {
            try {
              const resultStr = response.result.toString();
              console.info('更新分果等级配置成功:', resultStr);
              const jsonData: ApiResponse<object> = JSON.parse(resultStr) as ApiResponse<object>;
              resolve(jsonData);
            } catch (parseError) {
              console.error('解析响应数据失败:', parseError);
              reject(parseError);
            }
          } else {
            const errorMessage = `请求失败，状态码: ${response?.responseCode || '未知'}`;
            console.error(errorMessage);
            reject(new Error(errorMessage));
          }
        });
      } catch (error) {
        console.error('API请求异常:', error);
        reject(error);
      }
    });
  }

  /**
   * 删除分果等级配置
   * @param gradeIds 等级ID列表
   * @returns Promise<ApiResponse<object>> 删除结果
   */
  static async deleteSortingGrade(gradeIds: string): Promise<ApiResponse<object>> {
    return new Promise<ApiResponse<object>>((resolve, reject) => {
      try {
        const httpRequest = http.createHttp();
        const url = `${BASE_URL}/xm/sorting/grade/${gradeIds}`;

        const requestOptions: RequestOptions = {
          method: http.RequestMethod.DELETE,
          header: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${UserManager.getAuthToken()}`
          }
        };

        console.info(`删除分果等级配置: ${url}`);

        httpRequest.request(url, requestOptions, (err, response) => {
          httpRequest.destroy();

          if (err) {
            console.error('删除分果等级配置失败:', err);
            reject(err);
            return;
          }

          if (response && response.responseCode === 200) {
            try {
              const resultStr = response.result.toString();
              console.info('删除分果等级配置成功:', resultStr);
              const jsonData: ApiResponse<object> = JSON.parse(resultStr) as ApiResponse<object>;
              resolve(jsonData);
            } catch (parseError) {
              console.error('解析响应数据失败:', parseError);
              reject(parseError);
            }
          } else {
            const errorMessage = `请求失败，状态码: ${response?.responseCode || '未知'}`;
            console.error(errorMessage);
            reject(new Error(errorMessage));
          }
        });
      } catch (error) {
        console.error('API请求异常:', error);
        reject(error);
      }
    });
  }

  /**
   * 导出分果等级配置
   * @param params 导出参数
   * @returns Promise<ApiResponse<object>> 导出结果
   */
  static async exportSortingGrade(params: ExportSortingGradeParams): Promise<ApiResponse<object>> {
    return new Promise<ApiResponse<object>>((resolve, reject) => {
      try {
        const httpRequest = http.createHttp();
        const url = `${BASE_URL}/xm/sorting/grade/export`;

        const requestOptions: RequestOptions = {
          method: http.RequestMethod.POST,
          header: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${UserManager.getAuthToken()}`
          },
          extraData: JSON.stringify(params)
        };

        console.info(`导出分果等级配置: ${url}`, params);

        httpRequest.request(url, requestOptions, (err, response) => {
          httpRequest.destroy();

          if (err) {
            console.error('导出分果等级配置失败:', err);
            reject(err);
            return;
          }

          if (response && response.responseCode === 200) {
            try {
              const resultStr = response.result.toString();
              console.info('导出分果等级配置成功:', resultStr);
              const jsonData: ApiResponse<object> = JSON.parse(resultStr) as ApiResponse<object>;
              resolve(jsonData);
            } catch (parseError) {
              console.error('解析响应数据失败:', parseError);
              reject(parseError);
            }
          } else {
            const errorMessage = `请求失败，状态码: ${response?.responseCode || '未知'}`;
            console.error(errorMessage);
            reject(new Error(errorMessage));
          }
        });
      } catch (error) {
        console.error('API请求异常:', error);
        reject(error);
      }
    });
  }

  // ==================== 分果结果上报/维护API方法 ====================

  /**
   * 获取分果结果列表
   * @param pageNum 页码
   * @param pageSize 每页数量
   * @returns Promise<PaginatedResponse<SortingResult>> 分果结果列表
   */
  static async getSortingResultList(pageNum: number = 1, pageSize: number = 10): Promise<PaginatedResponse<SortingResult>> {
    return new Promise((resolve, reject) => {
      try {
        const httpRequest = http.createHttp();
        const url = `${BASE_URL}/xm/sorting/result/list?pageNum=${pageNum}&pageSize=${pageSize}`;

        const requestOptions: RequestOptions = {
          method: http.RequestMethod.GET,
          header: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${UserManager.getAuthToken()}`
          }
        };

        console.info(`请求分果结果列表: ${url}`);

        httpRequest.request(url, requestOptions, (err, response) => {
          httpRequest.destroy();

          if (err) {
            console.error('获取分果结果列表失败:', err);
            reject(err);
            return;
          }

          if (response && response.responseCode === 200) {
            try {
              const result = response.result.toString();
              console.info('获取分果结果列表原始数据:', result);
              const jsonData: PaginatedResponse<SortingResult> = JSON.parse(result);
              console.info('获取分果结果列表成功, 总数:', jsonData.total);
              resolve(jsonData);
            } catch (parseError) {
              console.error('解析响应数据失败:', parseError);
              reject(parseError);
            }
          } else {
            const errorMessage = `请求失败，状态码: ${response?.responseCode || '未知'}`;
            console.error(errorMessage);
            reject(new Error(errorMessage));
          }
        });
      } catch (error) {
        console.error('API请求异常:', error);
        reject(error);
      }
    });
  }

  /**
   * 获取分果结果详情
   * @param resultId 结果ID
   * @returns Promise<SortingResult> 分果结果详情
   */
  static async getSortingResult(resultId: string): Promise<SortingResult> {
    return new Promise((resolve, reject) => {
      try {
        const httpRequest = http.createHttp();
        const url = `${BASE_URL}/xm/sorting/result/${resultId}`;

        const requestOptions: RequestOptions = {
          method: http.RequestMethod.GET,
          header: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${UserManager.getAuthToken()}`
          }
        };

        console.info(`请求分果结果详情: ${url}`);

        httpRequest.request(url, requestOptions, (err, response) => {
          httpRequest.destroy();

          if (err) {
            console.error('获取分果结果详情失败:', err);
            reject(err);
            return;
          }

          if (response && response.responseCode === 200) {
            try {
              const result = response.result.toString();
              console.info('获取分果结果详情原始数据:', result);
              const jsonData: SortingResult = JSON.parse(result);
              console.info('获取分果结果详情成功');
              resolve(jsonData);
            } catch (parseError) {
              console.error('解析响应数据失败:', parseError);
              reject(parseError);
            }
          } else {
            const errorMessage = `请求失败，状态码: ${response?.responseCode || '未知'}`;
            console.error(errorMessage);
            reject(new Error(errorMessage));
          }
        });
      } catch (error) {
        console.error('API请求异常:', error);
        reject(error);
      }
    });
  }

  /**
   * 创建分果结果
   * @param result 分果结果数据
   * @returns Promise<ApiResponse<object>> 创建结果
   */
  static async createSortingResult(result: Partial<SortingResult>): Promise<ApiResponse<object>> {
    return new Promise<ApiResponse<object>>((resolve, reject) => {
      try {
        const httpRequest = http.createHttp();
        const url = `${BASE_URL}/xm/sorting/result`;

        const requestOptions: RequestOptions = {
          method: http.RequestMethod.POST,
          header: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${UserManager.getAuthToken()}`
          },
          extraData: JSON.stringify(result)
        };

        console.info(`创建分果结果: ${url}`, result);

        httpRequest.request(url, requestOptions, (err, response) => {
          httpRequest.destroy();

          if (err) {
            console.error('创建分果结果失败:', err);
            reject(err);
            return;
          }

          if (response && response.responseCode === 200) {
            try {
              const resultStr = response.result.toString();
              console.info('创建分果结果成功:', resultStr);
              const jsonData: ApiResponse<object> = JSON.parse(resultStr) as ApiResponse<object>;
              resolve(jsonData);
            } catch (parseError) {
              console.error('解析响应数据失败:', parseError);
              reject(parseError);
            }
          } else {
            const errorMessage = `请求失败，状态码: ${response?.responseCode || '未知'}`;
            console.error(errorMessage);
            reject(new Error(errorMessage));
          }
        });
      } catch (error) {
        console.error('API请求异常:', error);
        reject(error);
      }
    });
  }

  /**
   * 更新分果结果
   * @param result 分果结果数据
   * @returns Promise<ApiResponse<object>> 更新结果
   */
  static async updateSortingResult(result: Partial<SortingResult>): Promise<ApiResponse<object>> {
    return new Promise<ApiResponse<object>>((resolve, reject) => {
      try {
        const httpRequest = http.createHttp();
        const url = `${BASE_URL}/xm/sorting/result`;

        const requestOptions: RequestOptions = {
          method: http.RequestMethod.PUT,
          header: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${UserManager.getAuthToken()}`
          },
          extraData: JSON.stringify(result)
        };

        console.info(`更新分果结果: ${url}`, result);

        httpRequest.request(url, requestOptions, (err, response) => {
          httpRequest.destroy();

          if (err) {
            console.error('更新分果结果失败:', err);
            reject(err);
            return;
          }

          if (response && response.responseCode === 200) {
            try {
              const resultStr = response.result.toString();
              console.info('更新分果结果成功:', resultStr);
              const jsonData: ApiResponse<object> = JSON.parse(resultStr) as ApiResponse<object>;
              resolve(jsonData);
            } catch (parseError) {
              console.error('解析响应数据失败:', parseError);
              reject(parseError);
            }
          } else {
            const errorMessage = `请求失败，状态码: ${response?.responseCode || '未知'}`;
            console.error(errorMessage);
            reject(new Error(errorMessage));
          }
        });
      } catch (error) {
        console.error('API请求异常:', error);
        reject(error);
      }
    });
  }

  /**
   * 删除分果结果
   * @param resultIds 结果ID列表
   * @returns Promise<ApiResponse<object>> 删除结果
   */
  static async deleteSortingResult(resultIds: string): Promise<ApiResponse<object>> {
    return new Promise<ApiResponse<object>>((resolve, reject) => {
      try {
        const httpRequest = http.createHttp();
        const url = `${BASE_URL}/xm/sorting/result/${resultIds}`;

        const requestOptions: RequestOptions = {
          method: http.RequestMethod.DELETE,
          header: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${UserManager.getAuthToken()}`
          }
        };

        console.info(`删除分果结果: ${url}`);

        httpRequest.request(url, requestOptions, (err, response) => {
          httpRequest.destroy();

          if (err) {
            console.error('删除分果结果失败:', err);
            reject(err);
            return;
          }

          if (response && response.responseCode === 200) {
            try {
              const resultStr = response.result.toString();
              console.info('删除分果结果成功:', resultStr);
              const jsonData: ApiResponse<object> = JSON.parse(resultStr) as ApiResponse<object>;
              resolve(jsonData);
            } catch (parseError) {
              console.error('解析响应数据失败:', parseError);
              reject(parseError);
            }
          } else {
            const errorMessage = `请求失败，状态码: ${response?.responseCode || '未知'}`;
            console.error(errorMessage);
            reject(new Error(errorMessage));
          }
        });
      } catch (error) {
        console.error('API请求异常:', error);
        reject(error);
      }
    });
  }

  /**
   * 导出分果结果
   * @param params 导出参数
   * @returns Promise<ApiResponse<object>> 导出结果
   */
  static async exportSortingResult(params: ExportSortingResultParams): Promise<ApiResponse<object>> {
    return new Promise<ApiResponse<object>>((resolve, reject) => {
      try {
        const httpRequest = http.createHttp();
        const url = `${BASE_URL}/xm/sorting/result/export`;

        const requestOptions: RequestOptions = {
          method: http.RequestMethod.POST,
          header: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${UserManager.getAuthToken()}`
          },
          extraData: JSON.stringify(params)
        };

        console.info(`导出分果结果: ${url}`, params);

        httpRequest.request(url, requestOptions, (err, response) => {
          httpRequest.destroy();

          if (err) {
            console.error('导出分果结果失败:', err);
            reject(err);
            return;
          }

          if (response && response.responseCode === 200) {
            try {
              const resultStr = response.result.toString();
              console.info('导出分果结果成功:', resultStr);
              const jsonData: ApiResponse<object> = JSON.parse(resultStr) as ApiResponse<object>;
              resolve(jsonData);
            } catch (parseError) {
              console.error('解析响应数据失败:', parseError);
              reject(parseError);
            }
          } else {
            const errorMessage = `请求失败，状态码: ${response?.responseCode || '未知'}`;
            console.error(errorMessage);
            reject(new Error(errorMessage));
          }
        });
      } catch (error) {
        console.error('API请求异常:', error);
        reject(error);
      }
    });
  }

  // ==================== 分果质检复核上报/维护API方法 ====================

  /**
   * 获取分果质检复核列表
   * @param pageNum 页码
   * @param pageSize 每页数量
   * @returns Promise<PaginatedResponse<SortingReview>> 质检复核列表
   */
  static async getSortingReviewList(pageNum: number = 1, pageSize: number = 10): Promise<PaginatedResponse<SortingReview>> {
    return new Promise((resolve, reject) => {
      try {
        const httpRequest = http.createHttp();
        const url = `${BASE_URL}/xm/sorting/review/list?pageNum=${pageNum}&pageSize=${pageSize}`;

        const requestOptions: RequestOptions = {
          method: http.RequestMethod.GET,
          header: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${UserManager.getAuthToken()}`
          }
        };

        console.info(`请求分果质检复核列表: ${url}`);

        httpRequest.request(url, requestOptions, (err, response) => {
          httpRequest.destroy();

          if (err) {
            console.error('获取分果质检复核列表失败:', err);
            reject(err);
            return;
          }

          if (response && response.responseCode === 200) {
            try {
              const result = response.result.toString();
              console.info('获取分果质检复核列表原始数据:', result);
              const parsedRaw = JSON.parse(result) as Object;
              const parsed = parsedRaw as SortingReviewListWrapper;
              const rows = parsed.rows || (parsed.data ? parsed.data.rows : undefined) || [];
              const total = parsed.total || (parsed.data ? parsed.data.total : undefined) || rows.length;
              const code = parsed.code || 200;
              const msg = parsed.msg || 'success';
              resolve({
                code,
                msg,
                rows,
                total
              });
            } catch (parseError) {
              console.error('解析响应数据失败:', parseError);
              reject(parseError);
            }
          } else {
            const errorMessage = `请求失败，状态码: ${response?.responseCode || '未知'}`;
            console.error(errorMessage);
            reject(new Error(errorMessage));
          }
        });
      } catch (error) {
        console.error('API请求异常:', error);
        reject(error);
      }
    });
  }

  /**
   * 获取分果质检复核详情
   * @param reviewId 复核ID
   * @returns Promise<SortingReview> 质检复核详情
   */
  static async getSortingReview(reviewId: string): Promise<SortingReview> {
    return new Promise((resolve, reject) => {
      try {
        const httpRequest = http.createHttp();
        const url = `${BASE_URL}/xm/sorting/review/${reviewId}`;

        const requestOptions: RequestOptions = {
          method: http.RequestMethod.GET,
          header: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${UserManager.getAuthToken()}`
          }
        };

        console.info(`请求分果质检复核详情: ${url}`);

        httpRequest.request(url, requestOptions, (err, response) => {
          httpRequest.destroy();

          if (err) {
            console.error('获取分果质检复核详情失败:', err);
            reject(err);
            return;
          }

          if (response && response.responseCode === 200) {
            try {
              const result = response.result.toString();
              console.info('获取分果质检复核详情原始数据:', result);
              const parsedRaw = JSON.parse(result) as Object;
              const wrapper = parsedRaw as SortingReviewDetailWrapper;
              const direct = parsedRaw as SortingReview;
              const review = wrapper.data ? wrapper.data : direct;
              resolve(review);
            } catch (parseError) {
              console.error('解析响应数据失败:', parseError);
              reject(parseError);
            }
          } else {
            const errorMessage = `请求失败，状态码: ${response?.responseCode || '未知'}`;
            console.error(errorMessage);
            reject(new Error(errorMessage));
          }
        });
      } catch (error) {
        console.error('API请求异常:', error);
        reject(error);
      }
    });
  }

  /**
   * 创建分果质检复核（参数版，避免调用侧结构化字面量）
   */
  static async createSortingReviewByValues(
    taskId: string,
    gradeId: string,
    reviewResult: string,
    remark: string,
    reviewerUserId: string,
    reviewTime: string
  ): Promise<ApiResponse<object>> {
    const review: ReviewData = {
      taskId,
      gradeId,
      reviewResult,
      remark,
      reviewerUserId,
      reviewTime,
      issueDesc: ''
    };
    return ApiService.createSortingReview(review);
  }

  /**
   * 创建分果质检复核
   * @param review 质检复核数据
   * @returns Promise<ApiResponse<object>> 创建结果
   */
  static async createSortingReview(review: ReviewData): Promise<ApiResponse<object>> {
    return new Promise<ApiResponse<object>>((resolve, reject) => {
      try {
        const httpRequest = http.createHttp();
        const url = `${BASE_URL}/xm/sorting/review`;

        const requestOptions: RequestOptions = {
          method: http.RequestMethod.POST,
          header: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${UserManager.getAuthToken()}`
          },
          extraData: JSON.stringify(review)
        };

        console.info(`创建分果质检复核: ${url}`, review);

        httpRequest.request(url, requestOptions, (err, response) => {
          httpRequest.destroy();

          if (err) {
            console.error('创建分果质检复核失败:', err);
            reject(err);
            return;
          }

          if (response && response.responseCode === 200) {
            try {
              const resultStr = response.result.toString();
              console.info('创建分果质检复核成功:', resultStr);
              const jsonData: ApiResponse<object> = JSON.parse(resultStr) as ApiResponse<object>;
              resolve(jsonData);
            } catch (parseError) {
              console.error('解析响应数据失败:', parseError);
              reject(parseError);
            }
          } else {
            const errorMessage = `请求失败，状态码: ${response?.responseCode || '未知'}`;
            console.error(errorMessage);
            reject(new Error(errorMessage));
          }
        });
      } catch (error) {
        console.error('API请求异常:', error);
        reject(error);
      }
    });
  }

  /**
   * 更新分果质检复核（参数版，避免调用侧结构化字面量）
   */
  static async updateSortingReviewByValues(
    reviewId: string,
    taskId: string,
    gradeId: string,
    reviewStatus: string,
    reviewComment: string,
    reviewerUserId: string,
    reviewTime: string
  ): Promise<ApiResponse<object>> {
    const review: SortingReviewUpdateRequest = {
      reviewId,
      taskId,
      gradeId,
      reviewStatus,
      reviewComment,
      reviewerUserId,
      reviewTime
    };
    return ApiService.updateSortingReview(review);
  }

  /**
   * 更新分果质检复核
   * @param review 质检复核数据
   * @returns Promise<ApiResponse<object>> 更新结果
   */
  static async updateSortingReview(review: SortingReviewUpdateRequest): Promise<ApiResponse<object>> {
    return new Promise<ApiResponse<object>>((resolve, reject) => {
      try {
        const httpRequest = http.createHttp();
        const url = `${BASE_URL}/xm/sorting/review`;

        const requestOptions: RequestOptions = {
          method: http.RequestMethod.PUT,
          header: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${UserManager.getAuthToken()}`
          },
          extraData: JSON.stringify(review)
        };

        console.info(`更新分果质检复核: ${url}`, review);

        httpRequest.request(url, requestOptions, (err, response) => {
          httpRequest.destroy();

          if (err) {
            console.error('更新分果质检复核失败:', err);
            reject(err);
            return;
          }

          if (response && response.responseCode === 200) {
            try {
              const resultStr = response.result.toString();
              console.info('更新分果质检复核成功:', resultStr);
              const jsonData: ApiResponse<object> = JSON.parse(resultStr) as ApiResponse<object>;
              resolve(jsonData);
            } catch (parseError) {
              console.error('解析响应数据失败:', parseError);
              reject(parseError);
            }
          } else {
            const errorMessage = `请求失败，状态码: ${response?.responseCode || '未知'}`;
            console.error(errorMessage);
            reject(new Error(errorMessage));
          }
        });
      } catch (error) {
        console.error('API请求异常:', error);
        reject(error);
      }
    });
  }

  /**
   * 删除分果质检复核
   * @param reviewIds 复核ID列表
   * @returns Promise<ApiResponse<object>> 删除结果
   */
  static async deleteSortingReview(reviewIds: string): Promise<ApiResponse<object>> {
    return new Promise<ApiResponse<object>>((resolve, reject) => {
      try {
        const httpRequest = http.createHttp();
        const url = `${BASE_URL}/xm/sorting/review/${reviewIds}`;

        const requestOptions: RequestOptions = {
          method: http.RequestMethod.DELETE,
          header: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${UserManager.getAuthToken()}`
          }
        };

        console.info(`删除分果质检复核: ${url}`);

        httpRequest.request(url, requestOptions, (err, response) => {
          httpRequest.destroy();

          if (err) {
            console.error('删除分果质检复核失败:', err);
            reject(err);
            return;
          }

          if (response && response.responseCode === 200) {
            try {
              const resultStr = response.result.toString();
              console.info('删除分果质检复核成功:', resultStr);
              const jsonData: ApiResponse<object> = JSON.parse(resultStr) as ApiResponse<object>;
              resolve(jsonData);
            } catch (parseError) {
              console.error('解析响应数据失败:', parseError);
              reject(parseError);
            }
          } else {
            const errorMessage = `请求失败，状态码: ${response?.responseCode || '未知'}`;
            console.error(errorMessage);
            reject(new Error(errorMessage));
          }
        });
      } catch (error) {
        console.error('API请求异常:', error);
        reject(error);
      }
    });
  }

  /**
   * 导出分果质检复核
   * @param params 导出参数
   * @returns Promise<ApiResponse<object>> 导出结果
   */
  static async exportSortingReview(params: ExportSortingReviewParams): Promise<ApiResponse<object>> {
    return new Promise<ApiResponse<object>>((resolve, reject) => {
      try {
        const httpRequest = http.createHttp();
        const url = `${BASE_URL}/xm/sorting/review/export`;

        const requestOptions: RequestOptions = {
          method: http.RequestMethod.POST,
          header: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${UserManager.getAuthToken()}`
          },
          extraData: JSON.stringify(params)
        };

        console.info(`导出分果质检复核: ${url}`, params);

        httpRequest.request(url, requestOptions, (err, response) => {
          httpRequest.destroy();

          if (err) {
            console.error('导出分果质检复核失败:', err);
            reject(err);
            return;
          }

          if (response && response.responseCode === 200) {
            try {
              const resultStr = response.result.toString();
              console.info('导出分果质检复核成功:', resultStr);
              const jsonData: ApiResponse<object> = JSON.parse(resultStr) as ApiResponse<object>;
              resolve(jsonData);
            } catch (parseError) {
              console.error('解析响应数据失败:', parseError);
              reject(parseError);
            }
          } else {
            const errorMessage = `请求失败，状态码: ${response?.responseCode || '未知'}`;
            console.error(errorMessage);
            reject(new Error(errorMessage));
          }
        });
      } catch (error) {
        console.error('API请求异常:', error);
        reject(error);
      }
    });
  }

  /**
   * 内部方法：通过POST请求体上报异常
   */
  private static async requestExceptionAddByBody(method: http.RequestMethod, data: ExceptionData | ExceptionReportRequest, token?: string): Promise<ApiResponse<object>> {
    return new Promise<ApiResponse<object>>((resolve, reject) => {
      try {
        const httpRequest = http.createHttp();
        const url = `${BASE_URL}/xm/exception/add`;
        const headers: RequestHeader = {
          'Content-Type': 'application/json',
          Authorization: token ? `Bearer ${token}` : undefined
        };

        const requestOptions: RequestOptions = {
          method,
          header: headers,
          extraData: JSON.stringify(data)
        };

        console.info(`[异常上报][BODY] url=${url}, method=${method}`);

        httpRequest.request(url, requestOptions, (err, response) => {
          httpRequest.destroy();

          if (err) {
            console.error('[异常上报][BODY] 请求失败:', err);
            reject(err);
            return;
          }

          const resultStr = response?.result ? response.result.toString() : '';
          console.info(`[异常上报][BODY] responseCode=${response?.responseCode || -1}, result=${resultStr}`);

          if (response && response.responseCode === 200) {
            try {
              const jsonData: ApiResponse<object> = resultStr ? JSON.parse(resultStr) as ApiResponse<object> : ApiService.createSuccessResponse();
              resolve(jsonData);
            } catch (parseError) {
              console.warn(`[异常上报][BODY] 响应非JSON，按成功处理，raw=${resultStr}`);
              resolve(ApiService.createSuccessResponse(resultStr || '操作成功'));
            }
          } else {
            let msg = '';
            try {
              const parsed = resultStr ? JSON.parse(resultStr) as ApiResponse<object> : undefined;
              msg = parsed?.msg || '';
            } catch (parseError) {
              msg = '';
            }
            const errorMessage = msg || `请求失败，状态码: ${response?.responseCode || '未知'}`;
            console.error(errorMessage);
            reject(new Error(errorMessage));
          }
        });
      } catch (error) {
        console.error('API请求异常:', error);
        reject(error);
      }
    });
  }

  private static async requestExceptionAddByQuery(method: http.RequestMethod, data: ExceptionData | ExceptionReportRequest, token?: string): Promise<ApiResponse<object>> {
    return new Promise<ApiResponse<object>>((resolve, reject) => {
      try {
        const httpRequest = http.createHttp();
        const now = new Date();
        const formattedNow = now.toISOString().slice(0, 19).replace('T', ' ');
        const reportTime = data.reportTime ? data.reportTime : formattedNow;
        const queryParams: string[] = [];
        if (data.taskId) queryParams.push(`taskId=${encodeURIComponent(data.taskId)}`);
        if (data.taskName) queryParams.push(`taskName=${encodeURIComponent(data.taskName)}`);
        if (data.exceptionType) queryParams.push(`exceptionType=${encodeURIComponent(data.exceptionType)}`);
        if (data.exceptionDetail) queryParams.push(`exceptionDetail=${encodeURIComponent(data.exceptionDetail)}`);
        if (data.reporterName) queryParams.push(`reporterName=${encodeURIComponent(data.reporterName)}`);
        queryParams.push(`reportTime=${encodeURIComponent(reportTime)}`);
        const query = queryParams.join('&');
        const url = `${BASE_URL}/xm/exception/add?${query}`;

        const headers: RequestHeader = {
          'Content-Type': 'application/json',
          Authorization: token ? `Bearer ${token}` : undefined
        };

        const requestOptions: RequestOptions = {
          method,
          header: headers
        };

        console.info(`[异常上报][QUERY] url=${url}, method=${method}`);

        httpRequest.request(url, requestOptions, (err, response) => {
          httpRequest.destroy();

          if (err) {
            console.error('[异常上报][QUERY] 请求失败:', err);
            reject(err);
            return;
          }

          const resultStr = response?.result ? response.result.toString() : '';
          console.info(`[异常上报][QUERY] responseCode=${response?.responseCode || -1}, result=${resultStr}`);

          if (response && response.responseCode === 200) {
            try {
              const jsonData: ApiResponse<object> = resultStr ? JSON.parse(resultStr) as ApiResponse<object> : ApiService.createSuccessResponse();
              resolve(jsonData);
            } catch (parseError) {
              console.warn(`[异常上报][QUERY] 响应非JSON，按成功处理，raw=${resultStr}`);
              resolve(ApiService.createSuccessResponse(resultStr || '操作成功'));
            }
          } else {
            let msg = '';
            try {
              const parsed = resultStr ? JSON.parse(resultStr) as ApiResponse<object> : undefined;
              msg = parsed?.msg || '';
            } catch (parseError) {
              msg = '';
            }
            const errorMessage = msg || `请求失败，状态码: ${response?.responseCode || '未知'}`;
            reject(new Error(errorMessage));
          }
        });
      } catch (error) {
        console.error('API请求异常:', error);
        reject(error);
      }
    });
  }

  private static async verifyExceptionSaved(data: ExceptionData | ExceptionReportRequest): Promise<boolean> {
    try {
      // 延迟1秒后查询，给后端足够时间写入数据
      await new Promise<void>(resolve => setTimeout(resolve, 1000));
      
      const listResp = await ApiService.getExceptionList(1, 100);
      console.info(`[异常上报][VERIFY] listResp.code=${listResp.code}, rows.length=${listResp.rows?.length || 0}`);
      
      if (listResp.code !== 200 || !listResp.rows) {
        console.warn('[异常上报][VERIFY] 获取列表失败或为空');
        return false;
      }
      
      // 打印所有记录的taskId和exceptionType用于调试
      console.info('[异常上报][VERIFY] 查询到的记录:');
      listResp.rows.forEach((row: ExceptionItem, index: number) => {
        console.info(`  [${index}] taskId=${row.taskId}, exceptionType=${row.exceptionType}`);
      });
      
      // 只检查taskId和exceptionType是否匹配，放宽验证条件
      const matched = listResp.rows.some((row: ExceptionItem) => {
        const sameTask = (row.taskId || '') === (data.taskId || '');
        const sameType = (row.exceptionType || '') === (data.exceptionType || '');
        console.info(`[异常上报][VERIFY] 比较: row.taskId=${row.taskId} vs data.taskId=${data.taskId}, sameTask=${sameTask}`);
        console.info(`[异常上报][VERIFY] 比较: row.exceptionType=${row.exceptionType} vs data.exceptionType=${data.exceptionType}, sameType=${sameType}`);
        return sameTask && sameType;
      });
      
      console.info(`[异常上报][VERIFY] matched=${matched}, total=${listResp.total}`);
      return matched;
    } catch (error) {
      console.error('[异常上报][VERIFY] 校验异常记录落库失败:', error);
      return false;
    }
  }

  /**
   * 提交异常上报
   * @param reportData 异常上报数据
   * @param token 用户Token
   * @returns Promise<ApiResponse<object>> 上报结果
   */
  static async submitExceptionReport(reportData: ExceptionReportRequest, token: string): Promise<ApiResponse<object>> {
    try {
      // 尝试POST请求（JSON方式）
      console.info('[异常上报] 尝试POST请求...');
      const postResp = await ApiService.requestExceptionAddByBody(http.RequestMethod.POST, reportData, token);
      console.info(`[异常上报] POST请求结果: code=${postResp.code}, msg=${postResp.msg}`);
      if (postResp.code === 200) {
        console.info('[异常上报] POST请求成功');
        return postResp;
      }

      // 尝试PUT请求（JSON方式）
      console.info('[异常上报] 尝试PUT请求...');
      const putResp = await ApiService.requestExceptionAddByBody(http.RequestMethod.PUT, reportData, token);
      console.info(`[异常上报] PUT请求结果: code=${putResp.code}, msg=${putResp.msg}`);
      if (putResp.code === 200) {
        console.info('[异常上报] PUT请求成功');
        return putResp;
      }

      // 尝试PUT请求（Query方式）
      console.info('[异常上报] 尝试PUT Query请求...');
      const putQueryResp = await ApiService.requestExceptionAddByQuery(http.RequestMethod.PUT, reportData, token);
      console.info(`[异常上报] PUT Query请求结果: code=${putQueryResp.code}, msg=${putQueryResp.msg}`);
      if (putQueryResp.code === 200) {
        console.info('[异常上报] PUT Query请求成功');
        return putQueryResp;
      }

      throw new Error(putQueryResp.msg || putResp.msg || postResp.msg || '提交异常上报失败');
    } catch (error) {
      console.error('[异常上报] 提交异常:', error);
      throw new Error((error as Error).message || '提交异常上报失败');
    }
  }

  /**
   * 新增异常记录 (POST /xm/exception)
   * @param data 异常数据
   * @returns Promise<ApiResponse<object>> 提交结果
   */
  static async addException(data: ExceptionAddData): Promise<ApiResponse<object>> {
    return new Promise<ApiResponse<object>>((resolve, reject) => {
      try {
        const httpRequest = http.createHttp();
        const url = `${BASE_URL}/xm/exception`;
        const token = UserManager.getAuthToken();

        // 格式化上报时间为 ISO 8601 格式，精确到秒
        const reportTime = data.reportTime ? data.reportTime : new Date().toISOString().slice(0, 19) + 'Z';

        const payload: ExceptionAddData = {
          taskId: data.taskId,
          taskName: data.taskName || `任务${data.taskId}`,
          exceptionType: data.exceptionType,
          exceptionDetail: data.exceptionDetail,
          reporterName: data.reporterName || '',
          reportTime: reportTime,
          status: data.status || '0',
          remark: data.remark || ''
        };

        const headers: RequestHeader = {
          'Content-Type': 'application/json',
          Authorization: token ? `Bearer ${token}` : undefined
        };

        const requestOptions: RequestOptions = {
          method: http.RequestMethod.POST,
          header: headers,
          extraData: JSON.stringify(payload)
        };

        console.info(`[异常上报][POST] url=${url}`);
        console.info(`[异常上报][POST] body=${JSON.stringify(payload)}`);

        httpRequest.request(url, requestOptions, (err, response) => {
          httpRequest.destroy();

          if (err) {
            console.error('[异常上报][POST] 请求失败:', err);
            reject(err);
            return;
          }

          const resultStr = response?.result ? response.result.toString() : '';
          console.info(`[异常上报][POST] responseCode=${response?.responseCode || -1}, result=${resultStr}`);

          if (response && response.responseCode === 200) {
            try {
              const jsonData: ApiResponse<object> = resultStr ? JSON.parse(resultStr) as ApiResponse<object> : ApiService.createSuccessResponse();
              resolve(jsonData);
            } catch (parseError) {
              console.warn(`[异常上报][POST] 响应非JSON，按成功处理，raw=${resultStr}`);
              resolve(ApiService.createSuccessResponse(resultStr || '操作成功'));
            }
          } else {
            let msg = '';
            try {
              const parsed = resultStr ? JSON.parse(resultStr) as ApiResponse<object> : undefined;
              msg = parsed?.msg || '';
            } catch (parseError) {
              msg = '';
            }
            const errorMessage = msg || `请求失败，状态码: ${response?.responseCode || '未知'}`;
            console.error(errorMessage);
            reject(new Error(errorMessage));
          }
        });
      } catch (error) {
        console.error('[异常上报][POST] API请求异常:', error);
        reject(error);
      }
    });
  }

  /**
   * 修改异常记录 (PUT /xm/exception)
   * @param data 异常数据（必须包含 exceptionId）
   * @returns Promise<ApiResponse<object>> 提交结果
   */
  static async updateException(data: ExceptionUpdateData): Promise<ApiResponse<object>> {
    return new Promise<ApiResponse<object>>((resolve, reject) => {
      try {
        const httpRequest = http.createHttp();
        const url = `${BASE_URL}/xm/exception`;
        const token = UserManager.getAuthToken();

        // 格式化上报时间为 ISO 8601 格式，精确到秒
        const reportTime = data.reportTime ? data.reportTime : new Date().toISOString().slice(0, 19) + 'Z';

        const payload: ExceptionUpdateData = {
          exceptionId: data.exceptionId,
          taskId: data.taskId,
          taskName: data.taskName || '',
          exceptionType: data.exceptionType,
          exceptionDetail: data.exceptionDetail,
          reporterName: data.reporterName || '',
          reportTime: reportTime,
          status: data.status || '0',
          remark: data.remark || ''
        };

        const headers: RequestHeader = {
          'Content-Type': 'application/json',
          Authorization: token ? `Bearer ${token}` : undefined
        };

        const requestOptions: RequestOptions = {
          method: http.RequestMethod.PUT,
          header: headers,
          extraData: JSON.stringify(payload)
        };

        console.info(`[异常上报][PUT] url=${url}`);
        console.info(`[异常上报][PUT] body=${JSON.stringify(payload)}`);

        httpRequest.request(url, requestOptions, (err, response) => {
          httpRequest.destroy();

          if (err) {
            console.error('[异常上报][PUT] 请求失败:', err);
            reject(err);
            return;
          }

          const resultStr = response?.result ? response.result.toString() : '';
          console.info(`[异常上报][PUT] responseCode=${response?.responseCode || -1}, result=${resultStr}`);

          if (response && response.responseCode === 200) {
            try {
              const jsonData: ApiResponse<object> = resultStr ? JSON.parse(resultStr) as ApiResponse<object> : ApiService.createSuccessResponse();
              resolve(jsonData);
            } catch (parseError) {
              console.warn(`[异常上报][PUT] 响应非JSON，按成功处理，raw=${resultStr}`);
              resolve(ApiService.createSuccessResponse(resultStr || '操作成功'));
            }
          } else {
            let msg = '';
            try {
              const parsed = resultStr ? JSON.parse(resultStr) as ApiResponse<object> : undefined;
              msg = parsed?.msg || '';
            } catch (parseError) {
              msg = '';
            }
            const errorMessage = msg || `请求失败，状态码: ${response?.responseCode || '未知'}`;
            console.error(errorMessage);
            reject(new Error(errorMessage));
          }
        });
      } catch (error) {
        console.error('[异常上报][PUT] API请求异常:', error);
        reject(error);
      }
    });
  }

  // ==================== 采摘工相关接口 ====================

  /**
   * 获取采摘计划列表
   * @param pageNum 页码
   * @param pageSize 每页数量
   * @returns Promise<HarvestPlanResponse> 采摘计划列表
   */
  static async getHarvestPlanList(pageNum: number = 1, pageSize: number = 10): Promise<HarvestPlanResponse> {
    return new Promise<HarvestPlanResponse>((resolve, reject) => {
      try {
        const httpRequest = http.createHttp();
        const url = `${BASE_URL}/xm/plan/list?pageNum=${pageNum}&pageSize=${pageSize}`;

        const requestOptions: RequestOptions = {
          method: http.RequestMethod.GET,
          header: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${UserManager.getAuthToken()}`
          }
        };

        console.info(`获取采摘计划列表: ${url}`);

        httpRequest.request(url, requestOptions, (err, response) => {
          httpRequest.destroy();

          if (err) {
            console.error('获取采摘计划列表失败:', err);
            reject(err);
            return;
          }

          if (response && response.responseCode === 200) {
            try {
              const resultStr = response.result.toString();
              console.info('获取采摘计划列表成功:', resultStr);
              const jsonData: HarvestPlanResponse = JSON.parse(resultStr) as HarvestPlanResponse;
              resolve(jsonData);
            } catch (parseError) {
              console.error('解析响应数据失败:', parseError);
              reject(parseError);
            }
          } else {
            const errorMessage = `请求失败，状态码: ${response?.responseCode || '未知'}`;
            console.error(errorMessage);
            reject(new Error(errorMessage));
          }
        });
      } catch (error) {
        console.error('API请求异常:', error);
        reject(error);
      }
    });
  }

  /**
   * 获取采摘计划详情（包含排班/班组/地块/进度记录/日报）
   * @param planId 计划ID
   * @returns Promise<HarvestPlanFullResponse> 采摘计划完整信息
   */
  static async getHarvestPlanFull(planId: string): Promise<HarvestPlanFullResponse> {
    return new Promise<HarvestPlanFullResponse>((resolve, reject) => {
      try {
        const httpRequest = http.createHttp();
        const url = `${BASE_URL}/xm/plan/full/${planId}`;

        const requestOptions: RequestOptions = {
          method: http.RequestMethod.GET,
          header: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${UserManager.getAuthToken()}`
          }
        };

        console.info(`获取采摘计划详情: ${url}`);

        httpRequest.request(url, requestOptions, (err, response) => {
          httpRequest.destroy();

          if (err) {
            console.error('获取采摘计划详情失败:', err);
            reject(err);
            return;
          }

          if (response && response.responseCode === 200) {
            try {
              const resultStr = response.result.toString();
              console.info('获取采摘计划详情成功:', resultStr);
              const jsonData: HarvestPlanFullResponse = JSON.parse(resultStr) as HarvestPlanFullResponse;
              resolve(jsonData);
            } catch (parseError) {
              console.error('解析响应数据失败:', parseError);
              reject(parseError);
            }
          } else {
            const errorMessage = `请求失败，状态码: ${response?.responseCode || '未知'}`;
            console.error(errorMessage);
            reject(new Error(errorMessage));
          }
        });
      } catch (error) {
        console.error('API请求异常:', error);
        reject(error);
      }
    });
  }

  /**
   * 获取采摘计划进度
   * @param planId 计划ID
   * @returns Promise<HarvestPlanProgressResponse> 采摘计划进度
   */
  static async getHarvestPlanProgress(planId: string): Promise<HarvestPlanProgressResponse> {
    return new Promise<HarvestPlanProgressResponse>((resolve, reject) => {
      try {
        const httpRequest = http.createHttp();
        const url = `${BASE_URL}/xm/plan/progress/${planId}`;

        const requestOptions: RequestOptions = {
          method: http.RequestMethod.GET,
          header: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${UserManager.getAuthToken()}`
          }
        };

        console.info(`获取采摘计划进度: ${url}`);

        httpRequest.request(url, requestOptions, (err, response) => {
          httpRequest.destroy();

          if (err) {
            console.error('获取采摘计划进度失败:', err);
            reject(err);
            return;
          }

          if (response && response.responseCode === 200) {
            try {
              const resultStr = response.result.toString();
              console.info('获取采摘计划进度成功:', resultStr);
              const jsonData: HarvestPlanProgressResponse = JSON.parse(resultStr) as HarvestPlanProgressResponse;
              resolve(jsonData);
            } catch (parseError) {
              console.error('解析响应数据失败:', parseError);
              reject(parseError);
            }
          } else {
            const errorMessage = `请求失败，状态码: ${response?.responseCode || '未知'}`;
            console.error(errorMessage);
            reject(new Error(errorMessage));
          }
        });
      } catch (error) {
        console.error('API请求异常:', error);
        reject(error);
      }
    });
  }

  /**
   * 接收采摘任务
   * @param planId 计划ID
   * @returns Promise<ApiResponse<object>> 接收结果
   */
  static async acceptHarvestTask(planId: string, taskId: string, operatorId: string): Promise<ApiResponse<object>> {
    return new Promise<ApiResponse<object>>((resolve, reject) => {
      try {
        const httpRequest = http.createHttp();
        
        // 构造请求数据
        const requestData: AcceptHarvestTaskRequest = {
          planId: planId,
          taskId: taskId,
          taskStatus: '进行中', // 使用字符串状态
          operatorId: operatorId
        };
        
        const url = `${BASE_URL}/xm/harvesting`;

        const requestOptions: RequestOptions = {
          method: http.RequestMethod.PUT,
          header: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${UserManager.getAuthToken()}`
          },
          extraData: JSON.stringify(requestData)
        };

        console.info(`接收采摘任务: ${url}, 请求数据: ${JSON.stringify(requestData)}`);

        httpRequest.request(url, requestOptions, (err, response) => {
          httpRequest.destroy();

          if (err) {
            console.error('接收采摘任务失败:', err);
            reject(err);
            return;
          }

          if (response && response.responseCode === 200) {
            try {
              const resultStr = response.result.toString();
              console.info('接收采摘任务成功:', resultStr);
              if (resultStr) {
                const jsonData: ApiResponse<object> = JSON.parse(resultStr) as ApiResponse<object>;
                resolve(jsonData);
              } else {
                // 处理空响应
                resolve(ApiService.createSuccessResponse());
              }
            } catch (parseError) {
              console.error('解析响应数据失败:', parseError);
              // 解析失败时返回成功响应
              resolve(ApiService.createSuccessResponse());
            }
          } else {
            const errorMessage = `请求失败，状态码: ${response?.responseCode || '未知'}`;
            console.error(errorMessage);
            reject(new Error(errorMessage));
          }
        });
      } catch (error) {
        console.error('API请求异常:', error);
        reject(error);
      }
    });
  }

  /**
   * 上报采摘工作量
   * @param planId 计划ID
   * @param weight 采摘重量(kg)
   * @param photoUrls 照片URL列表
   * @returns Promise<ApiResponse<object>> 上报结果
   */
  static async reportHarvestWork(planId: string, weight: number, photoUrls: string[]): Promise<ApiResponse<object>> {
    return new Promise<ApiResponse<object>>((resolve, reject) => {
      try {
        const httpRequest = http.createHttp();
        const photoUrlsParam = photoUrls.join(',');
        const url = `${BASE_URL}/xm/harvesting/report?planId=${planId}&weight=${weight}&photoUrls=${encodeURIComponent(photoUrlsParam)}&reportTime=${encodeURIComponent(new Date().toISOString())}`;

        const requestOptions: RequestOptions = {
          method: http.RequestMethod.GET,
          header: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${UserManager.getAuthToken()}`
          }
        };

        console.info(`上报采摘工作量: ${url}`);

        httpRequest.request(url, requestOptions, (err, response) => {
          httpRequest.destroy();

          if (err) {
            console.error('上报采摘工作量失败:', err);
            reject(err);
            return;
          }

          if (response && response.responseCode === 200) {
            try {
              const resultStr = response.result.toString();
              console.info('上报采摘工作量成功:', resultStr);
              if (resultStr) {
                const jsonData: ApiResponse<object> = JSON.parse(resultStr) as ApiResponse<object>;
                resolve(jsonData);
              } else {
                // 处理空响应
                resolve(ApiService.createSuccessResponse());
              }
            } catch (parseError) {
              console.error('解析响应数据失败:', parseError);
              // 解析失败时返回成功响应
              resolve(ApiService.createSuccessResponse());
            }
          } else {
            const errorMessage = `请求失败，状态码: ${response?.responseCode || '未知'}`;
            console.error(errorMessage);
            reject(new Error(errorMessage));
          }
        });
      } catch (error) {
        console.error('API请求异常:', error);
        reject(error);
      }
    });
  }

  /**
   * 完成采摘任务
   * @param planId 计划ID
   * @param taskId 任务ID
   * @param photoUrls 完成照片URL列表
   * @returns Promise<ApiResponse<object>> 完成结果
   */
  static async completeHarvestTask(planId: string, taskId: string, photoUrls: string[]): Promise<ApiResponse<object>> {
    return new Promise<ApiResponse<object>>((resolve, reject) => {
      try {
        const httpRequest = http.createHttp();
        
        // 构造请求数据
        const photoUrlsParam = photoUrls.join(',');
        const requestData: CompleteHarvestTaskRequest = {
          taskId: taskId,
          planId: planId,
          taskStatus: '已完成', // 使用字符串状态
          photoUrls: photoUrlsParam,
          completeTime: new Date().toISOString()
        };
        
        const url = `${BASE_URL}/xm/harvesting`;
        
        const requestOptions: RequestOptions = {
          method: http.RequestMethod.PUT,
          header: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${UserManager.getAuthToken()}`
          },
          extraData: JSON.stringify(requestData)
        };

        console.info(`完成采摘任务: ${url}, 请求数据: ${JSON.stringify(requestData)}`);

        httpRequest.request(url, requestOptions, (err, response) => {
          httpRequest.destroy();

          if (err) {
            const errorMessage = `完成采摘任务失败: ${JSON.stringify(err)}`;
            console.error(errorMessage);
            reject(new Error(errorMessage));
            return;
          }

          if (response && response.responseCode === 200) {
            try {
              const resultStr = response.result.toString();
              console.info('完成采摘任务响应原始数据:', resultStr);
              if (resultStr) {
                const jsonData: ApiResponse<object> = JSON.parse(resultStr) as ApiResponse<object>;
                console.info('完成采摘任务响应解析后:', JSON.stringify(jsonData));
                resolve(jsonData);
              } else {
                // 处理空响应
                console.info('完成采摘任务响应为空，返回默认成功');
                resolve(ApiService.createSuccessResponse());
              }
            } catch (parseError) {
              const errorMessage = `解析响应数据失败: ${JSON.stringify(parseError)}`;
              console.error(errorMessage);
              reject(new Error(errorMessage));
            }
          } else {
            const errorMessage = `请求失败，状态码: ${response?.responseCode || '未知'}, 响应内容: ${response?.result?.toString() || '无'}`;
            console.error(errorMessage);
            reject(new Error(errorMessage));
          }
        });
      } catch (error) {
        const errorMessage = `API请求异常: ${JSON.stringify(error)}`;
        console.error(errorMessage);
        reject(new Error(errorMessage));
      }
    });
  }

  /**
   * 采摘任务扫码交接
   * @param planId 计划ID
   * @param qrCode 二维码内容
   * @returns Promise<ApiResponse<object>> 交接结果
   */
  static async harvestHandover(planId: string, qrCode: string): Promise<ApiResponse<object>> {
    return new Promise<ApiResponse<object>>((resolve, reject) => {
      try {
        const httpRequest = http.createHttp();
        const url = `${BASE_URL}/xm/harvesting/handover?planId=${planId}&qrCode=${encodeURIComponent(qrCode)}&handoverTime=${encodeURIComponent(new Date().toISOString())}`;

        const requestOptions: RequestOptions = {
          method: http.RequestMethod.GET,
          header: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${UserManager.getAuthToken()}`
          }
        };

        console.info(`采摘任务扫码交接: ${url}`);

        httpRequest.request(url, requestOptions, (err, response) => {
          httpRequest.destroy();

          if (err) {
            console.error('采摘任务扫码交接失败:', err);
            reject(err);
            return;
          }

          if (response && response.responseCode === 200) {
            try {
              const resultStr = response.result.toString();
              console.info('采摘任务扫码交接成功:', resultStr);
              if (resultStr) {
                const jsonData: ApiResponse<object> = JSON.parse(resultStr) as ApiResponse<object>;
                resolve(jsonData);
              } else {
                // 处理空响应
                resolve(ApiService.createSuccessResponse());
              }
            } catch (parseError) {
              console.error('解析响应数据失败:', parseError);
              // 解析失败时返回成功响应
              resolve(ApiService.createSuccessResponse());
            }
          } else {
            const errorMessage = `请求失败，状态码: ${response?.responseCode || '未知'}`;
            console.error(errorMessage);
            reject(new Error(errorMessage));
          }
        });
      } catch (error) {
        console.error('API请求异常:', error);
        reject(error);
      }
    });
  }

  /**
   * 编辑/更新采摘任务
   * @param task 采摘任务数据
   * @returns Promise<ApiResponse<object>> 更新结果
   */
  static async editHarvestTask(task: HarvestItem): Promise<ApiResponse<object>> {
    return new Promise<ApiResponse<object>>((resolve, reject) => {
      try {
        const httpRequest = http.createHttp();
        const url = `${BASE_URL}/xm/harvesting/edit?taskId=${task.taskId}&planId=${task.planId}&harvestArea=${encodeURIComponent(task.harvestArea || '')}&harvestRoute=${encodeURIComponent(task.harvestRoute || '')}&taskStatus=${encodeURIComponent(task.taskStatus || '')}&reportTime=${encodeURIComponent(task.reportTime || '')}&salaryStandard=${task.salaryStandard || 0}&laborFee=${task.laborFee || 0}&startTime=${encodeURIComponent(task.startTime || '')}&endTime=${encodeURIComponent(task.endTime || '')}&remark=${encodeURIComponent(task.remark || '')}`;

        const requestOptions: RequestOptions = {
          method: http.RequestMethod.GET,
          header: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${UserManager.getAuthToken()}`
          }
        };

        console.info(`编辑采摘任务: ${url}`);

        httpRequest.request(url, requestOptions, (err, response) => {
          httpRequest.destroy();

          if (err) {
            console.error('编辑采摘任务失败:', err);
            reject(err);
            return;
          }

          if (response && response.responseCode === 200) {
            try {
              const resultStr = response.result.toString();
              console.info('编辑采摘任务成功:', resultStr);
              if (resultStr) {
                const jsonData: ApiResponse<object> = JSON.parse(resultStr) as ApiResponse<object>;
                resolve(jsonData);
              } else {
                // 处理空响应
                resolve(ApiService.createSuccessResponse());
              }
            } catch (parseError) {
              console.error('解析响应数据失败:', parseError);
              // 解析失败时返回成功响应
              resolve(ApiService.createSuccessResponse());
            }
          } else {
            const errorMessage = `请求失败，状态码: ${response?.responseCode || '未知'}`;
            console.error(errorMessage);
            reject(new Error(errorMessage));
          }
        });
      } catch (error) {
        console.error('API请求异常:', error);
        reject(error);
      }
    });
  }

  // ==================== 薪资相关接口 ====================

  /**
   * 获取我的工资单列表
   * @param userId 员工用户ID (必填)
   * @param salaryMonth 薪资月份 (YYYY-MM，可选)
   * @returns Promise<SalaryPayrollResponse> 工资单列表
   */
  static async getMySalaryList(userId: string, salaryMonth?: string): Promise<SalaryPayrollResponse> {
    try {
      const httpRequest = http.createHttp();
      let url = `${BASE_URL}/xm/salary/payroll/my/list`;
      
      // 添加查询参数
      let queryString = `userId=${userId}`;
      if (salaryMonth) {
        queryString += `&salaryMonth=${salaryMonth}`;
      }
      url += `?${queryString}`;

      // 构建请求头
      const headers: RequestHeader = {
        'Content-Type': 'application/json'
      };
      
      // 只有当token存在时才添加Authorization头
      const token = await UserManager.getAuthTokenAsync();
      if (token) {
        headers.Authorization = `Bearer ${token}`;
        console.info('添加Authorization头，token长度:', token.length);
      } else {
        console.info('未获取到token，不添加Authorization头');
      }
      
      const requestOptions: RequestOptions = {
        method: http.RequestMethod.GET,
        header: headers
      };

      console.info(`获取我的工资单列表: ${url}`);

      return new Promise<SalaryPayrollResponse>((resolve, reject) => {
        httpRequest.request(url, requestOptions, (err, response) => {
          httpRequest.destroy();

          if (err) {
            console.error('获取工资单列表失败:', err);
            // 失败时返回空数据
            const emptyResponse: SalaryPayrollResponse = {
              code: 200,
              msg: 'success',
              data: []
            };
            resolve(emptyResponse);
            return;
          }

          if (response && response.responseCode === 200) {
            let resultStr = '';
            try {
              resultStr = response.result.toString();
              console.info('获取工资单列表成功，响应长度:', resultStr.length);
              console.info('获取工资单列表响应:', resultStr);
              
              // 检查响应内容是否为空
              if (!resultStr || resultStr.trim() === '') {
                console.error('响应内容为空');
                const emptyResponse: SalaryPayrollResponse = {
                  code: 200,
                  msg: 'success',
                  data: []
                };
                resolve(emptyResponse);
                return;
              }
              
              // 尝试解析响应数据
              const responseObj: SalaryPayrollResponse = JSON.parse(resultStr) as SalaryPayrollResponse;
              console.info('解析后的数据:', JSON.stringify(responseObj));
              
              // 检查数据结构
              if (responseObj.code === 200) {
                // 适配不同的数据结构
                if (responseObj.data) {
                  console.info('工资数据数量:', responseObj.data.length);
                  // 标准格式
                  resolve(responseObj);
                } else {
                  console.info('响应中没有data字段');
                  // 空数据
                  const emptyResponse: SalaryPayrollResponse = {
                    code: 200,
                    msg: 'success',
                    data: []
                  };
                  resolve(emptyResponse);
                }
              } else {
                console.error('API返回错误:', responseObj.msg || '未知错误');
                // 即使API返回错误也返回空数据
                const emptyResponse: SalaryPayrollResponse = {
                  code: 200,
                  msg: 'success',
                  data: []
                };
                resolve(emptyResponse);
              }
            } catch (parseError) {
              console.error('解析响应数据失败:', parseError);
              console.error('原始响应数据:', resultStr);
              // 尝试返回空数据而不是失败
              const emptyResponse: SalaryPayrollResponse = {
                code: 200,
                msg: 'success',
                data: []
              };
              resolve(emptyResponse);
            }
          } else {
            const errorMessage = `请求失败，状态码: ${response?.responseCode || '未知'}`;
            console.error(errorMessage);
            console.error('响应详情:', JSON.stringify(response));
            // 即使失败也返回空数据，避免应用崩溃
            const emptyResponse: SalaryPayrollResponse = {
              code: 200,
              msg: 'success',
              data: []
            };
            resolve(emptyResponse);
          }
        });
      });
    } catch (error) {
      console.error('API请求异常:', error);
      // 异常时也返回空数据
      const emptyResponse: SalaryPayrollResponse = {
        code: 200,
        msg: 'success',
        data: []
      };
      return emptyResponse;
    }
  }

  /**
   * 获取工资单列表
   * @param pageNum 页码
   * @param pageSize 每页数量
   * @param userId 用户ID（可选，如果不传则使用当前登录用户）
   * @param salaryMonth 薪资月份（可选，YYYY-MM格式）
   * @returns Promise<SalaryPayrollResponse> 工资单列表
   */
  static async getSalaryPayrollList(pageNum: number = 1, pageSize: number = 20, userId?: string, salaryMonth?: string): Promise<SalaryPayrollResponse> {
    try {
      const httpRequest = http.createHttp();
      
      // 获取当前用户ID
      const currentUser = UserManager.getCurrentUser();
      const currentUserId = currentUser?.userId || '';
      const targetUserId = userId || currentUserId;
      
      let url = `${BASE_URL}/xm/salary/payroll/my/list?userId=${targetUserId}`;
      
      // 添加月份参数
      if (salaryMonth) {
        url += `&salaryMonth=${salaryMonth}`;
      }
      
      // 构建请求头
      const headers: RequestHeader = {
        'Content-Type': 'application/json'
      };
      
      // 只有当token存在时才添加Authorization头
      const token = await UserManager.getAuthTokenAsync();
      if (token) {
        headers.Authorization = `Bearer ${token}`;
        console.info('添加Authorization头，token长度:', token.length);
      } else {
        console.info('未获取到token，不添加Authorization头');
      }
      
      const requestOptions: RequestOptions = {
        method: http.RequestMethod.GET,
        header: headers
      };

      console.info(`获取工资单列表: ${url}`);

      return new Promise<SalaryPayrollResponse>((resolve, reject) => {
        httpRequest.request(url, requestOptions, (err, response) => {
          httpRequest.destroy();

          if (err) {
            console.error('获取工资单列表失败:', err);
            // 失败时返回空数据
            const emptyResponse: SalaryPayrollResponse = {
              code: 200,
              msg: 'success',
              data: []
            };
            resolve(emptyResponse);
            return;
          }

          if (response && response.responseCode === 200) {
            let resultStr = '';
            try {
              resultStr = response.result.toString();
              console.info('获取工资单列表成功，响应长度:', resultStr.length);
              console.info('获取工资单列表响应:', resultStr);
              
              // 检查响应内容是否为空
              if (!resultStr || resultStr.trim() === '') {
                console.error('响应内容为空');
                const emptyResponse: SalaryPayrollResponse = {
                  code: 200,
                  msg: 'success',
                  data: []
                };
                resolve(emptyResponse);
                return;
              }
              
              // 尝试解析响应数据
              const responseObj: SalaryPayrollResponse = JSON.parse(resultStr) as SalaryPayrollResponse;
              console.info('解析后的数据:', JSON.stringify(responseObj));
              
              // 检查数据结构
              if (responseObj.code === 200) {
                // 适配不同的数据结构
                if (responseObj.data) {
                  console.info('工资数据数量:', responseObj.data.length);
                  // 标准格式
                  resolve(responseObj);
                } else {
                  console.info('响应中没有data字段');
                  // 空数据
                  const emptyResponse: SalaryPayrollResponse = {
                    code: 200,
                    msg: 'success',
                    data: []
                  };
                  resolve(emptyResponse);
                }
              } else {
                console.error('API返回错误:', responseObj.msg || '未知错误');
                // 即使API返回错误也返回空数据
                const emptyResponse: SalaryPayrollResponse = {
                  code: 200,
                  msg: 'success',
                  data: []
                };
                resolve(emptyResponse);
              }
            } catch (parseError) {
              console.error('解析响应数据失败:', parseError);
              console.error('原始响应数据:', resultStr);
              // 尝试返回空数据而不是失败
              const emptyResponse: SalaryPayrollResponse = {
                code: 200,
                msg: 'success',
                data: []
              };
              resolve(emptyResponse);
            }
          } else {
            const errorMessage = `请求失败，状态码: ${response?.responseCode || '未知'}`;
            console.error(errorMessage);
            console.error('响应详情:', JSON.stringify(response));
            // 即使失败也返回空数据，避免应用崩溃
            const emptyResponse: SalaryPayrollResponse = {
              code: 200,
              msg: 'success',
              data: []
            };
            resolve(emptyResponse);
          }
        });
      });
    } catch (error) {
      console.error('API请求异常:', error);
      // 异常时也返回空数据
      const emptyResponse: SalaryPayrollResponse = {
        code: 200,
        msg: 'success',
        data: []
      };
      return emptyResponse;
    }
  }

  /**
   * 获取工资单详情
   * @param salaryId 工资单ID
   * @returns Promise<SalaryPayrollDetailResponse> 工资单详情
   */
  static async getSalaryDetail(salaryId: string): Promise<SalaryPayrollDetailResponse> {
    try {
      const httpRequest = http.createHttp();
      const url = `${BASE_URL}/xm/salary/payroll/slip/${salaryId}`;

      // 构建请求头
      const headers: RequestHeader = {
        'Content-Type': 'application/json'
      };
      
      // 只有当token存在时才添加Authorization头
      const token = await UserManager.getAuthTokenAsync();
      if (token) {
        headers.Authorization = `Bearer ${token}`;
        console.info('添加Authorization头，token长度:', token.length);
      } else {
        console.info('未获取到token，不添加Authorization头');
      }
      
      const requestOptions: RequestOptions = {
        method: http.RequestMethod.GET,
        header: headers
      };

      console.info(`获取工资单详情: ${url}`);

      return new Promise<SalaryPayrollDetailResponse>((resolve, reject) => {
        httpRequest.request(url, requestOptions, (err, response) => {
          httpRequest.destroy();

          if (err) {
            console.error('获取工资单详情失败:', err);
            // 失败时返回空数据
            const emptyResponse: SalaryPayrollDetailResponse = {
              code: 200,
              msg: 'success',
              data: {
                salaryId: '',
                userId: '',
                account: '',
                userName: '',
                roleId: '',
                roleName: '',
                salaryMonth: '',
                workStats: [],
                salaryComponents: [],
                totalSalary: 0,
                taskBonus: 0,
                actualSalary: 0,
                salaryStatus: ''
              }
            };
            resolve(emptyResponse);
            return;
          }

          if (response && response.responseCode === 200) {
            let resultStr = '';
            try {
              resultStr = response.result.toString();
              console.info('获取工资单详情成功，响应长度:', resultStr.length);
              console.info('获取工资单详情响应:', resultStr);
              
              // 检查响应内容是否为空
              if (!resultStr || resultStr.trim() === '') {
                console.error('响应内容为空');
                const emptyResponse: SalaryPayrollDetailResponse = {
                  code: 200,
                  msg: 'success',
                  data: {
                    salaryId: '',
                    userId: '',
                    account: '',
                    userName: '',
                    roleId: '',
                    roleName: '',
                    salaryMonth: '',
                    workStats: [],
                    salaryComponents: [],
                    totalSalary: 0,
                    taskBonus: 0,
                    actualSalary: 0,
                    salaryStatus: ''
                  }
                };
                resolve(emptyResponse);
                return;
              }
              
              // 尝试解析响应数据
              const responseObj: SalaryPayrollDetailResponse = JSON.parse(resultStr) as SalaryPayrollDetailResponse;
              console.info('解析后的数据:', JSON.stringify(responseObj));
              
              // 检查数据结构
              if (responseObj.code === 200) {
                // 标准格式
                resolve(responseObj);
              } else {
                console.error('API返回错误:', responseObj.msg || '未知错误');
                // 即使API返回错误也返回空数据
                const emptyResponse: SalaryPayrollDetailResponse = {
                  code: 200,
                  msg: 'success',
                  data: {
                    salaryId: '',
                    userId: '',
                    account: '',
                    userName: '',
                    roleId: '',
                    roleName: '',
                    salaryMonth: '',
                    workStats: [],
                    salaryComponents: [],
                    totalSalary: 0,
                    taskBonus: 0,
                    actualSalary: 0,
                    salaryStatus: ''
                  }
                };
                resolve(emptyResponse);
              }
            } catch (parseError) {
              console.error('解析响应数据失败:', parseError);
              console.error('原始响应数据:', resultStr);
              // 尝试返回空数据而不是失败
              const emptyResponse: SalaryPayrollDetailResponse = {
                code: 200,
                msg: 'success',
                data: {
                  salaryId: '',
                  userId: '',
                  account: '',
                  userName: '',
                  roleId: '',
                  roleName: '',
                  salaryMonth: '',
                  workStats: [],
                  salaryComponents: [],
                  totalSalary: 0,
                  taskBonus: 0,
                  actualSalary: 0,
                  salaryStatus: ''
                }
              };
              resolve(emptyResponse);
            }
          } else {
            const errorMessage = `请求失败，状态码: ${response?.responseCode || '未知'}`;
            console.error(errorMessage);
            console.error('响应详情:', JSON.stringify(response));
            // 即使失败也返回空数据，避免应用崩溃
            const emptyResponse: SalaryPayrollDetailResponse = {
              code: 200,
              msg: 'success',
              data: {
                salaryId: '',
                userId: '',
                account: '',
                userName: '',
                roleId: '',
                roleName: '',
                salaryMonth: '',
                workStats: [],
                salaryComponents: [],
                totalSalary: 0,
                taskBonus: 0,
                actualSalary: 0,
                salaryStatus: ''
              }
            };
            resolve(emptyResponse);
          }
        });
      });
    } catch (error) {
      console.error('API请求异常:', error);
      // 异常时也返回空数据
      const emptyResponse: SalaryPayrollDetailResponse = {
        code: 200,
        msg: 'success',
        data: {
          salaryId: '',
          userId: '',
          account: '',
          userName: '',
          roleId: '',
          roleName: '',
          salaryMonth: '',
          workStats: [],
          salaryComponents: [],
          totalSalary: 0,
          taskBonus: 0,
          actualSalary: 0,
          salaryStatus: ''
        }
      };
      return emptyResponse;
    }
  }

  // ==================== 考勤相关 API ====================

  /**
   * 获取我的考勤记录列表
   * @returns Promise<AttendanceListResponse> 考勤记录列表
   */
  static async getMyAttendanceList(): Promise<AttendanceListResponse> {
    return new Promise<AttendanceListResponse>(async (resolve, reject) => {
      try {
        const httpRequest = http.createHttp();
        const url = `${BASE_URL}/xm/attendance/list`;

        // 获取用户token（使用异步方法）
        const token = await UserManager.getAuthTokenAsync();
        console.info(`获取到的token: ${token ? '存在' : '不存在'}, 长度: ${token?.length || 0}`);

        const requestOptions: RequestOptions = {
          method: http.RequestMethod.GET,
          header: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          }
        };

        console.info(`获取考勤记录列表: ${url}`);

        httpRequest.request(url, requestOptions, (err, response) => {
          httpRequest.destroy();

          if (err) {
            console.error('获取考勤记录列表失败:', err);
            reject(err);
            return;
          }

          if (response && response.responseCode === 200) {
            try {
              const resultStr = response.result.toString();
              console.info('获取考勤记录列表成功:', resultStr);
              const jsonData: AttendanceListResponse = JSON.parse(resultStr) as AttendanceListResponse;
              console.info('解析后的考勤记录数量:', jsonData.rows?.length || 0);
              resolve(jsonData);
            } catch (parseError) {
              console.error('解析响应数据失败:', parseError);
              reject(parseError);
            }
          } else {
            const errorMessage = `请求失败，状态码: ${response?.responseCode || '未知'}`;
            console.error(errorMessage);
            reject(new Error(errorMessage));
          }
        });
      } catch (error) {
        console.error('API请求异常:', error);
        reject(error);
      }
    });
  }

  /**
   * 获取我的考勤月统计
   * @param month 月份 (YYYY-MM)
   * @returns Promise<AttendanceStatResponse> 考勤统计
   */
  static async getMyAttendanceStat(month: string): Promise<AttendanceStatResponse> {
    return new Promise<AttendanceStatResponse>((resolve, reject) => {
      try {
        const httpRequest = http.createHttp();
        const url = `${BASE_URL}/xm/attendance/my/stat?month=${month}`;

        // 获取用户token
        const token = UserManager.getAuthToken();

        const requestOptions: RequestOptions = {
          method: http.RequestMethod.GET,
          header: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          }
        };

        console.info(`获取考勤月统计: ${url}`);

        httpRequest.request(url, requestOptions, (err, response) => {
          httpRequest.destroy();

          if (err) {
            console.error('获取考勤月统计失败:', err);
            reject(err);
            return;
          }

          if (response && response.responseCode === 200) {
            try {
              const resultStr = response.result.toString();
              console.info('获取考勤月统计成功:', resultStr);
              const jsonData: AttendanceStatResponse = JSON.parse(resultStr) as AttendanceStatResponse;
              resolve(jsonData);
            } catch (parseError) {
              console.error('解析响应数据失败:', parseError);
              reject(parseError);
            }
          } else {
            const errorMessage = `请求失败，状态码: ${response?.responseCode || '未知'}`;
            console.error(errorMessage);
            reject(new Error(errorMessage));
          }
        });
      } catch (error) {
        console.error('API请求异常:', error);
        reject(error);
      }
    });
  }

  /**
   * 获取无人机列表
   * @returns Promise<DroneListResponse> 无人机列表
   */
  static async getDroneList(): Promise<DroneListResponse> {
    return new Promise<DroneListResponse>((resolve, reject) => {
      try {
        const httpRequest = http.createHttp();
        const url = `${BASE_URL}/xm/device/list`;

        // 获取用户token
        const token = UserManager.getAuthToken();

        const requestOptions: RequestOptions = {
          method: http.RequestMethod.GET,
          header: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          }
        };

        console.info(`获取无人机列表: ${url}`);

        httpRequest.request(url, requestOptions, (err, response) => {
          httpRequest.destroy();

          if (err) {
            console.error('获取无人机列表失败:', err);
            reject(err);
            return;
          }

          if (response && response.responseCode === 200) {
            try {
              const resultStr = response.result.toString();
              console.info('获取无人机列表成功:', resultStr);
              const jsonData = JSON.parse(resultStr) as DroneListResponse;
              resolve(jsonData);
            } catch (parseError) {
              console.error('解析响应数据失败:', parseError);
              reject(parseError);
            }
          } else {
            const errorMessage = `请求失败，状态码: ${response?.responseCode || '未知'}`;
            console.error(errorMessage);
            reject(new Error(errorMessage));
          }
        });
      } catch (error) {
        console.error('API请求异常:', error);
        reject(error);
      }
    });
  }

  /**
   * 更新无人机状态
   * @param droneId 无人机ID
   * @param status 状态
   * @param maintenanceLog 维护记录
   * @returns Promise<ApiResponse<object>> 更新结果
   */
  static async updateDroneStatus(droneId: string, status: string, maintenanceLog: string): Promise<ApiResponse<object>> {
    return new Promise<ApiResponse<object>>((resolve, reject) => {
      try {
        const httpRequest = http.createHttp();
        const url = `${BASE_URL}/xm/device`;

        // 获取用户token
        const token = UserManager.getAuthToken();

        const updateData: DroneUpdateRequest = {
          droneId: droneId,
          status: status,
          maintenanceLog: maintenanceLog,
          updateTime: new Date().toISOString().slice(0, 19).replace('T', ' ')
        };

        const requestOptions: RequestOptions = {
          method: http.RequestMethod.PUT,
          header: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          extraData: updateData
        };

        console.info(`更新无人机状态: ${url}`, requestOptions.extraData);

        httpRequest.request(url, requestOptions, (err, response) => {
          httpRequest.destroy();

          if (err) {
            console.error('更新无人机状态失败:', err);
            reject(err);
            return;
          }

          if (response && response.responseCode === 200) {
            try {
              const resultStr = response.result.toString();
              console.info('更新无人机状态成功:', resultStr);
              const jsonData: ApiResponse<object> = JSON.parse(resultStr) as ApiResponse<object>;
              resolve(jsonData);
            } catch (parseError) {
              console.error('解析响应数据失败:', parseError);
              reject(parseError);
            }
          } else {
            const errorMessage = `请求失败，状态码: ${response?.responseCode || '未知'}`;
            console.error(errorMessage);
            reject(new Error(errorMessage));
          }
        });
      } catch (error) {
        console.error('API请求异常:', error);
        reject(error);
      }
    });
  }

  /**
   * 移动打卡
   * @param punchData 打卡数据
   * @returns Promise<ApiResponse<object>> 打卡结果
   */
  static async punchAttendance(punchData: PunchRequest): Promise<ApiResponse<object>> {
    return new Promise<ApiResponse<object>>((resolve, reject) => {
      try {
        const httpRequest = http.createHttp();
        const url = `${BASE_URL}/xm/attendance/punch`;

        // 获取用户token
        const token = UserManager.getAuthToken();

        const requestOptions: RequestOptions = {
          method: http.RequestMethod.POST,
          header: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          extraData: JSON.stringify(punchData)
        };

        console.info(`移动打卡: ${url}`, JSON.stringify(punchData));

        httpRequest.request(url, requestOptions, (err, response) => {
          httpRequest.destroy();

          if (err) {
            console.error('移动打卡失败:', err);
            reject(err);
            return;
          }

          if (response && response.responseCode === 200) {
            try {
              const resultStr = response.result.toString();
              console.info('移动打卡成功:', resultStr);
              const jsonData: ApiResponse<object> = JSON.parse(resultStr) as ApiResponse<object>;
              resolve(jsonData);
            } catch (parseError) {
              console.error('解析响应数据失败:', parseError);
              reject(parseError);
            }
          } else {
            const errorMessage = `请求失败，状态码: ${response?.responseCode || '未知'}`;
            console.error(errorMessage);
            reject(new Error(errorMessage));
          }
        });
      } catch (error) {
        console.error('API请求异常:', error);
        reject(error);
      }
    });
  }

  /**
   * 拒绝运输任务
   * @param transportTaskId 运输任务ID
   * @returns Promise<ApiResponse<object>> 拒绝结果
   */
  static async rejectTransportTask(transportTaskId: string): Promise<ApiResponse<object>> {
    return new Promise<ApiResponse<object>>((resolve, reject) => {
      try {
        const httpRequest = http.createHttp();
        const url = `${BASE_URL}/xm/transport/reject`;

        const requestOptions: RequestOptions = {
          method: http.RequestMethod.POST,
          header: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${UserManager.getAuthToken()}`
          },
          extraData: JSON.stringify({
            transportTaskId: transportTaskId
          })
        };

        console.info(`拒绝运输任务: ${url}`, { transportTaskId });

        httpRequest.request(url, requestOptions, (err, response) => {
          httpRequest.destroy();

          if (err) {
            console.error('拒绝运输任务失败:', err);
            reject(err);
            return;
          }

          if (response && response.responseCode === 200) {
            try {
              const resultStr = response.result.toString();
              console.info('拒绝运输任务成功:', resultStr);
              const jsonData: ApiResponse<object> = JSON.parse(resultStr) as ApiResponse<object>;
              resolve(jsonData);
            } catch (parseError) {
              console.error('解析响应数据失败:', parseError);
              reject(parseError);
            }
          } else {
            const errorMessage = `请求失败，状态码: ${response?.responseCode || '未知'}`;
            console.error(errorMessage);
            reject(new Error(errorMessage));
          }
        });
      } catch (error) {
        console.error('API请求异常:', error);
        reject(error);
      }
    });
  }

  /**
   * 确认装载完成
   * @param transportTaskId 运输任务ID
   * @returns Promise<ApiResponse<object>> 确认结果
   */
  static async confirmLoadComplete(transportTaskId: string): Promise<ApiResponse<object>> {
    return new Promise<ApiResponse<object>>((resolve, reject) => {
      try {
        const httpRequest = http.createHttp();
        const url = `${BASE_URL}/xm/transport/load-complete`;

        const requestOptions: RequestOptions = {
          method: http.RequestMethod.POST,
          header: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${UserManager.getAuthToken()}`
          },
          extraData: JSON.stringify({
            transportTaskId: transportTaskId
          })
        };

        console.info(`确认装载完成: ${url}`, { transportTaskId });

        httpRequest.request(url, requestOptions, (err, response) => {
          httpRequest.destroy();

          if (err) {
            console.error('确认装载完成失败:', err);
            reject(err);
            return;
          }

          if (response && response.responseCode === 200) {
            try {
              const resultStr = response.result.toString();
              console.info('确认装载完成成功:', resultStr);
              const jsonData: ApiResponse<object> = JSON.parse(resultStr) as ApiResponse<object>;
              resolve(jsonData);
            } catch (parseError) {
              console.error('解析响应数据失败:', parseError);
              reject(parseError);
            }
          } else {
            const errorMessage = `请求失败，状态码: ${response?.responseCode || '未知'}`;
            console.error(errorMessage);
            reject(new Error(errorMessage));
          }
        });
      } catch (error) {
        console.error('API请求异常:', error);
        reject(error);
      }
    });
  }

  /**
   * 上报送达结果
   * @param transportTaskId 运输任务ID
   * @param deliveryData 送达数据
   * @returns Promise<ApiResponse<object>> 上报结果
   */
  static async reportDeliveryResult(transportTaskId: string, deliveryData: DeliveryData): Promise<ApiResponse<object>> {
    return new Promise<ApiResponse<object>>((resolve, reject) => {
      try {
        const httpRequest = http.createHttp();
        const url = `${BASE_URL}/xm/transport/delivery`;

        const requestOptions: RequestOptions = {
          method: http.RequestMethod.POST,
          header: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${UserManager.getAuthToken()}`
          },
          extraData: JSON.stringify({
            transportTaskId: transportTaskId,
            status: deliveryData.status,
            deliveryTime: deliveryData.deliveryTime,
            receiver: deliveryData.receiver
          })
        };

        console.info(`上报送达结果: ${url}`, { transportTaskId, deliveryData });

        httpRequest.request(url, requestOptions, (err, response) => {
          httpRequest.destroy();

          if (err) {
            console.error('上报送达结果失败:', err);
            reject(err);
            return;
          }

          if (response && response.responseCode === 200) {
            try {
              const resultStr = response.result.toString();
              console.info('上报送达结果成功:', resultStr);
              const jsonData: ApiResponse<object> = JSON.parse(resultStr) as ApiResponse<object>;
              resolve(jsonData);
            } catch (parseError) {
              console.error('解析响应数据失败:', parseError);
              reject(parseError);
            }
          } else {
            const errorMessage = `请求失败，状态码: ${response?.responseCode || '未知'}`;
            console.error(errorMessage);
            reject(new Error(errorMessage));
          }
        });
      } catch (error) {
        console.error('API请求异常:', error);
        reject(error);
      }
    });
  }

  /**
   * 上报异常
   * @param exceptionData 异常数据
   * @returns Promise<ApiResponse<object>> 上报结果
   */
  static async reportException(exceptionData: ExceptionData): Promise<ApiResponse<object>> {
    const token = UserManager.getAuthToken();
    try {
      const postResp = await ApiService.requestExceptionAddByBody(http.RequestMethod.POST, exceptionData, token);
      if (postResp.code === 200) {
        return postResp;
      }
      if (await ApiService.verifyExceptionSaved(exceptionData)) {
        return ApiService.createSuccessResponse('异常上报成功（已落库）');
      }

      const putResp = await ApiService.requestExceptionAddByBody(http.RequestMethod.PUT, exceptionData, token);
      if (putResp.code === 200) {
        return putResp;
      }
      if (await ApiService.verifyExceptionSaved(exceptionData)) {
        return ApiService.createSuccessResponse('异常上报成功（已落库）');
      }

      const putQueryResp = await ApiService.requestExceptionAddByQuery(http.RequestMethod.PUT, exceptionData, token);
      if (putQueryResp.code === 200) {
        return putQueryResp;
      }
      if (await ApiService.verifyExceptionSaved(exceptionData)) {
        return ApiService.createSuccessResponse('异常上报成功（已落库）');
      }

      throw new Error(putQueryResp.msg || putResp.msg || postResp.msg || '上报异常失败');
    } catch (error) {
      throw new Error((error as Error).message || '上报异常失败');
    }
  }

  /**
   * 获取排班列表
   * @param pageNum 页码
   * @param pageSize 每页数量
   * @returns Promise<ScheduleListResponse> 排班列表
   */
  static async getScheduleList(pageNum: number = 1, pageSize: number = 10): Promise<ScheduleListResponse> {
    return new Promise<ScheduleListResponse>((resolve, reject) => {
      try {
        const httpRequest = http.createHttp();
        const url = `${BASE_URL}/xm/schedule/list?pageNum=${pageNum}&pageSize=${pageSize}`;

        const requestOptions: RequestOptions = {
          method: http.RequestMethod.GET,
          header: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${UserManager.getAuthToken()}`
          }
        };

        console.info(`获取排班列表: ${url}`);

        httpRequest.request(url, requestOptions, (err, response) => {
          httpRequest.destroy();

          if (err) {
            console.error('获取排班列表失败:', err);
            reject(err);
            return;
          }

          if (response && response.responseCode === 200) {
            try {
              const resultStr = response.result.toString();
              console.info('排班列表响应:', resultStr);
              const jsonData: ScheduleListResponse = JSON.parse(resultStr) as ScheduleListResponse;
              resolve(jsonData);
            } catch (parseError) {
              console.error('解析排班列表响应失败:', parseError);
              reject(parseError);
            }
          } else {
            const errorMessage = `请求失败，状态码: ${response?.responseCode || '未知'}`;
            console.error(errorMessage);
            reject(new Error(errorMessage));
          }
        });
      } catch (error) {
        console.error('API请求异常:', error);
        reject(error);
      }
    });
  }

  /**
   * 获取班组列表
   * @param pageNum 页码
   * @param pageSize 每页数量
   * @returns Promise<TeamListResponse> 班组列表
   */
  static async getTeamList(pageNum: number = 1, pageSize: number = 10): Promise<TeamListResponse> {
    return new Promise<TeamListResponse>((resolve, reject) => {
      try {
        const httpRequest = http.createHttp();
        const url = `${BASE_URL}/xm/team/list?pageNum=${pageNum}&pageSize=${pageSize}`;

        const requestOptions: RequestOptions = {
          method: http.RequestMethod.GET,
          header: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${UserManager.getAuthToken()}`
          }
        };

        console.info(`获取班组列表: ${url}`);

        httpRequest.request(url, requestOptions, (err, response) => {
          httpRequest.destroy();

          if (err) {
            console.error('获取班组列表失败:', err);
            reject(err);
            return;
          }

          if (response && response.responseCode === 200) {
            try {
              const resultStr = response.result.toString();
              console.info('班组列表响应:', resultStr);
              const jsonData: TeamListResponse = JSON.parse(resultStr) as TeamListResponse;
              resolve(jsonData);
            } catch (parseError) {
              console.error('解析班组列表响应失败:', parseError);
              reject(parseError);
            }
          } else {
            const errorMessage = `请求失败，状态码: ${response?.responseCode || '未知'}`;
            console.error(errorMessage);
            reject(new Error(errorMessage));
          }
        });
      } catch (error) {
        console.error('API请求异常:', error);
        reject(error);
      }
    });
  }

  /**
   * 获取班组成员列表
   * @param pageNum 页码
   * @param pageSize 每页数量
   * @returns Promise<MemberListResponse> 班组成员列表
   */
  static async getMemberList(pageNum: number = 1, pageSize: number = 10): Promise<MemberListResponse> {
    return new Promise<MemberListResponse>((resolve, reject) => {
      try {
        const httpRequest = http.createHttp();
        const url = `${BASE_URL}/xm/member/list?pageNum=${pageNum}&pageSize=${pageSize}`;

        const requestOptions: RequestOptions = {
          method: http.RequestMethod.GET,
          header: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${UserManager.getAuthToken()}`
          }
        };

        console.info(`获取班组成员列表: ${url}`);

        httpRequest.request(url, requestOptions, (err, response) => {
          httpRequest.destroy();

          if (err) {
            console.error('获取班组成员列表失败:', err);
            reject(err);
            return;
          }

          if (response && response.responseCode === 200) {
            try {
              const resultStr = response.result.toString();
              console.info('班组成员列表响应:', resultStr);
              const jsonData: MemberListResponse = JSON.parse(resultStr) as MemberListResponse;
              resolve(jsonData);
            } catch (parseError) {
              console.error('解析班组成员列表响应失败:', parseError);
              reject(parseError);
            }
          } else {
            const errorMessage = `请求失败，状态码: ${response?.responseCode || '未知'}`;
            console.error(errorMessage);
            reject(new Error(errorMessage));
          }
        });
      } catch (error) {
        console.error('API请求异常:', error);
        reject(error);
      }
    });
  }

  /**
   * 获取班组报告列表
   * @param pageNum 页码
   * @param pageSize 每页数量
   * @returns Promise<TeamReportListResponse> 班组报告列表
   */
  static async getTeamReportList(pageNum: number = 1, pageSize: number = 10): Promise<TeamReportListResponse> {
    return new Promise<TeamReportListResponse>((resolve, reject) => {
      try {
        const httpRequest = http.createHttp();
        const url = `${BASE_URL}/xm/report/list?pageNum=${pageNum}&pageSize=${pageSize}`;

        const requestOptions: RequestOptions = {
          method: http.RequestMethod.GET,
          header: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${UserManager.getAuthToken()}`
          }
        };

        console.info(`获取班组报告列表: ${url}`);

        httpRequest.request(url, requestOptions, (err, response) => {
          httpRequest.destroy();

          if (err) {
            console.error('获取班组报告列表失败:', err);
            reject(err);
            return;
          }

          if (response && response.responseCode === 200) {
            try {
              const resultStr = response.result.toString();
              console.info('班组报告列表响应:', resultStr);
              const jsonData: TeamReportListResponse = JSON.parse(resultStr) as TeamReportListResponse;
              resolve(jsonData);
            } catch (parseError) {
              console.error('解析班组报告列表响应失败:', parseError);
              reject(parseError);
            }
          } else {
            const errorMessage = `请求失败，状态码: ${response?.responseCode || '未知'}`;
            console.error(errorMessage);
            reject(new Error(errorMessage));
          }
        });
      } catch (error) {
        console.error('API请求异常:', error);
        reject(error);
      }
    });
  }

  // ==================== 合作方相关接口 ====================

  /**
   * 获取合作方任务列表
   * @param pageNum 页码
   * @param pageSize 每页数量
   * @returns Promise<SortingTaskListResponse> 合作方任务列表
   */
  static async getPartnerTaskList(pageNum: number = 1, pageSize: number = 20): Promise<SortingTaskListResponse> {
    return new Promise<SortingTaskListResponse>((resolve, reject) => {
      try {
        const httpRequest = http.createHttp();
        const url = `${BASE_URL}/xm/partner/task/list?pageNum=${pageNum}&pageSize=${pageSize}`;

        const requestOptions: RequestOptions = {
          method: http.RequestMethod.GET,
          header: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${UserManager.getAuthToken()}`
          }
        };

        console.info(`请求合作方任务列表: ${url}`);

        httpRequest.request(url, requestOptions, (err, response) => {
          httpRequest.destroy();

          if (err) {
            console.error('获取合作方任务列表失败:', err);
            reject(err);
            return;
          }

          if (response && response.responseCode === 200) {
            try {
              const resultStr = response.result.toString();
              console.info('合作方任务列表响应:', resultStr);
              const jsonData: SortingTaskListResponse = JSON.parse(resultStr) as SortingTaskListResponse;
              console.info('获取合作方任务列表成功, 总数:', jsonData.total);
              resolve(jsonData);
            } catch (parseError) {
              console.error('解析合作方任务列表响应失败:', parseError);
              reject(parseError);
            }
          } else {
            const errorMessage = `请求失败，状态码: ${response?.responseCode || '未知'}`;
            console.error(errorMessage);
            reject(new Error(errorMessage));
          }
        });
      } catch (error) {
        console.error('API请求异常:', error);
        reject(error);
      }
    });
  }

  // ==================== 粗分果相关接口 ====================

  /**
   * 获取粗分果记录列表
   * @param pageNum 页码
   * @param pageSize 每页数量
   * @returns Promise<RoughRecordListResponse> 粗分果记录列表
   */
  static async getRoughList(pageNum: number = 1, pageSize: number = 20): Promise<RoughRecordListResponse> {
    return new Promise<RoughRecordListResponse>((resolve, reject) => {
      try {
        const httpRequest = http.createHttp();
        const url = `${BASE_URL}/xm/rough/list?pageNum=${pageNum}&pageSize=${pageSize}`;

        const requestOptions: RequestOptions = {
          method: http.RequestMethod.GET,
          header: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${UserManager.getAuthToken()}`
          }
        };

        console.info(`请求粗分果记录列表: ${url}`);

        httpRequest.request(url, requestOptions, (err, response) => {
          httpRequest.destroy();

          if (err) {
            console.error('获取粗分果记录列表失败:', err);
            reject(err);
            return;
          }

          if (response && response.responseCode === 200) {
            try {
              const resultStr = response.result.toString();
              console.info('粗分果记录列表响应:', resultStr);
              const jsonData: RoughRecordListResponse = JSON.parse(resultStr) as RoughRecordListResponse;
              console.info('获取粗分果记录列表成功, 总数:', jsonData.total);
              resolve(jsonData);
            } catch (parseError) {
              console.error('解析粗分果记录列表响应失败:', parseError);
              reject(parseError);
            }
          } else {
            const errorMessage = `请求失败，状态码: ${response?.responseCode || '未知'}`;
            console.error(errorMessage);
            reject(new Error(errorMessage));
          }
        });
      } catch (error) {
        console.error('API请求异常:', error);
        reject(error);
      }
    });
  }

  // ==================== 搬运工相关接口 ====================

  /**
   * 获取搬运任务列表
   * @param pageNum 页码
   * @param pageSize 每页数量
   * @returns Promise<PaginatedResponse<HandlingTaskItem>> 搬运任务列表
   */
  static async getHandlingTaskList(pageNum: number = 1, pageSize: number = 20): Promise<PaginatedResponse<HandlingTaskItem>> {
    return new Promise((resolve, reject) => {
      try {
        const httpRequest = http.createHttp();
        const url = `${BASE_URL}/xm/handling/list?pageNum=${pageNum}&pageSize=${pageSize}`;

        const requestOptions: RequestOptions = {
          method: http.RequestMethod.GET,
          header: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${UserManager.getAuthToken()}`
          }
        };

        console.info(`获取搬运任务列表: ${url}`);

        httpRequest.request(url, requestOptions, (err, response) => {
          httpRequest.destroy();

          if (err) {
            console.error('获取搬运任务列表失败:', err);
            reject(err);
            return;
          }

          if (response && response.responseCode === 200) {
            try {
              const resultStr = response.result.toString();
              console.info('搬运任务列表响应:', resultStr);
              const jsonData: PaginatedResponse<HandlingTaskItem> = JSON.parse(resultStr) as PaginatedResponse<HandlingTaskItem>;
              console.info('获取搬运任务列表成功, 总数:', jsonData.total);
              resolve(jsonData);
            } catch (parseError) {
              console.error('解析搬运任务列表响应失败:', parseError);
              reject(parseError);
            }
          } else {
            const errorMessage = `请求失败，状态码: ${response?.responseCode || '未知'}`;
            console.error(errorMessage);
            reject(new Error(errorMessage));
          }
        });
      } catch (error) {
        console.error('API请求异常:', error);
        reject(error);
      }
    });
  }

  /**
   * 接受搬运任务
   * @param taskId 任务ID
   * @returns Promise<ApiResponse<object>> 响应结果
   */
  static async acceptHandlingTask(taskId: string): Promise<ApiResponse<object>> {
    return new Promise((resolve, reject) => {
      try {
        const httpRequest = http.createHttp();
        const url = `${BASE_URL}/xm/handling`;
        
        // 获取当前用户ID，用于绑定到任务的report_user_id
        const currentUser = UserManager.getCurrentUser();
        const reportUserId = currentUser?.userId || '';

        const requestData: UpdateHandlingTaskRequest = {
          taskId: taskId,
          reportUserId: reportUserId,
          taskStatus: '进行中'
        };

        const requestOptions: RequestOptions = {
          method: http.RequestMethod.PUT,
          header: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${UserManager.getAuthToken()}`
          },
          extraData: JSON.stringify(requestData)
        };

        console.info(`接受搬运任务: ${url}, 请求数据: ${JSON.stringify(requestData)}`);

        httpRequest.request(url, requestOptions, (err, response) => {
          httpRequest.destroy();

          if (err) {
            const errorMessage = `接受搬运任务失败: ${JSON.stringify(err)}`;
            console.error(errorMessage);
            reject(new Error(errorMessage));
            return;
          }

          if (response && response.responseCode === 200) {
            try {
              const resultStr = response.result.toString();
              console.info('接受搬运任务响应:', resultStr);
              if (resultStr) {
                const jsonData: ApiResponse<object> = JSON.parse(resultStr) as ApiResponse<object>;
                resolve(jsonData);
              } else {
                console.info('接受搬运任务响应为空，返回默认成功');
                resolve(ApiService.createSuccessResponse());
              }
            } catch (parseError) {
              const errorMessage = `解析接受搬运任务响应失败: ${JSON.stringify(parseError)}`;
              console.error(errorMessage);
              reject(new Error(errorMessage));
            }
          } else {
            const errorMessage = `请求失败，状态码: ${response?.responseCode || '未知'}, 响应内容: ${response?.result?.toString() || '无'}`;
            console.error(errorMessage);
            reject(new Error(errorMessage));
          }
        });
      } catch (error) {
        const errorMessage = `API请求异常: ${JSON.stringify(error)}`;
        console.error(errorMessage);
        reject(new Error(errorMessage));
      }
    });
  }

  /**
   * 拒绝搬运任务
   * @param taskId 任务ID
   * @returns Promise<ApiResponse<object>> 响应结果
   */
  static async rejectHandlingTask(taskId: string): Promise<ApiResponse<object>> {
    return new Promise((resolve, reject) => {
      try {
        const httpRequest = http.createHttp();
        const url = `${BASE_URL}/xm/handling`;

        const requestData: UpdateHandlingTaskRequest = {
          taskId: taskId,
          taskStatus: '已拒绝'
        };

        const requestOptions: RequestOptions = {
          method: http.RequestMethod.PUT,
          header: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${UserManager.getAuthToken()}`
          },
          extraData: JSON.stringify(requestData)
        };

        console.info(`拒绝搬运任务: ${url}, 请求数据: ${JSON.stringify(requestData)}`);

        httpRequest.request(url, requestOptions, (err, response) => {
          httpRequest.destroy();

          if (err) {
            console.error('拒绝搬运任务失败:', err);
            reject(err);
            return;
          }

          if (response && response.responseCode === 200) {
            try {
              const resultStr = response.result.toString();
              console.info('拒绝搬运任务响应:', resultStr);
              const jsonData: ApiResponse<object> = JSON.parse(resultStr) as ApiResponse<object>;
              resolve(jsonData);
            } catch (parseError) {
              console.error('解析拒绝搬运任务响应失败:', parseError);
              reject(parseError);
            }
          } else {
            const errorMessage = `请求失败，状态码: ${response?.responseCode || '未知'}`;
            console.error(errorMessage);
            reject(new Error(errorMessage));
          }
        });
      } catch (error) {
        console.error('API请求异常:', error);
        reject(error);
      }
    });
  }

  /**
   * 完成搬运任务
   * @param taskId 任务ID
   * @param proofUrl 完工凭证图片URL
   * @returns Promise<ApiResponse<object>> 响应结果
   */
  static async completeHandlingTask(taskId: string, proofUrl: string): Promise<ApiResponse<object>> {
    return new Promise((resolve, reject) => {
      try {
        const httpRequest = http.createHttp();
        const url = `${BASE_URL}/xm/handling`;

        const requestOptions: RequestOptions = {
          method: http.RequestMethod.PUT,
          header: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${UserManager.getAuthToken()}`
          },
          extraData: JSON.stringify({
            taskId: taskId,
            proofUrl: proofUrl,
            taskStatus: '已完成',
            completeTime: new Date().toISOString().slice(0, 19).replace('T', ' ')
          })
        };

        console.info(`完成搬运任务: ${url}, taskId: ${taskId}, proofUrl: ${proofUrl}`);

        httpRequest.request(url, requestOptions, (err, response) => {
          httpRequest.destroy();

          if (err) {
            console.error('完成搬运任务失败:', err);
            reject(err);
            return;
          }

          if (response && response.responseCode === 200) {
            try {
              const resultStr = response.result.toString();
              console.info('完成搬运任务响应:', resultStr);
              const jsonData: ApiResponse<object> = JSON.parse(resultStr) as ApiResponse<object>;
              resolve(jsonData);
            } catch (parseError) {
              console.error('解析完成搬运任务响应失败:', parseError);
              reject(parseError);
            }
          } else {
            const errorMessage = `请求失败，状态码: ${response?.responseCode || '未知'}`;
            console.error(errorMessage);
            reject(new Error(errorMessage));
          }
        });
      } catch (error) {
        console.error('API请求异常:', error);
        reject(error);
      }
    });
  }

  /**
   * 搬运工扫码交接（POST /xm/handover/scan/handover）
   * @param request 交接请求参数
   * @returns Promise<ApiResponse<object>> 响应结果
   */
  static async boxHandoverScan(request: BoxHandoverScanRequest): Promise<ApiResponse<object>> {
    return new Promise((resolve, reject) => {
      try {
        const httpRequest = http.createHttp();
        const url = `${BASE_URL}/xm/handover/scan/handover`;

        const requestOptions: RequestOptions = {
          method: http.RequestMethod.POST,
          header: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${UserManager.getAuthToken()}`
          },
          extraData: JSON.stringify({
            boxCode: request.boxCode,
            fromUserId: request.fromUserId || '',
            toUserId: request.toUserId || '',
            handoverType: request.scanType || 'TRANSFER',
            scanUserId: request.scanUserId || UserManager.getCurrentUser()?.userId || '',
            scanTime: request.scanTime || new Date().toISOString().slice(0, 19).replace('T', ' ')
          })
        };

        console.info(`搬运工扫码交接: ${url}`, JSON.stringify(request));

        httpRequest.request(url, requestOptions, (err, response) => {
          httpRequest.destroy();

          if (err) {
            console.error('扫码交接失败:', err);
            reject(err);
            return;
          }

          if (response && response.responseCode === 200) {
            try {
              const resultStr = response.result.toString();
              console.info('扫码交接响应:', resultStr);
              const jsonData: ApiResponse<object> = JSON.parse(resultStr) as ApiResponse<object>;
              resolve(jsonData);
            } catch (parseError) {
              console.error('解析扫码交接响应失败:', parseError);
              reject(parseError);
            }
          } else {
            const errorMessage = `请求失败，状态码: ${response?.responseCode || '未知'}`;
            console.error(errorMessage);
            reject(new Error(errorMessage));
          }
        });
      } catch (error) {
        console.error('API请求异常:', error);
        reject(error);
      }
    });
  }

  // ==================== 打包工相关接口 ====================

  /**
   * 获取打包任务列表
   * @param pageNum 页码
   * @param pageSize 每页数量
   * @returns Promise<PackingTaskListResponse> 打包任务列表
   */
  static async getPackingTaskList(pageNum: number = 1, pageSize: number = 20): Promise<PackingTaskListResponse> {
    return new Promise((resolve, reject) => {
      try {
        const httpRequest = http.createHttp();
        const url = `${BASE_URL}/xm/packing/list?pageNum=${pageNum}&pageSize=${pageSize}`;

        const requestOptions: RequestOptions = {
          method: http.RequestMethod.GET,
          header: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${UserManager.getAuthToken()}`
          }
        };

        console.info(`获取打包任务列表: ${url}`);

        httpRequest.request(url, requestOptions, (err, response) => {
          httpRequest.destroy();

          if (err) {
            console.error('获取打包任务列表失败:', err);
            reject(err);
            return;
          }

          if (response && response.responseCode === 200) {
            try {
              const resultStr = response.result.toString();
              console.info('打包任务列表响应:', resultStr);
              const jsonData: PackingTaskListResponse = JSON.parse(resultStr) as PackingTaskListResponse;
              console.info('获取打包任务列表成功, 总数:', jsonData.total);
              resolve(jsonData);
            } catch (parseError) {
              console.error('解析打包任务列表响应失败:', parseError);
              reject(parseError);
            }
          } else {
            const errorMessage = `请求失败，状态码: ${response?.responseCode || '未知'}`;
            console.error(errorMessage);
            reject(new Error(errorMessage));
          }
        });
      } catch (error) {
        console.error('API请求异常:', error);
        reject(error);
      }
    });
  }

  /**
   * 获取打包箱单
   * @param taskId 任务ID
   * @returns Promise<PackingBoxItem[]> 箱单列表
   */
  static async getPackingBoxManifest(taskId: string): Promise<PackingBoxItem[]> {
    return new Promise((resolve, reject) => {
      try {
        const httpRequest = http.createHttp();
        const url = `${BASE_URL}/xm/packing/box/${taskId}`;

        const requestOptions: RequestOptions = {
          method: http.RequestMethod.GET,
          header: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${UserManager.getAuthToken()}`
          }
        };

        console.info(`获取打包箱单: ${url}`);

        httpRequest.request(url, requestOptions, (err, response) => {
          httpRequest.destroy();

          if (err) {
            console.error('获取打包箱单失败:', err);
            reject(err);
            return;
          }

          if (response && response.responseCode === 200) {
            try {
              const resultStr = response.result.toString();
              console.info('打包箱单响应:', resultStr);
              
              // 定义响应类型
              interface DataResponse {
                data: PackingBoxItem[];
              }
              interface RowsResponse {
                rows: PackingBoxItem[];
              }
              type BoxManifestResponse = PackingBoxItem[] | DataResponse | RowsResponse;
              
              const jsonData: BoxManifestResponse = JSON.parse(resultStr) as BoxManifestResponse;
              // 兼容多种响应格式
              let boxes: PackingBoxItem[] = [];
              if (Array.isArray(jsonData)) {
                boxes = jsonData as PackingBoxItem[];
              } else {
                // 尝试作为包含data属性的对象
                const dataResponse = jsonData as DataResponse;
                if (dataResponse.data && Array.isArray(dataResponse.data)) {
                  boxes = dataResponse.data;
                } else {
                  // 尝试作为包含rows属性的对象
                  const rowsResponse = jsonData as RowsResponse;
                  if (rowsResponse.rows && Array.isArray(rowsResponse.rows)) {
                    boxes = rowsResponse.rows;
                  }
                }
              }
              resolve(boxes);
            } catch (parseError) {
              console.error('解析打包箱单响应失败:', parseError);
              reject(parseError);
            }
          } else {
            const errorMessage = `请求失败，状态码: ${response?.responseCode || '未知'}`;
            console.error(errorMessage);
            reject(new Error(errorMessage));
          }
        });
      } catch (error) {
        console.error('API请求异常:', error);
        reject(error);
      }
    });
  }

  /**
   * 获取耗材库存列表
   * @param pageNum 页码
   * @param pageSize 每页数量
   * @returns Promise<ConsumableInventoryListResponse> 耗材库存列表
   */
  static async getConsumableInventoryList(pageNum: number = 1, pageSize: number = 20): Promise<ConsumableInventoryListResponse> {
    return new Promise((resolve, reject) => {
      try {
        const httpRequest = http.createHttp();
        const url = `${BASE_URL}/xm/consumable/inventory/list?pageNum=${pageNum}&pageSize=${pageSize}`;

        const requestOptions: RequestOptions = {
          method: http.RequestMethod.GET,
          header: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${UserManager.getAuthToken()}`
          }
        };

        console.info(`获取耗材库存列表: ${url}`);

        httpRequest.request(url, requestOptions, (err, response) => {
          httpRequest.destroy();

          if (err) {
            console.error('获取耗材库存列表失败:', err);
            reject(err);
            return;
          }

          if (response && response.responseCode === 200) {
            try {
              const resultStr = response.result.toString();
              console.info('耗材库存列表响应:', resultStr);
              const jsonData: ConsumableInventoryListResponse = JSON.parse(resultStr) as ConsumableInventoryListResponse;
              console.info('获取耗材库存列表成功, 总数:', jsonData.total);
              resolve(jsonData);
            } catch (parseError) {
              console.error('解析耗材库存列表响应失败:', parseError);
              reject(parseError);
            }
          } else {
            const errorMessage = `请求失败，状态码: ${response?.responseCode || '未知'}`;
            console.error(errorMessage);
            reject(new Error(errorMessage));
          }
        });
      } catch (error) {
        console.error('API请求异常:', error);
        reject(error);
      }
    });
  }

  /**
   * 按库存上报耗材使用
   * @param request 上报请求参数
   * @returns Promise<UsageByInventoryResult> 上报结果
   */
  static async reportUsageByInventory(request: UsageByInventoryRequest): Promise<UsageByInventoryResult> {
    return new Promise((resolve, reject) => {
      try {
        const httpRequest = http.createHttp();
        const url = `${BASE_URL}/xm/consumable/usage/byInventory`;

        const requestOptions: RequestOptions = {
          method: http.RequestMethod.POST,
          header: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${UserManager.getAuthToken()}`
          },
          extraData: JSON.stringify({
            inventoryId: request.inventoryId,
            taskId: request.taskId,
            consumableQuantity: request.consumableQuantity,
            uploadUserId: request.uploadUserId || UserManager.getCurrentUser()?.userId || ''
          })
        };

        console.info(`按库存上报耗材使用: ${url}`, JSON.stringify(request));

        httpRequest.request(url, requestOptions, (err, response) => {
          httpRequest.destroy();

          if (err) {
            console.error('按库存上报耗材使用失败:', err);
            reject(err);
            return;
          }

          if (response && response.responseCode === 200) {
            try {
              const resultStr = response.result.toString();
              console.info('按库存上报耗材使用响应:', resultStr);
              
              // 定义响应类型
              interface UsageData {
                inventoryId?: string;
                usageId?: string;
                deductedQuantity?: number;
                shortageQuantity?: number;
                beforeQuantity?: number;
                afterQuantity?: number;
                replenishCreated?: boolean;
                replenishApplyId?: string;
              }
              interface UsageResponse {
                data?: UsageData;
              }
              
              const jsonData = JSON.parse(resultStr) as UsageResponse;
              const result: UsageByInventoryResult = {
                inventoryId: jsonData.data?.inventoryId || request.inventoryId,
                usageId: jsonData.data?.usageId,
                requestQuantity: request.consumableQuantity,
                deductedQuantity: jsonData.data?.deductedQuantity,
                shortageQuantity: jsonData.data?.shortageQuantity,
                beforeQuantity: jsonData.data?.beforeQuantity,
                afterQuantity: jsonData.data?.afterQuantity,
                replenishCreated: jsonData.data?.replenishCreated,
                replenishApplyId: jsonData.data?.replenishApplyId
              };
              resolve(result);
            } catch (parseError) {
              console.error('解析按库存上报耗材使用响应失败:', parseError);
              reject(parseError);
            }
          } else {
            const errorMessage = `请求失败，状态码: ${response?.responseCode || '未知'}`;
            console.error(errorMessage);
            reject(new Error(errorMessage));
          }
        });
      } catch (error) {
        console.error('API请求异常:', error);
        reject(error);
      }
    });
  }

  // ==================== 异常上报相关接口 ====================

  /**
   * 获取异常记录列表
   * @param pageNum 页码
   * @param pageSize 每页数量
   * @returns Promise<ExceptionListResponse> 异常记录列表
   */
  static async getExceptionList(pageNum: number = 1, pageSize: number = 20): Promise<ExceptionListResponse> {
    return new Promise<ExceptionListResponse>((resolve, reject) => {
      try {
        const httpRequest = http.createHttp();
        const url = `${BASE_URL}/xm/exception/list?pageNum=${pageNum}&pageSize=${pageSize}`;

        const requestOptions: RequestOptions = {
          method: http.RequestMethod.GET,
          header: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${UserManager.getAuthToken()}`
          }
        };

        console.info(`获取异常记录列表: ${url}`);

        httpRequest.request(url, requestOptions, (err, response) => {
          httpRequest.destroy();

          if (err) {
            console.error('获取异常记录列表失败:', err);
            reject(err);
            return;
          }

          if (response && response.responseCode === 200) {
            try {
              const resultStr = response.result.toString();
              console.info('异常记录列表响应:', resultStr);
              const jsonData: ExceptionListResponse = JSON.parse(resultStr) as ExceptionListResponse;
              console.info('获取异常记录列表成功, 总数:', jsonData.total);
              resolve(jsonData);
            } catch (parseError) {
              console.error('解析异常记录列表响应失败:', parseError);
              reject(parseError);
            }
          } else {
            const errorMessage = `请求失败，状态码: ${response?.responseCode || '未知'}`;
            console.error(errorMessage);
            reject(new Error(errorMessage));
          }
        });
      } catch (error) {
        console.error('API请求异常:', error);
        reject(error);
      }
    });
  }

  

}

