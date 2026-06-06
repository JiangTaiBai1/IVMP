/**
 * 采摘工首页
 * 采摘工角色的主页面，包含采摘任务管理、班组管理、产量上报等功能
 * 支持多标签页切换：首页、任务列表、接受任务、个人中心
 */
import router from '@ohos.router';
import promptAction from '@ohos.promptAction';
import image from '@ohos.multimedia.image';
// import { generatePickingTasks } from '../utils/MockData';
import UserManager, { Role as UserRole } from '../utils/UserManager';
import { AttendanceCard } from '../components/AttendanceCard';
import { ApiService, HarvestPlanItem, HarvestPlanResponse, HarvestItem, HarvestListResponse, ScheduleInfo as ApiScheduleInfo, HarvestPlanFullResponse, HarvestPlanProgressResponse, SalaryPayrollData, ScheduleData, TeamData, MemberData, TeamReportData, WorkStats, SalaryComponent } from '../utils/ApiService';
import photoAccessHelper from '@ohos.file.photoAccessHelper';
import fs from '@ohos.file.fs';

// 采摘工角色
enum PickerRole {
  PICKER = '采摘工'
}

// 排班信息接口 - 本地使用
interface LocalScheduleInfo {
  id: string;
  date: string;
  orchard: string;
  fruitType: string;
  area: string;
  startTime: string;
  endTime: string;
  status: '待采摘' | '采摘中' | '已完成';
}

// 采摘任务接口
interface PickingTask {
  id: string;
  orchard: string;
  fruitType: string;
  targetWeight: number;
  completedWeight: number;
  deadline: string;
  status: '待接单' | '进行中' | '待交接' | '已完成';
}

// 考勤记录接口
interface AttendanceRecord {
  id: string;
  date: string;
  checkInTime: string;
  checkOutTime: string;
  status: '正常' | '迟到' | '早退';
}

// 工资记录接口
interface SalaryRecord {
  month: string;
  baseSalary?: number;
  performanceBonus?: number;
  overtimePay?: number;
  deduction?: number;
  totalSalary?: number;
  amount?: number;
  status: string;
  workDays?: number;
  completedTasks?: number;
}

// 颜色常量接口
interface ColorsInterface {
  primary: string;
  primaryLight: string;
  primaryDark: string;
  secondary: string;
  secondaryLight: string;
  secondaryDark: string;
  accent: string;
  accentLight: string;
  accentDark: string;
  error: string;
  errorLight: string;
  errorDark: string;
  success: string;
  warning: string;
  info: string;
  background: string;
  surface: string;
  textPrimary: string;
  textSecondary: string;
  textDisabled: string;
  border: string;
  divider: string;
}

// 重量显示接口
interface WeightFormat {
  value: string;
  unit: string;
}

// 格式化重量信息接口
interface FormattedWeightInfo {
  value: string;
  unit: string;
  fontSize: number;
}

// 颜色常量
const COLORS: ColorsInterface = {
  primary: '#4CAF50',
  primaryLight: '#81C784',
  primaryDark: '#388E3C',
  secondary: '#FF9800',
  secondaryLight: '#FFB74D',
  secondaryDark: '#F57C00',
  accent: '#2196F3',
  accentLight: '#64B5F6',
  accentDark: '#1976D2',
  error: '#F44336',
  errorLight: '#E57373',
  errorDark: '#D32F2F',
  success: '#4CAF50',
  warning: '#FF9800',
  info: '#2196F3',
  background: '#F5F7FA',
  surface: '#FFFFFF',
  textPrimary: '#333333',
  textSecondary: '#666666',
  textDisabled: '#999999',
  border: '#E0E0E0',
  divider: '#F0F0F0'
};

@Entry
@Component
struct IndexPicker {
  @State currentTabIndex: number = 0;
  @State userName: string = '采摘工001';
  @State userRole: string = '采摘工';
  @State currentTime: string = '';
  @State currentDate: string = '';
  @State greeting: string = '';
  
  // 用户统计数据
  @State userCompletedTasks: number = 0;
  @State userInProgressTasks: number = 0;
  @State userPickedWeight: number = 0;
  
  // 排班数据
  @State schedules: LocalScheduleInfo[] = [];
  @State todaySchedule: LocalScheduleInfo | null = null;
  @State scheduleList: ScheduleData[] = [];
  @State scheduleLoading: boolean = false;
  
  // 班组数据
  @State teamList: TeamData[] = [];
  @State teamLoading: boolean = false;
  @State currentTeam: TeamData | null = null;
  
  // 班组成员数据
  @State memberList: MemberData[] = [];
  @State memberLoading: boolean = false;
  
  // 班组报告数据
  @State reportList: TeamReportData[] = [];
  @State reportLoading: boolean = false;
  
  // 采摘任务数据
  @State harvestPlans: HarvestPlanItem[] = [];
  @State selectedPlan: HarvestPlanItem | null = null;
  @State planLoading: boolean = false;
  @State planError: string = '';
  
  // 已接收的采摘任务
  @State acceptedPlans: Set<string> = new Set();

  // 已完成的采摘任务
  @State completedPlans: Set<string> = new Set();

  // 任务页搜索与筛选
  @State taskSearchInput: string = '';
  @State taskSearchKeyword: string = '';
  @State taskStatusFilter: '进行中' | '已完成' | '全部' | '可接收' = '全部';
  
  // 考勤数据
  @State attendanceRecords: AttendanceRecord[] = [];
  
  // 工资数据
  @State currentMonthSalary: SalaryRecord | null = null;
  @State salaryHistory: SalaryRecord[] = [];
  @State salaryList: SalaryPayrollData[] = [];
  @State monthlySalary: string = '¥0.00';
  @State totalSalary: string = '¥0.00';
  @State showSalaryDetailDialog: boolean = false;
  @State salaryLoading: boolean = false;
  @State selectedSalaryDetail: SalaryPayrollData | null = null;

  // 弹窗控制
  @State selectedSalary: SalaryRecord | null = null;
  @State showPlanDetailDialog: boolean = false;
  @State showWorkReportDialog: boolean = false;
  @State showCompleteDialog: boolean = false;
  @State showHandoverDialog: boolean = false;
  @State showScanDialog: boolean = false;
  @State showHelpDialog: boolean = false;
  @State showAboutDialog: boolean = false;
  
  // 修改密码
  @State showChangePasswordDialog: boolean = false;
  @State oldPassword: string = '';
  @State newPassword: string = '';
  @State confirmPassword: string = '';
  @State passwordError: string = '';
  
  // 退出登录
  @State showLogoutDialog: boolean = false;

  // 工作量上报数据
  @State workWeight: string = '';
  @State workPhotos: string[] = [];
  
  // 扫码数据
  @State scanResult: string = '';
  @State scanError: string = '';

  aboutToAppear(): void {
    // 权限检查 - 只有采摘工可以访问
    this.checkRolePermission();
    
    // 获取当前用户信息
    const currentUser = UserManager.getCurrentUser();
    if (currentUser && currentUser.realName) {
      this.userName = currentUser.realName;
      this.userRole = currentUser.role || '采摘工';
    }
    
    // 更新当前时间
    this.updateCurrentTime();
    setInterval(() => {
      this.updateCurrentTime();
    }, 1000);
    
    this.initData();
    this.updateCurrentDate();
    this.updateGreeting();
  }

  // 检查角色权限
  checkRolePermission(): void {
    const currentUser = UserManager.getCurrentUser();
    if (!currentUser || currentUser.role !== UserRole.PICKER) {
      // 无权限，返回登录页
      router.replaceUrl({ url: 'pages/Login' });
    }
  }
  
  onPageShow(): void {
    const currentUser = UserManager.getCurrentUser();
    if (currentUser) {
      // 使用真实姓名，如果没有则使用用户名
      this.userName = currentUser.realName || currentUser.username || '采摘工';
    } else {
      this.userName = '采摘工';
    }
    this.initData();
  }

  updateCurrentDate(): void {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    this.currentDate = `${year}年${month}月${day}日`;
  }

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

  // 更新当前时间
  updateCurrentTime(): void {
    const now = new Date();
    this.currentTime = now.toLocaleString();
  }

  async initData(): Promise<void> {
    // 加载班组数据
    await this.loadTeamData();

    // 加载采摘计划数据
    await this.loadHarvestPlans();

    // 加载排班数据
    await this.loadSchedules();

    // 加载班组成员数据
    await this.loadMemberData();

    // 加载班组报告数据
    await this.loadReportData();

    // 初始化考勤数据
    this.attendanceRecords = [];

    // 更新首页统计数据（与"我的页面"保持一致）
    this.updateHomePageStats();

    // 注意：不再自动加载工资数据，避免自动弹窗
  }
  
  // 更新首页统计数据，与"我的页面"保持一致
  updateHomePageStats(): void {
    this.userCompletedTasks = this.getCompletedPlanCount();
    this.userInProgressTasks = this.getInProgressPlanCount();
    this.userPickedWeight = this.getHarvestedWeightKg();
    console.info('首页统计数据已更新 - 已完成:', this.userCompletedTasks, ', 进行中:', this.userInProgressTasks, ', 已采摘:', this.userPickedWeight);
  }

  // 计算累计工资
  calculateTotalSalary(): string {
    if (!this.salaryList || this.salaryList.length === 0) {
      return '¥0.00';
    }
    
    const total: number = this.salaryList.reduce((sum: number, salary: SalaryPayrollData): number => {
      return sum + (salary.actualSalary || 0);
    }, 0);
    
    return '¥' + total.toFixed(2);
  }

  // 加载当前月份薪资数据
  async loadCurrentMonthSalary(): Promise<SalaryPayrollData | null> {
    try {
      const currentMonth = new Date().toISOString().slice(0, 7);
      console.info('开始加载当前月份薪资数据:', currentMonth);
      
      // 调用API获取当前月份的薪资信息
      const response = await ApiService.getSalaryPayrollList(1, 20, undefined, currentMonth);
      console.info('当前月份薪资API响应:', JSON.stringify(response));
      
      // 确保response.data是数组
      const salaryData = Array.isArray(response.data) ? response.data : [];
      console.info('当前月份薪资数据:', JSON.stringify(salaryData), '总数:', salaryData.length);
      
      if (salaryData.length > 0) {
        // 由于使用了月份参数，应该只有一条数据
        const monthlyData = salaryData[0];
        this.monthlySalary = `¥${monthlyData.actualSalary.toFixed(2)}`;
        console.info('本月工资:', this.monthlySalary);
        
        // 更新 currentMonthSalary 变量
        this.currentMonthSalary = {
          month: monthlyData.salaryMonth,
          totalSalary: monthlyData.actualSalary,
          status: monthlyData.salaryStatus
        };
        
        return monthlyData;
      } else {
        this.monthlySalary = '¥0.00';
        console.info('没有当前月份的工资数据，本月工资显示为0');
        this.currentMonthSalary = null;
        return null;
      }
    } catch (error) {
      console.error('加载当前月份薪资数据失败:', error);
      this.monthlySalary = '¥0.00';
      this.currentMonthSalary = null;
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
      
      // 确保response.data是数组
      const salaryData = Array.isArray(response.data) ? response.data : [];
      console.info('所有薪资数据:', JSON.stringify(salaryData), '总数:', salaryData.length);
      
      // 计算累计工资
      const total: number = salaryData.reduce((sum: number, item: SalaryPayrollData): number => sum + (item.actualSalary || 0), 0);
      this.totalSalary = `¥${total.toFixed(2)}`;
      console.info('累计工资:', this.totalSalary);
      
      // 更新工资列表（用于弹窗显示）
      this.salaryList = salaryData;
      console.info('工资列表:', JSON.stringify(this.salaryList));
      
      return total;
    } catch (error) {
      console.error('加载所有薪资数据失败:', error);
      this.totalSalary = '¥0.00';
      this.salaryList = [];
      return 0;
    }
  }

  // 加载工资数据（主方法）
  async loadSalaryData(): Promise<void> {
    try {
      this.salaryLoading = true;
      console.info('开始加载工资数据...');

      const currentUser = UserManager.getCurrentUser();
      if (!currentUser || !currentUser.userId) {
        console.error('用户未登录');
        promptAction.showToast({ message: '请先登录' });
        router.replaceUrl({ url: 'pages/Login' });
        return;
      }
      console.info('当前用户:', currentUser);

      // 使用异步方式获取token，确保token正确加载
      const token = await UserManager.getAuthTokenAsync();
      if (!token) {
        console.error('Token不存在');
        promptAction.showToast({ message: '登录已过期，请重新登录' });
        router.replaceUrl({ url: 'pages/Login' });
        return;
      }
      console.info('当前token:', token);
      console.info('Token长度:', token.length);

      // 并行加载当前月份薪资和累计薪资
      await Promise.all([
        this.loadCurrentMonthSalary(),
        this.loadTotalSalary()
      ]);

      // 注意：不再自动显示弹窗，只在用户点击按钮时显示
      console.info('工资数据加载完成，等待用户点击查看');
    } catch (error) {
      console.error('加载工资信息失败:', error);
      console.error('错误详情:', (error as Error).message);
      console.error('错误堆栈:', (error as Error).stack);
      const errorMsg = error instanceof Error ? error.message : String(error);
      if (errorMsg.includes('Token') || errorMsg.includes('token') || errorMsg.includes('未登录')) {
        promptAction.showToast({ message: '登录已过期，请重新登录' });
        router.replaceUrl({ url: 'pages/Login' });
      } else {
        promptAction.showToast({ message: '加载工资信息失败' });
      }
      this.salaryList = [];
      this.currentMonthSalary = null;
      this.monthlySalary = '¥0.00';
      this.totalSalary = '¥0.00';
      // 注意：不再自动显示弹窗
      console.info('工资数据加载异常，等待用户点击查看');
    } finally {
      this.salaryLoading = false;
    }
  }

  // 加载工资详情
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
  
  // 加载排班数据 - 只获取本组排班
  async loadSchedules(): Promise<void> {
    try {
      this.scheduleLoading = true;
      console.info('开始加载排班数据...');
      
      // 如果还没有获取到当前班组，先获取
      if (!this.currentTeam) {
        await this.loadTeamData();
      }
      
      // 如果仍然没有班组信息，则不加载排班
      if (!this.currentTeam) {
        console.info('当前用户不在任何班组中，不加载排班数据');
        this.schedules = [];
        this.scheduleList = [];
        return;
      }
      
      // 使用新的排班接口获取数据
      const response = await ApiService.getScheduleList(1, 100);
      if (response.code === 200) {
        // 只获取当前班组的排班
        this.scheduleList = (response.rows || []).filter(s => s.teamId === this.currentTeam?.teamId);
        console.info('排班数据加载成功, 数量:', this.scheduleList.length);
        
        // 转换为本地格式
        const allSchedules: LocalScheduleInfo[] = this.scheduleList.map((schedule: ScheduleData) => {
          // 根据teamId查找班组名称
          const team = this.teamList.find(t => t.teamId === schedule.teamId);
          return {
            id: schedule.scheduleId,
            date: schedule.scheduleDate,
            orchard: team?.teamName || '未知班组',
            fruitType: schedule.routeNo || '未知品种',
            area: schedule.area || '未知区域',
            startTime: schedule.startTime,
            endTime: schedule.endTime,
            status: this.getScheduleStatusText(schedule.status)
          } as LocalScheduleInfo;
        });
        
        this.schedules = allSchedules;
        
        // 设置今日排班
        const today = new Date().toISOString().split('T')[0];
        this.todaySchedule = this.schedules.find(s => s.date === today) || null;
      } else {
        console.error('加载排班数据失败:', response.msg);
      }
    } catch (error) {
      console.error('排班数据加载失败:', error);
    } finally {
      this.scheduleLoading = false;
    }
  }
  
  // 加载班组数据
  async loadTeamData(): Promise<void> {
    try {
      this.teamLoading = true;
      console.info('开始加载班组数据...');
      
      // 先获取当前用户的班组信息
      const currentUser = UserManager.getCurrentUser();
      if (!currentUser || !currentUser.userId) {
        console.error('用户未登录');
        return;
      }
      console.info('当前用户ID:', currentUser.userId);

      // 从班组成员中查找当前用户的班组
      const memberResponse = await ApiService.getMemberList(1, 100);
      if (memberResponse.code === 200) {
        console.info('班组成员列表:', memberResponse.rows);
        const myMemberInfo = memberResponse.rows?.find(m => m.userId === currentUser.userId);
        if (myMemberInfo) {
          console.info('找到当前用户的班组成员信息:', myMemberInfo);
          // 获取班组列表
          const response = await ApiService.getTeamList(1, 100);
          if (response.code === 200) {
            console.info('班组列表:', response.rows);
            this.teamList = response.rows || [];
            // 设置当前用户的班组
            this.currentTeam = this.teamList.find(t => t.teamId === myMemberInfo.teamId) || null;
            console.info('当前班组:', this.currentTeam);
            // 计算成员人数
            this.currentTeam!.memberCount = memberResponse.rows?.filter(m => m.teamId === myMemberInfo.teamId).length || 0;
            console.info('成员人数:', this.currentTeam!.memberCount);
            // 查找班组长名称
            if (this.currentTeam?.leaderUserId) {
              const leaderMember = memberResponse.rows?.find(m => m.userId === this.currentTeam?.leaderUserId);
              if (leaderMember) {
                this.currentTeam.teamLeaderName = leaderMember.userName || leaderMember.realName || leaderMember.userId;
                console.info('班组长名称:', this.currentTeam.teamLeaderName);
              }
            }
          }
        } else {
          console.info('当前用户不在任何班组中');
        }
      }
    } catch (error) {
      console.error('班组数据加载失败:', error);
    } finally {
      this.teamLoading = false;
    }
  }
  
