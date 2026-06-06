/**
 * 司机首页
 * 司机角色的主页面，包含运输任务管理、路线导航、异常上报等功能
 * 支持多标签页切换：工作台、任务管理、接收任务、个人中心
 */
import router from '@ohos.router';
import promptAction from '@ohos.promptAction';
import UserManager, { Role as UserRole } from '../utils/UserManager';
import { ApiService, TransportTaskItem, ExceptionItem, ApiResponse, DeliveryData, ExceptionData, ExceptionAddData, SalaryPayrollData } from '../utils/ApiService';
import photoAccessHelper from '@ohos.file.photoAccessHelper';
import fs from '@ohos.file.fs';
import { AttendanceCard } from '../components/AttendanceCard';

// 颜色配置接口
interface ColorsInterface {
  primary: string;        // 主色
  primaryLight: string;   // 主色浅色
  primaryDark: string;    // 主色深色
  secondary: string;      // 辅助色
  secondaryLight: string; // 辅助色浅色
  secondaryDark: string;  // 辅助色深色
  accent: string;         // 强调色
  accentLight: string;    // 强调色浅色
  accentDark: string;     // 强调色深色
  error: string;          // 错误色
  errorLight: string;     // 错误色浅色
  errorDark: string;      // 错误色深色
  success: string;        // 成功色
  warning: string;        // 警告色
  info: string;           // 信息色
  background: string;     // 背景色
  surface: string;        // 表面色
  textPrimary: string;    // 主文本色
  textSecondary: string;  // 次文本色
  textDisabled: string;   // 禁用文本色
  border: string;         // 边框颜色
  divider: string;        // 分割线颜色
}

const COLORS: ColorsInterface = {
  primary: '#1976D2',
  primaryLight: '#64B5F6',
  primaryDark: '#0D47A1',
  secondary: '#FF9800',
  secondaryLight: '#FFB74D',
  secondaryDark: '#E65100',
  accent: '#9C27B0',
  accentLight: '#CE93D8',
  accentDark: '#7B1FA2',
  error: '#F44336',
  errorLight: '#E57373',
  errorDark: '#C62828',
  success: '#4CAF50',
  warning: '#FF9800',
  info: '#2196F3',
  background: '#F5F5F5',
  surface: '#FFFFFF',
  textPrimary: '#212121',
  textSecondary: '#757575',
  textDisabled: '#999999',
  border: '#E0E0E0',
  divider: '#F0F0F0'
};

// 运输记录接口
interface TransportRecord {
  recordId: string;
  taskId: string;
  route: string;
  carLicense: string;
  startTime: string;
  endTime: string;
  status: string;
  distance: number;
  fuelConsumption: number;
}

// 工资记录接口
interface SalaryRecord {
  month: string;
  baseSalary: number;
  performanceBonus: number;
  overtimePay: number;
  totalSalary: number;
  status: string;
  workDays: number;
  completedTasks: number;
}

@Entry
@Component
struct IndexDriver {
  // 状态
  @State currentTabIndex: number = 0;
  @State tasks: TransportTaskItem[] = [];
  @State exceptionReports: ExceptionItem[] = [];
  @State isLoading: boolean = false;
  @State userName: string = '司机01';
  @State userRole: string = '司机';
  @State inProgressTaskCount: number = 0;
  
  // 用户统计数据
  @State userCompletedTasks: number = 0;
  @State userInProgressTasks: number = 0;
  @State userTransportedWeight: number = 0;
  
  // 时间信息
  @State currentDate: string = '';
  @State currentTime: string = '';
  @State greeting: string = '';
  
  // 运输记录
  @State transportRecords: TransportRecord[] = [];
  
  // 工资数据
  @State currentMonthSalary: SalaryRecord | null = null;
  @State salaryHistory: SalaryRecord[] = [];
  @State monthlySalary: string = '¥0.00';
  @State totalSalary: string = '¥0.00';
  @State salaryList: SalaryPayrollData[] = [];
  
  // 弹窗状态
  @State showTaskDetailDialog: boolean = false;
  @State showExceptionReportDialog: boolean = false;
  @State showPhotoUploadDialog: boolean = false;
  @State showPODUploadDialog: boolean = false;
  @State showRouteDialog: boolean = false;
  @State showSalaryDetailDialog: boolean = false;
  @State showHelpDialog: boolean = false;
  @State showAboutDialog: boolean = false;
  
  // 拍照上传相关状态
  @State hasSelectedPhoto: boolean = false;
  


  // 任务导航与搜索
  @State taskNavIndex: number = 0; // 0 未接收，1 已接收
  @State taskSearchInput: string = '';
  @State taskSearchKeyword: string = '';
  @State acceptedFilter: 'inProgress' | 'completed' = 'inProgress';
  
  // 表单数据
  @State selectedTask: TransportTaskItem | null = null;
  @State selectedRecord: TransportRecord | null = null;
  @State selectedSalary: SalaryRecord | null = null;
  @State exceptionTitle: string = '';
  @State exceptionDescription: string = '';
  @State exceptionType: string = '交通异常';
  @State uploadedPhoto: string = '';
  @State podImages: string[] = [];
  @State signerName: string = '';
  @State signerPhone: string = '';
  @State podRemark: string = '';

  aboutToAppear() {
    this.loadUserInfo();
    this.updateCurrentDate();
    this.updateGreeting();
    this.loadTasks();
    this.loadExceptionReports();
    this.loadTransportRecords();
    this.loadSalaryData();
    
    // 更新当前时间
    this.updateCurrentTime();
  }

  // 加载用户信息
  loadUserInfo(): void {
    const currentUser = UserManager.getCurrentUser();
    if (currentUser) {
      this.userName = currentUser.realName || currentUser.username || '未知用户';
      this.userRole = currentUser.role || '司机';
    }
  }

  // 更新当前日期
  updateCurrentDate(): void {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    this.currentDate = `${year}年${month}月${day}日`;
  }

  // 更新问候语
  updateGreeting(): void {
    const hour = new Date().getHours();
    if (hour < 12) {
      this.greeting = '早上好';
    } else if (hour < 18) {
      this.greeting = '下午好';
    } else {
      this.greeting = '晚上好';
    }
  }

  // 加载任务列表
  async loadTasks(): Promise<void> {
    this.isLoading = true;
    try {
      // 同时获取工厂运输任务和种植地运输任务
      const factoryPromise = ApiService.getTransportList();
      const plantPromise = ApiService.getPlantTransportList();
      const factoryResponse = await factoryPromise;
      const plantResponse = await plantPromise;

      // 合并两个接口的任务数据
      const factoryTasks = factoryResponse.code === 200 ? factoryResponse.rows || [] : [];
      const plantTasks = plantResponse.code === 200 ? plantResponse.rows || [] : [];
      
      // 合并任务列表
      this.tasks = [...factoryTasks, ...plantTasks];
      console.info('加载任务列表成功，总数:', this.tasks.length);
      
      // 更新首页统计数据
      this.updateHomePageStats();
    } catch (error) {
      console.error('加载任务失败:', error);
      promptAction.showToast({ message: '加载任务失败' });
    } finally {
      this.isLoading = false;
    }
  }

  // 加载异常报告
  loadExceptionReports(): void {
    this.exceptionReports = [
      {
        exceptionId: 'E001',
        taskId: 'T20240101001',
        taskName: '道路堵塞',
        exceptionType: '交通异常',
        exceptionDetail: '果园A到仓库B的道路堵塞，预计延迟2小时',
        reporterName: 'D001',
        reportTime: '2024-01-01 10:00:00',
        status: '1',
        createBy: 'D001',
        createTime: '2024-01-01 10:00:00',
        updateBy: 'admin',
        updateTime: '2024-01-01 12:00:00',
        remark: '已解决'
      }
    ];
  }

  // 加载运输记录
  loadTransportRecords(): void {
    this.transportRecords = [];
  }

  // 加载工资数据
  loadSalaryData(): void {
    this.currentMonthSalary = null;
    this.salaryHistory = [];
  }

  // 加载当前月份薪资数据
  async loadCurrentMonthSalary(): Promise<SalaryPayrollData | null> {
    try {
      const currentMonth = new Date().toISOString().slice(0, 7);
      console.info('开始加载当前月份薪资数据:', currentMonth);
      
      // 调用API获取当前月份的薪资信息
      const response = await ApiService.getSalaryPayrollList(1, 20, undefined, currentMonth);
      console.info('当前月份薪资API响应:', JSON.stringify(response));
      
      if (response.code === 200 && response.data && response.data.length > 0) {
        // 由于使用了月份参数，应该只有一条数据
        const monthlyData = response.data[0];
        this.monthlySalary = `¥${monthlyData.actualSalary.toFixed(2)}`;
        console.info('本月工资:', this.monthlySalary);
        return monthlyData;
      } else {
        this.monthlySalary = '¥0.00';
        console.info('没有当前月份的工资数据，本月工资显示为0');
        return null;
      }
    } catch (error) {
      console.error('加载当前月份薪资数据失败:', error);
      this.monthlySalary = '¥0.00';
      return null;
    }
  }

  // 加载所有薪资数据并计算累计工资
  async loadTotalSalary(): Promise<number> {
    try {
      console.info('开始加载所有薪资数据...');
      
      // 调用API获取所有薪资信息（不指定月份）
      const response = await ApiService.getSalaryPayrollList(1, 100, undefined, undefined);
      console.info('所有薪资API响应:', JSON.stringify(response));
      
      if (response.code === 200 && response.data) {
        // 计算累计工资
        const total: number = response.data.reduce((sum: number, item: SalaryPayrollData): number => sum + (item.actualSalary || 0), 0);
        this.totalSalary = `¥${total.toFixed(2)}`;
        console.info('累计工资:', this.totalSalary);
        
        // 更新工资列表（用于弹窗显示）
        this.salaryList = response.data;
        console.info('工资列表:', JSON.stringify(this.salaryList));
        
        return total;
      } else {
        this.totalSalary = '¥0.00';
        this.salaryList = [];
        return 0;
      }
    } catch (error) {
      console.error('加载所有薪资数据失败:', error);
      this.totalSalary = '¥0.00';
      this.salaryList = [];
      return 0;
    }
  }

