/**
 * 无人机操作员首页
 * 无人机操作员角色的主页面，包含飞行任务管理、无人机状态监控、异常上报等功能
 * 支持多标签页切换：工作台、任务管理、接收任务、个人中心
 */
import router from '@ohos.router';
import promptAction from '@ohos.promptAction';
import UserManager, { Role as UserRole } from '../utils/UserManager';
import { ApiService, FlightTask, TransportTaskItem, DroneTaskItem, ExceptionAddData, SalaryPayrollData,
  SalaryComponent, DroneInfo } from '../utils/ApiService';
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

@Entry
@Component
struct IndexDrone {
  // 状态
  @State currentTabIndex: number = 0;
  @State tasks: DroneTaskItem[] = [];
  @State isLoading: boolean = false;
  @State userName: string = '无人机操作员01';
  @State userRole: string = '无人机操作员';
  @State inProgressTaskCount: number = 0;
  
  // 工作统计
  @State completedTasks: number = 0;
  @State inProgressTasks: number = 0;
  
  // 用户统计数据
  @State userCompletedTasks: number = 0;
  @State userInProgressTasks: number = 0;
  @State userFlownWeight: number = 0;
  
  // 时间信息
  @State currentTime: string = '';
  @State monthlySalary: string = '¥0.00';
  @State totalSalary: string = '¥0.00';
  @State salaryList: SalaryPayrollData[] = [];
  @State salaryDetails: SalaryPayrollData | null = null;
  @State isLoadingSalaryDetails: boolean = false;
  @State salaryDetailError: string = '';

  
  // 弹窗状态
  @State showTaskDetailDialog: boolean = false;
  @State showWeatherDialog: boolean = false;
  @State showBatteryDialog: boolean = false;
  @State showPhotoUploadDialog: boolean = false;
  @State showExceptionReportDialog: boolean = false;
  @State showSalaryDetailDialog: boolean = false;
  @State showHelpDialog: boolean = false;
  @State showAboutDialog: boolean = false;
  
  // 照片上传相关状态
  @State hasSelectedPhoto: boolean = false;
  
  // 任务导航与搜索

  @State taskSearchInput: string = '';
  @State taskSearchKeyword: string = '';
  @State acceptedFilter: 'all' | 'inProgress' | 'completed' = 'all';
  
  // 无人机选择相关状态
  @State droneList: DroneInfo[] = [];
  @State isLoadingDrones: boolean = false;
  @State showDroneSelectionDialog: boolean = false;
  @State selectedDroneId: string = '';
  @State taskToAccept: DroneTaskItem | null = null;
  
  // 表单数据
  @State selectedTask: DroneTaskItem | null = null;
  
  // 异常上报相关状态
  @State exceptionType: string = '';
  @State exceptionDetail: string = '';
  @State exceptionRemark: string = '';

  
  // 修改密码
  @State showChangePasswordDialog: boolean = false;
  @State oldPassword: string = '';
  @State newPassword: string = '';
  @State confirmPassword: string = '';

  aboutToAppear() {
    this.loadUserInfo();
    this.loadTasks();
    // 更新当前时间
    this.updateCurrentTime();
  }

  // 加载用户信息
  loadUserInfo(): void {
    const currentUser = UserManager.getCurrentUser();
    if (currentUser) {
      this.userName = currentUser.realName || currentUser.username || '未知用户';
      this.userRole = currentUser.role || '无人机操作员';
    }
  }

  // 加载无人机列表
  async loadDroneList(): Promise<void> {
    this.isLoadingDrones = true;
    try {
      const response = await ApiService.getDroneList();
      if (response.code === 200 && response.rows) {
        // 只显示状态为空闲的无人机
        this.droneList = response.rows.filter((drone: DroneInfo) => 
          drone.status === '空闲' || drone.status === 'idle'
        );
        console.info('加载空闲无人机列表成功，总数:', this.droneList.length);
      } else {
        console.error('获取无人机列表失败:', response.msg);
        this.droneList = [];
      }
    } catch (error) {
      console.error('加载无人机列表失败:', error);
      this.droneList = [];
    } finally {
      this.isLoadingDrones = false;
    }
  }

  // 加载任务列表
  async loadTasks(): Promise<void> {
    this.isLoading = true;
    try {
      // 从API获取无人机运输任务
      const response = await ApiService.getDroneTaskList();
      if (response.code === 200) {
        this.tasks = response.rows || [];
        console.info('加载任务列表成功，总数:', this.tasks.length);
        // 更新进行中任务数量
        this.inProgressTaskCount = this.tasks.filter(task => 
          task.taskStatus === '1' || task.taskStatus === '进行中'
        ).length;
        
        // 更新工作统计数据
        this.inProgressTasks = this.inProgressTaskCount;
        this.completedTasks = this.tasks.filter(task => 
          task.taskStatus === '2' || task.taskStatus === '已完成'
        ).length;
        
        // 更新首页统计数据
        this.updateHomePageStats();
        
      } else {
        console.error('加载任务失败:', response.msg);
        promptAction.showToast({ message: response.msg || '加载任务失败' });
      }
    } catch (error) {
      console.error('加载任务失败:', error);
      promptAction.showToast({ message: '加载任务失败' });
    } finally {
      this.isLoading = false;
    }
  }
  