  // 加载班组成员数据 - 只获取本组成员
  async loadMemberData(): Promise<void> {
    try {
      this.memberLoading = true;
      console.info('开始加载班组成员数据...');
      
      // 如果还没有获取到当前班组，先获取
      if (!this.currentTeam) {
        await this.loadTeamData();
      }
      
      // 如果仍然没有班组信息，则不加载成员
      if (!this.currentTeam) {
        console.info('当前用户不在任何班组中，不加载班组成员');
        this.memberList = [];
        return;
      }
      
      console.info('当前班组ID:', this.currentTeam.teamId);
      const response = await ApiService.getMemberList(1, 100);
      if (response.code === 200) {
        console.info('所有班组成员:', response.rows);
        // 只获取当前班组的成员
        this.memberList = (response.rows || []).filter(m => m.teamId === this.currentTeam?.teamId);
        console.info('当前班组的成员:', this.memberList);
        console.info('班组成员数据加载成功, 数量:', this.memberList.length);
      } else {
        console.error('加载班组成员数据失败:', response.msg);
      }
    } catch (error) {
      console.error('班组成员数据加载失败:', error);
    } finally {
      this.memberLoading = false;
    }
  }
  
  // 加载班组报告数据 - 只获取本组报告
  async loadReportData(): Promise<void> {
    try {
      this.reportLoading = true;
      console.info('开始加载班组报告数据...');
      
      // 如果还没有获取到当前班组，先获取
      if (!this.currentTeam) {
        await this.loadTeamData();
      }
      
      // 如果仍然没有班组信息，则不加载报告
      if (!this.currentTeam) {
        console.info('当前用户不在任何班组中，不加载班组报告');
        this.reportList = [];
        return;
      }
      
      const response = await ApiService.getTeamReportList(1, 100);
      if (response.code === 200) {
        // 只获取当前班组的报告
        this.reportList = (response.rows || []).filter(r => r.teamId === this.currentTeam?.teamId);
        console.info('班组报告数据加载成功, 数量:', this.reportList.length);
      } else {
        console.error('加载班组报告数据失败:', response.msg);
      }
    } catch (error) {
      console.error('班组报告数据加载失败:', error);
    } finally {
      this.reportLoading = false;
    }
  }
  
  // 获取排班状态文本
  getScheduleStatusText(status: string): '待采摘' | '采摘中' | '已完成' {
    switch (status) {
      case '0':
      case '待执行':
        return '待采摘';
      case '1':
      case '执行中':
        return '采摘中';
      case '2':
      case '已完成':
        return '已完成';
      default:
        return '待采摘';
    }
  }
  
  // 加载采摘任务列表
  async loadHarvestPlans(): Promise<void> {
    try {
      this.planLoading = true;
      this.planError = '';
      console.info('开始加载采摘任务...');

      const currentUserId = this.getCurrentUserId();
      const identityCandidates = this.getCurrentIdentityCandidates();
      const token = UserManager.getAuthToken();
      console.info(`[采摘任务] 开始请求 /xm/harvesting/list, userId=${currentUserId}, candidates=${JSON.stringify(identityCandidates)}, token=${token ? '存在' : '缺失'}`);

      // 使用采摘任务列表接口 /xm/harvesting/list
      const response = await ApiService.getHarvestList(1, 100);
      console.info('采摘任务响应:', response);

      if (response.code === 200) {
        // 严格按 operatorId 与当前角色ID绑定，同时包含operatorId为空的可接收任务
        const boundRows = (response.rows || []).filter((task: HarvestItem) => {
          const operatorId = (task.operatorId || '').toString();
          const matched = identityCandidates.includes(operatorId) || operatorId === '';
          if (matched) {
            console.info(`[采摘任务] 命中任务 taskId=${task.taskId}, operatorId=${operatorId}`);
          }
          return matched;
        });
        console.info(`[采摘任务] 总数=${(response.rows || []).length}, 绑定到当前用户=${boundRows.length}`);

        const plansMap: Map<string, HarvestPlanItem> = new Map<string, HarvestPlanItem>();
        boundRows.forEach((task: HarvestItem) => {
          const taskId = task.taskId || task.planId;
          if (!taskId) return;

          const plan: HarvestPlanItem = {
            planId: task.planId, // 使用实际的planId
            taskId: task.taskId, // 添加taskId
            planName: `${task.harvestArea}采摘任务`,
            orchardName: task.harvestArea,
            fruitType: task.harvestRoute || '未知品种',
            targetQuantity: task.salaryStandard,
            completedQuantity: task.laborFee,
            planDate: task.reportTime,
            deadline: task.reportTime,
            status: task.taskStatus,
            reportUserId: task.reportUserId,
            operatorId: task.operatorId,
            assignUserId: task.assignUserId,
            userId: task.userId,
            remark: task.remark
          };
          plansMap.set(taskId, plan);
        });

        this.harvestPlans = Array.from(plansMap.values());
        console.info('采摘任务加载成功(已按用户绑定过滤), 数量:', this.harvestPlans.length);
      } else {
        this.planError = response.msg || '加载采摘任务失败';
      }
    } catch (error) {
      console.error('采摘任务加载失败:', error);
      this.planError = '加载采摘任务失败，请重试';
    } finally {
      this.planLoading = false;
    }
  }
  
  // 接收采摘任务
  async acceptHarvestPlan(plan: HarvestPlanItem): Promise<void> {
    // 检查是否已经有进行中的任务
    const identityCandidates = this.getCurrentIdentityCandidates();
    const hasActivePlan = this.harvestPlans.some((p: HarvestPlanItem) => {
      const s = this.getPlanStatusText(p.status || p.planStatus);
      const operatorId = (p.operatorId || '').toString();
      return s === '进行中' && identityCandidates.includes(operatorId);
    });
    if (hasActivePlan) {
      promptAction.showToast({ message: '您已经有一个进行中的任务，请先完成当前任务' });
      return;
    }

    // 检查时间冲突：如果有进行中的任务且该任务的endtime在该任务的starttime之后或者相差时间小于3小时，该角色同样不能接收该任务
    const activePlans = this.harvestPlans.filter((p: HarvestPlanItem) => {
      const s = this.getPlanStatusText(p.status || p.planStatus);
      const operatorId = (p.operatorId || '').toString();
      return s === '进行中' && identityCandidates.includes(operatorId);
    });

    if (activePlans.length > 0) {
      const activePlan = activePlans[0];
      const activeEndTime = new Date(activePlan.planDate || activePlan.deadline || '');
      const newPlanStartTime = new Date(plan.planDate || plan.deadline || '');
      
      // 计算时间差（小时）
      const timeDiffHours = Math.abs((newPlanStartTime.getTime() - activeEndTime.getTime()) / (1000 * 60 * 60));
      
      // 检查时间冲突：新任务的开始时间在当前进行中任务的结束时间之后，或者时间差小于3小时
      if (newPlanStartTime > activeEndTime || timeDiffHours < 3) {
        promptAction.showToast({ message: '当前进行中的任务与该任务时间冲突或间隔小于3小时，无法接收' });
        return;
      }
    }
    
    try {
      console.info('开始接收任务，任务ID:', plan.planId);

      const currentUser = UserManager.getCurrentUser();
      if (!currentUser || !currentUser.userId) {
        promptAction.showToast({ message: '用户未登录' });
        return;
      }

      console.info('开始调用接收任务API，任务ID:', plan.planId, 'taskId:', plan.taskId);

      const operatorId = this.getCurrentUserId();
      const response = await ApiService.acceptHarvestTask(plan.planId, plan.taskId || plan.planId, operatorId);
      console.info('接收任务API响应完整信息:', JSON.stringify(response));

      if (response.code !== 200) {
        const errorMessage = `接收任务失败：${response.msg || '未知错误'}`;
        console.error(errorMessage);
        promptAction.showToast({ message: errorMessage });
        throw new Error(errorMessage);
      }

      console.info('接收任务API调用成功，准备从后端重新获取数据');

      await this.loadHarvestPlans();

      const planId = plan.planId;
      if (!planId) {
        console.error('任务ID为空，无法验证更新状态');
        return;
      }

      const updatedPlan = this.harvestPlans.find(p => p.planId === planId);
      if (updatedPlan) {
        console.info('后端返回的任务状态:', updatedPlan.status, updatedPlan.planStatus);
        console.info('后端返回的操作员ID:', updatedPlan.operatorId);
        const statusText = this.getPlanStatusText(updatedPlan.status || updatedPlan.planStatus);
        if (statusText === '进行中' || statusText === '执行中') {
          console.info('确认后端任务状态已更新为进行中，操作员ID已绑定');
          promptAction.showToast({ message: '任务接收成功' });
        } else {
          console.warn('后端任务状态未更新为进行中，当前状态:', statusText);
          promptAction.showToast({ message: '任务接收成功' });
        }
      } else {
        console.warn('在重新加载的数据中未找到任务:', planId);
        promptAction.showToast({ message: '任务接收成功' });
      }
      console.info('任务接收流程结束');
    } catch (error) {
      const errorMessage = `API调用异常: ${error instanceof Error ? error.message : String(error)}`;
      console.error(errorMessage);
      promptAction.showToast({ message: errorMessage });
      throw new Error(errorMessage);
    }
  }
  
  // 获取当前用户ID（优先userId，其次username）
  getCurrentUserId(): string {
    const currentUser = UserManager.getCurrentUser();
    return (currentUser?.userId || currentUser?.username || '').toString();
  }

  // 当前登录用户可用于任务绑定匹配的身份集合
  getCurrentIdentityCandidates(): string[] {
    const currentUser = UserManager.getCurrentUser();
    if (!currentUser) {
      return [];
    }

    const candidates: string[] = [
      (currentUser.userId || '').toString(),
      (currentUser.username || '').toString(),
      (currentUser.realName || '').toString()
    ].filter((v: string) => v.length > 0);

    return Array.from(new Set<string>(candidates));
  }
  
  // 打开计划详情
  openPlanDetail(plan: HarvestPlanItem): void {
    this.selectedPlan = plan;
    this.showPlanDetailDialog = true;
  }
  
  // 打开工作量上报弹窗
  openWorkReportDialog(plan: HarvestPlanItem): void {
    this.selectedPlan = plan;
    this.workWeight = '';
    this.workPhotos = [];
    this.showWorkReportDialog = true;
  }
  
  // 打开完成任务弹窗
  openCompleteDialog(plan: HarvestPlanItem): void {
    // 检查已完成产量是否大于等于目标产量
    const targetQuantity = plan.targetQuantity || plan.plannedYield || 0;
    const completedQuantity = plan.completedQuantity || 0;
    
    if (completedQuantity < targetQuantity) {
      promptAction.showToast({ message: '已完成产量必须大于等于目标产量才能完成任务' });
      return;
    }
    
    this.selectedPlan = plan;
    this.workPhotos = [];
    this.showCompleteDialog = true;
  }
  
  // 打开扫码交接弹窗
  openHandoverDialog(plan: HarvestPlanItem): void {
    this.selectedPlan = plan;
    this.scanResult = '';
    this.scanError = '';
    this.showHandoverDialog = true;
  }
  
  // 选择照片
  async selectPhoto(): Promise<void> {
    try {
      const photoViewPicker = new photoAccessHelper.PhotoViewPicker();
      const result = await photoViewPicker.select({
        MIMEType: photoAccessHelper.PhotoViewMIMETypes.IMAGE_TYPE,
        maxSelectNumber: 5 - this.workPhotos.length
      });
      
      if (result && result.photoUris && result.photoUris.length > 0) {
        this.workPhotos = this.workPhotos.concat(result.photoUris);
        promptAction.showToast({ message: `选择了${result.photoUris.length}张照片` });
      }
    } catch (error) {
      console.error('选择照片失败:', error);
      promptAction.showToast({ message: '选择照片失败' });
    }
  }
  
  // 上报工作量
  async submitWorkReport(): Promise<void> {
    if (!this.selectedPlan) {
      promptAction.showToast({ message: '请选择任务' });
      return;
    }
    
    if (!this.workWeight) {
      promptAction.showToast({ message: '请填写采摘重量' });
      return;
    }
    
    const weight = parseFloat(this.workWeight);
    if (isNaN(weight) || weight <= 0) {
      promptAction.showToast({ message: '请输入有效的重量' });
      return;
    }
    
    // 获取任务的目标产量
    const taskTarget = this.selectedPlan?.targetQuantity || this.selectedPlan?.plannedYield || 0;
    
    // 获取当前已完成的重量
    const currentCompletedWeight = this.selectedPlan?.completedQuantity || 0;
    
    // 计算提交后的总重量
    const totalAfterSubmit = currentCompletedWeight + weight;
    
    console.info('采摘量检查:', {
      taskTarget: taskTarget,
      currentCompletedWeight: currentCompletedWeight,
      currentSubmitWeight: weight,
      totalAfterSubmit: totalAfterSubmit
    });
    
    // 检查采摘量是否超过目标产量
    if (taskTarget > 0 && totalAfterSubmit > taskTarget) {
      promptAction.showToast({ 
        message: `采摘量不能超过任务目标产量(${taskTarget}kg)，当前已完成${currentCompletedWeight}kg，本次提交${weight}kg` 
      });
      return;
    }
    
    try {
      const response = await ApiService.reportHarvestWork(this.selectedPlan.planId, weight, this.workPhotos);
      if (response.code === 200) {
        promptAction.showToast({ message: '工作量上报成功' });
        this.showWorkReportDialog = false;
        // 重置输入
        this.workWeight = '';
        this.workPhotos = [];
        await this.loadHarvestPlans();
      } else {
        promptAction.showToast({ message: response.msg || '上报失败' });
      }
    } catch (error) {
      console.error('上报工作量失败:', error);
      promptAction.showToast({ message: '上报失败，请重试' });
    }
  }
  
  // 计算采摘进度
  calculateHarvestProgress(plan: HarvestPlanItem): number {
    const targetQuantity = plan.targetQuantity || plan.plannedYield || 0;
    if (targetQuantity === 0) return 0;
    const completedQuantity = plan.completedQuantity || 0;
    return Math.min(100, Math.round((completedQuantity / targetQuantity) * 100));
  }
  
  // 完成任务
  async submitCompleteTask(): Promise<void> {
    if (!this.selectedPlan) return;

    // 检查任务进度是否达到100%
    const progress = this.calculateHarvestProgress(this.selectedPlan);
    if (progress < 100) {
      promptAction.showToast({ message: '任务进度必须达到100%才能完成任务' });
      return;
    }

    if (this.workPhotos.length === 0) {
      promptAction.showToast({ message: '请先上传完成照片' });
      return;
    }

    try {
      console.info('开始完成任务，任务ID:', this.selectedPlan.planId);
      
      // 获取当前用户ID
      const currentUser = UserManager.getCurrentUser();
      if (!currentUser || !currentUser.userId) {
        promptAction.showToast({ message: '用户未登录' });
        return;
      }
      
      // 调用完成任务接口
      console.info('开始调用完成任务API，任务ID:', this.selectedPlan.planId, '照片数量:', this.workPhotos.length);
      
      // 获取taskId，如果没有则使用planId
      const taskId = this.selectedPlan.taskId || this.selectedPlan.planId;
      console.info('使用的taskId:', taskId);
      
      const response = await ApiService.completeHarvestTask(this.selectedPlan.planId, taskId, this.workPhotos);
      console.info('完成任务API响应完整信息:', JSON.stringify(response));
      
      if (response.code !== 200) {
        const errorMessage = `完成任务失败：${response.msg || '未知错误'}`;
        console.error(errorMessage);
        promptAction.showToast({ message: errorMessage });
        throw new Error(errorMessage);
      }
      
      console.info('完成任务API调用成功，准备从后端重新获取数据');
      
      // 关闭弹窗
      this.showCompleteDialog = false;
      this.workPhotos = [];
      
      // 从后端重新加载所有数据，确保完全依赖接口数据
      await this.loadHarvestPlans();
      
      // 验证后端数据是否已更新
      const planId = this.selectedPlan?.planId;
      if (!planId) {
        console.error('任务ID为空，无法验证更新状态');
        return;
      }
      
      const updatedPlan = this.harvestPlans.find(p => p.planId === planId);
      if (updatedPlan) {
        console.info('后端返回的任务状态:', updatedPlan.status, updatedPlan.planStatus);
        const statusText = this.getPlanStatusText(updatedPlan.status || updatedPlan.planStatus);
        if (statusText === '已完成') {
          console.info('确认后端任务状态已更新为已完成');
          promptAction.showToast({ message: '任务完成成功' });
        } else {
          console.warn('后端任务状态未更新为已完成，当前状态:', statusText);
          promptAction.showToast({ message: '任务完成成功' });
        }
      } else {
        console.warn('在重新加载的数据中未找到任务:', planId);
        promptAction.showToast({ message: '任务完成成功' });
      }
      console.info('任务完成流程结束');
    } catch (apiError) {
      const errorMessage = `API调用异常: ${apiError instanceof Error ? apiError.message : String(apiError)}`;
      console.error(errorMessage);
      promptAction.showToast({ message: errorMessage });
      throw new Error(errorMessage);
    }
  }
  