  // 加载工资信息
  async loadSalaryInfo(): Promise<void> {
    try {
      console.info('开始加载工资信息...');

      // 检查用户是否已登录
      const currentUser = UserManager.getCurrentUser();
      if (!currentUser || !currentUser.userId) {
        console.error('用户未登录');
        promptAction.showToast({ message: '请先登录' });
        router.replaceUrl({ url: 'pages/Login' });
        return;
      }
      console.info('当前用户:', currentUser);

      // 检查token是否存在
      const token = UserManager.getAuthToken();
      if (!token) {
        console.error('Token不存在');
        promptAction.showToast({ message: '登录已过期，请重新登录' });
        router.replaceUrl({ url: 'pages/Login' });
        return;
      }
      console.info('当前token:', token);
      console.info('Token长度:', token.length);
      console.info('Token前20字符:', token.substring(0, 20) + '...');
      console.info('Token后20字符:', '...' + token.substring(token.length - 20));

      // 并行加载当前月份薪资和累计薪资
      await Promise.all([
        this.loadCurrentMonthSalary(),
        this.loadTotalSalary()
      ]);

      // 显示工资详情弹窗，无论是否有数据
      console.info('显示工资详情弹窗');
      this.showSalaryDetailDialog = true;
    } catch (error) {
      console.error('加载工资信息失败:', error);
      console.error('错误详情:', error.message);
      console.error('错误堆栈:', error.stack);
      const errorMsg = error instanceof Error ? error.message : String(error);
      if (errorMsg.includes('Token') || errorMsg.includes('token') || errorMsg.includes('未登录')) {
        promptAction.showToast({ message: '登录已过期，请重新登录' });
        router.replaceUrl({ url: 'pages/Login' });
      } else {
        promptAction.showToast({ message: '加载工资信息失败' });
      }
      // 即使发生错误，也要显示弹窗，显示暂无数据
      this.salaryList = [];
      this.monthlySalary = '¥0.00';
      this.totalSalary = '¥0.00';
      this.showSalaryDetailDialog = true;
    }
  }

  // 加载工资单详情
  async loadSalaryDetail(salaryId: string): Promise<void> {
    try {
      const response = await ApiService.getSalaryDetail(salaryId);
      if (response.code === 200 && response.data) {
        // 这里可以显示更详细的工资单信息
        promptAction.showToast({ message: '加载工资单详情成功' });
        console.info('工资单详情:', response.data);
      }
    } catch (error) {
      console.error('加载工资单详情失败:', error);
      promptAction.showToast({ message: '加载工资单详情失败' });
    }
  }

  // 接受任务
  async acceptTask(task: TransportTaskItem): Promise<void> {
    if (!task.taskId) {
      promptAction.showToast({ message: '任务ID不存在' });
      return;
    }
    
    const currentUser = UserManager.getCurrentUser();
    if (!currentUser || !currentUser.userId) {
      promptAction.showToast({ message: '用户未登录' });
      return;
    }
    
    this.isLoading = true;
    try {
      console.info('开始接受任务，任务ID:', task.taskId);
      const response = await ApiService.acceptTransportTask(task.taskId, currentUser.userId);
      console.info('接受任务响应:', response);
      if (response.code === 200) {
        promptAction.showToast({ message: '任务接受成功' });
        console.info('任务接受成功，重新加载任务列表');
        await this.loadTasks();
      } else {
        promptAction.showToast({ message: response.msg || '任务接受失败' });
        console.error('任务接受失败，响应信息:', response.msg);
      }
    } catch (error) {
      console.error('任务接受失败:', error);
      promptAction.showToast({ message: '任务接受失败' });
    } finally {
      this.isLoading = false;
    }
  }

  // 拒绝任务
  async rejectTask(task: TransportTaskItem): Promise<void> {
    try {
      const response: ApiResponse<object> = await ApiService.rejectTransportTask(task.taskId);
      if (response.code === 200) {
        promptAction.showToast({ message: '任务拒绝成功' });
        await this.loadTasks();
      } else {
        promptAction.showToast({ message: response.msg || '任务拒绝失败' });
      }
    } catch (error) {
      console.error('任务拒绝失败:', error);
      promptAction.showToast({ message: '任务拒绝失败' });
    }
  }

  // 确认装载完成
  async confirmLoadComplete(task: TransportTaskItem): Promise<void> {
    try {
      const response: ApiResponse<object> = await ApiService.confirmLoadComplete(task.taskId);
      if (response.code === 200) {
        promptAction.showToast({ message: '装载完成确认成功' });
        await this.loadTasks();
      } else {
        promptAction.showToast({ message: response.msg || '确认失败' });
      }
    } catch (error) {
      console.error('确认装载完成失败:', error);
      promptAction.showToast({ message: '确认失败' });
    }
  }

  // 上报送达结果
  async reportDeliveryResult(task: TransportTaskItem): Promise<void> {
    try {
      const deliveryData: DeliveryData = {
        status: '已送达',
        deliveryTime: new Date().toISOString(),
        receiver: '默认收货人'
      };
      const response: ApiResponse<object> = await ApiService.reportDeliveryResult(task.taskId, deliveryData);
      if (response.code === 200) {
        promptAction.showToast({ message: '送达结果上报成功' });
        await this.loadTasks();
      } else {
        promptAction.showToast({ message: response.msg || '上报失败' });
      }
    } catch (error) {
      console.error('上报送达结果失败:', error);
      promptAction.showToast({ message: '上报失败' });
    }
  }

  // 上报异常
  reportException(task: TransportTaskItem): void {
    this.selectedTask = task;
    this.showExceptionReportDialog = true;
  }

  // 完成任务
  completeTask(task: TransportTaskItem): void {
    // 显示拍照上传弹窗
    this.selectedTask = task;
    this.hasSelectedPhoto = false; // 重置图片选择状态
    this.showPhotoUploadDialog = true;
  }

  // 选择照片
  async selectPhoto(): Promise<void> {
    try {
      const photoViewPicker = new photoAccessHelper.PhotoViewPicker();
      const result = await photoViewPicker.select({
        MIMEType: photoAccessHelper.PhotoViewMIMETypes.IMAGE_TYPE,
        maxSelectNumber: 1
      });
      
      if (result && result.photoUris && result.photoUris.length > 0) {
        // 照片选择成功
        this.hasSelectedPhoto = true; // 更新图片选择状态
        promptAction.showToast({ message: '照片选择成功' });
        console.info('照片选择成功:', result);
      } else {
        // 未选择照片
        promptAction.showToast({ message: '未选择照片' });
      }
    } catch (error) {
      console.error('照片选择失败:', error);
      promptAction.showToast({ message: '照片选择失败' });
    }
  }

  // 最终完成任务
  async finalizeCompleteTask(): Promise<void> {
    if (!this.hasSelectedPhoto) {
      promptAction.showToast({ message: '请至少上传一张照片' });
      return;
    }
    
    if (!this.selectedTask) {
      promptAction.showToast({ message: '任务信息丢失' });
      return;
    }
    
    this.isLoading = true;
    try {
      // 模拟照片上传，实际项目中应该实现真实的照片上传逻辑
      const proofUrl = 'uploaded_photo_url'; // 实际项目中应该是上传后的URL
      
      // 调用API完成任务（使用PUT请求）
      const response = await ApiService.completeTransportTask(this.selectedTask.taskId, proofUrl);
      
      if (response.code === 200) {
        promptAction.showToast({ message: '任务完成成功' });
        console.info('任务完成成功，任务ID:', this.selectedTask.taskId);
        
        // 关闭弹窗并重置状态
        this.showPhotoUploadDialog = false;
        this.hasSelectedPhoto = false;
        this.selectedTask = null;
        
        // 重新加载任务列表
        await this.loadTasks();
      } else {
        promptAction.showToast({ message: response.msg || '任务完成失败' });
      }
    } catch (error) {
      console.error('任务完成失败:', error);
      promptAction.showToast({ message: '任务完成失败' });
    } finally {
      this.isLoading = false;
    }
  }

  // 提交异常报告
  async submitExceptionReport(): Promise<void> {
    try {
      // 检查必填字段
      if (!this.exceptionType || this.exceptionType.trim() === '') {
        promptAction.showToast({ message: '请输入异常类型' });
        return;
      }
      if (!this.exceptionDescription || this.exceptionDescription.trim() === '') {
        promptAction.showToast({ message: '请输入异常详情' });
        return;
      }
      
      const currentUser = UserManager.getCurrentUser();
      if (!currentUser || !currentUser.userId) {
        promptAction.showToast({ message: '用户未登录' });
        return;
      }
      
      // 构造异常上报数据
      const reportData: ExceptionAddData = {
        taskId: this.selectedTask?.taskId || '',
        taskName: this.selectedTask?.taskName || '',
        exceptionType: this.exceptionType,
        exceptionDetail: this.exceptionDescription,
        reporterName: currentUser.realName || currentUser.username || '',
        reportTime: new Date().toISOString().slice(0, 19) + 'Z', // ISO 8601格式，精确到秒
        status: '0', // 0-未处理
        remark: this.exceptionTitle || ''
      };
      
      console.info('[异常上报] 提交数据:', JSON.stringify(reportData));
      
      // 调用API提交异常上报数据 (POST /xm/exception)
      const response = await ApiService.addException(reportData);
      
      if (response.code === 200) {
        this.showExceptionReportDialog = false;
        promptAction.showToast({ message: '异常上报成功' });
        // 清空表单
        this.resetExceptionForm();
        await this.loadExceptionReports();
      } else {
        promptAction.showToast({ message: response.msg || '异常上报失败' });
      }
    } catch (error) {
      console.error('异常上报失败:', error);
      promptAction.showToast({ message: '异常上报失败' });
    }
  }

  // 重置异常表单
  resetExceptionForm(): void {
    this.exceptionTitle = '';
    this.exceptionDescription = '';
    this.exceptionType = '交通异常';
    this.selectedTask = null;
  }



  // 登出
  logout(): void {
    UserManager.logout();
    router.replaceUrl({ url: 'pages/Login' });
  }

  // 获取任务状态文本
  getTaskStatusText(status: string): string {
    switch (status) {
      case '待执行':
        return '待执行';
      case '执行中':
        return '进行中';
      case '已完成':
        return '已完成';
      default:
        return status;
    }
  }

  getTaskRecordUserId(task: TransportTaskItem): string {
    return task.recordUserId || '';
  }

  isTaskAcceptedByCurrentUser(task: TransportTaskItem): boolean {
    const currentUser = UserManager.getCurrentUser();
    const currentUserId = currentUser?.userId || '';
    
    // 如果任务的driverId与当前用户的userId匹配，则认为任务与当前用户绑定
    if (currentUserId && task.driverId === currentUserId) {
      return true;
    }
    
    // 兼容旧逻辑，检查principalName
    if (this.userName.length > 0 && task.principalName && task.principalName === this.userName) {
      return true;
    }
    
    return false;
  }