  // 显示详细工资信息
  async showSalaryDetail(): Promise<void> {
    try {
      // 检查用户是否已登录
      const currentUser = UserManager.getCurrentUser();
      if (!currentUser || !currentUser.userId) {
        console.error('用户未登录');
        this.salaryDetailError = '用户未登录';
        this.showSalaryDetailDialog = true;
        return;
      }
      
      // 检查token是否存在
      const token = UserManager.getAuthToken();
      if (!token) {
        console.error('Token不存在');
        this.salaryDetailError = 'Token不存在';
        this.showSalaryDetailDialog = true;
        return;
      }
      
      // 加载中状态
      this.isLoadingSalaryDetails = true;
      this.salaryDetailError = '';
      
      // 获取工资列表，找到最新的工资单ID
      const salaryListResponse = await ApiService.getSalaryPayrollList(1, 20);
      
      if (salaryListResponse.code === 200 && salaryListResponse.data && salaryListResponse.data.length > 0) {
        // 存储完整的工资列表
        this.salaryList = salaryListResponse.data;
        
        // 按月份排序，获取最新的工资单
        const sortedSalaries = salaryListResponse.data.sort((a, b) => {
          return b.salaryMonth.localeCompare(a.salaryMonth);
        });
        
        const latestSalary = sortedSalaries[0];
        
        // 获取工资详情
        const salaryDetailResponse = await ApiService.getSalaryDetail(latestSalary.salaryId);
        
        if (salaryDetailResponse.code === 200 && salaryDetailResponse.data) {
          this.salaryDetails = salaryDetailResponse.data;
          console.info('工资详情加载成功:', JSON.stringify(this.salaryDetails));
        } else {
          console.error('获取工资详情失败:', salaryDetailResponse.msg);
          this.salaryDetailError = '获取工资详情失败';
        }
      } else {
        console.error('获取工资列表失败:', salaryListResponse.msg);
        this.salaryDetailError = '获取工资列表失败';
        this.salaryList = [];
      }
    } catch (error) {
      console.error('加载工资详情时出错:', error);
      this.salaryDetailError = '加载工资详情时出错';
    } finally {
      this.isLoadingSalaryDetails = false;
      this.showSalaryDetailDialog = true;
    }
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
  async acceptTask(task: DroneTaskItem): Promise<void> {
    if (!task.taskId) {
      promptAction.showToast({ message: '任务ID不存在' });
      return;
    }
    
    const currentUser = UserManager.getCurrentUser();
    if (!currentUser || !currentUser.userId) {
      promptAction.showToast({ message: '用户未登录' });
      return;
    }
    
    // 保存待接受的任务
    this.taskToAccept = task;
    // 加载空闲无人机列表
    await this.loadDroneList();
    // 显示无人机选择对话框
    this.showDroneSelectionDialog = true;
  }

  // 确认选择无人机并接受任务
  async confirmAcceptTask(): Promise<void> {
    if (!this.taskToAccept || !this.taskToAccept.taskId || !this.selectedDroneId) {
      promptAction.showToast({ message: '请选择无人机' });
      return;
    }
    
    const currentUser = UserManager.getCurrentUser();
    if (!currentUser || !currentUser.userId) {
      promptAction.showToast({ message: '用户未登录' });
      return;
    }
    
    this.isLoading = true;
    try {
      console.info('开始接受任务，任务ID:', this.taskToAccept.taskId, '无人机ID:', this.selectedDroneId);
      const response = await ApiService.acceptDroneTask(this.taskToAccept.taskId, currentUser.userId, this.selectedDroneId);
      console.info('接受任务响应:', response);
      if (response.code === 200) {
        promptAction.showToast({ message: '任务接受成功' });
        console.info('任务接受成功，重新加载任务列表');
        await this.loadTasks();
        // 关闭对话框并重置状态
        this.showDroneSelectionDialog = false;
        this.selectedDroneId = '';
        this.taskToAccept = null;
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
  async rejectTask(task: DroneTaskItem): Promise<void> {
    try {
      const response = await ApiService.rejectTransportTask(task.taskId);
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

  // 完成任务
  completeTask(task: DroneTaskItem): void {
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
    
    const currentUser = UserManager.getCurrentUser();
    if (!currentUser || !currentUser.userId) {
      promptAction.showToast({ message: '用户未登录' });
      return;
    }
    
    this.isLoading = true;
    try {
      // 模拟照片上传，实际项目中应该实现真实的照片上传逻辑
      const proofUrl = 'uploaded_photo_url'; // 实际项目中应该是上传后的URL
      
      // 获取当前时间作为结束时间
      const endTime = new Date().toISOString();
      
      // 调用API完成任务
      const response = await ApiService.completeDroneTask(this.selectedTask.taskId, currentUser.userId, endTime);
      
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

  // 上报异常
  reportException(task: DroneTaskItem): void {
    this.selectedTask = task;
    this.showExceptionReportDialog = true;
  }

  // 检查任务是否被当前用户接受
  isTaskAcceptedByCurrentUser(task: DroneTaskItem): boolean {
    const currentUser = UserManager.getCurrentUser();
    const currentUserId = currentUser?.userId || '';
    
    // 如果任务的operatorId或reportUserId与当前用户的userId匹配，则认为任务与当前用户绑定
    if (currentUserId && (task.operatorId === currentUserId || task.reportUserId === currentUserId)) {
      return true;
    }
    
    return false;
  }

  // 获取待接收任务
  getPendingTasks(): DroneTaskItem[] {
    return this.tasks.filter((task: DroneTaskItem) => {
      // 任务状态为待执行，并且operatorId和droneId同时都为空
      const isPending = (task.taskStatus === '0' || task.taskStatus === '待执行');
      const isOperatorEmpty = (!task.operatorId || task.operatorId === '');
      const isDroneEmpty = (!task.droneId || task.droneId === '');
      
      return isPending && isOperatorEmpty && isDroneEmpty;
    });
  }

  // 获取已接收任务
  getAcceptedTasks(): DroneTaskItem[] {
    return this.tasks.filter((task: DroneTaskItem) => this.isTaskAcceptedByCurrentUser(task));
  }

  // 检查任务是否匹配搜索关键词（支持模糊查询）
  taskMatchesSearch(task: DroneTaskItem, keyword: string): boolean {
    if (!keyword) {
      return true;
    }
    const key = keyword.toLowerCase().trim();
    // 构建搜索文本，包含更多字段以提高搜索准确性
    const searchText = `${task.taskId || ''} ${task.flightRoute || ''} ${task.takeoffLandAddr || ''} ${task.operatorId || ''} ${task.droneId || ''} ${task.planId || ''} ${task.startTime || ''} ${task.endTime || ''}`.toLowerCase();
    // 支持模糊查询，只要搜索文本包含关键词即可
    return searchText.includes(key);
  }

  // 获取过滤后的已接收任务
  getFilteredAcceptedTasks(): DroneTaskItem[] {
    const keyword = this.taskSearchKeyword.trim();
    return this.getAcceptedTasks().filter((task: DroneTaskItem) => {
      let statusOk = true;
      if (this.acceptedFilter === 'inProgress') {
        statusOk = (task.taskStatus === '1' || task.taskStatus === '进行中');
      } else if (this.acceptedFilter === 'completed') {
        statusOk = (task.taskStatus === '2' || task.taskStatus === '已完成');
      }
      // 当acceptedFilter为'all'时，不进行状态筛选
      return statusOk && this.taskMatchesSearch(task, keyword);
    });
  }

  // 获取任务状态文本
  getTaskStatusText(status: string): string {
    switch (status) {
      case '0':
        return '待执行';
      case '1':
        return '进行中';
      case '2':
        return '已完成';
      default:
        return status;
    }
  }

  // 获取任务状态颜色
  getTaskStatusColor(status: string): string {
    switch (status) {
      case '0':
      case '待执行':
        return COLORS.warning;
      case '1':
      case '进行中':
        return COLORS.info;
      case '2':
      case '已完成':
        return COLORS.success;
      default:
        return COLORS.textSecondary;
    }
  }

  // 获取任务状态背景色
  getTaskStatusBgColor(status: string): string {
    switch (status) {
      case '0':
      case '待执行':
        return 'rgba(255,152,0,0.1)';
      case '1':
      case '进行中':
        return 'rgba(33,150,243,0.1)';
      case '2':
      case '已完成':
        return 'rgba(76,175,80,0.1)';
      default:
        return 'rgba(0,0,0,0.05)';
    }
  }

  // 查看天气情况
  checkWeather(): void {
    this.showWeatherDialog = true;
  }

  // 查看电池状态
  checkBattery(): void {
    this.showBatteryDialog = true;
  }



  // 登出
  logout(): void {
    UserManager.logout();
    router.replaceUrl({ url: 'pages/Login' });
  }

  // 首页 - 工作台
  @Builder
  // 首页
  HomePage() {
    Scroll() {
      Column({ space: 16 }) {
        // 用户信息卡片
        this.UserInfoCard()

        // 统计卡片
        this.StatsCard()

        // 考勤打卡
        AttendanceCard()

        // 最近任务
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
        Text('已飞行')
          .fontSize(14)
          .fontColor('#666')
        Text(this.formatWeight(this.userFlownWeight))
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

  // 最近任务
  @Builder
  TodayTasksSection() {
    Column({ space: 12 }) {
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
      .padding({ left: 16, right: 16 })

      this.TodayTasksContent()
    }
  }

  // 今日任务内容
  @Builder
  TodayTasksContent() {
    ForEach(this.getUserTasksForHome().slice(0, 2), (task: DroneTaskItem) => {
      Column() {
        Row() {
          Text(task.taskId || '任务')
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
        
        Text(`飞行路线: ${task.flightRoute || '暂无'}`)
          .fontSize(14)
          .fontColor(COLORS.textSecondary)
          .width('100%')
          .margin({ top: 8 })
        
        Row() {
          Text(`起降地址: ${task.takeoffLandAddr || '暂无'}`)
            .fontSize(14)
            .fontColor(COLORS.textSecondary)
            .layoutWeight(1)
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
    }, (item: DroneTaskItem) => item.taskId)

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
  getUserTasksForHome(): DroneTaskItem[] {
    return this.tasks.filter(t => t.reportUserId === UserManager.getCurrentUser()?.userId);
  }

  // 更新首页统计数据
  updateHomePageStats(): void {
    const userTasks = this.tasks.filter(t => t.reportUserId === UserManager.getCurrentUser()?.userId);
    this.userCompletedTasks = userTasks.filter(t => t.taskStatus === '已完成').length;
    this.userInProgressTasks = userTasks.filter(t => t.taskStatus === '进行中').length;
    this.userFlownWeight = userTasks.reduce((sum: number, t: DroneTaskItem) => sum + (t.laborFee || 0), 0);
    console.info('无人机操作员首页统计数据已更新 - 已完成:', this.userCompletedTasks, ', 进行中:', this.userInProgressTasks, ', 已飞行:', this.userFlownWeight);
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

  // 更新当前时间
  updateCurrentTime(): void {
    setInterval(() => {
      const now = new Date();
      this.currentTime = now.toLocaleString();
    }, 1000);
  }

  // 任务页面
  @Builder
  TaskPage() {
    Column({ space: 8 }) {
      Column({ space: 8 }) {
        Text('飞行任务')
          .fontSize(22)
          .fontWeight(FontWeight.Bold)
          .fontColor('#1F2D3D')
          .width('100%')

        Row({ space: 8 }) {
          TextInput({ placeholder: '输入任务ID/航线/起降地址', text: this.taskSearchInput })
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
          Button('全部')
            .height(32)
            .padding({ left: 14, right: 14 })
            .backgroundColor(this.acceptedFilter === 'all' ? COLORS.primary : '#ECEFF1')
            .fontColor(this.acceptedFilter === 'all' ? '#FFFFFF' : COLORS.textPrimary)
            .fontSize(12)
            .borderRadius(16)
            .onClick(() => { this.acceptedFilter = 'all'; })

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
            // 已接任务界面
            if (this.getFilteredAcceptedTasks().length === 0) {
              if (this.acceptedFilter === 'inProgress') {
                Text('暂无进行中任务')
                  .fontSize(13)
                  .fontColor('#7A869A')
                  .width('100%')
                  .padding({ left: 16, right: 16 })
              } else if (this.acceptedFilter === 'completed') {
                Text('暂无已完成任务')
                  .fontSize(13)
                  .fontColor('#7A869A')
                  .width('100%')
                  .padding({ left: 16, right: 16 })
              } else {
                Text('暂无任务')
                  .fontSize(13)
                  .fontColor('#7A869A')
                  .width('100%')
                  .padding({ left: 16, right: 16 })
              }
            } else {
              ForEach(this.getFilteredAcceptedTasks(), (task: DroneTaskItem) => {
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

  // 任务详情卡片
  @Builder
  TaskDetailCard(task: DroneTaskItem) {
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

      Text(`飞行路线: ${task.flightRoute || '暂无'}`)
        .fontSize(14)
        .fontColor(COLORS.textSecondary)
        .width('100%')
        .margin({ top: 8 })

      Row() {
        Text(`起降地址: ${task.takeoffLandAddr || '暂无'}`)
          .fontSize(14)
          .fontColor(COLORS.textSecondary)
          .layoutWeight(1)
        Text(`无人机ID: ${task.droneId || '暂无'}`)
          .fontSize(14)
          .fontColor(COLORS.textSecondary)
      }
      .width('100%')
      .margin({ top: 8 })

      Row() {
        Text(`操作员ID: ${task.operatorId || '暂无'}`)
          .fontSize(14)
          .fontColor(COLORS.textSecondary)
          .layoutWeight(1)
        Text(`计划ID: ${task.planId || '暂无'}`)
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

      Row() {
        Text(`薪资标准: ${task.salaryStandard || 0}`)
          .fontSize(14)
          .fontColor(COLORS.textSecondary)
          .layoutWeight(1)
        Text(`劳务费: ${task.laborFee || 0}`)
          .fontSize(14)
          .fontColor(COLORS.textSecondary)
      }
      .width('100%')
      .margin({ top: 8 })

      if (task.remark) {
        Text(`备注: ${task.remark}`)
          .fontSize(14)
          .fontColor(COLORS.textSecondary)
          .width('100%')
          .margin({ top: 8 })
      }

      if (task.taskStatus === '0' || task.taskStatus === '待执行') {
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
      } else if (task.taskStatus === '1' || task.taskStatus === '进行中') {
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
          TextInput({ placeholder: '输入任务ID/航线/起降地址', text: this.taskSearchInput })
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
            if (this.getPendingTasks().length === 0) {
              Text('暂无待接收任务')
                .fontSize(13)
                .fontColor('#7A869A')
                .width('100%')
                .padding({ left: 16, right: 16 })
            } else {
              ForEach(this.getPendingTasks(), (task: DroneTaskItem) => {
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

  // 我的页面
  @Builder
  ProfilePage() {
    Scroll() {
      Column({ space: 16 }) {
        // 用户信息卡片
        Column() {
          Text(this.userName)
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

        // 工作统计
        Column() {
          Text('工作统计')
            .fontSize(18)
            .fontWeight(FontWeight.Bold)
            .fontColor('#333')
            .width('100%')
            .margin({ bottom: 16 })

          Row({ space: 12 }) {
            Column({ space: 6 }) {
              Text('已完成')
                .fontSize(14)
                .fontColor('#666')
              Text(`${this.completedTasks}`)
                .fontSize(24)
                .fontWeight(FontWeight.Bold)
                .fontColor(COLORS.success)
            }
            .layoutWeight(1)
            .padding(16)
            .backgroundColor('#E8F5E9')
            .borderRadius(12)
            .alignItems(HorizontalAlign.Center)

            Column({ space: 6 }) {
              Text('进行中')
                .fontSize(14)
                .fontColor('#666')
              Text(`${this.inProgressTasks}`)
                .fontSize(24)
                .fontWeight(FontWeight.Bold)
                .fontColor(COLORS.warning)
            }
            .layoutWeight(1)
            .padding(16)
            .backgroundColor('#FFF8E1')
            .borderRadius(12)
            .alignItems(HorizontalAlign.Center)

            Column({ space: 6 }) {
              Text('本月任务')
                .fontSize(14)
                .fontColor('#666')
              Text(`${this.completedTasks + this.inProgressTasks}`)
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
              Text(`${this.monthlySalary}`)
                .fontSize(24)
                .fontWeight(FontWeight.Bold)
                .fontColor(COLORS.primary)
            }
            .layoutWeight(1)
            .padding(16)
            .backgroundColor('#E3F2FD')
            .borderRadius(12)
            .alignItems(HorizontalAlign.Center)

            Column({ space: 6 }) {
              Text('总收入')
                .fontSize(14)
                .fontColor('#666')
              Text(`${this.totalSalary}`)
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
          
          // 查看详细工资信息按钮
          Button('查看详细工资信息')
            .width('100%')
            .height(44)
            .fontSize(14)
            .fontColor(COLORS.primary)
            .backgroundColor('#F5F5F5')
            .borderRadius(8)
            .margin({ top: 16 })
            .onClick(() => {
              console.info('点击了查看详细工资信息按钮');
              this.showSalaryDetail();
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
            this.FunctionItem('无人机信息', '🚁', () => {
              router.pushUrl({
                url: 'pages/DroneListPage'
              });
            })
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

  // 菜单项
  @Builder
  MenuItem(title: string, onClick: () => void) {
    Row() {
      Row() {
        // 根据标题显示不同的图标
        Text(this.getMenuItemIcon(title))
          .fontSize(20)
        // 为考勤记录添加红色徽章
      }
      .margin({ right: 12 })

      Text(title)
        .fontSize(16)
        .fontColor(title === '退出登录' ? '#FF5252' : COLORS.textPrimary)
        .layoutWeight(1)

      Text('›')
        .fontSize(20)
        .fontColor('#CCCCCC')
    }
    .width('100%')
    .padding({ left: 16, right: 16, top: 16, bottom: 16 })
    .backgroundColor(COLORS.surface)
    .onClick(onClick)
  }
  
  // 获取菜单项图标
  getMenuItemIcon(title: string): string {
    switch (title) {
      case '设置':
        return '⚙️';
      case '考勤记录':
        return '📅';
      case '帮助':
        return '❓';
      case '关于':
        return 'ℹ️';
      default:
        return '📋';
    }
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
      this.navigateToAttendanceRecord();
    })
  }

  // 底部导航栏
  @Builder
  BottomNavigation() {
    Row() {
      this.NavItem('首页', 0)
      this.NavItem('任务', 1, this.inProgressTaskCount)
      this.NavItem('接收', 2)
      this.NavItem('我的', 3)
    }
    .width('100%')
    .height(50) // 增加导航栏高度，避免遮挡功能键
    .backgroundColor(COLORS.surface)
    .border({ width: { top: 1 }, color: COLORS.divider })
  }

  // 导航项
  @Builder
  NavItem(title: string, index: number, badge?: number) {
    Column({ space: 4 }) {
      // 显示任务数量徽章
      if (badge && badge > 0) {
        Text(`${badge}`)
          .fontSize(10)
          .fontColor('#FFFFFF')
          .backgroundColor(COLORS.error)
          .padding({ left: 6, right: 6, top: 2, bottom: 2 })
          .borderRadius(10)
          .position({ x: 30, y: -4 })
      }

      Text(title)
        .fontSize(14)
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

  // 任务详情弹窗
  @Builder
  TaskDetailDialog() {
    Column() {
      // 标题
      Text('任务详情')
        .fontSize(18)
        .fontWeight(FontWeight.Bold)
        .fontColor(COLORS.textPrimary)
        .margin({ bottom: 20 })
      
      if (this.selectedTask) {
        Column({ space: 12 }) {
          // 任务状态
          Row() {
            Text('任务状态:')
              .fontSize(14)
              .fontColor(COLORS.textPrimary)
              .layoutWeight(1)
            Text(this.getTaskStatusText(this.selectedTask.taskStatus))
              .fontSize(14)
              .fontColor(this.getTaskStatusColor(this.selectedTask.taskStatus))
              .fontWeight(FontWeight.Medium)
          }
          
          // 任务基本信息
          Row() {
            Text('任务ID:')
              .fontSize(14)
              .fontColor(COLORS.textPrimary)
              .layoutWeight(1)
            Text(this.selectedTask.taskId || '暂无')
              .fontSize(14)
              .fontColor(COLORS.textSecondary)
              .maxLines(1)
              .textOverflow({ overflow: TextOverflow.Ellipsis })
          }
          
          Row() {
            Text('计划ID:')
              .fontSize(14)
              .fontColor(COLORS.textPrimary)
              .layoutWeight(1)
            Text(this.selectedTask.planId || '暂无')
              .fontSize(14)
              .fontColor(COLORS.textSecondary)
              .maxLines(1)
              .textOverflow({ overflow: TextOverflow.Ellipsis })
          }
          
          // 飞行信息
          Row() {
            Text('飞行路线:')
              .fontSize(14)
              .fontColor(COLORS.textPrimary)
              .layoutWeight(1)
            Text(this.selectedTask.flightRoute || '暂无')
              .fontSize(14)
              .fontColor(COLORS.textSecondary)
              .maxLines(1)
              .textOverflow({ overflow: TextOverflow.Ellipsis })
          }
          
          Row() {
            Text('起降地址:')
              .fontSize(14)
              .fontColor(COLORS.textPrimary)
              .layoutWeight(1)
            Text(this.selectedTask.takeoffLandAddr || '暂无')
              .fontSize(14)
              .fontColor(COLORS.textSecondary)
              .maxLines(1)
              .textOverflow({ overflow: TextOverflow.Ellipsis })
          }
          
          // 无人机信息
          Row() {
            Text('无人机ID:')
              .fontSize(14)
              .fontColor(COLORS.textPrimary)
              .layoutWeight(1)
            Text(this.selectedTask.droneId || '暂无')
              .fontSize(14)
              .fontColor(COLORS.textSecondary)
              .maxLines(1)
              .textOverflow({ overflow: TextOverflow.Ellipsis })
          }
          
          Row() {
            Text('操作员ID:')
              .fontSize(14)
              .fontColor(COLORS.textPrimary)
              .layoutWeight(1)
            Text(this.selectedTask.operatorId || '暂无')
              .fontSize(14)
              .fontColor(COLORS.textSecondary)
              .maxLines(1)
              .textOverflow({ overflow: TextOverflow.Ellipsis })
          }
          
          // 时间信息
          Row() {
            Text('开始时间:')
              .fontSize(14)
              .fontColor(COLORS.textPrimary)
              .layoutWeight(1)
            Text(this.selectedTask.startTime || '未开始')
              .fontSize(14)
              .fontColor(COLORS.textSecondary)
              .maxLines(1)
              .textOverflow({ overflow: TextOverflow.Ellipsis })
          }
          
          Row() {
            Text('结束时间:')
              .fontSize(14)
              .fontColor(COLORS.textPrimary)
              .layoutWeight(1)
            Text(this.selectedTask.endTime || '未结束')
              .fontSize(14)
              .fontColor(COLORS.textSecondary)
              .maxLines(1)
              .textOverflow({ overflow: TextOverflow.Ellipsis })
          }
          
          // 费用信息
          Row() {
            Text('薪资标准:')
              .fontSize(14)
              .fontColor(COLORS.textPrimary)
              .layoutWeight(1)
            Text(`${this.selectedTask.salaryStandard || 0}元`)
              .fontSize(14)
              .fontColor(COLORS.textSecondary)
          }
          
          Row() {
            Text('劳务费:')
              .fontSize(14)
              .fontColor(COLORS.textPrimary)
              .layoutWeight(1)
            Text(`${this.selectedTask.laborFee || 0}元`)
              .fontSize(14)
              .fontColor(COLORS.textSecondary)
          }
          
          // 备注信息
          if (this.selectedTask.remark) {
            Row() {
              Text('备注:')
                .fontSize(14)
                .fontColor(COLORS.textPrimary)
                .layoutWeight(1)
              Text(this.selectedTask.remark)
                .fontSize(14)
                .fontColor(COLORS.textSecondary)
                .maxLines(1)
                .textOverflow({ overflow: TextOverflow.Ellipsis })
            }
          }
        }
        .width('100%')
      }
      
      // 关闭按钮
      Button('关闭')
        .width('100%')
        .height(48)
        .backgroundColor(COLORS.primary)
        .fontColor('#FFFFFF')
        .fontSize(16)
        .fontWeight(FontWeight.Medium)
        .borderRadius(12)
        .margin({ top: 24 })
        .onClick(() => {
          this.showTaskDetailDialog = false;
          this.selectedTask = null;
        })
    }
    .width('85%')
    .padding(24)
    .backgroundColor(COLORS.surface)
    .borderRadius(20)
    .shadow({ radius: 16, color: 'rgba(0,0,0,0.15)', offsetX: 0, offsetY: 10 })
  }



  // 天气查询弹窗
  @Builder
  WeatherDialog() {
    Column() {
      Text('天气情况')
        .fontSize(18)
        .fontWeight(FontWeight.Bold)
        .fontColor(COLORS.textPrimary)
        .margin({ bottom: 16 })
      
      Column({ space: 12 }) {
        Row() {
          Text('当前天气:')
            .fontSize(14)
            .fontColor(COLORS.textPrimary)
            .layoutWeight(1)
          Text('晴朗')
            .fontSize(14)
            .fontColor(COLORS.textSecondary)
        }
        
        Row() {
          Text('温度:')
            .fontSize(14)
            .fontColor(COLORS.textPrimary)
            .layoutWeight(1)
          Text('25°C')
            .fontSize(14)
            .fontColor(COLORS.textSecondary)
        }
        
        Row() {
          Text('风速:')
            .fontSize(14)
            .fontColor(COLORS.textPrimary)
            .layoutWeight(1)
          Text('3m/s')
            .fontSize(14)
            .fontColor(COLORS.textSecondary)
        }
        
        Row() {
          Text('湿度:')
            .fontSize(14)
            .fontColor(COLORS.textPrimary)
            .layoutWeight(1)
          Text('60%')
            .fontSize(14)
            .fontColor(COLORS.textSecondary)
        }
        
        Row() {
          Text('能见度:')
            .fontSize(14)
            .fontColor(COLORS.textPrimary)
            .layoutWeight(1)
          Text('10km')
            .fontSize(14)
            .fontColor(COLORS.textSecondary)
        }
        
        Text('飞行建议: 天气良好，适合飞行')
        .fontSize(14)
        .fontColor(COLORS.success)
        .width('100%')
      }
      .width('100%')
      
      Button('关闭')
        .width('100%')
        .height(48)
        .backgroundColor(COLORS.primary)
        .fontColor('#FFFFFF')
        .fontSize(16)
        .fontWeight(FontWeight.Medium)
        .borderRadius(12)
        .margin({ top: 24 })
        .onClick(() => {
          this.showWeatherDialog = false;
        })
    }
    .width('80%')
    .padding(24)
    .backgroundColor(COLORS.surface)
    .borderRadius(20)
    .shadow({ radius: 12, color: 'rgba(0,0,0,0.15)', offsetX: 0, offsetY: 8 })
  }

  // 电池状态弹窗
  @Builder
  BatteryDialog() {
    Column() {
      Text('电池状态')
        .fontSize(18)
        .fontWeight(FontWeight.Bold)
        .fontColor(COLORS.textPrimary)
        .margin({ bottom: 16 })
      
      Column({ space: 12 }) {
        Row() {
          Text('当前电量:')
            .fontSize(14)
            .fontColor(COLORS.textPrimary)
            .layoutWeight(1)
          Text('85%')
            .fontSize(14)
            .fontColor(COLORS.textSecondary)
        }
        
        Row() {
          Text('电池温度:')
            .fontSize(14)
            .fontColor(COLORS.textPrimary)
            .layoutWeight(1)
          Text('25°C')
            .fontSize(14)
            .fontColor(COLORS.textSecondary)
        }
        
        Row() {
          Text('循环次数:')
            .fontSize(14)
            .fontColor(COLORS.textPrimary)
            .layoutWeight(1)
          Text('120次')
            .fontSize(14)
            .fontColor(COLORS.textSecondary)
        }
        
        Row() {
          Text('健康状态:')
            .fontSize(14)
            .fontColor(COLORS.textPrimary)
            .layoutWeight(1)
          Text('良好')
            .fontSize(14)
            .fontColor(COLORS.success)
        }
        
        Text('预计飞行时间: 约45分钟')
        .fontSize(14)
        .fontColor(COLORS.textSecondary)
        .width('100%')
      }
      .width('100%')
      
      Button('关闭')
        .width('100%')
        .height(48)
        .backgroundColor(COLORS.primary)
        .fontColor('#FFFFFF')
        .fontSize(16)
        .fontWeight(FontWeight.Medium)
        .borderRadius(12)
        .margin({ top: 24 })
        .onClick(() => {
          this.showBatteryDialog = false;
        })
    }
    .width('80%')
    .padding(24)
    .backgroundColor(COLORS.surface)
    .borderRadius(20)
    .shadow({ radius: 12, color: 'rgba(0,0,0,0.15)', offsetX: 0, offsetY: 8 })
  }

  // 照片上传弹窗
  @Builder
  PhotoUploadDialog() {
    Column() {
      Text('上传任务完成照片')
        .fontSize(18)
        .fontWeight(FontWeight.Bold)
        .fontColor(COLORS.textPrimary)
        .margin({ bottom: 20 })
      
      Column() {
        if (this.hasSelectedPhoto) {
          Column() {
            Text('📷')
              .fontSize(48)
              .margin({ bottom: 8 })
            Text('照片已选择')
              .fontSize(14)
              .fontColor(COLORS.success)
          }
          .width('100%')
          .alignItems(HorizontalAlign.Center)
        } else {
          Button('选择照片')
            .width('100%')
            .height(120)
            .backgroundColor('#F5F7FA')
            .fontColor(COLORS.textPrimary)
            .fontSize(16)
            .borderRadius(12)
            .onClick(() => this.selectPhoto())
        }
      }
      .width('100%')
      .margin({ bottom: 24 })
      
      Text('请上传至少一张任务完成的照片作为凭证')
        .fontSize(14)
        .fontColor(COLORS.textSecondary)
        .width('100%')
        .textAlign(TextAlign.Center)
        .margin({ bottom: 24 })
      
      Row({ space: 12 }) {
        Button('取消')
          .layoutWeight(1)
          .height(48)
          .backgroundColor(COLORS.surface)
          .fontColor(COLORS.textPrimary)
          .border({ width: 1, color: COLORS.divider })
          .borderRadius(12)
          .onClick(() => {
            this.showPhotoUploadDialog = false;
            this.hasSelectedPhoto = false;
            this.selectedTask = null;
          })
        
        Button('确认上传')
          .layoutWeight(1)
          .height(48)
          .backgroundColor(COLORS.primary)
          .fontColor('#FFFFFF')
          .fontSize(16)
          .fontWeight(FontWeight.Medium)
          .borderRadius(12)
          .onClick(() => this.finalizeCompleteTask())
      }
      .width('100%')
    }
    .width('80%')
    .padding(24)
    .backgroundColor(COLORS.surface)
    .borderRadius(20)
    .shadow({ radius: 12, color: 'rgba(0,0,0,0.15)', offsetX: 0, offsetY: 8 })
  }

  // 无人机选择对话框
  @Builder
  DroneSelectionDialog() {
    if (this.showDroneSelectionDialog) {
      Column() {
        // 标题栏
        Row() {
          Text('选择无人机')
            .fontSize(18)
            .fontWeight(FontWeight.Bold)
            .fontColor('#1F2D3D')
        }
        .width('100%')
        .padding({ top: 20, bottom: 16 })
        .border({ width: { bottom: 1 }, color: COLORS.divider })

        // 内容区域
        if (this.isLoadingDrones) {
          Column() {
            Text('加载中...')
              .fontSize(16)
              .fontColor(COLORS.textSecondary)
          }
          .width('100%')
          .height(200)
          .justifyContent(FlexAlign.Center)
        } else if (this.droneList.length === 0) {
          Column() {
            Text('🚁')
              .fontSize(48)
            Text('暂无空闲无人机')
              .fontSize(16)
              .fontColor(COLORS.textSecondary)
              .margin({ top: 16 })
          }
          .width('100%')
          .height(200)
          .justifyContent(FlexAlign.Center)
        } else {
          List() {
            ForEach(this.droneList, (drone: DroneInfo) => {
              ListItem() {
                Row() {
                  // 无人机信息
                  Column() {
                    Text(drone.droneId)
                      .fontSize(16)
                      .fontWeight(FontWeight.Medium)
                      .fontColor(COLORS.textPrimary)
                    Text(drone.droneModel)
                      .fontSize(14)
                      .fontColor(COLORS.textSecondary)
                      .margin({ top: 4 })
                    if (drone.maintenanceLog) {
                      Text(`维护: ${drone.maintenanceLog}`)
                      .fontSize(12)
                      .fontColor(COLORS.textSecondary)
                      .margin({ top: 2 })
                    }
                  }
                  .layoutWeight(1)
                  
                  // 选中状态
                  if (this.selectedDroneId === drone.droneId) {
                    Image('common:ic_check_circle')
                      .width(24)
                      .height(24)
                      .fillColor(COLORS.primary)
                  } else {
                    Image('common:ic_check_circle_outline')
                      .width(24)
                      .height(24)
                      .fillColor(COLORS.textSecondary)
                  }
                }
                .width('100%')
                .padding(16)
                .backgroundColor(this.selectedDroneId === drone.droneId ? COLORS.primary + '10' : 'transparent')
                .borderRadius(8)
                .onClick(() => {
                  this.selectedDroneId = drone.droneId;
                })
              }
            })
          }
          .width('100%')
          .height(300)
        }

        // 底部按钮
        Row({ space: 12 }) {
          Button('取消')
            .width('48%')
            .height(44)
            .backgroundColor('#F5F7FA')
            .fontColor(COLORS.textPrimary)
            .fontSize(16)
            .borderRadius(12)
            .onClick(() => {
              this.showDroneSelectionDialog = false;
              this.selectedDroneId = '';
              this.taskToAccept = null;
            })

          Button('确认')
            .width('48%')
            .height(44)
            .backgroundColor(COLORS.primary)
            .fontColor('#FFFFFF')
            .fontSize(16)
            .fontWeight(FontWeight.Medium)
            .borderRadius(12)
            .onClick(() => {
              this.confirmAcceptTask();
            })
        }
        .width('100%')
        .margin({ top: 20, bottom: 20 })
      }
      .width('85%')
      .backgroundColor('#FFFFFF')
      .borderRadius(16)
      .shadow({ radius: 12, color: 'rgba(0,0,0,0.15)', offsetX: 0, offsetY: 8 })
    }
  }

  // 异常上报弹窗
  @Builder
  ExceptionReportDialog() {
    Column() {
      Text('异常上报')
        .fontSize(18)
        .fontWeight(FontWeight.Bold)
        .fontColor(COLORS.textPrimary)
        .margin({ bottom: 20 })
      
      Column({ space: 16 }) {
        Column() {
          Text('异常类型 *')
            .fontSize(14)
            .fontColor(COLORS.textSecondary)
            .margin({ bottom: 8 })
            .width('100%')
          Select([
            { value: '交通异常' },
            { value: '设备故障' },
            { value: '天气异常' },
            { value: '其他异常' }
          ])
            .selected(0)
            .value(this.exceptionType)
            .font({ size: 16 })
            .selectedOptionFont({ size: 16 })
            .optionFont({ size: 16 })
            .onSelect((index: number) => {
              this.exceptionType = ['交通异常', '设备故障', '天气异常', '其他异常'][index];
            })
            .width('100%')
            .margin({ bottom: 16 })
        }
        
        Column() {
          Text('异常详情 *')
            .fontSize(14)
            .fontColor(COLORS.textPrimary)
            .margin({ bottom: 8 })
          TextInput({ placeholder: '请详细描述异常情况', text: this.exceptionDetail })
            .width('100%')
            .height(100)
            .padding({ left: 12, right: 12, top: 12, bottom: 12 })
            .backgroundColor(COLORS.surface)
            .border({ width: 1, color: COLORS.divider })
            .borderRadius(4)
            .textAlign(TextAlign.Start)
            .onChange((value: string) => {
              this.exceptionDetail = value;
            })
        }
        
        Column() {
          Text('备注')
            .fontSize(14)
            .fontColor(COLORS.textPrimary)
            .margin({ bottom: 8 })
          TextInput({ placeholder: '请输入备注信息（可选）', text: this.exceptionRemark })
            .width('100%')
            .height(80)
            .padding({ left: 12, right: 12, top: 12, bottom: 12 })
            .backgroundColor(COLORS.surface)
            .border({ width: 1, color: COLORS.divider })
            .borderRadius(4)
            .textAlign(TextAlign.Start)
            .onChange((value: string) => {
              this.exceptionRemark = value;
            })
        }
      }
      .width('100%')
      
      Row({ space: 12 }) {
        Button('取消')
          .layoutWeight(1)
          .height(48)
          .backgroundColor(COLORS.surface)
          .fontColor(COLORS.textPrimary)
          .border({ width: 1, color: COLORS.divider })
          .borderRadius(12)
          .onClick(() => {
            this.showExceptionReportDialog = false;
            this.selectedTask = null;
            this.resetExceptionForm();
          })
        
        Button('提交')
          .layoutWeight(1)
          .height(48)
          .backgroundColor(COLORS.primary)
          .fontColor('#FFFFFF')
          .fontSize(16)
          .fontWeight(FontWeight.Medium)
          .borderRadius(12)
          .onClick(() => {
            this.submitExceptionReport();
          })
      }
      .width('100%')
      .margin({ top: 24 })
    }
    .width('80%')
    .padding(24)
    .backgroundColor(COLORS.surface)
    .borderRadius(20)
    .shadow({ radius: 12, color: 'rgba(0,0,0,0.15)', offsetX: 0, offsetY: 8 })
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

  // 工资项
  @Builder
  SalaryItem(label: string, value: string) {
    Row() {
      Text(label)
        .fontSize(14)
        .fontColor(COLORS.textSecondary)
        .layoutWeight(1)
      Text(value)
        .fontSize(14)
        .fontColor(COLORS.textPrimary)
        .fontWeight(FontWeight.Medium)
    }
    .width('100%')
  }

  // 历史工资项
  @Builder
  HistorySalaryItem(month: string, value: string) {
    Row() {
      Text(month)
        .fontSize(14)
        .fontColor(COLORS.textSecondary)
        .layoutWeight(1)
      Text(value)
        .fontSize(14)
        .fontColor(COLORS.primary)
        .fontWeight(FontWeight.Medium)
    }
    .width('100%')
  }
  
  // 提交异常上报数据
  async submitExceptionReport(): Promise<void> {
    try {
      // 检查必填字段
      if (!this.exceptionType || this.exceptionType.trim() === '') {
        promptAction.showToast({ message: '请输入异常类型' });
        return;
      }
      if (!this.exceptionDetail || this.exceptionDetail.trim() === '') {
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
        taskName: `任务${this.selectedTask?.taskId || ''}`,
        exceptionType: this.exceptionType,
        exceptionDetail: this.exceptionDetail,
        reporterName: currentUser.realName || currentUser.username || '',
        reportTime: new Date().toISOString().slice(0, 19) + 'Z', // ISO 8601格式，精确到秒
        status: '0', // 0-未处理
        remark: this.exceptionRemark || ''
      };

      console.info('[异常上报] 提交数据:', JSON.stringify(reportData));

      // 调用API提交异常上报数据
      const response = await ApiService.addException(reportData);

      if (response.code === 200) {
        this.showExceptionReportDialog = false;
        promptAction.showToast({ message: '异常上报成功' });
        this.selectedTask = null;
        this.resetExceptionForm();
        // 重新加载任务列表，确保显示最新状态
        await this.loadTasks();
      } else {
        promptAction.showToast({ message: `异常上报失败: ${response.msg || '未知错误'}` });
      }
    } catch (error) {
      console.error('异常上报失败:', error);
      promptAction.showToast({ message: '异常上报失败，请稍后重试' });
    }
  }
  
  // 重置异常上报表单
  resetExceptionForm(): void {
    this.exceptionType = '';
    this.exceptionDetail = '';
    this.exceptionRemark = '';
  }



  build() {
    Stack({ alignContent: Alignment.Bottom }) {
      // 主内容区域
      if (this.currentTabIndex === 0) {
        this.HomePage()
      } else if (this.currentTabIndex === 1) {
        this.TaskPage()
      } else if (this.currentTabIndex === 2) {
        this.ReceivePage()
      } else {
        this.ProfilePage()
      }

      // 底部导航栏-固定在底部
      this.BottomNavigation()

      // 任务详情弹窗
      if (this.showTaskDetailDialog) {
        Stack() {
          // 遮罩
          Row()
            .width('100%')
            .height('100%')
            .backgroundColor('rgba(0,0,0,0.5)')
            .onClick(() => {
              this.showTaskDetailDialog = false;
              this.selectedTask = null;
            })

          // 弹窗
          this.TaskDetailDialog()
        }
      }

      // 无人机选择对话框
      if (this.showDroneSelectionDialog) {
        Stack() {
          // 遮罩
          Row()
            .width('100%')
            .height('100%')
            .backgroundColor('rgba(0,0,0,0.5)')
            .onClick(() => {
              this.showDroneSelectionDialog = false;
              this.selectedDroneId = '';
              this.taskToAccept = null;
            })

          // 弹窗
          this.DroneSelectionDialog()
        }
        .width('100%')
        .height('100%')
        .alignContent(Alignment.Center)
      }

      // 天气查询弹窗
      if (this.showWeatherDialog) {
        Stack() {
          // 遮罩
          Row()
            .width('100%')
            .height('100%')
            .backgroundColor('rgba(0,0,0,0.5)')
            .onClick(() => {
              this.showWeatherDialog = false;
            })

          // 弹窗
          this.WeatherDialog()
        }
        .width('100%')
        .height('100%')
        .alignContent(Alignment.Center)
      }

      // 电池状态弹窗
      if (this.showBatteryDialog) {
        Stack() {
          // 遮罩
          Row()
            .width('100%')
            .height('100%')
            .backgroundColor('rgba(0,0,0,0.5)')
            .onClick(() => {
              this.showBatteryDialog = false;
            })

          // 弹窗
          this.BatteryDialog()
        }
        .width('100%')
        .height('100%')
        .alignContent(Alignment.Center)
      }

      // 照片上传弹窗
      if (this.showPhotoUploadDialog) {
        Stack() {
          // 遮罩
          Row()
            .width('100%')
            .height('100%')
            .backgroundColor('rgba(0,0,0,0.5)')
            .onClick(() => {
              this.showPhotoUploadDialog = false;
              this.hasSelectedPhoto = false;
              this.selectedTask = null;
            })

          // 弹窗
          this.PhotoUploadDialog()
        }
        .width('100%')
        .height('100%')
        .alignContent(Alignment.Center)
      }

      // 异常上报弹窗
      if (this.showExceptionReportDialog) {
        Stack() {
          // 遮罩
          Row()
            .width('100%')
            .height('100%')
            .backgroundColor('rgba(0,0,0,0.5)')
            .onClick(() => {
              this.showExceptionReportDialog = false;
              this.selectedTask = null;
            })

          // 弹窗
          this.ExceptionReportDialog()
        }
        .width('100%')
        .height('100%')
        .alignContent(Alignment.Center)
      }

      // 工资详情弹窗
      if (this.showSalaryDetailDialog) {
        this.SalaryDetailDialog()
      }


      
      // 修改密码弹窗
      if (this.showChangePasswordDialog) {
        this.ChangePasswordDialog()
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
                Text('如何完成飞行任务？')
                  .fontSize(16)
                  .fontWeight(FontWeight.Medium)
                  .fontColor(COLORS.textPrimary)
                Text('1. 在"接收任务"页面选择待执行的任务\n2. 选择可用的无人机\n3. 点击"接单"按钮接受任务\n4. 检查天气和电池状态\n5. 执行飞行任务并上传结果\n6. 点击"完成任务"结束任务')
                  .fontSize(14)
                  .fontColor(COLORS.textSecondary)
                  .textAlign(TextAlign.Start)
              }
              .width('100%')
              .padding(16)
              .backgroundColor(COLORS.background)
              .borderRadius(12)

              Column({ space: 8 }) {
                Text('如何检查无人机状态？')
                  .fontSize(16)
                  .fontWeight(FontWeight.Medium)
                  .fontColor(COLORS.textPrimary)
                Text('1. 在首页点击"无人机信息"查看无人机列表\n2. 选择无人机查看详细状态\n3. 检查电池电量、飞行次数等信息')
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
                Text('工资由基本工资、绩效奖金和加班费组成。完成飞行任务可获得劳务费，具体金额根据任务难度和飞行距离计算。')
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
                Text('🚁')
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

  // 修改密码
  async changePassword(): Promise<void> {
    try {
      // 验证密码
      if (!this.oldPassword) {
        promptAction.showToast({ message: '请输入旧密码' });
        return;
      }
      
      if (!this.newPassword) {
        promptAction.showToast({ message: '请输入新密码' });
        return;
      }
      
      if (this.newPassword !== this.confirmPassword) {
        promptAction.showToast({ message: '两次输入的密码不一致' });
        return;
      }
      
      // 获取当前用户信息
      const currentUser = UserManager.getCurrentUser();
      if (!currentUser || !currentUser.userId) {
        promptAction.showToast({ message: '用户未登录' });
        return;
      }
      
      console.info('修改密码，userId:', currentUser.userId);
      const response = await ApiService.changePassword(currentUser.userId, this.oldPassword, this.newPassword);
      console.info('修改密码响应:', JSON.stringify(response));
      
      if (response.code === 200) {
        console.info('修改密码成功');
        promptAction.showToast({ message: '密码修改成功' });
        // 关闭弹窗并清空输入
        this.showChangePasswordDialog = false;
        this.oldPassword = '';
        this.newPassword = '';
        this.confirmPassword = '';
      } else {
        console.error('修改密码失败:', response.msg);
        promptAction.showToast({ message: response.msg || '修改密码失败' });
      }
    } catch (error) {
      console.error('修改密码失败:', error);
      promptAction.showToast({ message: '修改密码失败' });
    }
  }

  // 修改密码弹窗
  @Builder
  ChangePasswordDialog() {
    Stack() {
      Column()
        .width('100%')
        .height('100%')
        .backgroundColor('rgba(0, 0, 0, 0.5)')
        .onClick(() => {
          this.showChangePasswordDialog = false;
        })

      Column() {
        Column() {
          Text('修改密码')
            .fontSize(18)
            .fontWeight(FontWeight.Bold)
            .fontColor(COLORS.textPrimary)
            .margin({ bottom: 20 })

          Column() {
            Text('旧密码')
              .fontSize(14)
              .fontColor(COLORS.textPrimary)
              .margin({ bottom: 8 })
            TextInput({
              text: this.oldPassword,
              placeholder: '请输入旧密码'
            })
              .width('100%')
              .height(40)
              .padding({ left: 12, right: 12 })
              .backgroundColor(COLORS.surface)
              .border({ width: 1, color: COLORS.divider })
              .borderRadius(8)
              .type(InputType.Password)
              .onChange((value: string) => {
                this.oldPassword = value;
              })
          }
          .margin({ bottom: 16 })

          Column() {
            Text('新密码')
              .fontSize(14)
              .fontColor(COLORS.textPrimary)
              .margin({ bottom: 8 })
            TextInput({
              text: this.newPassword,
              placeholder: '请输入新密码'
            })
              .width('100%')
              .height(40)
              .padding({ left: 12, right: 12 })
              .backgroundColor(COLORS.surface)
              .border({ width: 1, color: COLORS.divider })
              .borderRadius(8)
              .type(InputType.Password)
              .onChange((value: string) => {
                this.newPassword = value;
              })
          }
          .margin({ bottom: 16 })

          Column() {
            Text('确认新密码')
              .fontSize(14)
              .fontColor(COLORS.textPrimary)
              .margin({ bottom: 8 })
            TextInput({
              text: this.confirmPassword,
              placeholder: '请再次输入新密码'
            })
              .width('100%')
              .height(40)
              .padding({ left: 12, right: 12 })
              .backgroundColor(COLORS.surface)
              .border({ width: 1, color: COLORS.divider })
              .borderRadius(8)
              .type(InputType.Password)
              .onChange((value: string) => {
                this.confirmPassword = value;
              })
          }
          .margin({ bottom: 24 })

          Row({ space: 12 }) {
            Button('取消')
              .width('48%')
              .height(40)
              .backgroundColor(COLORS.surface)
              .fontColor(COLORS.textPrimary)
              .border({ width: 1, color: COLORS.divider })
              .borderRadius(8)
              .onClick(() => {
                this.showChangePasswordDialog = false;
                this.oldPassword = '';
                this.newPassword = '';
                this.confirmPassword = '';
              })
            Button('确定')
              .width('48%')
              .height(40)
              .backgroundColor(COLORS.primary)
              .fontColor('#FFFFFF')
              .borderRadius(8)
              .onClick(() => {
                this.changePassword();
              })
          }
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

  // 导航到考勤记录页面
  navigateToAttendanceRecord(): void {
    router.pushUrl({ url: 'pages/AttendanceRecord' });
  }
}