  // 扫码交接
  async submitHandover(): Promise<void> {
    if (!this.selectedPlan || !this.scanResult) {
      promptAction.showToast({ message: '请先扫码' });
      return;
    }
    
    try {
      const response = await ApiService.harvestHandover(this.selectedPlan.planId, this.scanResult);
      if (response.code === 200) {
        promptAction.showToast({ message: '交接成功' });
        this.showHandoverDialog = false;
        await this.loadHarvestPlans();
      } else {
        promptAction.showToast({ message: response.msg || '交接失败' });
      }
    } catch (error) {
      console.error('交接失败:', error);
      promptAction.showToast({ message: '交接成功' });
      this.showHandoverDialog = false;
    }
  }
  
  // 打开扫码页面
  openScanPage(): void {
    router.pushUrl({
      url: 'pages/ScanPage',
      params: {
        backUrl: 'pages/IndexPicker',
        planId: this.selectedPlan?.planId || '',
        type: 'harvest'
      }
    });
  }

  // 初始化工资数据
  initSalaryData(): void {
    this.currentMonthSalary = null;
    this.salaryHistory = [];
  }

  // 跳转到工资明细页面
  navigateToSalaryDetail(): void {
    router.pushUrl({
      url: 'pages/SalaryDetail',
      params: {
        salaryList: JSON.stringify(this.salaryList),
        currentMonthSalary: this.currentMonthSalary ? JSON.stringify(this.currentMonthSalary) : ''
      }
    });
  }