  getPendingTasks(): TransportTaskItem[] {
    return this.tasks.filter((task: TransportTaskItem) => {
      return !this.isTaskAcceptedByCurrentUser(task) && task.taskStatus === '待执行';
    });
  }

  getAcceptedTasks(): TransportTaskItem[] {
    return this.tasks.filter((task: TransportTaskItem) => this.isTaskAcceptedByCurrentUser(task));
  }

  taskMatchesSearch(task: TransportTaskItem, keyword: string): boolean {
    if (!keyword) {
      return true;
    }
    const key = keyword.toLowerCase();
    const text = `${task.taskId || ''} ${task.taskName || ''} ${task.transportRoute || ''} ${task.startLocation || ''} ${task.endLocation || ''}`.toLowerCase();
    return text.includes(key);
  }

  getFilteredPendingTasks(): TransportTaskItem[] {
    const keyword = this.taskSearchKeyword.trim();
    return this.getPendingTasks().filter((task: TransportTaskItem) => this.taskMatchesSearch(task, keyword));
  }

  getFilteredAcceptedTasks(): TransportTaskItem[] {
    const keyword = this.taskSearchKeyword.trim();
    return this.getAcceptedTasks().filter((task: TransportTaskItem) => {
      const statusText = this.getTaskStatusText(task.taskStatus);
      const statusOk = this.acceptedFilter === 'inProgress' ? statusText === '进行中' : statusText === '已完成';
      return statusOk && this.taskMatchesSearch(task, keyword);
    });
  }

  // 获取任务状态颜色
  getTaskStatusColor(status: string): string {
    switch (status) {
      case '待执行':
        return COLORS.warning;
      case '执行中':
        return COLORS.info;
      case '已完成':
        return COLORS.success;
      default:
        return COLORS.textSecondary;
    }
  }

  // 获取任务状态背景色
  getTaskStatusBgColor(status: string): string {
    switch (status) {
      case '待执行':
        return 'rgba(255,152,0,0.1)';
      case '执行中':
        return 'rgba(33,150,243,0.1)';
      case '已完成':
        return 'rgba(76,175,80,0.1)';
      default:
        return 'rgba(0,0,0,0.05)';
    }
  }

  // 计算本月任务数量（基于当前用户的任务）
  getCurrentMonthTaskCount(): number {
    const currentDate = new Date();
    const currentMonth = currentDate.getMonth() + 1;
    const currentYear = currentDate.getFullYear();
    
    return this.tasks.filter(task => {
      // 只考虑当前用户的任务
      if (!this.isTaskAcceptedByCurrentUser(task)) return false;
      if (!task.startTime) return false;
      const taskDate = new Date(task.startTime);
      return taskDate.getMonth() + 1 === currentMonth && taskDate.getFullYear() === currentYear;
    }).length;
  }

  // 计算运输里程（这里假设任务数据中没有里程信息，暂时返回0）
  getTotalTransportDistance(): number {
    // 实际项目中，应该从任务数据或运输记录中获取里程信息
    return 0;
  }

  // 计算任务完成率（基于当前用户的任务）
  getTaskCompletionRate(): string {
    // 只考虑当前用户的任务
    const userTasks = this.tasks.filter(task => this.isTaskAcceptedByCurrentUser(task));
    const totalTasks = userTasks.length;
    if (totalTasks === 0) return '0%';
    
    const completedTasks = userTasks.filter(task => task.taskStatus === '已完成').length;
    const rate = Math.round((completedTasks / totalTasks) * 100);
    return `${rate}%`;
  }

  // 工作台页面
  @Builder
  WorkbenchPage() {
    Scroll() {
      Column({ space: 16 }) {
        // 考勤打卡
        AttendanceCard()

        // 最近任务
        Column() {
          Row() {
            Text('最近任务')
              .fontSize(18)
              .fontWeight(FontWeight.Bold)
              .fontColor(COLORS.textPrimary)
              .layoutWeight(1)

            Text('查看全部')
              .fontSize(14)
              .fontColor(COLORS.primary)
              .onClick(() => {
                this.currentTabIndex = 1;
              })
          }
          .width('100%')
          .padding({ left: 16, right: 16, top: 16, bottom: 8 })
          .justifyContent(FlexAlign.SpaceBetween)

          if (this.isLoading) {
            Text('加载中...')
              .fontSize(16)
              .fontColor(COLORS.textSecondary)
              .margin({ top: 30 })
              .width('100%')
              .textAlign(TextAlign.Center)
          } else if (this.tasks.length === 0) {
            Text('暂无运输任务')
              .fontSize(16)
              .fontColor(COLORS.textSecondary)
              .margin({ top: 30 })
              .width('100%')
              .textAlign(TextAlign.Center)
          } else {
            ForEach(this.tasks.slice(0, 2), (task: TransportTaskItem) => {
              this.TaskCard(task)
            })
          }
        }
        .width('100%')
        .padding({ bottom: 16 })


      }
      .width('100%')
    }
    .width('100%')
    .height('100%')
    .backgroundColor(COLORS.background)
  }

  // 任务页面
  @Builder
  TasksPage() {
    Column({ space: 8 }) {
      Column({ space: 8 }) {
        Text('任务管理')
          .fontSize(22)
          .fontWeight(FontWeight.Bold)
          .fontColor('#1F2D3D')
          .width('100%')

        Row({ space: 8 }) {
          TextInput({ placeholder: '输入任务ID/任务名/路线/地点', text: this.taskSearchInput })
            .layoutWeight(1)
            .height(36)
            .backgroundColor('#F5F7FA')
            .borderRadius(18)
            .padding({ left: 14, right: 14 })
            .fontSize(13)
            .onChange((value: string) => {
              this.taskSearchInput = value;
              // 当搜索框清空时，自动重新获取数据
              if (value.trim() === '') {
                this.taskSearchKeyword = '';
              }
            })

          Button('搜索')
            .height(36)
            .padding({ left: 14, right: 14 })
            .backgroundColor(COLORS.primary)
            .fontColor('#FFFFFF')
            .fontSize(12)
            .borderRadius(18)
            .onClick(() => {
              this.taskSearchKeyword = this.taskSearchInput;
            })
        }
        .width('100%')

        Row({ space: 8 }) {
          Button('进行中')
            .height(32)
            .padding({ left: 14, right: 14 })
            .backgroundColor(this.acceptedFilter === 'inProgress' ? COLORS.primary : '#ECEFF1')
            .fontColor(this.acceptedFilter === 'inProgress' ? '#FFFFFF' : COLORS.textPrimary)
            .fontSize(12)
            .borderRadius(16)
            .onClick(() => { this.acceptedFilter = 'inProgress'; })

          Button('已完成')
            .height(32)
            .padding({ left: 14, right: 14 })
            .backgroundColor(this.acceptedFilter === 'completed' ? COLORS.primary : '#ECEFF1')
            .fontColor(this.acceptedFilter === 'completed' ? '#FFFFFF' : COLORS.textPrimary)
            .fontSize(12)
            .borderRadius(16)
            .onClick(() => { this.acceptedFilter = 'completed'; })
        }
        .width('100%')
      }
      .width('100%')
      .padding({ left: 16, right: 16, top: 16, bottom: 10 })
      .backgroundColor('#FFFFFF')

      Scroll() {
        Column({ space: 12 }) {
          if (this.isLoading) {
            Text('加载中...')
              .fontSize(16)
              .fontColor(COLORS.textSecondary)
              .margin({ top: 30 })
              .width('100%')
              .textAlign(TextAlign.Center)
          } else {
            if (this.getFilteredAcceptedTasks().length === 0) {
              Text(this.acceptedFilter === 'inProgress' ? '暂无进行中任务' : '暂无已完成任务')
                .fontSize(13)
                .fontColor('#7A869A')
                .width('100%')
                .padding({ left: 16, right: 16 })
            } else {
              ForEach(this.getFilteredAcceptedTasks(), (task: TransportTaskItem) => {
                this.TaskDetailCard(task)
              })
            }
          }

          Blank().height(16)
        }
        .width('100%')
      }
      .layoutWeight(1)
      .width('100%')
    }
    .width('100%')
    .height('100%')
    .backgroundColor(COLORS.background)
  }

  // 接收任务页面
  @Builder
  ReceivePage() {
    Column({ space: 8 }) {
      Column({ space: 8 }) {
        Text('接收任务')
          .fontSize(22)
          .fontWeight(FontWeight.Bold)
          .fontColor('#1F2D3D')
          .width('100%')

        Row({ space: 8 }) {
          TextInput({ placeholder: '输入任务ID/任务名/路线/地点', text: this.taskSearchInput })
            .layoutWeight(1)
            .height(36)
            .backgroundColor('#F5F7FA')
            .borderRadius(18)
            .padding({ left: 14, right: 14 })
            .fontSize(13)
            .onChange((value: string) => {
              this.taskSearchInput = value;
              // 当搜索框清空时，自动重新获取数据
              if (value.trim() === '') {
                this.taskSearchKeyword = '';
              }
            })

          Button('搜索')
            .height(36)
            .padding({ left: 14, right: 14 })
            .backgroundColor(COLORS.primary)
            .fontColor('#FFFFFF')
            .fontSize(12)
            .borderRadius(18)
            .onClick(() => {
              this.taskSearchKeyword = this.taskSearchInput;
            })
        }
        .width('100%')
      }
      .width('100%')
      .padding({ left: 16, right: 16, top: 16, bottom: 10 })
      .backgroundColor('#FFFFFF')

      Scroll() {
        Column({ space: 12 }) {
          if (this.isLoading) {
            Text('加载中...')
              .fontSize(16)
              .fontColor(COLORS.textSecondary)
              .margin({ top: 30 })
              .width('100%')
              .textAlign(TextAlign.Center)
          } else {
            if (this.getFilteredPendingTasks().length === 0) {
              Text('暂无待接收任务')
                .fontSize(13)
                .fontColor('#7A869A')
                .width('100%')
                .padding({ left: 16, right: 16 })
            } else {
              ForEach(this.getFilteredPendingTasks(), (task: TransportTaskItem) => {
                this.TaskDetailCard(task)
              })
            }
          }

          Blank().height(16)
        }
        .width('100%')
      }
      .layoutWeight(1)
      .width('100%')
    }
    .width('100%')
    .height('100%')
    .backgroundColor(COLORS.background)
  }

  // 我的页面 - 参考IndexPicker界面设计
  @Builder
  ProfilePage() {
    Scroll() {
      Column({ space: 16 }) {
        // 用户信息卡片 - 使用纯色背景
        Column() {
          Text(`${this.greeting}，${this.userName}`)
            .fontSize(26)
            .fontWeight(FontWeight.Bold)
            .fontColor('#FFFFFF')
            .margin({ bottom: 8 })

          Text(this.userRole)
            .fontSize(14)
            .fontColor('rgba(255,255,255,0.9)')
            .padding({ left: 12, right: 12, top: 4, bottom: 4 })
            .backgroundColor('rgba(255,255,255,0.2)')
            .borderRadius(12)
        }
        .width('100%')
        .padding(40)
        .backgroundColor(COLORS.primary)
        .alignItems(HorizontalAlign.Center)

        // 工作统计 - 实时计算
        Column() {
          Text('工作统计')
            .fontSize(18)
            .fontWeight(FontWeight.Bold)
            .fontColor('#333')
            .width('100%')
            .margin({ bottom: 16 })

          Row({ space: 10 }) {
            Column({ space: 6 }) {
              Text('本月任务')
                .fontSize(14)
                .fontColor('#666')
              Text(`${this.getCurrentMonthTaskCount()}`)
                .fontSize(24)
                .fontWeight(FontWeight.Bold)
                .fontColor('#4CAF50')
            }
            .layoutWeight(1)
            .height(112)
            .padding({ left: 12, right: 12, top: 12, bottom: 12 })
            .backgroundColor('#E8F5E9')
            .borderRadius(14)
            .justifyContent(FlexAlign.Center)
            .alignItems(HorizontalAlign.Center)

            Column({ space: 6 }) {
              Text('运输里程')
                .fontSize(14)
                .fontColor('#666')
              Text(`${this.getTotalTransportDistance()}`)
                .fontSize(24)
                .fontWeight(FontWeight.Bold)
                .fontColor('#2196F3')
            }
            .layoutWeight(1)
            .height(112)
            .padding({ left: 12, right: 12, top: 12, bottom: 12 })
            .backgroundColor('#E3F2FD')
            .borderRadius(14)
            .justifyContent(FlexAlign.Center)
            .alignItems(HorizontalAlign.Center)

            Column({ space: 6 }) {
              Text('完成率')
                .fontSize(14)
                .fontColor('#666')
              Text(this.getTaskCompletionRate())
                .fontSize(24)
                .fontWeight(FontWeight.Bold)
                .fontColor('#FF6B6B')
            }
            .layoutWeight(1)
            .height(112)
            .padding({ left: 12, right: 12, top: 12, bottom: 12 })
            .backgroundColor('#FFF3E0')
            .borderRadius(14)
            .justifyContent(FlexAlign.Center)
            .alignItems(HorizontalAlign.Center)
          }
          .width('100%')
        }
        .width('100%')
        .padding(20)
        .backgroundColor('#FFFFFF')
        .margin({ top: 12 })

        // 工资信息
        Column() {
          Text('工资信息')
            .fontSize(18)
            .fontWeight(FontWeight.Bold)
            .fontColor('#333')
            .width('100%')
            .margin({ bottom: 16 })

          Row({ space: 12 }) {
            Column({ space: 6 }) {
              Text('本月工资')
                .fontSize(14)
                .fontColor('#666')
              Text(`${this.monthlySalary || '¥0.00'}`)
                .fontSize(24)
                .fontWeight(FontWeight.Bold)
                .fontColor(COLORS.secondary)
            }
            .layoutWeight(1)
            .padding(16)
            .backgroundColor('#FFF3E0')
            .borderRadius(12)
            .alignItems(HorizontalAlign.Center)

            Column({ space: 6 }) {
              Text('累计工资')
                .fontSize(14)
                .fontColor('#666')
              Text(`${this.totalSalary || '¥0.00'}`)
                .fontSize(24)
                .fontWeight(FontWeight.Bold)
                .fontColor(COLORS.primary)
            }
            .layoutWeight(1)
            .padding(16)
            .backgroundColor('#E3F2FD')
            .borderRadius(12)
            .alignItems(HorizontalAlign.Center)
          }
          .width('100%')

          Button('查看详细工资')
            .width('100%')
            .height(40)
            .backgroundColor(COLORS.primary)
            .fontColor('#FFFFFF')
            .fontSize(16)
            .fontWeight(FontWeight.Medium)
            .borderRadius(20)
            .margin({ top: 16 })
            .onClick(() => {
              this.loadSalaryInfo();
            })
        }
        .width('100%')
        .padding(20)
        .backgroundColor('#FFFFFF')
        .margin({ top: 12 })

        // 功能列表
        Column() {
          Text('功能')
            .fontSize(18)
            .fontWeight(FontWeight.Bold)
            .fontColor('#333')
            .width('100%')
            .margin({ bottom: 16 })

          Column({ space: 0 }) {
            this.SettingFunctionItem('设置', '⚙️')
            this.AttendanceFunctionItem('考勤记录', '📅')
            this.FunctionItem('帮助', '❓', () => {
              this.showHelpDialog = true;
            })
            this.FunctionItem('关于', 'ℹ️', () => {
              this.showAboutDialog = true;
            })
          }
          .width('100%')
          .backgroundColor('#FFFFFF')
          .borderRadius(12)
        }
        .width('100%')
        .padding(20)
        .backgroundColor('#FFFFFF')
        .margin({ top: 12 })



        // 底部留白，避免被导航栏遮挡
        Blank()
          .height(80)
      }
      .width('100%')
      .padding({ bottom: 16 })
      .backgroundColor('#F5F7FA')
    }
    .width('100%')
    .height('100%')
  }



  // 任务卡片
  @Builder
  TaskCard(task: TransportTaskItem) {
    Column({ space: 12 }) {
      Row() {
        Text(task.taskId)
          .fontSize(16)
          .fontWeight(FontWeight.Medium)
          .fontColor('#333')
          .layoutWeight(1)
        Text(this.getTaskStatusText(task.taskStatus))
          .fontSize(12)
          .fontColor(this.getTaskStatusColor(task.taskStatus))
          .padding({ left: 8, right: 8, top: 4, bottom: 4 })
          .backgroundColor(this.getTaskStatusBgColor(task.taskStatus))
          .borderRadius(4)
      }
      .width('100%')

      Text(`路线: ${task.transportRoute || '暂无'}`)
        .fontSize(14)
        .fontColor('#666')
        .width('100%')

      Row() {
        Text(`车辆: ${task.carLicense || '暂无'}`)
          .fontSize(14)
          .fontColor('#666')
          .layoutWeight(1)
        Text(`薪资: ${task.salaryStandard || 0}元`)
          .fontSize(14)
          .fontColor('#666')
      }
      .width('100%')
    }
    .width('100%')
    .padding(16)
    .backgroundColor('#FFFFFF')
    .borderRadius(12)
    .margin({ left: 16, right: 16, top: 8 })
    .shadow({ radius: 4, color: 'rgba(0,0,0,0.1)', offsetX: 0, offsetY: 2 })
    .onClick(() => {
      this.selectedTask = task;
      this.showTaskDetailDialog = true;
    })
  }

  // 任务详情卡片（Index.ets 风格）
  @Builder
  TaskDetailCard(task: TransportTaskItem) {
    Column() {
      Row() {
        Text(task.taskId)
          .fontSize(16)
          .fontWeight(FontWeight.Medium)
          .fontColor(COLORS.textPrimary)
          .layoutWeight(1)
        Text(this.getTaskStatusText(task.taskStatus))
          .fontSize(12)
          .fontColor(this.getTaskStatusColor(task.taskStatus))
          .padding({ left: 8, right: 8, top: 4, bottom: 4 })
          .backgroundColor(this.getTaskStatusBgColor(task.taskStatus))
          .borderRadius(4)
      }
      .width('100%')

      Text(`路线: ${task.transportRoute || '暂无'}`)
        .fontSize(14)
        .fontColor(COLORS.textSecondary)
        .width('100%')
        .margin({ top: 8 })

      Row() {
        Text(`起点: ${task.startLocation || '暂无'}`)
          .fontSize(14)
          .fontColor(COLORS.textSecondary)
          .layoutWeight(1)
        Text(`终点: ${task.endLocation || '暂无'}`)
          .fontSize(14)
          .fontColor(COLORS.textSecondary)
      }
      .width('100%')
      .margin({ top: 8 })

      Row() {
        Text(`车辆: ${task.carLicense || '暂无'}`)
          .fontSize(14)
          .fontColor(COLORS.textSecondary)
          .layoutWeight(1)
        Text(`薪资: ${task.salaryStandard || 0}元`)
          .fontSize(14)
          .fontColor(COLORS.textSecondary)
      }
      .width('100%')
      .margin({ top: 8 })

      Row() {
        Text(`开始时间: ${task.startTime || '暂无'}`)
          .fontSize(14)
          .fontColor(COLORS.textSecondary)
          .layoutWeight(1)
        Text(`结束时间: ${task.endTime || '暂无'}`)
          .fontSize(14)
          .fontColor(COLORS.textSecondary)
      }
      .width('100%')
      .margin({ top: 8 })

      if (task.taskStatus === '待执行') {
        Row({ space: 8 }) {
          Button('接单')
            .height(36)
            .padding({ left: 16, right: 16 })
            .backgroundColor(COLORS.success)
            .fontColor('#FFFFFF')
            .fontSize(14)
            .borderRadius(18)
            .onClick(() => this.acceptTask(task))
          Button('拒单')
            .height(36)
            .padding({ left: 16, right: 16 })
            .backgroundColor(COLORS.error)
            .fontColor('#FFFFFF')
            .fontSize(14)
            .borderRadius(18)
            .onClick(() => this.rejectTask(task))
        }
        .width('100%')
        .margin({ top: 12 })
      } else if (task.taskStatus === '执行中' || task.taskStatus === '进行中') {
        Row({ space: 8 }) {
          Button('异常上报')
            .height(36)
            .padding({ left: 16, right: 16 })
            .backgroundColor(COLORS.warning)
            .fontColor('#FFFFFF')
            .fontSize(14)
            .borderRadius(18)
            .onClick(() => this.reportException(task))
          Button('完成任务')
            .height(36)
            .padding({ left: 16, right: 16 })
            .backgroundColor(COLORS.success)
            .fontColor('#FFFFFF')
            .fontSize(14)
            .borderRadius(18)
            .onClick(() => this.completeTask(task))
        }
        .width('100%')
        .margin({ top: 12 })
      }
    }
    .width('100%')
    .padding(16)
    .margin({ left: 16, right: 16, bottom: 8 })
    .backgroundColor(COLORS.surface)
    .borderRadius(12)
    .borderWidth(2)
    .borderColor(
      this.getTaskStatusText(task.taskStatus) === '进行中'
        ? COLORS.info
        : this.getTaskStatusText(task.taskStatus) === '已完成'
          ? COLORS.success
          : COLORS.warning
    )
    .shadow({ radius: 4, color: 'rgba(0,0,0,0.1)', offsetX: 0, offsetY: 2 })
    .onClick(() => {
      this.selectedTask = task;
      this.showTaskDetailDialog = true;
    })
  }