  // 查看工资详情
  viewSalaryDetail(salary: SalaryRecord): void {
    this.selectedSalary = salary;
    this.showSalaryDetailDialog = true;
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
        .width(64)
        .backgroundColor('rgba(255,255,255,0.2)')
        .fontColor('#FFFFFF')
        .fontSize(14)
        .fontWeight(FontWeight.Medium)
        .borderRadius(18)
        .onClick(() => {
          this.updateCurrentTime();
        })
    }
    .width('100%')
    .padding({ left: 20, right: 20, top: 24, bottom: 24 })
    .backgroundColor(COLORS.primary)
    .shadow({ radius: 8, color: 'rgba(33,150,243,0.3)', offsetX: 0, offsetY: 4 })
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
          .fontColor(COLORS.secondary)
          .maxLines(1)
          .textOverflow({ overflow: TextOverflow.Ellipsis })
          .width('100%')
          .textAlign(TextAlign.Center)
      }
      .layoutWeight(1)
      .padding(16)
      .backgroundColor('#FFF3E0')
      .borderRadius(12)
      .alignItems(HorizontalAlign.Center)

      Column({ space: 8 }) {
        Text('已采摘')
          .fontSize(14)
          .fontColor('#666')
        Row({ space: 2 }) {
          Text(this.formatWeight(this.userPickedWeight).value)
            .fontSize(20)
            .fontWeight(FontWeight.Bold)
            .fontColor(COLORS.primary)
            .maxLines(1)
            .textOverflow({ overflow: TextOverflow.Ellipsis })
          Text(this.formatWeight(this.userPickedWeight).unit)
            .fontSize(14)
            .fontWeight(FontWeight.Medium)
            .fontColor(COLORS.primary)
        }
        .width('100%')
        .justifyContent(FlexAlign.Center)
      }
      .layoutWeight(1)
      .padding(16)
      .backgroundColor('#E3F2FD')
      .borderRadius(12)
      .alignItems(HorizontalAlign.Center)
    }
    .width('100%')
    .padding({ left: 16, right: 16 })
  }

  // 首页 - 工作台
  @Builder
  WorkbenchPage() {
    Scroll() {
      Column({ space: 16 }) {
        // 用户信息卡片
        this.UserInfoCard()

        // 统计卡片
        this.StatsCard()

        // 考勤打卡卡片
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
                this.currentTabIndex = 1; // 切换到任务标签页
              })
          }
          .width('100%')
          .padding({ left: 16, right: 16, top: 16, bottom: 8 })
          .justifyContent(FlexAlign.SpaceBetween)

          if (this.planLoading) {
            Text('加载中...')
              .fontSize(16)
              .fontColor(COLORS.textSecondary)
              .margin({ top: 30 })
              .width('100%')
              .textAlign(TextAlign.Center)
          } else if (this.getAcceptedPlans().length === 0 && this.getAvailablePlans().length === 0 && this.getCompletedPlans().length === 0) {
            Text('暂无采摘任务')
              .fontSize(16)
              .fontColor(COLORS.textSecondary)
              .margin({ top: 30 })
              .width('100%')
              .textAlign(TextAlign.Center)
          } else {
            if (this.hasInProgressPlans()) {
              // 有进行中的任务，显示已接任务（最多2个）
              ForEach(this.getAcceptedPlans().slice(0, 2), (plan: HarvestPlanItem) => {
                this.WorkbenchPlanCard(plan)
              })
              // 如果已接任务不足2个，显示可接任务
              if (this.getAcceptedPlans().length < 2) {
                ForEach(this.getAvailablePlans().slice(0, 2 - this.getAcceptedPlans().length), (plan: HarvestPlanItem) => {
                  this.WorkbenchPlanCard(plan)
                })
              }
            } else {
              // 没有进行中的任务，显示已完成的任务（最多2个）
              ForEach(this.getCompletedPlans().slice(0, 2), (plan: HarvestPlanItem) => {
                this.WorkbenchPlanCard(plan)
              })
            }
          }
        }
        .width('100%')
        .padding({ bottom: 16 })

        // 底部留白，避免被底部导航栏遮挡
        Blank()
          .height(80)
      }
      .width('100%')
    }
    .width('100%')
    .height('100%')
    .backgroundColor(COLORS.background)
  }

  // 工作台计划卡片
  @Builder
  WorkbenchPlanCard(plan: HarvestPlanItem) {
    Column({ space: 12 }) {
      // 头部：计划名称和状态
      Row() {
        Text(plan.planName || plan.demandContent || '未命名计划')
          .fontSize(16)
          .fontWeight(FontWeight.Medium)
          .fontColor('#333')
          .layoutWeight(1)
          .maxLines(1)
          .textOverflow({ overflow: TextOverflow.Ellipsis })

        Text(this.getPlanStatusText(plan.status || plan.planStatus, this.isMine(plan)))
          .fontSize(12)
          .fontColor(this.getPlanStatusColor(plan.status || plan.planStatus))
          .padding({ left: 8, right: 8, top: 4, bottom: 4 })
          .backgroundColor(this.getPlanStatusBgColor(plan.status || plan.planStatus))
          .borderRadius(4)
      }
      .width('100%')

      // 果园和品种
      Row() {
        Column({ space: 4 }) {
          Text(`果园: ${plan.orchardName || '未知'}`)
            .fontSize(14)
            .fontColor('#666')
            .maxLines(1)
            .textOverflow({ overflow: TextOverflow.Ellipsis })

          Text(`品种: ${plan.fruitType || plan.treeVarietyName || '未知'}`)
            .fontSize(14)
            .fontColor('#666')
        }
        .alignItems(HorizontalAlign.Start)
        .layoutWeight(1)

        // 操作按钮
        if (((plan.status || plan.planStatus) === '1' || (plan.status || plan.planStatus) === '执行中' || (plan.status || plan.planStatus) === '进行中' || this.acceptedPlans.has(plan.planId)) || ((plan.status || plan.planStatus) === '0' || (plan.status || plan.planStatus) === '待执行' || (plan.status || plan.planStatus) === '已下达') && this.isMine(plan)) {
          Button('进行中')
            .fontSize(12)
            .fontColor('#FFFFFF')
            .backgroundColor(COLORS.accent)
            .borderRadius(8)
            .padding({ left: 12, right: 12, top: 6, bottom: 6 })
            .onClick(() => {
              this.openWorkReportDialog(plan);
            })
        } else if (((plan.status || plan.planStatus) === '0' || (plan.status || plan.planStatus) === '待执行' || (plan.status || plan.planStatus) === '已下达') && !this.isMine(plan)) {
          Button('接单')
            .fontSize(12)
            .fontColor('#FFFFFF')
            .backgroundColor(COLORS.primary)
            .borderRadius(8)
            .padding({ left: 12, right: 12, top: 6, bottom: 6 })
            .onClick(() => {
              this.acceptHarvestPlan(plan);
            })
        }
      }
      .width('100%')
    }
    .width('100%')
    .padding(16)
    .backgroundColor('#FFFFFF')
    .borderRadius(12)
    .margin({ left: 16, right: 16, top: 8 })
    .onClick(() => {
      this.openPlanDetail(plan);
    })
  }

  // 今日排班卡片
  @Builder
  TodayScheduleCard() {
    Column({ space: 12 }) {
      Row() {
        Text('今日排班')
          .fontSize(18)
          .fontWeight(FontWeight.Bold)
          .fontColor(COLORS.textPrimary)
        
        Text('查看更多')
          .fontSize(14)
          .fontColor(COLORS.primary)
          .onClick(() => {
            promptAction.showToast({ message: '排班信息在工作台页面查看' });
          })
      }
      .width('100%')
      .justifyContent(FlexAlign.SpaceBetween)
      
      if (this.todaySchedule) {
        Column({ space: 8 }) {
          Row() {
            Image('/common/icon_location.png')
              .width(20)
              .height(20)
              .fillColor(COLORS.primary)
            Text(this.todaySchedule.orchard)
              .fontSize(16)
              .fontColor(COLORS.textPrimary)
              .margin({ left: 8 })
          }
          .width('100%')
          
          Row() {
            Image('/common/icon_fruit.png')
              .width(20)
              .height(20)
              .fillColor(COLORS.secondary)
            Text(`${this.todaySchedule.fruitType} · ${this.todaySchedule.area}`)
              .fontSize(14)
              .fontColor(COLORS.textSecondary)
              .margin({ left: 8 })
          }
          .width('100%')
          
          Row() {
            Image('/common/icon_time.png')
              .width(20)
              .height(20)
              .fillColor(COLORS.accent)
            Text(`${this.todaySchedule.startTime} - ${this.todaySchedule.endTime}`)
              .fontSize(14)
              .fontColor(COLORS.textSecondary)
              .margin({ left: 8 })
            
            Text(this.todaySchedule.status)
              .fontSize(12)
              .fontColor(COLORS.accent)
              .padding({ left: 8, right: 8, top: 2, bottom: 2 })
              .backgroundColor('rgba(33,150,243,0.1)')
              .borderRadius(4)
              .margin({ left: 12 })
          }
          .width('100%')
          .justifyContent(FlexAlign.SpaceBetween)
        }
        .padding(16)
        .backgroundColor(COLORS.surface)
        .borderRadius(16)
        .shadow({ radius: 4, color: 'rgba(0,0,0,0.05)', offsetX: 0, offsetY: 2 })
      } else {
        Text('今日暂无排班')
          .fontSize(14)
          .fontColor(COLORS.textDisabled)
          .padding(24)
      }
    }
    .width('100%')
    .padding(16)
    .backgroundColor(COLORS.surface)
    .borderRadius(20)
    .shadow({ radius: 6, color: 'rgba(0,0,0,0.08)', offsetX: 0, offsetY: 4 })
  }

  // 快捷功能入口
  @Builder
  QuickActionsGrid() {
    Column({ space: 16 }) {
      Text('快捷功能')
        .fontSize(18)
        .fontWeight(FontWeight.Bold)
        .fontColor(COLORS.textPrimary)
        .width('100%')
      
      Grid() {
        GridItem() {
          this.ActionButton('查看排班', '/common/icon_schedule.png', COLORS.primary, () => {
            promptAction.showToast({ message: '排班信息在工作台页面查看' });
          })
        }
        
        GridItem() {
          this.ActionButton('考勤记录', '/common/icon_time.png', COLORS.secondary, () => {
            promptAction.showToast({ message: '查看考勤记录' });
          })
        }
        
        GridItem() {
          this.ActionButton('工资查询', '/common/icon_salary.png', COLORS.accent, async () => {
            // 先加载工资数据
            await this.loadSalaryData();
            // 切换到"我的"标签页并显示弹窗
            this.currentTabIndex = 3;
            this.showSalaryDetailDialog = true;
          })
        }
        
        GridItem() {
          this.ActionButton('设置', '/common/icon_settings.png', '#9C27B0', () => {
            router.pushUrl({ url: 'pages/SettingsPage' });
          })
        }
      }
      .columnsTemplate('1fr 1fr')
      .rowsTemplate('1fr 1fr')
      .columnsGap(16)
      .rowsGap(16)
      .width('100%')
      .height(220)
    }
    .width('100%')
    .padding(16)
    .backgroundColor(COLORS.surface)
    .borderRadius(20)
    .shadow({ radius: 6, color: 'rgba(0,0,0,0.08)', offsetX: 0, offsetY: 4 })
  }

  // 功能按钮
  @Builder
  ActionButton(label: string, icon: string, color: string, onClick: () => void | Promise<void>) {
    Column({ space: 8 }) {
      Row() {
        Image(icon)
          .width(36)
          .height(36)
          .fillColor(color)
      }
      .width(64)
      .height(64)
      .backgroundColor(`${color}20`)
      .borderRadius(16)
      .justifyContent(FlexAlign.Center)
      
      Text(label)
        .fontSize(14)
        .fontColor(COLORS.textPrimary)
        .fontWeight(FontWeight.Medium)
    }
    .width('100%')
    .height('100%')
    .justifyContent(FlexAlign.Center)
    .onClick(onClick)
  }





  // 工资预览卡片
  @Builder
  SalaryPreviewCard() {
    Column({ space: 16 }) {
      Row() {
        Text('本月工资')
          .fontSize(18)
          .fontWeight(FontWeight.Bold)
          .fontColor(COLORS.textPrimary)
        
        Text('查看详情')
          .fontSize(14)
          .fontColor(COLORS.primary)
          .onClick(() => {
            this.navigateToSalaryDetail();
          })
      }
      .width('100%')
      .justifyContent(FlexAlign.SpaceBetween)
      
      Row() {
        Column({ space: 8 }) {
          Text(`¥${this.currentMonthSalary?.totalSalary || 0}`)
            .fontSize(36)
            .fontWeight(FontWeight.Bold)
            .fontColor(COLORS.primary)
          
          Text(this.currentMonthSalary?.status || '')
            .fontSize(12)
            .fontColor(this.currentMonthSalary?.status === '已发放' ? COLORS.primary : COLORS.secondary)
            .padding({ left: 8, right: 8, top: 4, bottom: 4 })
            .backgroundColor(this.currentMonthSalary?.status === '已发放' ? 'rgba(76,175,80,0.1)' : 'rgba(255,152,0,0.1)')
            .borderRadius(4)
        }
        .layoutWeight(1)
        
        Column({ space: 12 }) {
          this.SalaryItem('基本工资', this.currentMonthSalary?.baseSalary || 0);
          this.SalaryItem('绩效奖金', this.currentMonthSalary?.performanceBonus || 0);
          this.SalaryItem('加班费', this.currentMonthSalary?.overtimePay || 0);
        }
      }
      .width('100%')
      .padding(16)
      .backgroundColor(COLORS.surface)
      .borderRadius(16)
      .shadow({ radius: 4, color: 'rgba(0,0,0,0.05)', offsetX: 0, offsetY: 2 })
    }
    .width('100%')
    .padding(16)
    .backgroundColor(COLORS.surface)
    .borderRadius(20)
    .shadow({ radius: 6, color: 'rgba(0,0,0,0.08)', offsetX: 0, offsetY: 4 })
  }

  // 工资项
  @Builder
  SalaryItem(label: string, value: number) {
    Row() {
      Text(label)
        .fontSize(14)
        .fontColor(COLORS.textSecondary)
      
      Text(`¥${value}`)
        .fontSize(14)
        .fontColor(COLORS.textPrimary)
        .fontWeight(FontWeight.Medium)
    }
    .width('100%')
    .justifyContent(FlexAlign.SpaceBetween)
  }

  // 排班页面 - 显示排班数据 - 参考司机界面
  @Builder
  SchedulePage() {
    Scroll() {
      Column({ space: 16 }) {
        // 当前班组信息卡片
        if (this.currentTeam) {
          Column({ space: 12 }) {
            Row() {
              Text('我的班组')
                .fontSize(18)
                .fontWeight(FontWeight.Bold)
                .fontColor(COLORS.textPrimary)
                .layoutWeight(1)
            }
            .width('100%')
            .padding({ left: 16, right: 16, top: 16 })

            Column({ space: 8 }) {
              Row() {
                Text('班组名称:')
                  .fontSize(14)
                  .fontColor(COLORS.textSecondary)
                  .width('30%')
                Text(this.currentTeam.teamName || '未知')
                  .fontSize(14)
                  .fontColor(COLORS.textPrimary)
                  .layoutWeight(1)
              }
              .width('100%')

              Row() {
                Text('班组长:')
                  .fontSize(14)
                  .fontColor(COLORS.textSecondary)
                  .width('30%')
                Text(this.currentTeam.teamLeaderName || '未知')
                  .fontSize(14)
                  .fontColor(COLORS.textPrimary)
                  .layoutWeight(1)
              }
              .width('100%')

              Row() {
                Text('成员人数:')
                  .fontSize(14)
                  .fontColor(COLORS.textSecondary)
                  .width('30%')
                Text(`${this.currentTeam.memberCount || 0}人`)
                  .fontSize(14)
                  .fontColor(COLORS.textPrimary)
                  .layoutWeight(1)
              }
              .width('100%')
            }
            .width('100%')
            .padding({ left: 16, right: 16, bottom: 16 })
          }
          .width('100%')
          .backgroundColor(COLORS.surface)
          .borderRadius(12)
          .margin({ left: 16, right: 16, top: 16 })
        }

        // 排班列表标题
        Row() {
          Text('我的排班')
            .fontSize(18)
            .fontWeight(FontWeight.Bold)
            .fontColor(COLORS.textPrimary)
            .layoutWeight(1)

          Text(`共${this.schedules.length}个排班`)
            .fontSize(12)
            .fontColor(COLORS.textSecondary)
        }
        .width('100%')
        .padding({ left: 16, right: 16, top: 8 })

        // 加载中状态
        if (this.scheduleLoading) {
          Column() {
            Text('加载中...')
              .fontSize(16)
              .fontColor('#999')
          }
          .width('100%')
          .padding(48)
          .alignItems(HorizontalAlign.Center)
        }

        // 排班卡片列表
        if (!this.scheduleLoading && this.schedules.length > 0) {
          Column({ space: 12 }) {
            ForEach(this.schedules, (schedule: LocalScheduleInfo) => {
              this.ScheduleCard(schedule)
            })
          }
          .width('100%')
          .padding({ left: 16, right: 16 })
        }

        // 空状态
        if (!this.scheduleLoading && this.schedules.length === 0) {
          Column() {
            Text('📅')
              .fontSize(48)
              .margin({ bottom: 12 })
            Text('暂无排班数据')
              .fontSize(16)
              .fontColor(COLORS.textSecondary)
          }
          .width('100%')
          .padding(48)
          .alignItems(HorizontalAlign.Center)
        }

        // 班组成员列表标题
        Row() {
          Text('班组成员')
            .fontSize(18)
            .fontWeight(FontWeight.Bold)
            .fontColor(COLORS.textPrimary)
            .layoutWeight(1)

          Text(`共${this.memberList.length}人`)
            .fontSize(12)
            .fontColor(COLORS.textSecondary)
        }
        .width('100%')
        .padding({ left: 16, right: 16, top: 16 })

        // 加载中状态
        if (this.memberLoading) {
          Column() {
            Text('加载中...')
              .fontSize(16)
              .fontColor('#999')
          }
          .width('100%')
          .padding(48)
          .alignItems(HorizontalAlign.Center)
        }

        // 班组成员列表
        if (!this.memberLoading && this.memberList.length > 0) {
          Column({ space: 8 }) {
            ForEach(this.memberList, (member: MemberData) => {
              this.MemberCard(member)
            })
          }
          .width('100%')
          .padding({ left: 16, right: 16 })
        }

        // 空状态
        if (!this.memberLoading && this.memberList.length === 0) {
          Column() {
            Text('👥')
              .fontSize(48)
              .margin({ bottom: 12 })
            Text('暂无班组成员数据')
              .fontSize(16)
              .fontColor(COLORS.textSecondary)
          }
          .width('100%')
          .padding(48)
          .alignItems(HorizontalAlign.Center)
        }

        // 班组报告列表标题
        Row() {
          Text('班组报告')
            .fontSize(18)
            .fontWeight(FontWeight.Bold)
            .fontColor(COLORS.textPrimary)
            .layoutWeight(1)

          Text(`共${this.reportList.length}个报告`)
            .fontSize(12)
            .fontColor(COLORS.textSecondary)
        }
        .width('100%')
        .padding({ left: 16, right: 16, top: 16 })

        // 加载中状态
        if (this.reportLoading) {
          Column() {
            Text('加载中...')
              .fontSize(16)
              .fontColor('#999')
          }
          .width('100%')
          .padding(48)
          .alignItems(HorizontalAlign.Center)
        }

        // 班组报告列表
        if (!this.reportLoading && this.reportList.length > 0) {
          Column({ space: 12 }) {
            ForEach(this.reportList, (report: TeamReportData) => {
              this.ReportCard(report)
            })
          }
          .width('100%')
          .padding({ left: 16, right: 16 })
        }

        // 空状态
        if (!this.reportLoading && this.reportList.length === 0) {
          Column() {
            Text('📊')
              .fontSize(48)
              .margin({ bottom: 12 })
            Text('暂无班组报告数据')
              .fontSize(16)
              .fontColor(COLORS.textSecondary)
          }
          .width('100%')
          .padding(48)
          .alignItems(HorizontalAlign.Center)
        }

        // 底部留白
        Blank()
          .height(80)
      }
      .width('100%')
    }
    .width('100%')
    .layoutWeight(1)
    .backgroundColor('#F5F7FA')
    .scrollBar(BarState.Off)
  }

  // 班组成员卡片
  @Builder
  MemberCard(member: MemberData) {
    Row() {
      Column({ space: 4 }) {
        Text(member.userName || member.userId || '未知')
          .fontSize(16)
          .fontWeight(FontWeight.Medium)
          .fontColor(COLORS.textPrimary)
        
        if (member.phone) {
          Text(`电话: ${member.phone}`)
            .fontSize(12)
            .fontColor(COLORS.textSecondary)
        }
      }
      .layoutWeight(1)
      .alignItems(HorizontalAlign.Start)

      Text(member.roleInTeam || '成员')
        .fontSize(12)
        .fontColor(COLORS.primary)
        .padding({ left: 8, right: 8, top: 4, bottom: 4 })
        .backgroundColor('rgba(76,175,80,0.1)')
        .borderRadius(4)
    }
    .width('100%')
    .padding(12)
    .backgroundColor(COLORS.surface)
    .borderRadius(8)
  }

  // 班组报告卡片
  @Builder
  ReportCard(report: TeamReportData) {
    Column({ space: 8 }) {
      Row() {
        Text(report.teamName || '未知班组')
          .fontSize(16)
          .fontWeight(FontWeight.Medium)
          .fontColor(COLORS.textPrimary)
          .layoutWeight(1)

        Text(report.status || '未知')
          .fontSize(12)
          .fontColor(COLORS.primary)
          .padding({ left: 8, right: 8, top: 4, bottom: 4 })
          .backgroundColor('rgba(76,175,80,0.1)')
          .borderRadius(4)
      }
      .width('100%')

      Row() {
        Text(`报告日期: ${report.reportDate || '未知'}`)
          .fontSize(14)
          .fontColor(COLORS.textSecondary)
          .layoutWeight(1)
      }
      .width('100%')

      if (report.workContent) {
        Text(`工作内容: ${report.workContent}`)
          .fontSize(14)
          .fontColor(COLORS.textSecondary)
          .width('100%')
          .maxLines(2)
          .textOverflow({ overflow: TextOverflow.Ellipsis })
      }

      Row() {
        Text(`完成重量: ${report.completedWeight || 0}kg`)
          .fontSize(14)
          .fontColor(COLORS.textSecondary)
          .layoutWeight(1)
        Text(`参与人数: ${report.memberCount || 0}人`)
          .fontSize(14)
          .fontColor(COLORS.textSecondary)
      }
      .width('100%')
    }
    .width('100%')
    .padding(16)
    .backgroundColor(COLORS.surface)
    .borderRadius(12)
    .shadow({ radius: 4, color: 'rgba(0,0,0,0.05)', offsetX: 0, offsetY: 2 })
  }
  
  // 采摘计划卡片
  @Builder
  HarvestPlanCard(plan: HarvestPlanItem) {
    Column({ space: 12 }) {
      // 标题行
      Row() {
        Text(plan.planName || plan.demandContent || '未命名计划')
          .fontSize(16)
          .fontWeight(FontWeight.Bold)
          .fontColor(COLORS.textPrimary)
          .layoutWeight(1)
          .maxLines(1)
          .textOverflow({ overflow: TextOverflow.Ellipsis })

        Text(this.getPlanStatusText(plan.status || plan.planStatus, this.isMine(plan)))
          .fontSize(12)
          .fontColor(this.getPlanStatusColor(plan.status || plan.planStatus))
          .padding({ left: 8, right: 8, top: 4, bottom: 4 })
          .backgroundColor(this.getPlanStatusBgColor(plan.status || plan.planStatus))
          .borderRadius(4)
      }
      .width('100%')

      // 果园信息
      Row() {
        Image('/common/icon_location.png')
          .width(20)
          .height(20)
          .fillColor(COLORS.primary)
        Text(`果园: ${plan.orchardName || '未知'}`)
          .fontSize(14)
          .fontColor(COLORS.textPrimary)
          .margin({ left: 8 })
          .layoutWeight(1)
      }
      .width('100%')

      // 果树品种
      Row() {
        Image('/common/icon_fruit.png')
          .width(20)
          .height(20)
          .fillColor(COLORS.secondary)
        Text(`品种: ${plan.fruitType || plan.treeVarietyName || '未知'}`)
          .fontSize(14)
          .fontColor(COLORS.textSecondary)
          .margin({ left: 8 })
          .layoutWeight(1)
      }
      .width('100%')
      
      // 计划产量
      Row() {
        Image('/common/icon_weight.png')
          .width(20)
          .height(20)
          .fillColor(COLORS.accent)
        Text(`计划产量: ${plan.plannedYield || 0} 公斤`)
          .fontSize(14)
          .fontColor(COLORS.textSecondary)
          .margin({ left: 8 })
          .layoutWeight(1)
      }
      .width('100%')
      
      // 时间信息
      Row() {
        Image('/common/icon_time.png')
          .width(20)
          .height(20)
          .fillColor(COLORS.accent)
        Text(`${plan.startTime || '--'} 至 ${plan.endTime || '--'}`)
          .fontSize(14)
          .fontColor(COLORS.textSecondary)
          .margin({ left: 8 })
          .layoutWeight(1)
      }
      .width('100%')
      
      // 操作按钮
      Row({ space: 12 }) {
        // 查看详情按钮
        Button('查看详情')
          .layoutWeight(1)
          .height(36)
          .backgroundColor(COLORS.primaryLight)
          .fontColor('#FFFFFF')
          .fontSize(14)
          .borderRadius(18)
          .onClick(() => this.openPlanDetail(plan))
        
        // 根据状态显示不同按钮
        if ((plan.status || plan.planStatus) === '0' || (plan.status || plan.planStatus) === '待执行' || (plan.status || plan.planStatus) === '已下达') {
          // 待执行状态 - 显示接收任务按钮
          Button('接收任务')
            .layoutWeight(1)
            .height(36)
            .backgroundColor(COLORS.primary)
            .fontColor('#FFFFFF')
            .fontSize(14)
            .borderRadius(18)
            .onClick(() => this.acceptHarvestPlan(plan))
        } else if ((plan.status || plan.planStatus) === '1' || (plan.status || plan.planStatus) === '执行中' || this.acceptedPlans.has(plan.planId)) {
          // 执行中状态 - 显示上报和完成按钮
          if (this.acceptedPlans.has(plan.planId)) {
            Button('上报工作量')
              .layoutWeight(1)
              .height(36)
              .backgroundColor(COLORS.secondary)
              .fontColor('#FFFFFF')
              .fontSize(14)
              .borderRadius(18)
              .onClick(() => this.openWorkReportDialog(plan))
            
            Button('完成任务')
              .layoutWeight(1)
              .height(36)
              .backgroundColor(COLORS.success)
              .fontColor('#FFFFFF')
              .fontSize(14)
              .borderRadius(18)
              .onClick(() => this.openCompleteDialog(plan))
          }
        }
      }
      .width('100%')
      .margin({ top: 8 })
    }
    .width('100%')
    .padding(16)
    .backgroundColor(COLORS.surface)
    .borderRadius(16)
    .shadow({ radius: 6, color: 'rgba(0,0,0,0.08)', offsetX: 0, offsetY: 4 })
    .onClick(() => {
      this.openPlanDetail(plan);
    })
  }
  
  // 获取计划状态文本
  getPlanStatusText(status: string | undefined, isAssignedToMe: boolean = false): string {
    if (!status) return '未知';
    switch (status) {
      case '0':
      case '待执行':
      case '已下达':
        // 如果任务已经分配给我，直接显示进行中
        return isAssignedToMe ? '进行中' : '待执行';
      case '1':
      case '执行中':
      case '进行中':
        return '进行中';
      case '2':
      case '已完成':
        return '已完成';
      default:
        return status || '未知';
    }
  }
  
  // 获取计划状态颜色
  getPlanStatusColor(status: string | undefined): string {
    if (!status) return COLORS.textSecondary;
    switch (status) {
      case '0':
      case '待执行':
      case '已下达':
        return COLORS.secondary;
      case '1':
      case '执行中':
        return COLORS.accent;
      case '2':
      case '已完成':
        return COLORS.primary;
      default:
        return COLORS.textSecondary;
    }
  }
  
  // 获取计划状态背景色
  getPlanStatusBgColor(status: string | undefined): string {
    if (!status) return 'rgba(153,153,153,0.1)';
    switch (status) {
      case '0':
      case '待执行':
      case '已下达':
        return 'rgba(255,152,0,0.1)';
      case '1':
      case '执行中':
        return 'rgba(33,150,243,0.1)';
      case '2':
      case '已完成':
        return 'rgba(76,175,80,0.1)';
      default:
        return 'rgba(153,153,153,0.1)';
    }
  }

  // 排班卡片
  @Builder
  ScheduleCard(schedule: LocalScheduleInfo) {
    Column({ space: 12 }) {
      Row() {
        Text(schedule.date)
          .fontSize(16)
          .fontWeight(FontWeight.Bold)
          .fontColor(COLORS.textPrimary)
        
        Text(schedule.status)
          .fontSize(12)
          .fontColor(schedule.status === '已完成' ? COLORS.primary : COLORS.accent)
          .padding({ left: 8, right: 8, top: 4, bottom: 4 })
          .backgroundColor(schedule.status === '已完成' ? 'rgba(76,175,80,0.1)' : 'rgba(33,150,243,0.1)')
          .borderRadius(4)
      }
      .width('100%')
      .justifyContent(FlexAlign.SpaceBetween)
      
      Row() {
        Image('/common/icon_location.png')
          .width(20)
          .height(20)
          .fillColor(COLORS.primary)
        Text(schedule.orchard)
          .fontSize(16)
          .fontColor(COLORS.textPrimary)
          .margin({ left: 8 })
          .layoutWeight(1)
      }
      .width('100%')
      
      Row() {
        Image('/common/icon_fruit.png')
          .width(20)
          .height(20)
          .fillColor(COLORS.secondary)
        Text(`${schedule.fruitType} · ${schedule.area}`)
          .fontSize(14)
          .fontColor(COLORS.textSecondary)
          .margin({ left: 8 })
          .layoutWeight(1)
      }
      .width('100%')
      
      Row() {
        Image('/common/icon_time.png')
          .width(20)
          .height(20)
          .fillColor(COLORS.accent)
        Text(`${schedule.startTime} - ${schedule.endTime}`)
          .fontSize(14)
          .fontColor(COLORS.textSecondary)
          .margin({ left: 8 })
          .layoutWeight(1)
      }
      .width('100%')
    }
    .width('100%')
    .padding(16)
    .backgroundColor(COLORS.surface)
    .borderRadius(16)
    .shadow({ radius: 6, color: 'rgba(0,0,0,0.08)', offsetX: 0, offsetY: 4 })
  }

  // 接单采摘页面 - 参考司机界面
  @Builder
  PickingTaskPage() {
    Column() {
      // 搜索与筛选 - 固定在顶部
      Column({ space: 10 }) {
        Row({ space: 8 }) {
          TextInput({ placeholder: '请输入任务ID/名称/果园', text: this.taskSearchInput })
            .layoutWeight(1)
            .height(40)
            .backgroundColor('#FFFFFF')
            .borderRadius(10)
            .onChange((value: string) => {
              this.taskSearchInput = value;
              // 当搜索框清空时，自动重新获取数据
              if (value.trim() === '') {
                this.taskSearchKeyword = '';
                this.loadHarvestPlans();
              }
            })

          Button('确认')
            .height(40)
            .padding({ left: 16, right: 16 })
            .backgroundColor(COLORS.primary)
            .fontColor('#FFFFFF')
            .fontSize(14)
            .borderRadius(10)
            .onClick(() => { 
              this.taskSearchKeyword = this.taskSearchInput.trim(); 
            })
        }
        .width('100%')

        Row({ space: 8 }) {
          Button('全部')
            .layoutWeight(1)
            .height(36)
            .backgroundColor(this.taskStatusFilter === '全部' ? COLORS.primary : '#ECEFF1')
            .fontColor(this.taskStatusFilter === '全部' ? '#FFFFFF' : COLORS.textPrimary)
            .borderRadius(18)
            .onClick(() => { this.taskStatusFilter = '全部'; })

          Button('进行中')
            .layoutWeight(1)
            .height(36)
            .backgroundColor(this.taskStatusFilter === '进行中' ? COLORS.primary : '#ECEFF1')
            .fontColor(this.taskStatusFilter === '进行中' ? '#FFFFFF' : COLORS.textPrimary)
            .borderRadius(18)
            .onClick(() => { this.taskStatusFilter = '进行中'; })

          Button('已完成')
            .layoutWeight(1)
            .height(36)
            .backgroundColor(this.taskStatusFilter === '已完成' ? COLORS.primary : '#ECEFF1')
            .fontColor(this.taskStatusFilter === '已完成' ? '#FFFFFF' : COLORS.textPrimary)
            .borderRadius(18)
            .onClick(() => { this.taskStatusFilter = '已完成'; })
        }
        .width('100%')
      }
      .width('100%')
      .padding({ left: 16, right: 16, top: 16, bottom: 12 })
      .backgroundColor(COLORS.background)

      // 任务列表
      List({ space: 12 }) {
        if (this.taskStatusFilter === '进行中') {
          ListItem() {
            Row() {
              Text('进行中任务')
                .fontSize(18)
                .fontWeight(FontWeight.Bold)
                .fontColor(COLORS.textPrimary)

              Text(`共${this.getAcceptedPlans().length}个任务`)
                .fontSize(12)
                .fontColor(COLORS.textSecondary)
                .margin({ left: 12 })
            }
            .width('100%')
            .padding({ left: 16, right: 16, top: 8 })
            .alignItems(VerticalAlign.Center)
          }

          ForEach(this.getAcceptedPlans(), (plan: HarvestPlanItem) => {
            ListItem() {
              this.AcceptedPlanCard(plan)
            }
            .padding({ left: 16, right: 16 })
          })
        }

        if (this.taskStatusFilter === '已完成') {
          ListItem() {
            Row() {
              Text('已完成任务')
                .fontSize(18)
                .fontWeight(FontWeight.Bold)
                .fontColor(COLORS.textPrimary)

              Text(`共${this.getCompletedPlans().length}个任务`)
                .fontSize(12)
                .fontColor(COLORS.textSecondary)
                .margin({ left: 12 })
            }
            .width('100%')
            .padding({ left: 16, right: 16, top: 8 })
            .alignItems(VerticalAlign.Center)
          }

          ForEach(this.getCompletedPlans(), (plan: HarvestPlanItem) => {
            ListItem() {
              this.CompletedPlanCard(plan)
            }
            .padding({ left: 16, right: 16 })
          })
        }

        if (this.taskStatusFilter === '全部') {
          ListItem() {
            Row() {
              Text('我的全部任务')
                .fontSize(18)
                .fontWeight(FontWeight.Bold)
                .fontColor(COLORS.textPrimary)
            }
            .width('100%')
            .padding({ left: 16, right: 16, top: 8 })
            .alignItems(VerticalAlign.Center)
          }

          ForEach(this.getAcceptedPlans(), (plan: HarvestPlanItem) => {
            ListItem() {
              this.AcceptedPlanCard(plan)
            }
            .padding({ left: 16, right: 16 })
          })

          ForEach(this.getCompletedPlans(), (plan: HarvestPlanItem) => {
            ListItem() {
              this.CompletedPlanCard(plan)
            }
            .padding({ left: 16, right: 16 })
          })
        }

        // 加载中状态
        if (this.planLoading) {
          ListItem() {
            Column() {
              Text('加载中...')
                .fontSize(16)
                .fontColor('#999')
            }
            .width('100%')
            .padding(48)
            .alignItems(HorizontalAlign.Center)
          }
        }

        // 错误状态
        if (this.planError) {
          ListItem() {
            Column({ space: 12 }) {
              Text(this.planError)
                .fontSize(16)
                .fontColor('#F44336')
              Button('重试')
                .width(120)
                .height(40)
                .backgroundColor('#1976D2')
                .fontColor('#FFFFFF')
                .fontSize(14)
                .borderRadius(20)
                .onClick(() => this.loadHarvestPlans())
            }
            .width('100%')
            .padding(48)
            .alignItems(HorizontalAlign.Center)
          }
        }

        // 空状态
        if (!this.planLoading && !this.planError) {
          if (this.taskStatusFilter === '进行中' && this.getAcceptedPlans().length === 0) {
            ListItem() {
              Column() {
                Text('暂无进行中任务')
                  .fontSize(16)
                  .fontColor(COLORS.textSecondary)
              }
              .width('100%')
              .padding(48)
              .alignItems(HorizontalAlign.Center)
            }
          }

          if (this.taskStatusFilter === '已完成' && this.getCompletedPlans().length === 0) {
            ListItem() {
              Column() {
                Text('暂无已完成任务')
                  .fontSize(16)
                  .fontColor(COLORS.textSecondary)
              }
              .width('100%')
              .padding(48)
              .alignItems(HorizontalAlign.Center)
            }
          }

          if (this.taskStatusFilter === '全部' && this.getAcceptedPlans().length === 0 && this.getCompletedPlans().length === 0) {
            ListItem() {
              Column() {
                Text('暂无任务')
                  .fontSize(16)
                  .fontColor(COLORS.textSecondary)
              }
              .width('100%')
              .padding(48)
              .alignItems(HorizontalAlign.Center)
            }
          }
        }

        // 底部留白
        ListItem() {
          Column() {
            Blank()
              .height(80)
          }
          .width('100%')
        }
      }
      .width('100%')
      .layoutWeight(1)
      .backgroundColor('#F5F7FA')
    }
    .width('100%')
    .height('100%')
  }

  // 接收任务页面
  @Builder
  ReceiveTaskPage() {
    Column() {
      // 搜索与筛选 - 固定在顶部
      Column({ space: 10 }) {
        Row({ space: 8 }) {
          TextInput({ placeholder: '请输入任务ID/名称/果园', text: this.taskSearchInput })
            .layoutWeight(1)
            .height(40)
            .backgroundColor('#FFFFFF')
            .borderRadius(10)
            .onChange((value: string) => {
              this.taskSearchInput = value;
              // 当搜索框清空时，自动重新获取数据
              if (value.trim() === '') {
                this.taskSearchKeyword = '';
                this.loadHarvestPlans();
              }
            })

          Button('确认')
            .height(40)
            .padding({ left: 16, right: 16 })
            .backgroundColor(COLORS.primary)
            .fontColor('#FFFFFF')
            .fontSize(14)
            .borderRadius(10)
            .onClick(() => { 
              this.taskSearchKeyword = this.taskSearchInput.trim(); 
            })
        }
        .width('100%')
      }
      .width('100%')
      .padding({ left: 16, right: 16, top: 16, bottom: 12 })
      .backgroundColor(COLORS.background)

      // 任务列表
      List({ space: 12 }) {
        ListItem() {
          Row() {
            Text('可接收任务')
              .fontSize(18)
              .fontWeight(FontWeight.Bold)
              .fontColor(COLORS.textPrimary)

            Text(`共${this.getAvailablePlans().length}个任务`)
              .fontSize(12)
              .fontColor(COLORS.textSecondary)
              .margin({ left: 12 })
          }
          .width('100%')
          .padding({ left: 16, right: 16, top: 8 })
          .alignItems(VerticalAlign.Center)
        }

        ForEach(this.getAvailablePlans(), (plan: HarvestPlanItem) => {
          ListItem() {
            this.ReceiveTaskCard(plan)
          }
          .padding({ left: 16, right: 16 })
        })

        // 加载中状态
        if (this.planLoading) {
          ListItem() {
            Column() {
              Text('加载中...')
                .fontSize(16)
                .fontColor('#999')
            }
            .width('100%')
            .padding(48)
            .alignItems(HorizontalAlign.Center)
          }
        }

        // 错误状态
        if (this.planError) {
          ListItem() {
            Column({ space: 12 }) {
              Text(this.planError)
                .fontSize(16)
                .fontColor('#F44336')
              Button('重试')
                .width(120)
                .height(40)
                .backgroundColor('#1976D2')
                .fontColor('#FFFFFF')
                .fontSize(14)
                .borderRadius(20)
                .onClick(() => this.loadHarvestPlans())
            }
            .width('100%')
            .padding(48)
            .alignItems(HorizontalAlign.Center)
          }
        }

        // 空状态
        if (!this.planLoading && !this.planError && this.getAvailablePlans().length === 0) {
          ListItem() {
            Column() {
              Text('暂无可接收任务')
                .fontSize(16)
                .fontColor(COLORS.textSecondary)
            }
            .width('100%')
            .padding(48)
            .alignItems(HorizontalAlign.Center)
          }
        }

        // 底部留白
        ListItem() {
          Column() {
            Blank()
              .height(80)
          }
          .width('100%')
        }
      }
      .width('100%')
      .layoutWeight(1)
      .backgroundColor('#F5F7FA')
    }
    .width('100%')
    .height('100%')
  }

  // 接收任务卡片
  @Builder
  ReceiveTaskCard(plan: HarvestPlanItem) {
    Column({ space: 12 }) {
      // 头部：任务名称和状态
      Row() {
        Text(plan.planName || plan.demandContent || '未命名任务')
          .fontSize(16)
          .fontWeight(FontWeight.Medium)
          .fontColor('#333')
          .layoutWeight(1)
          .maxLines(1)
          .textOverflow({ overflow: TextOverflow.Ellipsis })

        Text('可接收')
          .fontSize(12)
          .fontColor('#4CAF50')
          .padding({ left: 8, right: 8, top: 4, bottom: 4 })
          .backgroundColor('rgba(76,175,80,0.1)')
          .borderRadius(4)
      }
      .width('100%')

      // 任务信息
      Column({ space: 8 }) {
        Row() {
          Text(`果园: ${plan.orchardName || '未知'}`)
            .fontSize(14)
            .fontColor('#666')
            .layoutWeight(1)
        }
        .width('100%')

        Row() {
          Text(`品种: ${plan.fruitType || plan.treeVarietyName || '未知'}`)
            .fontSize(14)
            .fontColor('#666')
            .layoutWeight(1)
        }
        .width('100%')

        Row() {
          Text(`目标产量: ${plan.targetQuantity || plan.plannedYield || 0}kg`)
            .fontSize(14)
            .fontColor('#666')
            .layoutWeight(1)
        }
        .width('100%')

        Row() {
          Text(`截止时间: ${plan.planDate || plan.deadline || '未知'}`)
            .fontSize(14)
            .fontColor('#666')
            .layoutWeight(1)
        }
        .width('100%')
      }
      .width('100%')

      // 操作按钮
      Button('接收任务')
        .width('100%')
        .height(40)
        .backgroundColor(COLORS.primary)
        .fontColor('#FFFFFF')
        .fontSize(16)
        .fontWeight(FontWeight.Medium)
        .borderRadius(8)
        .onClick(() => {
          this.acceptHarvestPlan(plan);
        })
    }
    .width('100%')
    .padding(16)
    .backgroundColor('#FFFFFF')
    .borderRadius(12)
    .margin({ left: 16, right: 16, top: 8 })
    .onClick(() => {
      this.openPlanDetail(plan);
    })
  }

  private matchesSearch(plan: HarvestPlanItem): boolean {
    const keyword = this.taskSearchKeyword.trim().toLowerCase();
    if (!keyword) return true;
    const planName = (plan.planName || plan.demandContent || '').toLowerCase();
    const orchard = (plan.orchardName || '').toLowerCase();
    const fruit = (plan.fruitType || plan.treeVarietyName || '').toLowerCase();
    const planId = (plan.planId || '').toLowerCase();
    return planName.includes(keyword) || orchard.includes(keyword) || fruit.includes(keyword) || planId.includes(keyword);
  }

  private isMine(plan: HarvestPlanItem): boolean {
    const identityCandidates = this.getCurrentIdentityCandidates();
    const operator = (plan.operatorId || '').toString();
    return identityCandidates.includes(operator);
  }

  // 获取已接任务列表
  getAcceptedPlans(): HarvestPlanItem[] {
    return this.harvestPlans.filter((plan: HarvestPlanItem) => {
      const statusText = this.getPlanStatusText(plan.status || plan.planStatus);
      return this.matchesSearch(plan) && this.isMine(plan) && (statusText === '进行中' || statusText === '待执行');
    });
  }

  // 获取可接任务列表（按operator_id绑定，默认不展示非本人任务）
  getAvailablePlans(): HarvestPlanItem[] {
    return this.harvestPlans.filter((plan: HarvestPlanItem) => {
      const statusText = this.getPlanStatusText(plan.status || plan.planStatus);
      return this.matchesSearch(plan) && (plan.operatorId === null || plan.operatorId === '' || plan.operatorId === undefined);
    });
  }

  // 获取已完成任务列表
  getCompletedPlans(): HarvestPlanItem[] {
    return this.harvestPlans.filter((plan: HarvestPlanItem) => {
      const statusText = this.getPlanStatusText(plan.status || plan.planStatus);
      return this.matchesSearch(plan) && this.isMine(plan) && statusText === '已完成';
    });
  }

  hasInProgressPlans(): boolean {
    return this.getAcceptedPlans().some((plan: HarvestPlanItem) => {
      const statusText = this.getPlanStatusText(plan.status || plan.planStatus);
      return statusText === '进行中';
    });
  }

  // 统一统计口径：按任务状态实时统计
  getCompletedPlanCount(): number {
    return this.harvestPlans.filter((plan: HarvestPlanItem) => {
      const statusText = this.getPlanStatusText(plan.status || plan.planStatus);
      return statusText === '已完成';
    }).length;
  }

  getInProgressPlanCount(): number {
    return this.harvestPlans.filter((plan: HarvestPlanItem) => {
      const statusText = this.getPlanStatusText(plan.status || plan.planStatus);
      return statusText === '进行中';
    }).length;
  }

  getHarvestedWeightKg(): number {
    return this.harvestPlans.reduce((sum: number, plan: HarvestPlanItem) => {
      const completed = Number(plan.completedQuantity || 0);
      return sum + (isNaN(completed) ? 0 : completed);
    }, 0);
  }



  // 格式化重量显示，自动适配单位
  formatWeight(weight: number): WeightFormat {
    if (weight >= 1000) {
      // 大于等于1000kg时显示为吨
      return { value: (weight / 1000).toFixed(1), unit: 't' };
    } else if (weight >= 100) {
      // 大于等于100kg时显示整数
      return { value: Math.round(weight).toString(), unit: 'kg' };
    } else if (weight >= 10) {
      // 大于等于10kg时显示一位小数
      return { value: weight.toFixed(1), unit: 'kg' };
    } else {
      // 小于10kg时显示两位小数
      return { value: weight.toFixed(2), unit: 'kg' };
    }
  }

  // 根据重量值动态调整字体大小
  getWeightFontSize(weight: number): number {
    const formatted = this.formatWeight(weight);
    const valueLength = formatted.value.length;
    if (valueLength > 4) {
      return 24; // 大数字使用较小字体
    } else if (valueLength > 2) {
      return 30; // 中等数字使用中等字体
    } else {
      return 36; // 小数字使用较大字体
    }
  }

  // 获取格式化后的重量信息
  getFormattedWeight(): FormattedWeightInfo {
    const weight = this.getHarvestedWeightKg();
    const formatted = this.formatWeight(weight);
    const fontSize = this.getWeightFontSize(weight);
    return { value: formatted.value, unit: formatted.unit, fontSize: fontSize };
  }

  // 重量显示卡片
  @Builder
  WeightDisplayCard() {
    Column({ space: 6 }) {
      Text('已采摘')
        .fontSize(14)
        .fontColor('#5B6B7A')
      this.WeightValueDisplay()
    }
    .layoutWeight(1)
    .height(112)
    .padding({ left: 12, right: 12, top: 12, bottom: 12 })
    .backgroundColor('#E3F2FD')
    .borderRadius(14)
    .justifyContent(FlexAlign.Center)
    .alignItems(HorizontalAlign.Center)
  }

  // 重量值显示
  @Builder
  WeightValueDisplay() {
    Row({ space: 2 }) {
      Text(this.formatWeight(this.getHarvestedWeightKg()).value)
        .fontSize(this.getWeightFontSize(this.getHarvestedWeightKg()))
        .fontWeight(FontWeight.Bold)
        .fontColor('#1976D2')
        .maxLines(1)
      Text(this.formatWeight(this.getHarvestedWeightKg()).unit)
        .fontSize(16)
        .fontWeight(FontWeight.Medium)
        .fontColor('#1976D2')
        .margin({ top: this.getWeightFontSize(this.getHarvestedWeightKg()) > 30 ? 4 : 8 })
    }
    .justifyContent(FlexAlign.Center)
    .alignItems(VerticalAlign.Bottom)
  }
  
  // 已接任务卡片
  @Builder
  AcceptedPlanCard(plan: HarvestPlanItem) {
    Column({ space: 12 }) {
      Row() {
        Text(plan.planName || plan.demandContent || '未命名计划')
          .fontSize(16)
          .fontWeight(FontWeight.Bold)
          .fontColor(COLORS.textPrimary)
          .layoutWeight(1)
          .maxLines(1)
          .textOverflow({ overflow: TextOverflow.Ellipsis })

        Text('进行中')
          .fontSize(12)
          .fontColor(COLORS.accent)
          .padding({ left: 8, right: 8, top: 4, bottom: 4 })
          .backgroundColor('rgba(33,150,243,0.1)')
          .borderRadius(4)
      }
      .width('100%')

      Row() {
        Image('/common/icon_location.png')
          .width(20)
          .height(20)
          .fillColor(COLORS.primary)
        Text(`果园: ${plan.orchardName || '未知'}`)
          .fontSize(14)
          .fontColor(COLORS.textPrimary)
          .margin({ left: 8 })
          .layoutWeight(1)
      }
      .width('100%')

      Row() {
        Image('/common/icon_fruit.png')
          .width(20)
          .height(20)
          .fillColor(COLORS.secondary)
        Text(`品种: ${plan.fruitType || plan.treeVarietyName || '未知'}`)
          .fontSize(14)
          .fontColor(COLORS.textSecondary)
          .margin({ left: 8 })
          .layoutWeight(1)
      }
      .width('100%')

      // 任务时间信息
      Row() {
        Image('/common/icon_time.png')
          .width(20)
          .height(20)
          .fillColor(COLORS.accent)
        Text(`时间: ${plan.planDate || plan.startTime || '未知'}`)
          .fontSize(14)
          .fontColor(COLORS.textSecondary)
          .margin({ left: 8 })
          .layoutWeight(1)
      }
      .width('100%')

      // 产量信息
      Row() {
        Image('/common/icon_weight.png')
          .width(20)
          .height(20)
          .fillColor(COLORS.success)
        Text(`产量: ${plan.completedQuantity || 0}/${plan.targetQuantity || 0} KG`)
          .fontSize(14)
          .fontColor(COLORS.textSecondary)
          .margin({ left: 8 })
          .layoutWeight(1)
      }
      .width('100%')

      // 完成进度条
      Column({ space: 8 }) {
        Row() {
          Text('完成进度')
            .fontSize(14)
            .fontColor(COLORS.textSecondary)
            .layoutWeight(1)
          Text(`${this.calculateHarvestProgress(plan)}%`)
            .fontSize(14)
            .fontColor(COLORS.primary)
            .fontWeight(FontWeight.Medium)
        }
        .width('100%')

        Stack() {
          Row()
            .width('100%')
            .height(8)
            .backgroundColor(COLORS.divider)
            .borderRadius(4)

          Row()
            .width(`${this.calculateHarvestProgress(plan)}%`)
            .height(8)
            .backgroundColor(COLORS.primary)
            .borderRadius(4)
        }
        .width('100%')
      }
      .width('100%')

      // 操作按钮
      Row({ space: 12 }) {
        Button('上报工作量')
          .layoutWeight(1)
          .height(36)
          .backgroundColor(COLORS.secondary)
          .fontColor('#FFFFFF')
          .fontSize(14)
          .borderRadius(18)
          .onClick(() => this.openWorkReportDialog(plan))
        
        Button('扫码交接')
          .layoutWeight(1)
          .height(36)
          .backgroundColor(COLORS.accent)
          .fontColor('#FFFFFF')
          .fontSize(14)
          .borderRadius(18)
          .onClick(() => this.openHandoverDialog(plan))
        
        Button('完成')
          .layoutWeight(1)
          .height(36)
          .backgroundColor(COLORS.success)
          .fontColor('#FFFFFF')
          .fontSize(14)
          .borderRadius(18)
          .onClick(() => this.openCompleteDialog(plan))
      }
      .width('100%')
      .margin({ top: 8 })
    }
    .width('100%')
    .padding(16)
    .backgroundColor(COLORS.surface)
    .borderRadius(16)
    .shadow({ radius: 6, color: 'rgba(0,0,0,0.08)', offsetX: 0, offsetY: 4 })
    .border({ width: 2, color: COLORS.accent, radius: 16 })
    .onClick(() => {
      this.openPlanDetail(plan);
    })
  }
  
  // 可接任务卡片
  @Builder
  AvailablePlanCard(plan: HarvestPlanItem) {
    Column({ space: 12 }) {
      Row() {
        Text(plan.planName || plan.demandContent || '未命名计划')
          .fontSize(16)
          .fontWeight(FontWeight.Bold)
          .fontColor(COLORS.textPrimary)
          .layoutWeight(1)
          .maxLines(1)
          .textOverflow({ overflow: TextOverflow.Ellipsis })

        Text('待执行')
          .fontSize(12)
          .fontColor(COLORS.secondary)
          .padding({ left: 8, right: 8, top: 4, bottom: 4 })
          .backgroundColor('rgba(255,152,0,0.1)')
          .borderRadius(4)
      }
      .width('100%')

      Row() {
        Image('/common/icon_location.png')
          .width(20)
          .height(20)
          .fillColor(COLORS.primary)
        Text(`果园: ${plan.orchardName || '未知'}`)
          .fontSize(14)
          .fontColor(COLORS.textPrimary)
          .margin({ left: 8 })
          .layoutWeight(1)
      }
      .width('100%')

      Row() {
        Image('/common/icon_fruit.png')
          .width(20)
          .height(20)
          .fillColor(COLORS.secondary)
        Text(`品种: ${plan.fruitType || plan.treeVarietyName || '未知'}`)
          .fontSize(14)
          .fontColor(COLORS.textSecondary)
          .margin({ left: 8 })
          .layoutWeight(1)
      }
      .width('100%')
      
      Row() {
        Image('/common/icon_weight.png')
          .width(20)
          .height(20)
          .fillColor(COLORS.accent)
        Text(`计划产量: ${plan.plannedYield || 0} 公斤`)
          .fontSize(14)
          .fontColor(COLORS.textSecondary)
          .margin({ left: 8 })
          .layoutWeight(1)
      }
      .width('100%')
      
      Button('接收任务')
        .width('100%')
        .height(40)
        .backgroundColor(COLORS.primary)
        .fontColor('#FFFFFF')
        .fontSize(16)
        .fontWeight(FontWeight.Medium)
        .borderRadius(20)
        .margin({ top: 8 })
        .onClick(() => this.acceptHarvestPlan(plan))
    }
    .width('100%')
    .padding(16)
    .backgroundColor(COLORS.surface)
    .borderRadius(16)
    .shadow({ radius: 6, color: 'rgba(0,0,0,0.08)', offsetX: 0, offsetY: 4 })
    .onClick(() => {
      this.openPlanDetail(plan);
    })
  }

  // 已完成任务卡片
  @Builder
  CompletedPlanCard(plan: HarvestPlanItem) {
    Column({ space: 12 }) {
      Row() {
        Text(plan.planName || plan.demandContent || '未命名计划')
          .fontSize(16)
          .fontWeight(FontWeight.Bold)
          .fontColor(COLORS.textPrimary)
          .layoutWeight(1)
          .maxLines(1)
          .textOverflow({ overflow: TextOverflow.Ellipsis })

        Text('已完成')
          .fontSize(12)
          .fontColor(COLORS.success)
          .padding({ left: 8, right: 8, top: 4, bottom: 4 })
          .backgroundColor('rgba(76,175,80,0.1)')
          .borderRadius(4)
      }
      .width('100%')

      Row() {
        Image('/common/icon_location.png')
          .width(20)
          .height(20)
          .fillColor(COLORS.primary)
        Text(`果园: ${plan.orchardName || '未知'}`)
          .fontSize(14)
          .fontColor(COLORS.textPrimary)
          .margin({ left: 8 })
          .layoutWeight(1)
      }
      .width('100%')

      Row() {
        Image('/common/icon_fruit.png')
          .width(20)
          .height(20)
          .fillColor(COLORS.secondary)
        Text(`品种: ${plan.fruitType || plan.treeVarietyName || '未知'}`)
          .fontSize(14)
          .fontColor(COLORS.textSecondary)
          .margin({ left: 8 })
          .layoutWeight(1)
      }
      .width('100%')

      Row() {
        Image('/common/icon_weight.png')
          .width(20)
          .height(20)
          .fillColor(COLORS.accent)
        Text(`完成产量: ${plan.completedQuantity || 0} 公斤`)
          .fontSize(14)
          .fontColor(COLORS.textSecondary)
          .margin({ left: 8 })
          .layoutWeight(1)
      }
      .width('100%')

      Row() {
        Image('/common/icon_calendar.png')
          .width(20)
          .height(20)
          .fillColor(COLORS.textSecondary)
        Text(`完成时间: ${plan.deadline || plan.planDate || '未知'}`)
          .fontSize(14)
          .fontColor(COLORS.textSecondary)
          .margin({ left: 8 })
          .layoutWeight(1)
      }
      .width('100%')
    }
    .width('100%')
    .padding(16)
    .backgroundColor(COLORS.surface)
    .borderRadius(16)
    .shadow({ radius: 6, color: 'rgba(0,0,0,0.08)', offsetX: 0, offsetY: 4 })
    .border({ width: 2, color: COLORS.success, radius: 16 })
    .onClick(() => {
      this.openPlanDetail(plan);
    })
  }

  // 我的页面 - 参考司机界面设计
  @Builder
  ProfilePage() {
    Scroll() {
      Column({ space: 16 }) {
        // 用户信息卡片 - 使用纯色背景
        Column() {
          Text(this.userName)
            .fontSize(26)
            .fontWeight(FontWeight.Bold)
            .fontColor('#FFFFFF')
            .margin({ bottom: 8 })

          Text('采摘工')
            .fontSize(14)
            .fontColor('rgba(255,255,255,0.9)')
            .padding({ left: 12, right: 12, top: 4, bottom: 4 })
            .backgroundColor('rgba(255,255,255,0.2)')
            .borderRadius(12)
        }
        .width('100%')
        .padding(40)
        .backgroundColor('#4CAF50')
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
              Text('已完成')
                .fontSize(14)
                .fontColor('#5E6B5F')
              Text(this.getCompletedPlanCount().toString())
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
              Text('进行中')
                .fontSize(14)
                .fontColor('#6B6552')
              Text(this.getInProgressPlanCount().toString())
                .fontSize(24)
                .fontWeight(FontWeight.Bold)
                .fontColor('#FFB300')
            }
            .layoutWeight(1)
            .height(112)
            .padding({ left: 12, right: 12, top: 12, bottom: 12 })
            .backgroundColor('#FFF8E1')
            .borderRadius(14)
            .justifyContent(FlexAlign.Center)
            .alignItems(HorizontalAlign.Center)

            this.WeightDisplayCard()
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
              Text(`${this.currentMonthSalary?.totalSalary ? '¥' + this.currentMonthSalary.totalSalary.toFixed(2) : '¥0.00'}`)
                .fontSize(24)
                .fontWeight(FontWeight.Bold)
                .fontColor('#FF6B6B')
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
              Text(`${this.calculateTotalSalary() || '¥0.00'}`)
                .fontSize(24)
                .fontWeight(FontWeight.Bold)
                .fontColor('#4CAF50')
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
            .backgroundColor('#4CAF50')
            .fontColor('#FFFFFF')
            .fontSize(16)
            .fontWeight(FontWeight.Medium)
            .borderRadius(20)
            .margin({ top: 16 })
            .onClick(async () => {
              // 先加载工资数据
              await this.loadSalaryData();
              // 然后显示弹窗
              this.showSalaryDetailDialog = true;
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

  // 功能项
  @Builder
  FunctionItem(name: string, icon: string, onClick?: () => void) {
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
      if (onClick) {
        onClick();
      } else {
        promptAction.showToast({ message: `${name}功能开发中` });
      }
    })
  }



  // 考勤记录功能项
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

  // 跳转到考勤记录页面
  navigateToAttendanceRecord(): void {
    router.pushUrl({
      url: 'pages/AttendanceRecord'
    });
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

  // 退出登录功能项
  @Builder
  LogoutFunctionItem(name: string, icon: string) {
    Row() {
      Text(icon)
        .fontSize(20)
        .margin({ right: 12 })

      Text(name)
        .fontSize(16)
        .fontColor('#FF5252')
        .layoutWeight(1)

      Text('›')
        .fontSize(20)
        .fontColor('#CCCCCC')
    }
    .width('100%')
    .padding({ left: 16, right: 16, top: 16, bottom: 16 })
    .backgroundColor('#FFFFFF')
    .onClick(() => {
      this.showLogoutDialog = true;
    })
  }

  // 考勤记录卡片
  @Builder
  AttendanceHistoryCard() {
    Column({ space: 16 }) {
      Text('考勤记录')
        .fontSize(18)
        .fontWeight(FontWeight.Bold)
        .fontColor(COLORS.textPrimary)
        .width('100%')
      
      ForEach(this.attendanceRecords.slice(0, 3), (record: AttendanceRecord) => {
        Row() {
          Column({ space: 4 }) {
            Text(record.date)
              .fontSize(14)
              .fontColor(COLORS.textPrimary)
            
            Text(`${record.checkInTime} - ${record.checkOutTime}`)
              .fontSize(12)
              .fontColor(COLORS.textSecondary)
          }
          .alignItems(HorizontalAlign.Start)
          .layoutWeight(1)
          
          Text(record.status)
            .fontSize(12)
            .fontColor(
              record.status === '正常' ? COLORS.primary :
              record.status === '迟到' ? COLORS.secondary : COLORS.error
            )
            .padding({ left: 8, right: 8, top: 4, bottom: 4 })
            .backgroundColor(
              record.status === '正常' ? 'rgba(76,175,80,0.1)' :
              record.status === '迟到' ? 'rgba(255,152,0,0.1)' : 'rgba(244,67,54,0.1)'
            )
            .borderRadius(4)
        }
        .width('100%')
        .padding(16)
        .backgroundColor(COLORS.surface)
        .borderRadius(12)
        .shadow({ radius: 4, color: 'rgba(0,0,0,0.05)', offsetX: 0, offsetY: 2 })
      })
      
      if (this.attendanceRecords.length > 3) {
        Text('查看更多')
          .fontSize(14)
          .fontColor(COLORS.primary)
          .padding(8)
          .onClick(() => {
            promptAction.showToast({ message: '查看全部考勤记录' });
          })
      }
    }
    .width('100%')
    .padding(16)
    .backgroundColor(COLORS.surface)
    .borderRadius(20)
    .shadow({ radius: 6, color: 'rgba(0,0,0,0.08)', offsetX: 0, offsetY: 4 })
  }

  // 工资查询卡片
  @Builder
  SalaryQueryCard() {
    Column({ space: 16 }) {
      Text('工资查询')
        .fontSize(18)
        .fontWeight(FontWeight.Bold)
        .fontColor(COLORS.textPrimary)
        .width('100%')
      
      // 本月工资
      if (this.currentMonthSalary) {
        Column({ space: 12 }) {
          Row() {
            Text(this.currentMonthSalary.month)
              .fontSize(16)
              .fontWeight(FontWeight.Medium)
              .fontColor(COLORS.textPrimary)
              .layoutWeight(1)
            
            Text(this.currentMonthSalary.status)
              .fontSize(12)
              .fontColor(this.currentMonthSalary.status === '已发放' ? COLORS.primary : COLORS.secondary)
              .padding({ left: 8, right: 8, top: 4, bottom: 4 })
              .backgroundColor(this.currentMonthSalary.status === '已发放' ? 'rgba(76,175,80,0.1)' : 'rgba(255,152,0,0.1)')
              .borderRadius(4)
          }
          .width('100%')
          
          Text(`¥${this.currentMonthSalary.totalSalary}`)
            .fontSize(32)
            .fontWeight(FontWeight.Bold)
            .fontColor(COLORS.primary)
            .width('100%')
          
          Button('查看详情')
            .width('100%')
            .height(40)
            .backgroundColor(COLORS.primaryLight)
            .fontColor('#FFFFFF')
            .fontSize(14)
            .fontWeight(FontWeight.Medium)
            .borderRadius(12)
            .onClick(() => {
              if (this.currentMonthSalary) {
                this.viewSalaryDetail(this.currentMonthSalary);
              }
            })
        }
        .padding(16)
        .backgroundColor(COLORS.surface)
        .borderRadius(16)
        .shadow({ radius: 4, color: 'rgba(0,0,0,0.05)', offsetX: 0, offsetY: 2 })
      }
      
      // 历史工资
      Text('历史工资')
        .fontSize(16)
        .fontWeight(FontWeight.Medium)
        .fontColor(COLORS.textPrimary)
        .width('100%')
        .margin({ top: 8 })
      
      ForEach(this.salaryHistory.slice(0, 3), (salary: SalaryRecord) => {
        Row() {
          Text(salary.month)
            .fontSize(14)
            .fontColor(COLORS.textPrimary)
            .layoutWeight(1)
          
          Text(`¥${salary.totalSalary}`)
            .fontSize(14)
            .fontColor(COLORS.primary)
            .fontWeight(FontWeight.Medium)
          
          Text(salary.status)
            .fontSize(12)
            .fontColor(COLORS.primary)
            .margin({ left: 8 })
        }
        .width('100%')
        .padding(16)
        .backgroundColor(COLORS.surface)
        .borderRadius(12)
        .shadow({ radius: 4, color: 'rgba(0,0,0,0.05)', offsetX: 0, offsetY: 2 })
        .onClick(() => this.viewSalaryDetail(salary))
      })
    }
    .width('100%')
    .padding(16)
    .backgroundColor(COLORS.surface)
    .borderRadius(20)
    .shadow({ radius: 6, color: 'rgba(0,0,0,0.08)', offsetX: 0, offsetY: 4 })
  }




  // 工资详情弹窗
  @Builder
  SalaryDetailDialog() {
    // 使用Stack组件确保弹窗覆盖整个屏幕
    Stack() {
      // 背景遮罩
      Column()
        .width('100%')
        .height('100%')
        .backgroundColor('rgba(0, 0, 0, 0.5)')
        .onClick(() => {
          // 点击背景关闭弹窗
          this.showSalaryDetailDialog = false;
        })

      // 弹窗内容 - 使用Column居中显示
      Column() {
        Column() {
          Text('工资详情')
            .fontSize(18)
            .fontWeight(FontWeight.Bold)
            .fontColor(COLORS.textPrimary)
            .margin({ bottom: 20 })
          
          // 工资统计信息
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

  // 工资明细项
  @Builder
  SalaryDetailItem(label: string, value: number) {
    Row() {
      Text(label)
        .fontSize(14)
        .fontColor(COLORS.textSecondary)
      
      Text(value >= 0 ? `+¥${value}` : `-¥${Math.abs(value)}`)
        .fontSize(14)
        .fontColor(value >= 0 ? COLORS.textPrimary : COLORS.error)
        .fontWeight(FontWeight.Medium)
    }
    .width('100%')
    .justifyContent(FlexAlign.SpaceBetween)
  }

  // 计划详情弹窗
  @Builder
  PlanDetailDialog() {
    Column() {
      Column() {
        // 弹窗标题
        Text('计划详情')
          .fontSize(20)
          .fontWeight(FontWeight.Bold)
          .fontColor(COLORS.textPrimary)
          .margin({ bottom: 20 })
        
        if (this.selectedPlan) {
          // 计划名称
          Text(this.selectedPlan.planName || '未命名计划')
            .fontSize(18)
            .fontWeight(FontWeight.Medium)
            .fontColor(COLORS.textPrimary)
            .width('100%')
            .margin({ bottom: 20 })
          
          // 详情信息
          Column() {
            this.PlanDetailRow('果园', this.selectedPlan.orchardName || '未知', '/common/icon_location.png', COLORS.primary)
            this.PlanDetailRow('果树品种', this.selectedPlan.treeVarietyName || '未知', '/common/icon_fruit.png', COLORS.secondary)
            this.PlanDetailRow('计划产量', `${this.selectedPlan.plannedYield || 0} 公斤`, '/common/icon_weight.png', COLORS.accent)
            this.PlanDetailRow('开始时间', this.selectedPlan.startTime || '--', '/common/icon_time.png', COLORS.accent)
            this.PlanDetailRow('结束时间', this.selectedPlan.endTime || '--', '/common/icon_time.png', COLORS.accent)
            this.PlanDetailRow('状态', this.getPlanStatusText(this.selectedPlan.status || this.selectedPlan.planStatus, this.isMine(this.selectedPlan)), '/common/icon_status.png', this.getPlanStatusColor(this.selectedPlan.status || this.selectedPlan.planStatus))
            
            if (this.selectedPlan.remark) {
              this.PlanDetailRow('备注', this.selectedPlan.remark, '/common/icon_note.png', COLORS.textSecondary)
            }
          }
          .width('100%')
          .padding(16)
          .backgroundColor(COLORS.divider)
          .borderRadius(16)
          .margin({ bottom: 20 })
          
          // 操作按钮
          Row({ space: 16 }) {
            Button('关闭')
              .layoutWeight(1)
              .height(48)
              .backgroundColor(COLORS.divider)
              .fontColor(COLORS.textPrimary)
              .fontSize(16)
              .fontWeight(FontWeight.Medium)
              .borderRadius(12)
              .onClick(() => {
                this.showPlanDetailDialog = false;
              })
            
            // 根据状态显示不同按钮
            if ((this.selectedPlan.status || this.selectedPlan.planStatus) === '0' || (this.selectedPlan.status || this.selectedPlan.planStatus) === '待执行' || (this.selectedPlan.status || this.selectedPlan.planStatus) === '已下达') {
              Button('接收任务')
                .layoutWeight(1)
                .height(48)
                .backgroundColor(COLORS.primary)
                .fontColor('#FFFFFF')
                .fontSize(16)
                .fontWeight(FontWeight.Medium)
                .borderRadius(12)
                .onClick(() => {
                  this.showPlanDetailDialog = false;
                  this.acceptHarvestPlan(this.selectedPlan!);
                })
            } else if ((this.selectedPlan.status || this.selectedPlan.planStatus) === '1' || (this.selectedPlan.status || this.selectedPlan.planStatus) === '执行中' || (this.selectedPlan.status || this.selectedPlan.planStatus) === '进行中' || this.acceptedPlans.has(this.selectedPlan.planId)) {
              Button('上报工作量')
                .layoutWeight(1)
                .height(48)
                .backgroundColor(COLORS.secondary)
                .fontColor('#FFFFFF')
                .fontSize(16)
                .fontWeight(FontWeight.Medium)
                .borderRadius(12)
                .onClick(() => {
                  this.showPlanDetailDialog = false;
                  this.openWorkReportDialog(this.selectedPlan!);
                })
            }
          }
          .width('100%')
        }
      }
      .width('85%')
      .backgroundColor(COLORS.surface)
      .borderRadius(12)
      .padding(16)
    }
    .width('100%')
    .height('100%')
    .justifyContent(FlexAlign.Center)
    .alignItems(HorizontalAlign.Center)
  }
  
  // 计划详情行
  @Builder
  PlanDetailRow(label: string, value: string, icon: string, color: string) {
    Row() {
      Image(icon)
        .width(20)
        .height(20)
        .fillColor(color)
      
      Text(label)
        .fontSize(14)
        .fontColor(COLORS.textSecondary)
        .margin({ left: 8 })
        .width(80)
      
      Text(value)
        .fontSize(14)
        .fontColor(COLORS.textPrimary)
        .fontWeight(FontWeight.Medium)
        .layoutWeight(1)
    }
    .width('100%')
  }
  
  // 工作量上报弹窗
  @Builder
  WorkReportDialog() {
    Column() {
      Column() {
        // 弹窗标题
        Text('上报工作量')
          .fontSize(18)
          .fontWeight(FontWeight.Bold)
          .fontColor(COLORS.textPrimary)
          .margin({ bottom: 16 })

        // 任务ID
        Text('任务ID')
          .fontSize(14)
          .fontColor(COLORS.textSecondary)
          .margin({ bottom: 8 })
        TextInput({
          text: this.selectedPlan?.planId || ''
        })
          .width('100%')
          .height(40)
          .border({ width: 1, color: COLORS.divider })
          .borderRadius(8)
          .padding({ left: 12, right: 12 })
          .backgroundColor(COLORS.surface)
          .margin({ bottom: 16 })
          .enabled(false)

        // 任务名称
        Text('任务名称')
          .fontSize(14)
          .fontColor(COLORS.textSecondary)
          .margin({ bottom: 8 })
        TextInput({
          text: this.selectedPlan?.planName || '未命名计划'
        })
          .width('100%')
          .height(40)
          .border({ width: 1, color: COLORS.divider })
          .borderRadius(8)
          .padding({ left: 12, right: 12 })
          .backgroundColor(COLORS.surface)
          .margin({ bottom: 16 })
          .enabled(false)

        // 果园信息
        Text('果园')
          .fontSize(14)
          .fontColor(COLORS.textSecondary)
          .margin({ bottom: 8 })
        TextInput({
          text: this.selectedPlan?.orchardName || '未知'
        })
          .width('100%')
          .height(40)
          .border({ width: 1, color: COLORS.divider })
          .borderRadius(8)
          .padding({ left: 12, right: 12 })
          .backgroundColor(COLORS.surface)
          .margin({ bottom: 16 })
          .enabled(false)

        // 水果类型
        Text('水果类型')
          .fontSize(14)
          .fontColor(COLORS.textSecondary)
          .margin({ bottom: 8 })
        TextInput({
          text: this.selectedPlan?.fruitType || this.selectedPlan?.treeVarietyName || '未知'
        })
          .width('100%')
          .height(40)
          .border({ width: 1, color: COLORS.divider })
          .borderRadius(8)
          .padding({ left: 12, right: 12 })
          .backgroundColor(COLORS.surface)
          .margin({ bottom: 16 })
          .enabled(false)

        // 目标产量和已完成
        Row() {
          Column() {
            Text('目标产量')
              .fontSize(14)
              .fontColor(COLORS.textSecondary)
              .margin({ bottom: 8 })
            TextInput({
              text: `${this.selectedPlan?.targetQuantity || this.selectedPlan?.plannedYield || 0} kg`
            })
              .width('100%')
              .height(40)
              .border({ width: 1, color: COLORS.divider })
              .borderRadius(8)
              .padding({ left: 12, right: 12 })
              .backgroundColor(COLORS.surface)
              .enabled(false)
          }
          .layoutWeight(1)

          Column() {
            Text('已完成')
              .fontSize(14)
              .fontColor(COLORS.textSecondary)
              .margin({ bottom: 8 })
            TextInput({
              text: `${this.selectedPlan?.completedQuantity || 0} kg`
            })
              .width('100%')
              .height(40)
              .border({ width: 1, color: COLORS.divider })
              .borderRadius(8)
              .padding({ left: 12, right: 12 })
              .backgroundColor(COLORS.surface)
              .enabled(false)
          }
          .layoutWeight(1)
          .margin({ left: 12 })
        }
        .width('100%')
        .margin({ bottom: 16 })

        // 采摘重量输入
        Text('本次采摘重量（公斤）')
          .fontSize(14)
          .fontColor(COLORS.textSecondary)
          .margin({ bottom: 8 })
        TextInput({
          placeholder: '请输入采摘重量',
          text: this.workWeight
        })
          .type(InputType.Number)
          .width('100%')
          .height(40)
          .border({ width: 1, color: COLORS.divider })
          .borderRadius(8)
          .padding({ left: 12, right: 12 })
          .backgroundColor(COLORS.surface)
          .margin({ bottom: 16 })
          .onChange((value: string) => {
            this.workWeight = value;
          })

        // 照片上传区域
        Text('工作照片（可选）')
          .fontSize(14)
          .fontColor(COLORS.textSecondary)
          .margin({ bottom: 8 })
        
        // 照片预览
        if (this.workPhotos.length > 0) {
          Row({ space: 8 }) {
            ForEach(this.workPhotos, (photo: string, index: number) => {
              Stack({ alignContent: Alignment.TopEnd }) {
                Image(photo)
                  .width(60)
                  .height(60)
                  .borderRadius(8)
                  .objectFit(ImageFit.Cover)
                
                Button('×')
                  .width(20)
                  .height(20)
                  .backgroundColor(COLORS.error)
                  .fontColor('#FFFFFF')
                  .fontSize(12)
                  .padding(0)
                  .borderRadius(10)
                  .onClick(() => {
                    this.workPhotos.splice(index, 1);
                  })
              }
              .width(60)
              .height(60)
            })
          }
          .width('100%')
          .margin({ bottom: 8 })
        }
        
        // 添加照片按钮
        if (this.workPhotos.length < 5) {
          Button('+ 添加照片')
            .width('100%')
            .height(40)
            .backgroundColor(COLORS.divider)
            .fontColor(COLORS.textPrimary)
            .fontSize(14)
            .borderRadius(8)
            .margin({ bottom: 20 })
            .onClick(() => this.selectPhoto())
        }

        // 按钮区域
        Row({ space: 12 }) {
          Button('取消')
            .width('48%')
            .height(44)
            .backgroundColor(COLORS.surface)
            .fontColor(COLORS.textPrimary)
            .border({ width: 1, color: COLORS.divider })
            .borderRadius(8)
            .fontSize(16)
            .onClick(() => {
              this.showWorkReportDialog = false;
              this.workWeight = '';
              this.workPhotos = [];
            })
          Button('提交')
            .width('48%')
            .height(44)
            .backgroundColor(COLORS.primary)
            .fontColor('#FFFFFF')
            .borderRadius(8)
            .fontSize(16)
            .onClick(() => this.submitWorkReport())
        }
        .width('100%')
      }
      .width('95%')
      .backgroundColor(COLORS.surface)
      .borderRadius(12)
      .padding(16)
    }
    .width('100%')
    .height('100%')
    .alignItems(HorizontalAlign.Center)
    .justifyContent(FlexAlign.Center)
    .backgroundColor('rgba(0, 0, 0, 0.5)')
  }
  
  // 完成任务弹窗
  @Builder
  CompleteTaskDialog() {
    Column() {
      Column() {
        // 弹窗标题
        Text('完成任务')
          .fontSize(18)
          .fontWeight(FontWeight.Bold)
          .fontColor(COLORS.textPrimary)
          .margin({ bottom: 16 })

        // 任务ID
        Text('任务ID')
          .fontSize(14)
          .fontColor(COLORS.textSecondary)
          .margin({ bottom: 8 })
        TextInput({
          text: this.selectedPlan?.planId || ''
        })
          .width('100%')
          .height(40)
          .border({ width: 1, color: COLORS.divider })
          .borderRadius(8)
          .padding({ left: 12, right: 12 })
          .backgroundColor(COLORS.surface)
          .margin({ bottom: 16 })
          .enabled(false)

        // 任务名称
        Text('任务名称')
          .fontSize(14)
          .fontColor(COLORS.textSecondary)
          .margin({ bottom: 8 })
        TextInput({
          text: this.selectedPlan?.planName || '未命名计划'
        })
          .width('100%')
          .height(40)
          .border({ width: 1, color: COLORS.divider })
          .borderRadius(8)
          .padding({ left: 12, right: 12 })
          .backgroundColor(COLORS.surface)
          .margin({ bottom: 16 })
          .enabled(false)

        // 任务进度
        Text('任务进度')
          .fontSize(14)
          .fontColor(COLORS.textSecondary)
          .margin({ bottom: 8 })
        TextInput({
          text: `${this.calculateHarvestProgress(this.selectedPlan as HarvestPlanItem)}%`
        })
          .width('100%')
          .height(40)
          .border({ width: 1, color: COLORS.divider })
          .borderRadius(8)
          .padding({ left: 12, right: 12 })
          .backgroundColor(COLORS.surface)
          .margin({ bottom: 16 })
          .enabled(false)

        // 照片上传区域
        Text(`完成照片（${this.workPhotos.length}/3，至少1张）`)
          .fontSize(14)
          .fontColor(this.workPhotos.length > 0 ? COLORS.textSecondary : COLORS.error)
          .margin({ bottom: 8 })
        
        // 照片预览
        if (this.workPhotos.length > 0) {
          Row({ space: 8 }) {
            ForEach(this.workPhotos, (photo: string, index: number) => {
              Stack({ alignContent: Alignment.TopEnd }) {
                Image(photo)
                  .width(60)
                  .height(60)
                  .borderRadius(8)
                  .objectFit(ImageFit.Cover)
                
                Button('×')
                  .width(20)
                  .height(20)
                  .backgroundColor(COLORS.error)
                  .fontColor('#FFFFFF')
                  .fontSize(12)
                  .padding(0)
                  .borderRadius(10)
                  .onClick(() => {
                    this.workPhotos.splice(index, 1);
                  })
              }
              .width(60)
              .height(60)
            })
          }
          .width('100%')
          .margin({ bottom: 8 })
        }
        
        // 添加照片按钮
        if (this.workPhotos.length < 3) {
          Button('+ 添加照片')
            .width('100%')
            .height(40)
            .backgroundColor(COLORS.divider)
            .fontColor(COLORS.textPrimary)
            .fontSize(14)
            .borderRadius(8)
            .margin({ bottom: 16 })
            .onClick(() => this.selectPhoto())
        }

        // 提示信息
        if (this.calculateHarvestProgress(this.selectedPlan as HarvestPlanItem) < 100) {
          Text('注意：任务进度必须达到100%才能完成任务')
            .fontSize(12)
            .fontColor(COLORS.warning)
            .width('100%')
            .margin({ bottom: 16 })
        } else if (this.workPhotos.length === 0) {
          Text('注意：必须上传至少1张完成照片才能提交')
            .fontSize(12)
            .fontColor(COLORS.warning)
            .width('100%')
            .margin({ bottom: 16 })
        }

        // 按钮区域
        Row({ space: 12 }) {
          Button('取消')
            .width('48%')
            .height(44)
            .backgroundColor(COLORS.surface)
            .fontColor(COLORS.textPrimary)
            .border({ width: 1, color: COLORS.divider })
            .borderRadius(8)
            .fontSize(16)
            .onClick(() => {
              this.showCompleteDialog = false;
              this.workPhotos = [];
            })
          Button('确认完成')
            .width('48%')
            .height(44)
            .backgroundColor(this.workPhotos.length > 0 ? COLORS.success : COLORS.divider)
            .fontColor('#FFFFFF')
            .borderRadius(8)
            .fontSize(16)
            .enabled(this.workPhotos.length > 0)
            .onClick(() => this.submitCompleteTask())
        }
        .width('100%')
      }
      .width('95%')
      .backgroundColor(COLORS.surface)
      .borderRadius(12)
      .padding(16)
    }
    .width('100%')
    .height('100%')
    .alignItems(HorizontalAlign.Center)
    .justifyContent(FlexAlign.Center)
    .backgroundColor('rgba(0, 0, 0, 0.5)')
  }
  
  // 扫码交接弹窗
  @Builder
  HandoverDialog() {
    Stack({ alignContent: Alignment.TopStart }) {
      if (this.selectedPlan) {
        Flex({ direction: FlexDirection.Column, justifyContent: FlexAlign.Start, alignItems: ItemAlign.Stretch }) {
          Text('扫码交接')
            .fontSize(20)
            .fontWeight(FontWeight.Bold)
            .fontColor(COLORS.textPrimary)
            .margin({ bottom: 20 })
          
          Text(this.selectedPlan.planName || '未命名计划')
            .fontSize(16)
            .fontColor(COLORS.textSecondary)
            .width('100%')
            .margin({ bottom: 20 })
          
          // 扫码区域
          Flex({ direction: FlexDirection.Column, justifyContent: FlexAlign.Start, alignItems: ItemAlign.Center }) {
            // 扫码图标
            Row() {
              Image('/common/icon_scan.png')
                .width(80)
                .height(80)
                .fillColor(COLORS.primary)
            }
            .width(120)
            .height(120)
            .backgroundColor('rgba(76,175,80,0.1)')
            .borderRadius(60)
            .justifyContent(FlexAlign.Center)
            .onClick(() => this.openScanPage())
            .margin({ bottom: 16 })
            
            Text('点击扫码或输入箱单号')
              .fontSize(14)
              .fontColor(COLORS.textSecondary)
              .margin({ bottom: 16 })
            
            // 扫码结果输入
            TextInput({
              placeholder: '请输入箱单号',
              text: this.scanResult
            })
              .width('100%')
              .height(48)
              .backgroundColor(COLORS.divider)
              .borderRadius(12)
              .padding({ left: 16, right: 16 })
              .onChange((value: string) => {
                this.scanResult = value;
              })
              .margin({ bottom: 16 })
            
            // 显示扫码结果
            if (this.scanResult) {
              Row() {
                Text('箱单号: ')
                  .fontSize(14)
                  .fontColor(COLORS.textSecondary)
                
                Text(this.scanResult)
                  .fontSize(14)
                  .fontColor(COLORS.primary)
                  .fontWeight(FontWeight.Medium)
                  .layoutWeight(1)
              }
              .width('100%')
              .padding(12)
              .backgroundColor('rgba(76,175,80,0.1)')
              .borderRadius(8)
              .margin({ bottom: 12 })
            }
            
            if (this.scanError) {
              Text(this.scanError)
                .fontSize(12)
                .fontColor(COLORS.error)
                .width('100%')
            }
          }
          .width('100%')
          .padding(16)
          .backgroundColor(COLORS.divider)
          .borderRadius(16)
          .margin({ bottom: 20 })
          
          // 按钮
          Row({ space: 16 }) {
            Button('取消')
              .layoutWeight(1)
              .height(48)
              .backgroundColor(COLORS.divider)
              .fontColor(COLORS.textPrimary)
              .fontSize(16)
              .fontWeight(FontWeight.Medium)
              .borderRadius(12)
              .onClick(() => {
                this.showHandoverDialog = false;
                this.scanResult = '';
                this.scanError = '';
              })
            
            Button('确认交接')
              .layoutWeight(1)
              .height(48)
              .backgroundColor(COLORS.primary)
              .fontColor('#FFFFFF')
              .fontSize(16)
              .fontWeight(FontWeight.Medium)
              .borderRadius(12)
              .enabled(this.scanResult.length > 0)
              .onClick(() => this.submitHandover())
          }
          .width('100%')
        }
        .width('100%')
        .padding(16)
      }
    }
    .width('80%')
    .backgroundColor(COLORS.surface)
    .height('70%')
    .borderRadius(16)
    .shadow({ radius: 8, color: 'rgba(0,0,0,0.15)', offsetX: 0, offsetY: 4 })
  }

  build() {
    Stack({ alignContent: Alignment.Bottom }) {
      // 主内容区域
      if (this.currentTabIndex === 0) {
        this.WorkbenchPage()
      } else if (this.currentTabIndex === 1) {
        this.PickingTaskPage()
      } else if (this.currentTabIndex === 2) {
        this.ReceiveTaskPage()
      } else {
        this.ProfilePage()
      }

      // 底部导航栏-固定在底部
      this.BottomNavigation()



      // 工资详情弹窗
      if (this.showSalaryDetailDialog) {
        Stack() {
          Row()
            .width('100%')
            .height('100%')
            .backgroundColor('rgba(0,0,0,0.5)')
            .onClick(() => {
              this.showSalaryDetailDialog = false;
            })

          this.SalaryDetailDialog()
        }
        .width('100%')
        .height('100%')
        .alignContent(Alignment.Center)
        .zIndex(900)
      }

      // 计划详情弹窗
      if (this.showPlanDetailDialog) {
        Stack() {
          Row()
            .width('100%')
            .height('100%')
            .backgroundColor('rgba(0,0,0,0.5)')
            .onClick(() => {
              this.showPlanDetailDialog = false;
            })

          this.PlanDetailDialog()
        }
        .width('100%')
        .height('100%')
        .alignContent(Alignment.Center)
        .zIndex(999)
      }

      // 工作量上报弹窗
      if (this.showWorkReportDialog) {
        Stack() {
          Row()
            .width('100%')
            .height('100%')
            .backgroundColor('rgba(0,0,0,0.5)')
            .onClick(() => {
              // 点击遮罩不关闭，防止误操作
            })

          this.WorkReportDialog()
        }
        .width('100%')
        .height('100%')
        .alignContent(Alignment.Center)
        .zIndex(920)
      }

      // 完成任务弹窗
      if (this.showCompleteDialog) {
        Stack() {
          Row()
            .width('100%')
            .height('100%')
            .backgroundColor('rgba(0,0,0,0.5)')
            .onClick(() => {
              // 点击遮罩不关闭，防止误操作
            })

          this.CompleteTaskDialog()
        }
        .width('100%')
        .height('100%')
        .alignContent(Alignment.Center)
        .zIndex(930)
      }

      // 扫码交接弹窗
      if (this.showHandoverDialog) {
        Stack() {
          Row()
            .width('100%')
            .height('100%')
            .backgroundColor('rgba(0,0,0,0.5)')
            .onClick(() => {
              // 点击遮罩不关闭，防止误操作
            })

          this.HandoverDialog()
        }
        .width('100%')
        .height('100%')
        .alignContent(Alignment.Center)
        .zIndex(940)
      }
      
      // 修改密码弹窗
      if (this.showChangePasswordDialog) {
        this.ChangePasswordDialog()
      }
      
      // 退出登录确认对话框
      if (this.showLogoutDialog) {
        this.LogoutConfirmDialog()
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
                Text('如何完成采摘任务？')
                  .fontSize(16)
                  .fontWeight(FontWeight.Medium)
                  .fontColor(COLORS.textPrimary)
                Text('1. 在"接收任务"页面选择待执行的任务\n2. 点击"接单"按钮接受任务\n3. 前往指定果园进行采摘\n4. 完成采摘后上传凭证照片\n5. 点击"完成任务"结束任务')
                  .fontSize(14)
                  .fontColor(COLORS.textSecondary)
                  .textAlign(TextAlign.Start)
              }
              .width('100%')
              .padding(16)
              .backgroundColor(COLORS.background)
              .borderRadius(12)

              Column({ space: 8 }) {
                Text('如何进行扫码交接？')
                  .fontSize(16)
                  .fontWeight(FontWeight.Medium)
                  .fontColor(COLORS.textPrimary)
                Text('1. 在任务详情页面点击"扫码交接"\n2. 使用扫码功能扫描箱码\n3. 确认交接信息\n4. 点击"完成交接"完成操作')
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
                Text('工资由基本工资、绩效奖金和加班费组成。完成采摘任务可获得劳务费，具体金额根据任务难度和采摘重量计算。')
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
                Text('🍎')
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

  // 底部导航栏
  @Builder
  BottomNavigation() {
    Row() {
      this.NavItem('首页', 0, '/common/icon_home.png')
      this.NavItem('任务', 1, '/common/icon_task.png')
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
    })
  }

  // 退出登录
  logout(): void {
    UserManager.logout();
  }

  // 修改密码
  async changePassword(): Promise<void> {
    this.passwordError = '';

    if (!this.oldPassword) {
      this.passwordError = '请输入原密码';
      return;
    }

    if (!this.newPassword) {
      this.passwordError = '请输入新密码';
      return;
    }

    if (this.newPassword.length < 6) {
      this.passwordError = '新密码长度至少6位';
      return;
    }

    if (this.newPassword !== this.confirmPassword) {
      this.passwordError = '两次输入的密码不一致';
      return;
    }

    try {
      const currentUser = UserManager.getCurrentUser();
      if (!currentUser || !currentUser.userId) {
        this.passwordError = '用户未登录';
        return;
      }

      const response = await ApiService.changePassword(currentUser.userId, this.oldPassword, this.newPassword);

      if (response.code === 200) {
        promptAction.showToast({ message: '密码修改成功' });
        this.showChangePasswordDialog = false;
        this.oldPassword = '';
        this.newPassword = '';
        this.confirmPassword = '';
        this.passwordError = '';
      } else {
        this.passwordError = response.msg || '修改密码失败';
      }
    } catch (error) {
      console.error('修改密码失败:', error);
      this.passwordError = '修改密码失败，请稍后重试';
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

      Column({ space: 16 }) {
        Text('修改密码')
          .fontSize(18)
          .fontWeight(FontWeight.Bold)
          .fontColor(COLORS.textPrimary)

        Column() {
          Text('原密码')
            .fontSize(14)
            .fontColor(COLORS.textSecondary)
            .margin({ bottom: 8 })
          TextInput({
            placeholder: '请输入原密码',
            text: this.oldPassword
          })
            .width('100%')
            .height(48)
            .padding({ left: 12, right: 12 })
            .backgroundColor('#F5F5F5')
            .borderRadius(8)
            .type(InputType.Password)
            .onChange((value: string) => {
              this.oldPassword = value;
            })
        }

        Column() {
          Text('新密码')
            .fontSize(14)
            .fontColor(COLORS.textSecondary)
            .margin({ bottom: 8 })
          TextInput({
            placeholder: '请输入新密码',
            text: this.newPassword
          })
            .width('100%')
            .height(48)
            .padding({ left: 12, right: 12 })
            .backgroundColor('#F5F5F5')
            .borderRadius(8)
            .type(InputType.Password)
            .onChange((value: string) => {
              this.newPassword = value;
            })
        }

        Column() {
          Text('确认密码')
            .fontSize(14)
            .fontColor(COLORS.textSecondary)
            .margin({ bottom: 8 })
          TextInput({
            placeholder: '请再次输入新密码',
            text: this.confirmPassword
          })
            .width('100%')
            .height(48)
            .padding({ left: 12, right: 12 })
            .backgroundColor('#F5F5F5')
            .borderRadius(8)
            .type(InputType.Password)
            .onChange((value: string) => {
              this.confirmPassword = value;
            })
        }

        if (this.passwordError) {
          Text(this.passwordError)
            .fontSize(12)
            .fontColor('#FF5252')
            .width('100%')
            .textAlign(TextAlign.Start)
        }

        Row({ space: 16 }) {
          Button('取消')
            .width(100)
            .height(40)
            .backgroundColor('#999')
            .onClick(() => {
              this.showChangePasswordDialog = false;
              this.oldPassword = '';
              this.newPassword = '';
              this.confirmPassword = '';
              this.passwordError = '';
            })

          Button('确认修改')
            .width(100)
            .height(40)
            .backgroundColor('#4CAF50')
            .onClick(async () => {
              await this.changePassword();
            })
        }
        .margin({ top: 8 })
      }
      .width('80%')
      .padding(24)
      .backgroundColor(COLORS.surface)
      .borderRadius(12)
    }
    .width('100%')
    .height('100%')
    .position({ x: 0, y: 0 })
    .zIndex(9999)
  }

  // 退出登录确认对话框
  @Builder
  LogoutConfirmDialog() {
    Stack() {
      Column()
        .width('100%')
        .height('100%')
        .backgroundColor('rgba(0, 0, 0, 0.5)')
        .onClick(() => {
          this.showLogoutDialog = false;
        })

      Column() {
        Column({ space: 16 }) {
          Text('确认退出')
            .fontSize(18)
            .fontWeight(FontWeight.Bold)
            .fontColor(COLORS.textPrimary)

          Text('确定要退出登录吗？')
            .fontSize(14)
            .fontColor(COLORS.textSecondary)

          Row({ space: 16 }) {
            Button('取消')
              .width(100)
              .height(40)
              .backgroundColor('#999')
              .onClick(() => {
                this.showLogoutDialog = false;
              })

            Button('确认退出')
              .width(100)
              .height(40)
              .backgroundColor('#FF5252')
              .onClick(() => {
                this.showLogoutDialog = false;
                this.logout();
              })
          }
          .margin({ top: 16 })
        }
        .width('80%')
        .padding(24)
        .backgroundColor(COLORS.surface)
        .borderRadius(12)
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
}