  // 运输记录卡片
  @Builder
  TransportRecordCard(record: TransportRecord) {
    Column({ space: 12 }) {
      Row() {
        Text(record.recordId)
          .fontSize(16)
          .fontWeight(FontWeight.Medium)
          .fontColor('#333')
          .layoutWeight(1)
        Text(record.status)
          .fontSize(12)
          .fontColor(COLORS.success)
          .padding({ left: 8, right: 8, top: 4, bottom: 4 })
          .backgroundColor('rgba(76,175,80,0.1)')
          .borderRadius(4)
      }
      .width('100%')

      Text(`路线: ${record.route || '暂无'}`)
        .fontSize(14)
        .fontColor('#666')
        .width('100%')

      Row() {
        Text(`车辆: ${record.carLicense || '暂无'}`)
          .fontSize(14)
          .fontColor('#666')
          .layoutWeight(1)
        Text(`里程: ${record.distance || 0}km`)
          .fontSize(14)
          .fontColor('#666')
      }
      .width('100%')

      Row() {
        Text(`开始时间: ${record.startTime || '暂无'}`)
          .fontSize(14)
          .fontColor('#666')
          .layoutWeight(1)
        Text(`结束时间: ${record.endTime || '暂无'}`)
          .fontSize(14)
          .fontColor('#666')
      }
      .width('100%')
    }
    .width('100%')
    .padding(16)
    .backgroundColor('#FFFFFF')
    .borderRadius(12)
    .margin({ left: 16, right: 16, top: 8 })
    .shadow({ radius: 4, color: 'rgba(0,0,0,0.1)', offsetX: 0, offsetY: 2 })
    .onClick(() => {
      this.selectedRecord = record;
    })
  }

  // 操作卡片
  @Builder
  ActionCard(title: string, icon: string, color: string, onClick: () => void) {
    Column({ space: 8 }) {
      Image(icon)
        .width(48)
        .height(48)
        .fillColor(color)
      Text(title)
        .fontSize(14)
        .fontColor(COLORS.textPrimary)
        .fontWeight(FontWeight.Medium)
    }
    .width('100%')
    .height(100)
    .padding(16)
    .backgroundColor(COLORS.surface)
    .borderRadius(12)
    .shadow({ radius: 4, color: 'rgba(0,0,0,0.1)', offsetX: 0, offsetY: 2 })
    .justifyContent(FlexAlign.Center)
    .alignItems(HorizontalAlign.Center)
    .onClick(onClick)
  }

  // 功能列表项
  @Builder
  FunctionItem(title: string, icon: string, onClick: () => void) {
    Row() {
      Text(icon)
        .fontSize(24)
        .margin({ right: 16 })
      Text(title)
        .fontSize(16)
        .fontColor('#333')
        .layoutWeight(1)
      Text('>')
        .fontSize(16)
        .fontColor('#999')
    }
    .width('100%')
    .padding(16)
    .onClick(onClick)
  }

  // 设置功能项
  @Builder
  SettingFunctionItem(name: string, icon: string) {
    Row() {
      Text(icon)
        .fontSize(20)
        .margin({ right: 12 })

      Text(name)
        .fontSize(16)
        .fontColor('#333')
        .layoutWeight(1)

      Text('›')
        .fontSize(20)
        .fontColor('#CCCCCC')
    }
    .width('100%')
    .padding({ left: 16, right: 16, top: 16, bottom: 16 })
    .backgroundColor('#FFFFFF')
    .onClick(() => {
      router.pushUrl({
        url: 'pages/SettingsPage'
      });
    })
  }



  // 考勤功能项
  @Builder
  AttendanceFunctionItem(name: string, icon: string) {
    Row() {
      Text(icon)
        .fontSize(20)
        .margin({ right: 12 })

      Text(name)
        .fontSize(16)
        .fontColor('#333')
        .layoutWeight(1)

      Text('›')
        .fontSize(20)
        .fontColor('#CCCCCC')
    }
    .width('100%')
    .padding({ left: 16, right: 16, top: 16, bottom: 16 })
    .backgroundColor('#FFFFFF')
    .onClick(() => {
      router.pushUrl({ url: 'pages/AttendanceRecord' });
    })
  }

  // 任务详情弹窗
  @Builder
  TaskDetailDialog() {
    Column() {
      // 弹窗标题
      Row() {
        Text('任务详情')
          .fontSize(20)
          .fontWeight(FontWeight.Bold)
          .fontColor(COLORS.textPrimary)
        Blank()
        Text('×')
          .fontSize(24)
          .fontColor(COLORS.textSecondary)
          .onClick(() => {
            this.showTaskDetailDialog = false;
            this.selectedTask = null;
          })
      }
      .width('100%')
      .margin({ bottom: 20 })
      
      if (this.selectedTask) {
        // 任务信息卡片
        Column() {
          // 任务状态标签
          Row() {
            Text(this.getTaskStatusText(this.selectedTask.taskStatus))
              .fontSize(14)
              .fontColor(this.getTaskStatusColor(this.selectedTask.taskStatus))
              .padding({ left: 12, right: 12, top: 4, bottom: 4 })
              .backgroundColor(this.getTaskStatusBgColor(this.selectedTask.taskStatus))
              .borderRadius(16)
          }
          .width('100%')
          .justifyContent(FlexAlign.End)
          .margin({ bottom: 16 })
          
          // 任务基本信息
          Column({ space: 12 }) {
            Row() {
              Text('任务ID:')
                .fontSize(14)
                .fontColor(COLORS.textSecondary)
                .width('30%')
              Text(this.selectedTask.taskId)
                .fontSize(14)
                .fontColor(COLORS.textPrimary)
                .width('70%')
                .textAlign(TextAlign.End)
            }
            
            Row() {
              Text('任务名称:')
                .fontSize(14)
                .fontColor(COLORS.textSecondary)
                .width('30%')
              Text(this.selectedTask.remark || '暂无')
                .fontSize(14)
                .fontColor(COLORS.textPrimary)
                .width('70%')
                .textAlign(TextAlign.End)
            }
            
            Row() {
              Text('运输路线:')
                .fontSize(14)
                .fontColor(COLORS.textSecondary)
                .width('30%')
              Text(this.selectedTask.transportRoute || '暂无')
                .fontSize(14)
                .fontColor(COLORS.textPrimary)
                .width('70%')
                .textAlign(TextAlign.End)
                .maxLines(2)
                .textOverflow({ overflow: TextOverflow.Ellipsis })
            }
            
            Row() {
              Text('起点:')
                .fontSize(14)
                .fontColor(COLORS.textSecondary)
                .width('30%')
              Text(this.selectedTask.startLocation || '暂无')
                .fontSize(14)
                .fontColor(COLORS.textPrimary)
                .width('70%')
                .textAlign(TextAlign.End)
            }
            
            Row() {
              Text('终点:')
                .fontSize(14)
                .fontColor(COLORS.textSecondary)
                .width('30%')
              Text(this.selectedTask.endLocation || '暂无')
                .fontSize(14)
                .fontColor(COLORS.textPrimary)
                .width('70%')
                .textAlign(TextAlign.End)
            }
            
            Row() {
              Text('车辆:')
                .fontSize(14)
                .fontColor(COLORS.textSecondary)
                .width('30%')
              Text(this.selectedTask.carLicense || '暂无')
                .fontSize(14)
                .fontColor(COLORS.textPrimary)
                .width('70%')
                .textAlign(TextAlign.End)
            }
            
            Row() {
              Text('开始时间:')
                .fontSize(14)
                .fontColor(COLORS.textSecondary)
                .width('30%')
              Text(this.selectedTask.startTime || '暂无')
                .fontSize(14)
                .fontColor(COLORS.textPrimary)
                .width('70%')
                .textAlign(TextAlign.End)
            }
            
            Row() {
              Text('结束时间:')
                .fontSize(14)
                .fontColor(COLORS.textSecondary)
                .width('30%')
              Text(this.selectedTask.endTime || '暂无')
                .fontSize(14)
                .fontColor(COLORS.textPrimary)
                .width('70%')
                .textAlign(TextAlign.End)
            }
            
            Row() {
              Text('薪资标准:')
                .fontSize(14)
                .fontColor(COLORS.textSecondary)
                .width('30%')
              Text(`${this.selectedTask.salaryStandard || 0}元`)
                .fontSize(14)
                .fontColor(COLORS.textPrimary)
                .width('70%')
                .textAlign(TextAlign.End)
            }
            
            Row() {
              Text('劳务费:')
                .fontSize(14)
                .fontColor(COLORS.textSecondary)
                .width('30%')
              Text(`${this.selectedTask.laborFee || 0}元`)
                .fontSize(14)
                .fontColor(COLORS.textPrimary)
                .width('70%')
                .textAlign(TextAlign.End)
            }
          }
          .width('100%')
        }
        .width('100%')
        .padding(20)
        .backgroundColor(COLORS.background)
        .borderRadius(16)
        .margin({ bottom: 20 })
      }
      
      // 底部按钮
      Button('关闭')
        .width('100%')
        .height(52)
        .backgroundColor(COLORS.primary)
        .fontColor('#FFFFFF')
        .fontSize(16)
        .fontWeight(FontWeight.Medium)
        .borderRadius(12)
        .onClick(() => {
          this.showTaskDetailDialog = false;
          this.selectedTask = null;
        })
    }
    .width('85%')
    .padding(24)
    .backgroundColor(COLORS.surface)
    .borderRadius(24)
    .shadow({ radius: 16, color: 'rgba(0,0,0,0.2)', offsetX: 0, offsetY: 12 })
    .animation({
      duration: 300,
      curve: Curve.EaseOut
    })
  }

  // 异常上报弹窗
  @Builder
  ExceptionReportDialog() {
    Column() {
      Column() {
        Text('异常上报')
          .fontSize(18)
          .fontWeight(FontWeight.Bold)
          .fontColor(COLORS.textPrimary)
          .margin({ bottom: 20 })

        // 任务信息展示
        Text('任务信息')
          .fontSize(14)
          .fontColor(COLORS.textSecondary)
          .margin({ bottom: 8 })
          .width('100%')
        Column() {
          Text(`任务ID: ${this.selectedTask?.taskId || ''}`)
            .fontSize(14)
            .fontColor(COLORS.textPrimary)
            .width('100%')
          if (this.selectedTask?.taskName) {
            Text(`任务名称: ${this.selectedTask.taskName}`)
              .fontSize(14)
              .fontColor(COLORS.textPrimary)
              .width('100%')
              .margin({ top: 4 })
          }
        }
        .width('100%')
        .margin({ bottom: 16 })

        // 异常类型
        Text('异常类型 *')
          .fontSize(14)
          .fontColor(COLORS.textSecondary)
          .margin({ bottom: 8 })
          .width('100%')
        Select([
          { value: '交通异常' },
          { value: '车辆故障' },
          { value: '货物问题' },
          { value: '其他异常' }
        ])
          .selected(0)
          .value(this.exceptionType)
          .font({ size: 16 })
          .selectedOptionFont({ size: 16 })
          .optionFont({ size: 16 })
          .onSelect((index: number) => {
            this.exceptionType = ['交通异常', '车辆故障', '货物问题', '其他异常'][index];
          })
          .width('100%')
          .margin({ bottom: 16 })

        // 异常详情
        Text('异常详情 *')
          .fontSize(14)
          .fontColor(COLORS.textSecondary)
          .margin({ bottom: 8 })
          .width('100%')
        TextInput({
          placeholder: '请详细描述异常情况',
          text: this.exceptionDescription
        })
          .width('100%')
          .height(80)
          .border({ width: 1, color: COLORS.divider })
          .borderRadius(8)
          .margin({ bottom: 16 })
          .onChange((value: string) => {
            this.exceptionDescription = value;
          })

        // 备注
        Text('备注')
          .fontSize(14)
          .fontColor(COLORS.textSecondary)
          .margin({ bottom: 8 })
          .width('100%')
        TextInput({
          placeholder: '请输入备注信息（可选）',
          text: this.exceptionTitle
        })
          .width('100%')
          .height(40)
          .border({ width: 1, color: COLORS.divider })
          .borderRadius(8)
          .margin({ bottom: 20 })
          .onChange((value: string) => {
            this.exceptionTitle = value;
          })

        Row({ space: 12 }) {
          Button('取消')
            .width('48%')
            .height(40)
            .backgroundColor(COLORS.surface)
            .fontColor(COLORS.textPrimary)
            .border({ width: 1, color: COLORS.divider })
            .borderRadius(8)
            .onClick(() => {
              this.showExceptionReportDialog = false;
              this.resetExceptionForm();
            })
          Button('提交')
            .width('48%')
            .height(40)
            .backgroundColor(COLORS.secondary)
            .fontColor('#FFFFFF')
            .borderRadius(8)
            .onClick(() => {
              this.submitExceptionReport();
            })
        }
        .width('100%')
      }
      .width('80%')
      .backgroundColor(COLORS.surface)
      .borderRadius(12)
      .padding(20)
    }
    .width('100%')
    .height('100%')
    .backgroundColor('rgba(0, 0, 0, 0.5)')
    .justifyContent(FlexAlign.Center)
    .alignItems(HorizontalAlign.Center)
  }

  // 照片上传弹窗
  @Builder
  PhotoUploadDialog() {
    Column() {
      // 标题区域
      Row() {
        Text('完成任务')
          .fontSize(20)
          .fontWeight(FontWeight.Bold)
          .fontColor(COLORS.textPrimary)
      }
      .width('100%')
      .justifyContent(FlexAlign.Center)
      .margin({ bottom: 24 })

      // 任务信息卡片
      Column() {
        Row() {
          Text('任务ID:')
            .fontSize(14)
            .fontColor(COLORS.textSecondary)
            .width('30%')
          Text(this.selectedTask?.taskId || '未知')
            .fontSize(14)
            .fontColor(COLORS.textPrimary)
            .width('70%')
            .textAlign(TextAlign.End)
        }
        .padding({ top: 8, bottom: 8 })
        
        Row() {
          Text('任务名称:')
            .fontSize(14)
            .fontColor(COLORS.textSecondary)
            .width('30%')
          Text(this.selectedTask?.remark || '未知')
            .fontSize(14)
            .fontColor(COLORS.textPrimary)
            .width('70%')
            .textAlign(TextAlign.End)
        }
        .padding({ top: 8, bottom: 8 })
        
        Row() {
          Text('运输路线:')
            .fontSize(14)
            .fontColor(COLORS.textSecondary)
            .width('30%')
          Text(this.selectedTask?.transportRoute || '未知')
            .fontSize(14)
            .fontColor(COLORS.textPrimary)
            .width('70%')
            .textAlign(TextAlign.End)
            .maxLines(2)
            .textOverflow({ overflow: TextOverflow.Ellipsis })
        }
        .padding({ top: 8, bottom: 8 })
      }
      .width('100%')
      .padding(16)
      .backgroundColor(COLORS.background)
      .borderRadius(12)
      .margin({ bottom: 20 })

      // 照片上传区域
      Column() {
        Text('上传凭证照片')
          .fontSize(16)
          .fontWeight(FontWeight.Medium)
          .fontColor(COLORS.textPrimary)
          .margin({ bottom: 12 })

        if (this.hasSelectedPhoto) {
          // 照片预览
          Column() {
            Row() {
              Image('resource://icon') // 这里应该显示实际选择的照片
                .width(120)
                .height(120)
                .borderRadius(8)
                .backgroundColor(COLORS.background)
              Column() {
                Text('✓ 照片已选择')
                  .fontSize(14)
                  .fontColor(COLORS.success)
                  .margin({ bottom: 8 })
                Text('请确保照片清晰可见')
                  .fontSize(12)
                  .fontColor(COLORS.textSecondary)
              }
              .margin({ left: 12 })
              .layoutWeight(1)
            }
            .width('100%')
            .padding(12)
            .backgroundColor(COLORS.background)
            .borderRadius(12)
          }
          .margin({ bottom: 12 })
        }

        Button(this.hasSelectedPhoto ? '重新选择照片' : '选择照片')
          .width('100%')
          .height(52)
          .backgroundColor(COLORS.primary)
          .fontColor('#FFFFFF')
          .fontSize(16)
          .fontWeight(FontWeight.Medium)
          .borderRadius(12)
          .onClick(() => {
            this.selectPhoto();
          })
      }
      .width('100%')
      .margin({ bottom: 20 })

      // 备注输入
      Column() {
        Text('备注信息')
          .fontSize(16)
          .fontWeight(FontWeight.Medium)
          .fontColor(COLORS.textPrimary)
          .margin({ bottom: 8 })

        TextInput({
          placeholder: '请输入任务完成情况或其他备注信息'
        })
          .width('100%')
          .height(100)
          .type(InputType.Normal)
          .backgroundColor(COLORS.background)
          .borderRadius(12)
          .padding(12)
      }
      .width('100%')
      .margin({ bottom: 24 })

      // 按钮区域
      Row({ space: 16 }) {
        Button('取消')
          .layoutWeight(1)
          .height(52)
          .backgroundColor(COLORS.background)
          .fontColor(COLORS.textPrimary)
          .fontSize(16)
          .fontWeight(FontWeight.Medium)
          .borderRadius(12)
          .onClick(() => {
            this.showPhotoUploadDialog = false;
          })

        Button('完成任务')
          .layoutWeight(1)
          .height(52)
          .backgroundColor(COLORS.secondary)
          .fontColor('#FFFFFF')
          .fontSize(16)
          .fontWeight(FontWeight.Medium)
          .borderRadius(12)
          .onClick(() => {
            if (!this.hasSelectedPhoto) {
              promptAction.showToast({ message: '请至少选择1张图片' });
              return;
            }

            this.showPhotoUploadDialog = false;
            promptAction.showToast({ message: '照片上传成功' });
            // 调用最终完成任务方法
            this.finalizeCompleteTask();
          })
      }
      .width('100%')
    }
    .width('85%')
    .padding(24)
    .backgroundColor(COLORS.surface)
    .borderRadius(24)
    .shadow({ radius: 16, color: 'rgba(0,0,0,0.2)', offsetX: 0, offsetY: 12 })
    .animation({
      duration: 300,
      curve: Curve.EaseOut
    })
  }

  // 工资详情弹窗
  @Builder
  SalaryDetailDialog() {
    Stack() {
      Column()
        .width('100%')
        .height('100%')
        .backgroundColor('rgba(0, 0, 0, 0.5)')
        .onClick(() => {
          this.showSalaryDetailDialog = false;
        })

      Column() {
        Column() {
          Text('工资详情')
            .fontSize(18)
            .fontWeight(FontWeight.Bold)
            .fontColor(COLORS.textPrimary)
            .margin({ bottom: 20 })
          
          if (this.salaryList.length > 0) {
            Row() {
              Column() {
                Text('本月工资')
                  .fontSize(14)
                  .fontColor(COLORS.textSecondary)
                Text(this.monthlySalary || '¥0.00')
                  .fontSize(18)
                  .fontWeight(FontWeight.Bold)
                  .fontColor(COLORS.primary)
              }
              .layoutWeight(1)
              .alignItems(HorizontalAlign.Center)
              
              Column() {
                Text('累计工资')
                  .fontSize(14)
                  .fontColor(COLORS.textSecondary)
                Text(this.totalSalary || '¥0.00')
                  .fontSize(18)
                  .fontWeight(FontWeight.Bold)
                  .fontColor(COLORS.secondary)
              }
              .layoutWeight(1)
              .alignItems(HorizontalAlign.Center)
            }
            .width('100%')
            .padding(16)
            .backgroundColor(COLORS.background)
            .borderRadius(8)
            .margin({ bottom: 20 })
          }

          if (this.salaryList.length === 0) {
            Text('暂无工资记录')
              .fontSize(14)
              .fontColor(COLORS.textSecondary)
              .textAlign(TextAlign.Center)
              .margin({ top: 40, bottom: 40 })
          } else {
            List() {
              ForEach(this.salaryList, (salary: SalaryPayrollData) => {
                ListItem() {
                  Column() {
                    Row() {
                      Text(` ${salary.salaryMonth}`)
                        .fontSize(16)
                        .fontWeight(FontWeight.Medium)
                        .fontColor(COLORS.textPrimary)
                        .layoutWeight(1)
                      Text(`¥${salary.actualSalary.toFixed(2)}`)
                        .fontSize(16)
                        .fontWeight(FontWeight.Bold)
                        .fontColor(COLORS.secondary)
                    }
                    .width('100%')
                    .margin({ bottom: 8 })

                    Row() {
                      Text(`状态: ${salary.salaryStatus}`)
                        .fontSize(14)
                        .fontColor(COLORS.textSecondary)
                        .layoutWeight(1)
                      Text(`发放时间: 未发放`)
                        .fontSize(14)
                        .fontColor(COLORS.textSecondary)
                    }
                    .width('100%')
                  }
                  .width('100%')
                  .padding(12)
                  .backgroundColor(COLORS.surface)
                  .borderRadius(8)
                  .border({ width: 1, color: COLORS.divider })
                  .onClick(() => {
                    this.loadSalaryDetail(salary.salaryId);
                  })
                }
                .margin({ bottom: 12 })
              })
            }
            .width('100%')
            .height(300)
          }

          Button('关闭')
            .width('100%')
            .height(40)
            .backgroundColor(COLORS.primary)
            .fontColor('#FFFFFF')
            .borderRadius(8)
            .margin({ top: 20 })
            .onClick(() => {
              this.showSalaryDetailDialog = false;
            })
        }
        .width('80%')
        .backgroundColor(COLORS.surface)
        .borderRadius(12)
        .padding(20)
      }
      .width('100%')
      .height('100%')
      .justifyContent(FlexAlign.Center)
      .alignItems(HorizontalAlign.Center)
    }
    .width('100%')
    .height('100%')
    .position({ x: 0, y: 0 })
    .zIndex(9999)
  }

  // 帮助弹窗
  @Builder
  HelpDialog() {
    Stack() {
      Column()
        .width('100%')
        .height('100%')
        .backgroundColor('rgba(0, 0, 0, 0.5)')
        .onClick(() => {
          this.showHelpDialog = false;
        })

      Column() {
        Column() {
          Row() {
            Text('帮助中心')
              .fontSize(20)
              .fontWeight(FontWeight.Bold)
              .fontColor(COLORS.textPrimary)
              .layoutWeight(1)
            Text('×')
              .fontSize(24)
              .fontColor(COLORS.textSecondary)
              .onClick(() => {
                this.showHelpDialog = false;
              })
          }
          .width('100%')
          .margin({ bottom: 20 })

          Scroll() {
            Column({ space: 16 }) {
              Column({ space: 8 }) {
                Text('如何完成运输任务？')
                  .fontSize(16)
                  .fontWeight(FontWeight.Medium)
                  .fontColor(COLORS.textPrimary)
                Text('1. 在"接收任务"页面选择待执行的任务\n2. 点击"接单"按钮接受任务\n3. 完成装载后点击"确认装载"\n4. 到达目的地后上传凭证照片\n5. 点击"完成任务"结束任务')
                  .fontSize(14)
                  .fontColor(COLORS.textSecondary)
                  .textAlign(TextAlign.Start)
              }
              .width('100%')
              .padding(16)
              .backgroundColor(COLORS.background)
              .borderRadius(12)

              Column({ space: 8 }) {
                Text('如何上报异常？')
                  .fontSize(16)
                  .fontWeight(FontWeight.Medium)
                  .fontColor(COLORS.textPrimary)
                Text('1. 在任务详情页面点击"异常上报"\n2. 选择异常类型\n3. 填写异常详情\n4. 点击"提交"完成上报')
                  .fontSize(14)
                  .fontColor(COLORS.textSecondary)
                  .textAlign(TextAlign.Start)
              }
              .width('100%')
              .padding(16)
              .backgroundColor(COLORS.background)
              .borderRadius(12)

              Column({ space: 8 }) {
                Text('工资如何计算？')
                  .fontSize(16)
                  .fontWeight(FontWeight.Medium)
                  .fontColor(COLORS.textPrimary)
                Text('工资由基本工资、绩效奖金和加班费组成。完成运输任务可获得劳务费，具体金额根据任务难度和距离计算。')
                  .fontSize(14)
                  .fontColor(COLORS.textSecondary)
                  .textAlign(TextAlign.Start)
              }
              .width('100%')
              .padding(16)
              .backgroundColor(COLORS.background)
              .borderRadius(12)

              Column({ space: 8 }) {
                Text('常见问题')
                  .fontSize(16)
                  .fontWeight(FontWeight.Medium)
                  .fontColor(COLORS.textPrimary)
                Text('- 任务状态更新延迟怎么办？\n  请检查网络连接，稍后刷新重试\n\n- 无法上传照片？\n  请确保已授权相册访问权限\n\n- 工资未到账？\n  请联系管理员核实')
                  .fontSize(14)
                  .fontColor(COLORS.textSecondary)
                  .textAlign(TextAlign.Start)
              }
              .width('100%')
              .padding(16)
              .backgroundColor(COLORS.background)
              .borderRadius(12)
            }
            .width('100%')
            .padding({ bottom: 20 })
          }
          .width('100%')
          .height(350)

          Button('知道了')
            .width('100%')
            .height(52)
            .backgroundColor(COLORS.primary)
            .fontColor('#FFFFFF')
            .fontSize(16)
            .fontWeight(FontWeight.Medium)
            .borderRadius(12)
            .onClick(() => {
              this.showHelpDialog = false;
            })
        }
        .width('85%')
        .backgroundColor(COLORS.surface)
        .borderRadius(24)
        .padding(24)
      }
      .width('100%')
      .height('100%')
      .justifyContent(FlexAlign.Center)
      .alignItems(HorizontalAlign.Center)
    }
    .width('100%')
    .height('100%')
    .position({ x: 0, y: 0 })
    .zIndex(9999)
  }

  // 关于弹窗
  @Builder
  AboutDialog() {
    Stack() {
      Column()
        .width('100%')
        .height('100%')
        .backgroundColor('rgba(0, 0, 0, 0.5)')
        .onClick(() => {
          this.showAboutDialog = false;
        })

      Column() {
        Column() {
          Row() {
            Text('关于')
              .fontSize(20)
              .fontWeight(FontWeight.Bold)
              .fontColor(COLORS.textPrimary)
              .layoutWeight(1)
            Text('×')
              .fontSize(24)
              .fontColor(COLORS.textSecondary)
              .onClick(() => {
                this.showAboutDialog = false;
              })
          }
          .width('100%')
          .margin({ bottom: 24 })

          Column({ space: 16 }) {
            // Logo区域
            Column({ space: 16 }) {
              Stack() {
                Column()
                  .width(80)
                  .height(80)
                  .backgroundColor(COLORS.primary)
                  .borderRadius(20)
                  .justifyContent(FlexAlign.Center)
                  .alignItems(HorizontalAlign.Center)
                Text('🌾')
                  .fontSize(40)
              }
              Text('果蔬产销一体化系统')
                .fontSize(18)
                .fontWeight(FontWeight.Bold)
                .fontColor(COLORS.textPrimary)
            }
            .width('100%')
            .alignItems(HorizontalAlign.Center)

            // 版本信息
            Column({ space: 8 }) {
              Row() {
                Text('版本号')
                  .fontSize(14)
                  .fontColor(COLORS.textSecondary)
                  .width('35%')
                Text('v1.0.0')
                  .fontSize(14)
                  .fontColor(COLORS.textPrimary)
                  .width('65%')
                  .textAlign(TextAlign.End)
              }

              Row() {
                Text('更新时间')
                  .fontSize(14)
                  .fontColor(COLORS.textSecondary)
                  .width('35%')
                Text('2026年5月')
                  .fontSize(14)
                  .fontColor(COLORS.textPrimary)
                  .width('65%')
                  .textAlign(TextAlign.End)
              }

              Row() {
                Text('开发者')
                  .fontSize(14)
                  .fontColor(COLORS.textSecondary)
                  .width('35%')
                Text('智慧农场团队')
                  .fontSize(14)
                  .fontColor(COLORS.textPrimary)
                  .width('65%')
                  .textAlign(TextAlign.End)
              }
            }
            .width('100%')
            .padding(16)
            .backgroundColor(COLORS.background)
            .borderRadius(12)

            // 版权信息
            Column({ space: 8 }) {
              Text('© 2026 果蔬产销一体化系统')
                .fontSize(12)
                .fontColor(COLORS.textDisabled)
              Text('致力于打造智能化农业管理解决方案')
                .fontSize(12)
                .fontColor(COLORS.textDisabled)
            }
            .width('100%')
            .alignItems(HorizontalAlign.Center)
          }
          .width('100%')

          Button('确定')
            .width('100%')
            .height(52)
            .backgroundColor(COLORS.primary)
            .fontColor('#FFFFFF')
            .fontSize(16)
            .fontWeight(FontWeight.Medium)
            .borderRadius(12)
            .margin({ top: 24 })
            .onClick(() => {
              this.showAboutDialog = false;
            })
        }
        .width('80%')
        .backgroundColor(COLORS.surface)
        .borderRadius(24)
        .padding(24)
      }
      .width('100%')
      .height('100%')
      .justifyContent(FlexAlign.Center)
      .alignItems(HorizontalAlign.Center)
    }
    .width('100%')
    .height('100%')
    .position({ x: 0, y: 0 })
    .zIndex(9999)
  }

  build() {
    Stack({ alignContent: Alignment.Bottom }) {
      // 主内容区域
      if (this.currentTabIndex === 0) {
        this.HomePage()
      } else if (this.currentTabIndex === 1) {
        this.TasksPage()
      } else if (this.currentTabIndex === 2) {
        this.ReceivePage()
      } else {
        this.ProfilePage()
      }

      // 底部导航栏-固定在底部
      this.BottomNavigation()

      // 任务详情弹窗
      if (this.showTaskDetailDialog) {
        this.TaskDetailDialog()
      }

      // 异常上报弹窗
      if (this.showExceptionReportDialog) {
        this.ExceptionReportDialog()
      }

      // 照片上传弹窗
      if (this.showPhotoUploadDialog) {
        this.PhotoUploadDialog()
      }

      // 工资详情弹窗
      if (this.showSalaryDetailDialog) {
        this.SalaryDetailDialog()
      }

      // 帮助弹窗
      if (this.showHelpDialog) {
        this.HelpDialog()
      }

      // 关于弹窗
      if (this.showAboutDialog) {
        this.AboutDialog()
      }
    }
    .width('100%')
    .height('100%')
  }

  @Builder
  TabBarItem(title: string, icon: string) {
    Column({ space: 4 }) {
      Text(icon)
        .fontSize(24)
      Text(title)
        .fontSize(12)
        .fontColor(this.currentTabIndex === this.getCurrentTabBarIndex(title) ? COLORS.primary : COLORS.textSecondary)
    }
    .width('100%')
    .height('100%')
    .justifyContent(FlexAlign.Center)
  }

  getCurrentTabBarIndex(title: string): number {
    switch (title) {
      case '工作台':
        return 0;
      case '任务':
        return 1;
      case '接收':
        return 2;
      case '我的':
        return 3;
      default:
        return 0;
    }
  }

  // 底部导航栏
  @Builder
  BottomNavigation() {
    Row() {
      this.NavItem('首页', 0, '/common/icon_home.png')
      this.NavItem('任务', 1, '/common/icon_task.png', this.inProgressTaskCount)
      this.NavItem('接收', 2, '/common/icon_receive.png')
      this.NavItem('我的', 3, '/common/icon_profile.png')
    }
    .width('100%')
    .height(60)
    .backgroundColor(COLORS.surface)
    .border({ width: { top: 1 }, color: COLORS.divider })
  }

  // 导航项
  @Builder
  NavItem(title: string, index: number, icon: string, badge?: number) {
    Column({ space: 4 }) {
      Stack() {
        Image(icon)
          .width(24)
          .height(24)
          .fillColor(this.currentTabIndex === index ? COLORS.primary : COLORS.textSecondary)
        
        // 显示任务数量徽章
        if (badge && badge > 0) {
          Text(`${badge}`)
            .fontSize(10)
            .fontColor('#FFFFFF')
            .backgroundColor(COLORS.error)
            .padding({ left: 6, right: 6, top: 2, bottom: 2 })
            .borderRadius(10)
            .position({ x: 16, y: -4 })
        }
      }

      Text(title)
        .fontSize(12)
        .fontColor(this.currentTabIndex === index ? COLORS.primary : COLORS.textSecondary)
    }
    .layoutWeight(1)
    .onClick(() => {
      this.currentTabIndex = index;
      // 当点击任务或接收导航栏时，重新加载数据
      if (index === 1 || index === 2) {
        this.loadTasks();
      }
    })
  }

  // 更新当前时间
  updateCurrentTime(): void {
    setInterval(() => {
      const now = new Date();
      this.currentTime = now.toLocaleString();
    }, 1000);
  }

  // 格式化重量显示
  formatWeight(weight: number): string {
    if (weight >= 1000000) {
      return `${(weight / 1000000).toFixed(1)}t`;
    } else if (weight >= 1000) {
      return `${(weight / 1000).toFixed(1)}t`;
    }
    return `${weight}kg`;
  }

  // 更新首页统计数据
  updateHomePageStats(): void {
    const userTasks = this.tasks.filter(t => t.reportUserId === UserManager.getCurrentUser()?.userId);
    this.userCompletedTasks = userTasks.filter(t => t.taskStatus === '已完成').length;
    this.userInProgressTasks = userTasks.filter(t => t.taskStatus === '进行中').length;
    this.userTransportedWeight = userTasks.reduce((sum: number, t: TransportTaskItem) => sum + (t.laborFee || 0), 0);
    console.info('司机首页统计数据已更新 - 已完成:', this.userCompletedTasks, ', 进行中:', this.userInProgressTasks, ', 已运输:', this.userTransportedWeight);
  }

  // 用户信息卡片
  @Builder
  UserInfoCard() {
    Row() {
      Column({ space: 4 }) {
        Text(`你好，${this.userName}`)
          .fontSize(20)
          .fontWeight(FontWeight.Bold)
          .fontColor('#FFFFFF')
        Text(this.currentTime)
          .fontSize(14)
          .fontColor('rgba(255,255,255,0.8)')
      }
      .alignItems(HorizontalAlign.Start)
      .layoutWeight(1)

      Button('刷新')
        .height(36)
        .padding({ left: 16, right: 16 })
        .backgroundColor('rgba(255,255,255,0.2)')
        .fontColor('#FFFFFF')
        .fontSize(14)
        .borderRadius(18)
        .onClick(async () => {
          console.info('点击刷新按钮');
          await this.loadTasks();
          this.updateHomePageStats();
          console.info('刷新完成');
        })
    }
    .width('100%')
    .padding(20)
    .backgroundColor(COLORS.primary)
    .justifyContent(FlexAlign.SpaceBetween)
  }

  // 统计卡片
  @Builder
  StatsCard() {
    Row({ space: 12 }) {
      Column({ space: 8 }) {
        Text('已完成')
          .fontSize(14)
          .fontColor('#666')
        Text(`${this.userCompletedTasks}`)
          .fontSize(24)
          .fontWeight(FontWeight.Bold)
          .fontColor(COLORS.success)
          .maxLines(1)
          .textOverflow({ overflow: TextOverflow.Ellipsis })
          .width('100%')
          .textAlign(TextAlign.Center)
      }
      .layoutWeight(1)
      .padding(16)
      .backgroundColor('#E8F5E9')
      .borderRadius(12)
      .alignItems(HorizontalAlign.Center)

      Column({ space: 8 }) {
        Text('进行中')
          .fontSize(14)
          .fontColor('#666')
        Text(`${this.userInProgressTasks}`)
          .fontSize(24)
          .fontWeight(FontWeight.Bold)
          .fontColor(COLORS.warning)
          .maxLines(1)
          .textOverflow({ overflow: TextOverflow.Ellipsis })
          .width('100%')
          .textAlign(TextAlign.Center)
      }
      .layoutWeight(1)
      .padding(16)
      .backgroundColor('#FFF8E1')
      .borderRadius(12)
      .alignItems(HorizontalAlign.Center)

      Column({ space: 8 }) {
        Text('已运输')
          .fontSize(14)
          .fontColor('#666')
        Text(this.formatWeight(this.userTransportedWeight))
          .fontSize(20)
          .fontWeight(FontWeight.Bold)
          .fontColor(COLORS.primary)
          .maxLines(1)
          .textOverflow({ overflow: TextOverflow.Ellipsis })
          .width('100%')
          .textAlign(TextAlign.Center)
      }
      .layoutWeight(1)
      .padding(16)
      .backgroundColor('#E3F2FD')
      .borderRadius(12)
      .alignItems(HorizontalAlign.Center)
    }
    .width('100%')
    .padding(16)
  }

  // 今日任务
  @Builder
  TodayTasksSection() {
    Column({ space: 12 }) {
      Row() {
        Text('今日任务')
          .fontSize(18)
          .fontWeight(FontWeight.Bold)
          .fontColor(COLORS.textPrimary)
          .layoutWeight(1)

        Text('查看全部')
          .fontSize(14)
          .fontColor(COLORS.primary)
          .onClick(() => {
            this.currentTabIndex = 1;
          })
      }
      .width('100%')
      .padding({ left: 16, right: 16 })

      this.TodayTasksContent()
    }
  }

  // 今日任务内容
  @Builder
  TodayTasksContent() {
    ForEach(this.getUserTasksForHome().slice(0, 2), (task: TransportTaskItem) => {
      Column() {
        Row() {
          Text(task.taskName || task.taskId || '任务')
            .fontSize(16)
            .fontWeight(FontWeight.Medium)
            .fontColor(COLORS.textPrimary)
            .layoutWeight(1)
          Text(task.taskStatus || '未知')
            .fontSize(12)
            .fontColor(
              task.taskStatus === '进行中' || task.taskStatus === '1' || task.taskStatus === 'IN_PROGRESS' ? COLORS.info :
              task.taskStatus === '已完成' || task.taskStatus === '2' || task.taskStatus === 'COMPLETED' ? COLORS.success : COLORS.warning
            )
            .padding({ left: 8, right: 8, top: 4, bottom: 4 })
            .backgroundColor(
              task.taskStatus === '进行中' || task.taskStatus === '1' || task.taskStatus === 'IN_PROGRESS' ? 'rgba(33,150,243,0.1)' :
              task.taskStatus === '已完成' || task.taskStatus === '2' || task.taskStatus === 'COMPLETED' ? 'rgba(76,175,80,0.1)' : 'rgba(255,152,0,0.1)'
            )
            .borderRadius(4)
        }
        .width('100%')
        
        Text(`路线: ${task.transportRoute || task.startLocation || '未知'}`)
          .fontSize(14)
          .fontColor(COLORS.textSecondary)
          .width('100%')
          .margin({ top: 8 })
        
        Row() {
          Text(`费用: ¥${task.laborFee || 0}`)
            .fontSize(14)
            .fontColor(COLORS.textSecondary)
            .layoutWeight(1)
          Text(`车牌号: ${task.carLicense || '未分配'}`)
            .fontSize(14)
            .fontColor(COLORS.textSecondary)
        }
        .width('100%')
        .margin({ top: 4 })
      }
      .width('100%')
      .padding(16)
      .backgroundColor(COLORS.surface)
      .borderRadius(12)
      .margin({ left: 16, right: 16 })
      .onClick(() => {
        this.selectedTask = task;
        this.showTaskDetailDialog = true;
      })
    }, (item: TransportTaskItem) => item.taskId)

    if (this.getUserTasksForHome().length === 0) {
      Text('暂无任务')
        .fontSize(16)
        .fontColor(COLORS.textSecondary)
        .width('100%')
        .textAlign(TextAlign.Center)
        .padding({ top: 40, bottom: 40 })
    }
  }

  // 获取用户任务列表
  getUserTasksForHome(): TransportTaskItem[] {
    return this.tasks.filter(t => t.reportUserId === UserManager.getCurrentUser()?.userId);
  }

  // 首页
  @Builder
  HomePage() {
    Scroll() {
      Column({ space: 16 }) {
        // 用户信息卡片
        this.UserInfoCard()

        // 统计卡片
        this.StatsCard()

        // 考勤打卡
        AttendanceCard()

        // 今日任务
        this.TodayTasksSection()
      }
      .width('100%')
      .padding({ bottom: 80 })
    }
    .width('100%')
    .height('100%')
    .scrollable(ScrollDirection.Vertical)
    .scrollBar(BarState.Auto)
  }
}



