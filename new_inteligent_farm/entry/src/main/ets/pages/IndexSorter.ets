/**
 * 分果员首页
 * 分果员角色的主页面，包含任务管理、分果录入、质检复核等功能
 * 支持多标签页切换：首页、任务管理、任务接收、个人中心
 */
import router from '@ohos.router';
import promptAction from '@ohos.promptAction';
import UserManager, { Role } from '../utils/UserManager';
import { ApiService, SortingTask, SortingGrade, SalaryPayrollData, SortingResult, ExceptionAddData } from '../utils/ApiService';
import photoAccessHelper from '@ohos.file.photoAccessHelper';
import fs from '@ohos.file.fs';
import getContext from '@ohos.app.ability.common';
import * as picker from '@ohos.file.picker';
import camera from '@ohos.multimedia.camera';
import { AttendanceCard } from '../components/AttendanceCard';

// 任务状态类型定义
type TaskStatus = '待分配' | '已分配' | '进行中' | '已完成' | '异常';

// 任务接口定义
interface Task {
  id: string;              // 任务ID
  productName: string;     // 产品名称
  fruitType: string;       // 水果类型
  batchNo: string;         // 批次号
  totalWeight: number;     // 总重量
  sortedWeight: number;    // 已分拣重量
  status: TaskStatus;      // 任务状态
  grade: string;           // 等级
  createTime: string;      // 创建时间
  deadline: string;        // 截止时间
  location: string;        // 位置
  description: string;     // 描述
  priority: string;        // 优先级
  progress: number;        // 进度
}

// 等级数据接口
interface GradeData {
  grade: string;   // 等级名称
  weight: number;  // 重量
}

// 颜色配置接口
interface ColorScheme {
  primary: string;        // 主色
  primaryLight: string;   // 主色浅色
  primaryDark: string;    // 主色深色
  secondary: string;      // 辅助色
  secondaryLight: string; // 辅助色浅色
  secondaryDark: string;  // 辅助色深色
  success: string;        // 成功色
  successLight: string;   // 成功色浅色
  successDark: string;    // 成功色深色
  warning: string;        // 警告色
  warningLight: string;   // 警告色浅色
  warningDark: string;    // 警告色深色
  error: string;          // 错误色
  errorLight: string;     // 错误色浅色
  errorDark: string;      // 错误色深色
  info: string;           // 信息色
  background: string;     // 背景色
  surface: string;        // 表面色
  textPrimary: string;    // 主文本色
  textSecondary: string;  // 次文本色
  textDisabled: string;   // 禁用文本色
  divider: string;        // 分割线颜色
  border: string;         // 边框颜色
}

const COLORS: ColorScheme = {
  primary: '#1976D2',
  primaryLight: '#64B5F6',
  primaryDark: '#0D47A1',
  secondary: '#FF9800',
  secondaryLight: '#FFB74D',
  secondaryDark: '#F57C00',
  success: '#4CAF50',
  successLight: '#81C784',
  successDark: '#388E3C',
  warning: '#FFC107',
  warningLight: '#FFD54F',
  warningDark: '#FFA000',
  error: '#F44336',
  errorLight: '#E57373',
  errorDark: '#D32F2F',
  info: '#2196F3',
  background: '#F5F5F5',
  surface: '#FFFFFF',
  textPrimary: '#333333',
  textSecondary: '#666666',
  textDisabled: '#999999',
  divider: '#E0E0E0',
  border: '#E0E0E0',
};

@Entry
@Component
struct Index {
  // 当前选中的标签页
  @State currentTabIndex: number = 0;
  
  // 任务列表
  @State tasks: SortingTask[] = [];
  @State pendingTasks: SortingTask[] = [];
  @State assignedTasks: SortingTask[] = [];
  @State isLoading: boolean = false;
  @State inProgressTaskCount: number = 0;
  @State userCompletedTasks: number = 0;
  @State userInProgressTasks: number = 0;
  @State userSortedWeight: number = 0;
  
  // 任务详情弹窗
  @State showTaskDetailDialog: boolean = false;
  @State taskSortingResults: SortingResult[] = [];
  
  // 任务筛选和搜索
  @State taskFilter: string = 'all'; // all, inProgress, completed
  @State searchKeyword: string = '';
  @State currentSearchKeyword: string = '';
  @State selectedTask: SortingTask | null = null;
  
  // 等级录入弹窗
  @State showGradeInputDialog: boolean = false;
  @State currentGradeInput: string = '';
  @State specialGrade: number = 0;
  @State firstGrade: number = 0;
  @State secondGrade: number = 0;
  @State subGrade: number = 0;
  @State reviewResult: boolean = true;
  @State reviewComment: string = '';
  @State defectType: string = '';
  @State defectCount: number = 0;
  @State defectReason: string = '';
  
  // 异常上报表单数据
  @State exceptionType: string = '';
  @State exceptionDetail: string = '';
  @State exceptionRemark: string = '';
  
  // 照片上传弹窗
  @State showPhotoUploadDialog: boolean = false;
  @State hasSelectedPhoto: boolean = false;
  
  // 位置信息
  @State location: string = '获取位置中...';
  @State currentTime: string = '';
  
  // 用户信息
  @State userName: string = '分果员01';
  @State userRole: string = '分果员';
  @State completedTasks: number = 0;
  @State inProgressTasks: number = 0;
  @State totalSortedWeight: number = 0;
  
  // 异常上报弹窗
  @State showExceptionDialog: boolean = false;
  
  // 质检复核弹窗
  @State showReviewDialog: boolean = false;
  
  // 次品统计弹窗
  @State showDefectDialog: boolean = false;
  
  // 质检录入弹窗
  @State showQualityInputDialog: boolean = false;
  
  // 批次交接弹窗
  @State showBatchHandoverDialog: boolean = false;
  @State handoverBatchNo: string = '';
  @State handoverWeight: number = 0;
  @State handoverTime: string = '';
  @State handoverReceiver: string = '';
  
  // 分果等级列表
  @State gradeList: SortingGrade[] = [];
  @State gradeLoading: boolean = false;
  
  // 工资信息
  @State monthlySalary: string = '¥0.00';
  @State totalSalary: string = '¥0.00';
  @State salaryList: SalaryPayrollData[] = [];
  @State showSalaryDetailDialog: boolean = false;
  
  // 修改密码
  @State showChangePasswordDialog: boolean = false;
  @State oldPassword: string = '';
  @State newPassword: string = '';
  @State confirmPassword: string = '';

  // 帮助和关于弹窗
  @State showHelpDialog: boolean = false;
  @State showAboutDialog: boolean = false;

  aboutToAppear() {
    // 获取当前用户信息
    const currentUser = UserManager.getCurrentUser();
    if (currentUser && currentUser.realName) {
      this.userName = currentUser.realName;
      this.userRole = currentUser.role;
    }
    
    // 加载工资信息（静默加载，不显示弹窗）
    this.loadSalaryDataSilently();
    
    // 加载任务列表
    this.loadTasks();
    // 加载分果等级列表
    this.loadSortingGrades();
    // 更新当前时间
    this.updateCurrentTime();
  }
  
  // 加载工资信息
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

  // 静默加载工资数据（不显示弹窗）
  async loadSalaryDataSilently(): Promise<void> {
    try {
      console.info('静默加载工资数据...');
      
      // 检查用户是否已登录
      const currentUser = UserManager.getCurrentUser();
      if (!currentUser || !currentUser.userId) {
        console.info('用户未登录，跳过工资数据加载');
        return;
      }
      
      // 检查token是否存在
      const token = UserManager.getAuthToken();
      if (!token) {
        console.info('Token不存在，跳过工资数据加载');
        return;
      }
      
      // 并行加载当前月份薪资和累计薪资
      await Promise.all([
        this.loadCurrentMonthSalary(),
        this.loadTotalSalary()
      ]);
      
      console.info('静默加载工资数据完成，本月工资:', this.monthlySalary, '累计工资:', this.totalSalary);
    } catch (error) {
      console.error('静默加载工资数据失败:', error);
      // 静默加载失败不影响页面显示，使用默认值
    }
  }
  
  // 更新当前时间
  updateCurrentTime(): void {
    setInterval(() => {
      const now = new Date();
      this.currentTime = now.toLocaleString();
    }, 1000);
  }

  // 加载任务列表
  async loadTasks(): Promise<void> {
    this.isLoading = true;
    try {
      // 从API获取任务数据
      const response = await ApiService.getSortingTaskList();
      if (response.code === 200) {
        this.tasks = response.rows || [];
        
        // 处理API返回的数据，将sortStatus的值赋给taskStatus
        for (const task of this.tasks) {
          if (task.sortStatus) {
            task.taskStatus = task.sortStatus;
          }
          // 为任务添加taskName字段（如果不存在）
          if (!task.taskName) {
            task.taskName = `${task.fruitType || '水果'}分拣任务`;
          }
          // 为任务添加taskQuantity字段（如果不存在）
          if (!task.taskQuantity && task.target) {
            task.taskQuantity = task.target;
          }
        }
        
        // 筛选待分配任务
        this.pendingTasks = this.tasks.filter(task => 
          (task.taskStatus === '待处理' || task.taskStatus === '待分配' || task.taskStatus === '0' || task.taskStatus === 'PENDING') && 
          !task.assignUserId
        );
        
        // 筛选当前用户接受到的任务
        const currentUser = UserManager.getCurrentUser();
        if (currentUser && currentUser.userId) {
          // 筛选该用户的所有任务（包括待分配、已分配、进行中、已完成）
          this.assignedTasks = this.tasks.filter(task => 
            task.assignUserId === currentUser.userId
          );
          
          // 统计用户正在执行的任务数量
          this.inProgressTaskCount = this.assignedTasks.filter(task => 
            (task.taskStatus === '进行中' || task.taskStatus === '1' || task.taskStatus === 'IN_PROGRESS')
          ).length;
          
          // 统计用户完成的任务数量
          this.userCompletedTasks = this.assignedTasks.filter(task => 
            (task.taskStatus === '已完成' || task.taskStatus === '2' || task.taskStatus === 'COMPLETED')
          ).length;
          
          // 统计用户正在进行的任务数量
          this.userInProgressTasks = this.inProgressTaskCount;
          
          // 加载分果结果，计算已分拣重量
          await this.loadSortingResults(currentUser.userId);
        } else {
          // 如果没有登录用户，显示所有任务
          this.assignedTasks = this.tasks;
          this.inProgressTaskCount = this.tasks.filter(task => 
            (task.taskStatus === '进行中' || task.taskStatus === '1' || task.taskStatus === 'IN_PROGRESS')
          ).length;
          this.userCompletedTasks = this.tasks.filter(task => 
            (task.taskStatus === '已完成' || task.taskStatus === '2' || task.taskStatus === 'COMPLETED')
          ).length;
          this.userInProgressTasks = this.inProgressTaskCount;
          this.userSortedWeight = 0;
        }
        
        // 统计任务数量
        // 使用已有的currentUser变量
        if (currentUser && currentUser.userId) {
          // 只统计当前用户的任务
          this.completedTasks = this.tasks.filter(task => 
            (task.taskStatus === '已完成' || task.taskStatus === '2' || task.taskStatus === 'COMPLETED') &&
            task.assignUserId === currentUser.userId
          ).length;
          this.inProgressTasks = this.tasks.filter(task => 
            (task.taskStatus === '进行中' || task.taskStatus === '1' || task.taskStatus === 'IN_PROGRESS') &&
            task.assignUserId === currentUser.userId
          ).length;
        } else {
          this.completedTasks = this.tasks.filter(task => task.taskStatus === '已完成' || task.taskStatus === '2' || task.taskStatus === 'COMPLETED').length;
          this.inProgressTasks = this.tasks.filter(task => task.taskStatus === '进行中' || task.taskStatus === '1' || task.taskStatus === 'IN_PROGRESS').length;
        }
        
        // 计算已分拣重量 - 使用userSortedWeight
        this.totalSortedWeight = this.userSortedWeight;
      }
    } catch (error) {
      console.error('加载任务失败:', error);
      promptAction.showToast({ message: '加载任务失败' });
    } finally {
      this.isLoading = false;
    }
  }
  
  // 加载分果结果，计算已分拣重量
  async loadSortingResults(userId: string): Promise<void> {
    try {
      // 从API获取分果结果列表
      const response = await ApiService.getSortingResultList(1, 100);
      if (response.code === 200 && response.rows) {
        // 计算用户的已分拣重量
        let sortedWeight = 0;
        
        // 为每个任务计算已分拣重量
        const taskSortedWeights: Record<string, number> = {};
        
        console.info('加载到的分果结果总数:', response.rows.length);
        
        for (const result of response.rows) {
          // 只计算当前用户的分果重量
          if (result.recordUserId === userId) {
            const weight = result.weight || 0;
            sortedWeight += weight;
            
            // 累加每个任务的已分拣重量
            if (result.taskId) {
              if (!taskSortedWeights[result.taskId]) {
                taskSortedWeights[result.taskId] = 0;
              }
              taskSortedWeights[result.taskId] += weight;
            }
          }
        }
        
        console.info('当前用户的已分拣总重量:', sortedWeight);
        console.info('每个任务的已分拣重量:', taskSortedWeights);
        
        this.userSortedWeight = sortedWeight;
        
        // 更新任务的已分拣重量和进度
        for (const task of this.tasks) {
          const taskWeight = taskSortedWeights[task.taskId] || 0;
          task.sortedWeight = taskWeight;
          
          // 计算进度
          if (task.target && task.target > 0) {
            task.progress = Math.min(100, Math.round((taskWeight / task.target) * 100));
          } else {
            task.progress = 0;
          }
        }
        
        // 更新任务列表
        this.pendingTasks = this.tasks.filter(t => 
          (t.taskStatus === '待处理' || t.taskStatus === '待分配' || t.taskStatus === '0' || t.taskStatus === 'PENDING') && 
          !t.assignUserId
        );
        
        // 更新当前用户接受到的任务列表
        this.assignedTasks = this.tasks.filter(task => 
          (task.taskStatus === '已分配' || task.taskStatus === 'ASSIGNED' || 
           task.taskStatus === '进行中' || task.taskStatus === '1' || task.taskStatus === 'IN_PROGRESS') && 
          task.assignUserId === userId
        );
        
        // 更新统计数据
        this.inProgressTaskCount = this.tasks.filter(task => 
          (task.taskStatus === '进行中' || task.taskStatus === '1' || task.taskStatus === 'IN_PROGRESS') && 
          task.assignUserId === userId
        ).length;
        
        this.userCompletedTasks = this.tasks.filter(task => 
          (task.taskStatus === '已完成' || task.taskStatus === '2' || task.taskStatus === 'COMPLETED') && 
          task.assignUserId === userId
        ).length;
        
        this.userInProgressTasks = this.inProgressTaskCount;
      }
    } catch (error) {
      console.error('加载分果结果失败:', error);
      this.userSortedWeight = 0;
    }
  }

  // 加载分果等级列表
  async loadSortingGrades(): Promise<void> {
    this.gradeLoading = true;
    try {
      // 调用ApiService获取分果等级列表
      const response = await ApiService.getSortingGradeList(1, 100);
      if (response.code === 200) {
        this.gradeList = response.rows || [];
      }
    } catch (error) {
      console.error('加载分果等级失败:', error);
    } finally {
      this.gradeLoading = false;
    }
  }

  // 接收任务
  async acceptTask(task: SortingTask): Promise<void> {
    try {
      // 获取当前用户
      const currentUser = UserManager.getCurrentUser();
      if (!currentUser || !currentUser.userId) {
        promptAction.showToast({ message: '用户未登录' });
        return;
      }
      
      // 调用API接收任务
      const response = await ApiService.assignSortingTask(task.taskId, currentUser.userId);
      if (response.code === 200) {
        // 重新加载任务列表，确保数据与后端一致
        await this.loadTasks();
        
        promptAction.showToast({ message: '任务接收成功，已自动开始' });
      } else {
        promptAction.showToast({ message: response.msg || '任务接收失败' });
      }
    } catch (error) {
      console.error('接收任务失败:', error);
      promptAction.showToast({ message: '接收任务失败' });
    }
  }

  // 开始任务
  async startTask(task: SortingTask): Promise<void> {
    try {
      // 这里需要根据实际API接口调整
      // 假设API中有开始任务的接口
      // 暂时使用模拟方式
      await new Promise<void>(resolve => setTimeout(resolve, 500));
      
      // 更新任务状态
      const index = this.tasks.findIndex(t => t.taskId === task.taskId);
      if (index !== -1) {
        this.tasks[index].taskStatus = '进行中';
      }
      
      // 更新任务列表和统计数据
      const currentUser = UserManager.getCurrentUser();
      if (currentUser && currentUser.userId) {
        this.assignedTasks = this.tasks.filter(task => 
          (task.taskStatus === '已分配' || task.taskStatus === 'ASSIGNED' || 
           task.taskStatus === '进行中' || task.taskStatus === '1' || task.taskStatus === 'IN_PROGRESS') && 
          task.assignUserId === currentUser.userId
        );
        
        // 统计用户正在执行的任务数量
        this.inProgressTaskCount = this.tasks.filter(task => 
          (task.taskStatus === '进行中' || task.taskStatus === '1' || task.taskStatus === 'IN_PROGRESS') && 
          task.assignUserId === currentUser.userId
        ).length;
        
        // 统计用户完成的任务数量
        this.userCompletedTasks = this.tasks.filter(task => 
          (task.taskStatus === '已完成' || task.taskStatus === '2' || task.taskStatus === 'COMPLETED') && 
          task.assignUserId === currentUser.userId
        ).length;
        
        // 统计用户正在进行的任务数量
        this.userInProgressTasks = this.inProgressTaskCount;
      }
      
      promptAction.showToast({ message: '任务开始成功' });
    } catch (error) {
      console.error('开始任务失败:', error);
      promptAction.showToast({ message: '开始任务失败' });
    }
  }

  // 完成任务
  completeTask(task: SortingTask): void {
    // 检查任务进度是否为100%
    const progress = this.calculateProgress(task);
    if (progress < 100) {
      promptAction.showToast({ message: '任务进度必须达到100%才能完成任务' });
      return;
    }
    
    // 显示拍照上传弹窗
    this.selectedTask = task;
    this.hasSelectedPhoto = false; // 重置图片选择状态
    this.showPhotoUploadDialog = true;
  }

  // 显示异常上报弹窗
  showExceptionReport(task: SortingTask): void {
    this.selectedTask = task;
    this.exceptionType = '';
    this.exceptionDetail = '';
    this.exceptionRemark = '';
    this.showExceptionDialog = true;
  }
  
  // 确认完成任务
  async confirmCompleteTask(): Promise<void> {
    try {
      // 检查总质量是否超过任务的总质量
      const totalWeight = this.specialGrade + this.firstGrade + this.secondGrade + this.subGrade;
      
      if (this.selectedTask && this.selectedTask.taskQuantity && totalWeight > this.selectedTask.taskQuantity) {
        promptAction.showToast({ message: '总质量不能超过任务的总质量' });
        return;
      }
      
      // 显示拍照上传弹窗
      this.showPhotoUploadDialog = true;
    } catch (error) {
      console.error('确认完成任务失败:', error);
      promptAction.showToast({ message: '确认完成任务失败' });
    }
  }
  
  // 格式化日期时间为yyyy-MM-dd HH:mm:ss格式
  formatDateTime(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    const seconds = String(date.getSeconds()).padStart(2, '0');
    return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
  }

  // 显示等级录入弹窗
  async showGradeInput(task: SortingTask): Promise<void> {
    this.selectedTask = task;
    // 先将所有等级重置为0
    this.specialGrade = 0;
    this.firstGrade = 0;
    this.secondGrade = 0;
    this.subGrade = 0;
    
    console.info('开始加载分果数据,任务ID:', task.taskId);
    
    try {
      const currentUser = UserManager.getCurrentUser();
      if (!currentUser || !currentUser.userId) {
        console.error('用户未登录');
        this.showGradeInputDialog = true;
        return;
      }
      
      console.info('当前用户:', currentUser.userId, currentUser.realName);
      
      // 加载已有的分果数据
      console.info('开始调用ApiService.getSortingResultList');
      const response = await ApiService.getSortingResultList(1, 100);
      console.info('ApiService.getSortingResultList返回结果:', response);
      
      if (response.code === 200 && response.rows) {
        console.info('获取到的分果结果总数:', response.rows.length);
        
        // 筛选出当前任务和当前用户的分果结果
        const taskResults = response.rows.filter(result => 
          result.taskId === task.taskId && result.recordUserId === currentUser.userId
        );
        
        console.info('筛选出的分果数据:', taskResults);
        
        // 填充各等级的数量
        for (const result of taskResults) {
          console.info('处理分果结果:', result);
          // 根据gradeId判断等级
          switch (result.gradeId) {
            case 'GRADE001':
              this.specialGrade = result.quantity || result.weight || 0;
              console.info('设置特级果数量:', this.specialGrade);
              break;
            case 'GRADE002':
              this.firstGrade = result.quantity || result.weight || 0;
              console.info('设置一级果数量:', this.firstGrade);
              break;
            case 'GRADE003':
              this.secondGrade = result.quantity || result.weight || 0;
              console.info('设置二级果数量:', this.secondGrade);
              break;
            case 'GRADE004':
              this.subGrade = result.quantity || result.weight || 0;
              console.info('设置次果数量:', this.subGrade);
              break;
          }
        }
        
        console.info('填充后的分果数据:', {
          specialGrade: this.specialGrade,
          firstGrade: this.firstGrade,
          secondGrade: this.secondGrade,
          subGrade: this.subGrade
        });
      }
    } catch (error) {
      console.error('加载分果数据失败:', error);
    }
    
    this.showGradeInputDialog = true;
  }

  // 完成拍照上传后确认任务完成
  async finalizeCompleteTask(): Promise<void> {
    try {
      if (!this.selectedTask) return;
      
      console.info('开始完成任务，任务ID:', this.selectedTask.taskId);
      
      // 获取当前用户ID
      const currentUser = UserManager.getCurrentUser();
      if (!currentUser || !currentUser.userId) {
        promptAction.showToast({ message: '用户未登录' });
        return;
      }
      
      // 调用API更新任务状态为已完成
      // 根据接口文档，使用PUT /xm/sorting/task/assign 接口
      const response = await ApiService.completeSortingTask(this.selectedTask.taskId, currentUser.userId);
      console.info('完成任务API响应:', response);
      
      if (response.code !== 200) {
        promptAction.showToast({ message: '完成任务失败：' + (response.msg || '未知错误') });
        return;
      }
      
      // 更新本地任务状态
      const index = this.tasks.findIndex(t => t.taskId === this.selectedTask?.taskId);
      if (index !== -1) {
        this.tasks[index].taskStatus = '已完成';
        this.tasks[index].sortStatus = '已完成';
        console.info('本地任务状态已更新为已完成');
      }
      
      // 更新任务列表和统计数据
      // 使用已有的currentUser变量
      if (currentUser && currentUser.userId) {
        this.assignedTasks = this.tasks.filter(t => 
          (t.taskStatus === '已分配' || t.taskStatus === 'ASSIGNED' || 
           t.taskStatus === '进行中' || t.taskStatus === '1' || t.taskStatus === 'IN_PROGRESS') && 
          t.assignUserId === currentUser.userId
        );
        
        // 统计用户正在执行的任务数量
        this.inProgressTaskCount = this.tasks.filter(t => 
          (t.taskStatus === '进行中' || t.taskStatus === '1' || t.taskStatus === 'IN_PROGRESS') && 
          t.assignUserId === currentUser.userId
        ).length;
        
        // 统计用户完成的任务数量
        this.userCompletedTasks = this.tasks.filter(t => 
          (t.taskStatus === '已完成' || t.taskStatus === '2' || t.taskStatus === 'COMPLETED') && 
          t.assignUserId === currentUser.userId
        ).length;
        
        // 统计用户正在进行的任务数量
        this.userInProgressTasks = this.inProgressTaskCount;
      }
      
      // 重新加载任务列表，确保数据与后端一致
      console.info('重新加载任务列表');
      await this.loadTasks();
      
      // 关闭弹窗
      this.showPhotoUploadDialog = false;
      
      promptAction.showToast({ message: '任务完成成功' });
      console.info('任务完成成功，页面已刷新');
    } catch (error) {
      console.error('完成任务失败:', error);
      promptAction.showToast({ message: '完成任务失败' });
    }
  }

  // 查看任务详情
  async viewTaskDetail(task: SortingTask): Promise<void> {
    this.selectedTask = task;
    
    // 加载任务的分果结果
    await this.loadTaskSortingResults(task.taskId);
    
    this.showTaskDetailDialog = true;
  }
  
  // 加载任务的分果结果
  async loadTaskSortingResults(taskId: string): Promise<void> {
    try {
      console.info('开始加载任务分果结果，任务ID:', taskId);
      // 加载已有的分果数据
      const response = await ApiService.getSortingResultList(1, 100);
      console.info('API响应:', response);
      if (response.code === 200 && response.rows) {
        console.info('所有分果结果数量:', response.rows.length);
        // 筛选出当前任务的分果结果
        this.taskSortingResults = response.rows.filter(result => {
          console.info('分果结果详情:', JSON.stringify(result));
          return result.taskId === taskId;
        });
        
        // 按更新时间排序，确保最新的结果在前面
        this.taskSortingResults.sort((a, b) => {
          const timeA = a.updateTime ? new Date(a.updateTime).getTime() : 0;
          const timeB = b.updateTime ? new Date(b.updateTime).getTime() : 0;
          return timeB - timeA; // 降序排序，最新的在前
        });
        
        console.info('任务分果结果数量:', this.taskSortingResults.length);
        console.info('任务分果结果:', JSON.stringify(this.taskSortingResults));
        
        // 检查gradeName和gradeId字段
        let totalWeight = 0;
        for (const result of this.taskSortingResults) {
          console.info('等级名称:', result.gradeName, '等级ID:', result.gradeId, '重量:', result.weight, '更新时间:', result.updateTime);
          // 测试等级推断
          const inferredGrade = this.getGradeName(result);
          console.info('推断的等级名称:', inferredGrade);
          totalWeight += result.weight || 0;
        }
        console.info('分果结果总重量:', totalWeight, 'kg');
        
        // 检查总重量是否超过任务总质量
        const taskTarget = this.selectedTask?.target || 0;
        if (taskTarget > 0 && totalWeight > taskTarget) {
          console.warn('警告：分果结果总重量超过任务总质量！', totalWeight, '>', taskTarget);
        }
      }
    } catch (error) {
      console.error('加载任务分果结果失败:', error);
      this.taskSortingResults = [];
    }
  }

  // 计算任务进度
  calculateProgress(task: SortingTask): number {
    const totalWeight = task.target || 0;
    if (totalWeight === 0) return 0;
    const sortedWeight = task.sortedWeight || 0;
    return Math.min(100, Math.round((sortedWeight / totalWeight) * 100));
  }
  
  // 获取等级名称
  getGradeName(result: SortingResult): string {
    console.info('原始等级名称:', result.gradeName, '等级ID:', result.gradeId);
    let gradeName = result.gradeName || '未知等级';
    
    // 如果gradeId存在，优先根据gradeId推断等级名称
    if (result.gradeId) {
      console.info('开始根据gradeId推断等级名称:', result.gradeId);
      switch (result.gradeId) {
        case 'GRADE001':
          gradeName = '特级果';
          console.info('推断为特级果');
          break;
        case 'GRADE002':
          gradeName = '一级果';
          console.info('推断为一级果');
          break;
        case 'GRADE003':
          gradeName = '二级果';
          console.info('推断为二级果');
          break;
        case 'GRADE004':
          gradeName = '次果';
          console.info('推断为次果');
          break;
        default:
          // 尝试根据gradeId的内容推断
          const gradeIdUpper = result.gradeId.toUpperCase();
          if (gradeIdUpper.includes('SPECIAL') || gradeIdUpper.includes('特级') || gradeIdUpper.includes('001')) {
            gradeName = '特级果';
            console.info('根据gradeId内容推断为特级果');
          } else if (gradeIdUpper.includes('FIRST') || gradeIdUpper.includes('一级') || gradeIdUpper.includes('002')) {
            gradeName = '一级果';
            console.info('根据gradeId内容推断为一级果');
          } else if (gradeIdUpper.includes('SECOND') || gradeIdUpper.includes('二级') || gradeIdUpper.includes('003')) {
            gradeName = '二级果';
            console.info('根据gradeId内容推断为二级果');
          } else if (gradeIdUpper.includes('SUB') || gradeIdUpper.includes('次') || gradeIdUpper.includes('004')) {
            gradeName = '次果';
            console.info('根据gradeId内容推断为次果');
          } else {
            // 尝试根据数字编号推断
            if (gradeIdUpper.includes('1')) {
              gradeName = '特级果';
              console.info('根据数字推断为特级果');
            } else if (gradeIdUpper.includes('2')) {
              gradeName = '一级果';
              console.info('根据数字推断为一级果');
            } else if (gradeIdUpper.includes('3')) {
              gradeName = '二级果';
              console.info('根据数字推断为二级果');
            } else if (gradeIdUpper.includes('4')) {
              gradeName = '次果';
              console.info('根据数字推断为次果');
            } else {
              gradeName = '未知等级';
              console.info('无法推断等级名称');
            }
          }
      }
    }
    console.info('最终等级名称:', gradeName);
    return gradeName;
  }
  
  // 分类和统计分果结果
  getSortedAndSummedResults(): Map<string, number> {
    console.info('开始分类和统计分果结果，结果数量:', this.taskSortingResults.length);
    const gradeMap = new Map<string, number>();
    
    for (const result of this.taskSortingResults) {
      const gradeName = this.getGradeName(result);
      const weight = result.weight || 0;
      console.info('处理分果结果 - 等级名称:', gradeName, '重量:', weight);
      
      if (gradeMap.has(gradeName)) {
        gradeMap.set(gradeName, gradeMap.get(gradeName)! + weight);
      } else {
        gradeMap.set(gradeName, weight);
      }
    }
    
    console.info('分类统计完成，Map内容:');
    gradeMap.forEach((weight, grade) => {
      console.info('  ', grade, ':', weight, 'kg');
    });
    
    return gradeMap;
  }
  
  // 获取按顺序排列的等级数据
  getOrderedGradeData(): Array<GradeData> {
    console.info('开始获取按顺序排列的等级数据');
    const gradeMap = this.getSortedAndSummedResults();
    const gradeOrder = ['特级果', '一级果', '二级果', '次果'];
    const orderedData: Array<GradeData> = [];
    
    console.info('Map中的等级:', Array.from(gradeMap.keys()));
    
    // 按顺序添加主要等级
    for (const grade of gradeOrder) {
      if (gradeMap.has(grade)) {
        const gradeData: GradeData = {grade: grade, weight: gradeMap.get(grade)!};
        orderedData.push(gradeData);
        console.info('添加等级数据:', grade, gradeMap.get(grade), 'kg');
      }
    }
    
    // 添加其他等级
    for (const grade of gradeMap.keys()) {
      if (!gradeOrder.includes(grade)) {
        const gradeData: GradeData = {grade: grade, weight: gradeMap.get(grade)!};
        orderedData.push(gradeData);
        console.info('添加其他等级数据:', grade, gradeMap.get(grade), 'kg');
      }
    }
    
    console.info('最终排序后的等级数据数量:', orderedData.length);
    orderedData.forEach((item, index) => {
      console.info('  [', index, ']', item.grade, ':', item.weight, 'kg');
    });
    
    return orderedData;
  }

  build() {
    Stack({ alignContent: Alignment.Bottom }) {
      // 主内容区域
      if (this.currentTabIndex === 0) {
        this.HomePage()
      } else if (this.currentTabIndex === 1) {
        this.TaskManagementPage()
      } else if (this.currentTabIndex === 2) {
        this.TaskReceivePage()
      } else {
        this.ProfilePage()
      }

      // 底部导航栏-固定在底部
      this.BottomNavigation()

      // 等级录入弹窗
      if (this.showGradeInputDialog) {
        this.GradeInputDialog()
      }

      // 次品统计弹窗
      if (this.showDefectDialog) {
        this.DefectStatsDialog()
      }

      // 质检复核弹窗
      if (this.showReviewDialog) {
        this.QualityReviewDialog()
      }

      // 照片上传弹窗
      if (this.showPhotoUploadDialog) {
        this.PhotoUploadDialog()
      }

      // 任务详情弹窗
      if (this.showTaskDetailDialog) {
        this.TaskDetailDialog()
      }

      // 异常上报弹窗
      if (this.showExceptionDialog) {
        this.ExceptionReportDialog()
      }

      // 批次交接弹窗
      if (this.showBatchHandoverDialog) {
        this.BatchHandoverDialog()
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
    .width('100%')
    .height('100%')
    .backgroundColor(COLORS.background)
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
                Text('如何完成分果任务？')
                  .fontSize(16)
                  .fontWeight(FontWeight.Medium)
                  .fontColor(COLORS.textPrimary)
                Text('1. 在"接收任务"页面选择待执行的任务\n2. 点击"接单"按钮接受任务\n3. 前往指定位置进行水果分拣\n4. 录入各等级水果数量\n5. 完成分拣后上传凭证照片\n6. 点击"完成任务"结束任务')
                  .fontSize(14)
                  .fontColor(COLORS.textSecondary)
                  .textAlign(TextAlign.Start)
              }
              .width('100%')
              .padding(16)
              .backgroundColor(COLORS.background)
              .borderRadius(12)

              Column({ space: 8 }) {
                Text('如何进行批次交接？')
                  .fontSize(16)
                  .fontWeight(FontWeight.Medium)
                  .fontColor(COLORS.textPrimary)
                Text('1. 在"批次交接"页面输入批次号\n2. 输入交接重量和接收人\n3. 点击"确认交接"完成操作')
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
                Text('工资由基本工资、绩效奖金和加班费组成。完成分果任务可获得劳务费，具体金额根据任务难度和分拣数量计算。')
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
                Text('🍊')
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
              Text('©2026 果蔬产销一体化系统')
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
          console.info('刷新完成');
        })
    }
    .width('100%')
    .padding(20)
    .backgroundColor(COLORS.primary)
    .justifyContent(FlexAlign.SpaceBetween)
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
        Text('已分拣')
          .fontSize(14)
          .fontColor('#666')
        Text(this.formatWeight(this.userSortedWeight))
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

      if (this.tasks.filter(task => task.assignUserId === UserManager.getCurrentUser()?.userId).length === 0) {
        Text('暂无任务')
          .fontSize(16)
          .fontColor(COLORS.textSecondary)
          .width('100%')
          .textAlign(TextAlign.Center)
          .padding({ top: 40, bottom: 40 })
      } else {
        ForEach(this.tasks.filter(task => task.assignUserId === UserManager.getCurrentUser()?.userId).slice(0, 2), (task: SortingTask) => {
          Column() {
            Row() {
              Text(task.taskName || '任务')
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
            
            Text(`水果类型: ${task.fruitType || '未知'}`)
              .fontSize(14)
              .fontColor(COLORS.textSecondary)
              .width('100%')
              .margin({ top: 8 })
            
            Row() {
              Text(`总重量: ${task.target || 0}kg`)
                .fontSize(14)
                .fontColor(COLORS.textSecondary)
                .layoutWeight(1)
              Text(`已分拣: ${task.sortedWeight || 0}kg`)
                .fontSize(14)
                .fontColor(COLORS.textSecondary)
            }
            .width('100%')
            .margin({ top: 8 })
            
            Row() {
              Text(`进度: ${task.progress || 0}%`)
                .fontSize(14)
                .fontColor(COLORS.textSecondary)
                .layoutWeight(1)
              Text(`优先级: 中`)
                .fontSize(14)
                .fontColor(COLORS.textSecondary)
            }
            .width('100%')
            .margin({ top: 8 })
            
            Row({ space: 8 }) {
              if (task.taskStatus === '待处理' || task.taskStatus === '待分配' || task.taskStatus === '0' || task.taskStatus === 'PENDING') {
                Button('接收任务')
                  .height(36)
                  .padding({ left: 16, right: 16 })
                  .backgroundColor(COLORS.success)
                  .fontColor('#FFFFFF')
                  .fontSize(14)
                  .borderRadius(18)
                  .onClick(() => this.acceptTask(task))
              } else if (task.taskStatus === '已分配' || task.taskStatus === 'ASSIGNED') {
                Button('开始任务')
                  .height(36)
                  .padding({ left: 16, right: 16 })
                  .backgroundColor(COLORS.secondary)
                  .fontColor('#FFFFFF')
                  .fontSize(14)
                  .borderRadius(18)
                  .onClick(() => this.startTask(task))
              } else if (task.taskStatus === '进行中' || task.taskStatus === '1' || task.taskStatus === 'IN_PROGRESS') {
                Button('分果录入')
                  .height(36)
                  .padding({ left: 16, right: 16 })
                  .backgroundColor(COLORS.primary)
                  .fontColor('#FFFFFF')
                  .fontSize(14)
                  .borderRadius(18)
                  .onClick(async () => await this.showGradeInput(task))
                Button('异常上报')
                  .height(36)
                  .padding({ left: 16, right: 16 })
                  .backgroundColor(COLORS.error)
                  .fontColor('#FFFFFF')
                  .fontSize(14)
                  .borderRadius(18)
                  .onClick(() => this.showExceptionReport(task))
                Button('完成任务')
                  .height(36)
                  .padding({ left: 16, right: 16 })
                  .backgroundColor(COLORS.success)
                  .fontColor('#FFFFFF')
                  .fontSize(14)
                  .borderRadius(18)
                  .onClick(() => this.completeTask(task))
              }
            }
            .width('100%')
            .margin({ top: 12 })
          }
          .width('100%')
          .padding(16)
          .margin({ left: 16, right: 16, bottom: 8 })
          .backgroundColor(COLORS.surface)
          .borderRadius(12)
          .shadow({ radius: 4, color: 'rgba(0,0,0,0.1)', offsetX: 0, offsetY: 2 })
          .onClick(() => this.viewTaskDetail(task))
        })
      }
    }
    .width('100%')
  }

  // 任务管理页面
  @Builder
  TaskManagementPage() {
    Column() {
      if (this.isLoading) {
        // 加载中状态
        Column() {
          Text('加载中...')
            .fontSize(16)
            .fontColor(COLORS.textSecondary)
        }
        .width('100%')
        .height('100%')
        .justifyContent(FlexAlign.Center)
        .alignItems(HorizontalAlign.Center)
      } else if (this.userInProgressTasks === 0 && this.userCompletedTasks === 0) {
        // 无任务状态
        Column() {
          Text('暂无任务')
            .fontSize(16)
            .fontColor(COLORS.textSecondary)
          Button('刷新')
            .height(40)
            .padding({ left: 24, right: 24 })
            .backgroundColor(COLORS.primary)
            .fontColor('#FFFFFF')
            .fontSize(14)
            .borderRadius(20)
            .margin({ top: 20 })
            .onClick(() => this.loadTasks())
        }
        .width('100%')
        .height('100%')
        .justifyContent(FlexAlign.Center)
        .alignItems(HorizontalAlign.Center)
      } else {
        // 有任务状态
        Column() {
          // 筛选和搜索栏
          Column() {
            // 搜索框
            Row({ space: 8 }) {
              Row() {
                Image('/common/icon_search.png')
                  .width(20)
                  .height(20)
                  .margin({ left: 12 })
                TextInput({
                  placeholder: '搜索任务...',
                  text: this.searchKeyword
                })
                  .layoutWeight(1)
                  .height(40)
                  .backgroundColor('transparent')
                  .placeholderColor(COLORS.textSecondary)
                  .fontColor(COLORS.textPrimary)
                  .onChange((value: string) => {
                  this.searchKeyword = value;
                  // 当搜索框清空时，自动刷新筛选结果
                  if (value.trim() === '') {
                    this.currentSearchKeyword = '';
                    console.info('搜索框已清空，显示所有数据');
                  }
                })
              }
              .layoutWeight(1)
              .backgroundColor(COLORS.surface)
              .borderRadius(20)
              .alignItems(1)
              
              Button('搜索')
                .height(40)
                .padding({ left: 16, right: 16 })
                .backgroundColor(COLORS.primary)
                .fontColor('#FFFFFF')
                .fontSize(14)
                .borderRadius(20)
                .onClick(() => {
                  // 搜索按钮点击事件，将搜索关键词赋值给currentSearchKeyword
                  this.currentSearchKeyword = this.searchKeyword;
                  console.info('搜索关键词:', this.currentSearchKeyword);
                })
            }
            .width('100%')
            .height(40)
            .margin({ left: 16, right: 16, top: 16 })

            // 筛选标签
            Row({ space: 8 }) {
              Button('全部')
                .height(32)
                .padding({ left: 16, right: 16 })
                .backgroundColor(this.taskFilter === 'all' ? COLORS.primary : COLORS.surface)
                .fontColor(this.taskFilter === 'all' ? '#FFFFFF' : COLORS.textPrimary)
                .fontSize(14)
                .borderRadius(16)
                .onClick(() => {
                  this.taskFilter = 'all';
                })
              Button('进行中')
                .height(32)
                .padding({ left: 16, right: 16 })
                .backgroundColor(this.taskFilter === 'inProgress' ? COLORS.primary : COLORS.surface)
                .fontColor(this.taskFilter === 'inProgress' ? '#FFFFFF' : COLORS.textPrimary)
                .fontSize(14)
                .borderRadius(16)
                .onClick(() => {
                  this.taskFilter = 'inProgress';
                })
              Button('已完成')
                .height(32)
                .padding({ left: 16, right: 16 })
                .backgroundColor(this.taskFilter === 'completed' ? COLORS.primary : COLORS.surface)
                .fontColor(this.taskFilter === 'completed' ? '#FFFFFF' : COLORS.textPrimary)
                .fontSize(14)
                .borderRadius(16)
                .onClick(() => {
                  this.taskFilter = 'completed';
                })
            }
            .width('100%')
            .padding({ left: 16, right: 16, top: 12 })
          }
          .width('100%')

          // 任务列表
          List() {
            // 进行中任务标题
            if (this.userInProgressTasks > 0 && (this.taskFilter === 'all' || this.taskFilter === 'inProgress')) {
              ListItem() {
                Row() {
                  Text('进行中任务')
                    .fontSize(18)
                    .fontWeight(FontWeight.Bold)
                    .fontColor(COLORS.textPrimary)

                  Text(`共${this.userInProgressTasks}个任务`)
                    .fontSize(12)
                    .fontColor(COLORS.textSecondary)
                    .margin({ left: 12 })
                }
                .width('100%')
                .padding({ left: 16, right: 16, top: 16 })
                .alignItems(1)
              }

              // 进行中任务列表
              ForEach(this.assignedTasks.filter(task => {
                const isInProgress = task.taskStatus === '进行中' || task.taskStatus === '1' || task.taskStatus === 'IN_PROGRESS';
                const matchesSearch = !this.currentSearchKeyword || 
                  (task.taskName || '').toLowerCase().includes(this.currentSearchKeyword.toLowerCase()) ||
                  (task.fruitType || '').toLowerCase().includes(this.currentSearchKeyword.toLowerCase()) ||
                  (task.batchNo || '').toLowerCase().includes(this.currentSearchKeyword.toLowerCase());
                return isInProgress && matchesSearch;
              }), (task: SortingTask) => {
                ListItem() {
                  this.TaskCard(task)
                }
                .padding({ left: 16, right: 16, bottom: 12 })
              })
            }

            // 已完成任务标题
            if (this.userCompletedTasks > 0 && (this.taskFilter === 'all' || this.taskFilter === 'completed')) {
              ListItem() {
                Row() {
                  Text('已完成任务')
                    .fontSize(18)
                    .fontWeight(FontWeight.Bold)
                    .fontColor(COLORS.textPrimary)

                  Text(`共${this.userCompletedTasks}个任务`)
                    .fontSize(12)
                    .fontColor(COLORS.textSecondary)
                    .margin({ left: 12 })
                }
                .width('100%')
                .padding({ left: 16, right: 16, top: 8 })
                .alignItems(1)
              }

              // 已完成任务列表
              ForEach(this.tasks.filter(task => {
                const isCompleted = task.taskStatus === '已完成' || task.taskStatus === '2' || task.taskStatus === 'COMPLETED';
                const isUserTask = task.assignUserId === UserManager.getCurrentUser()?.userId;
                const matchesSearch = !this.currentSearchKeyword || 
                  (task.taskName || '').toLowerCase().includes(this.currentSearchKeyword.toLowerCase()) ||
                  (task.fruitType || '').toLowerCase().includes(this.currentSearchKeyword.toLowerCase()) ||
                  (task.batchNo || '').toLowerCase().includes(this.currentSearchKeyword.toLowerCase());
                return isCompleted && isUserTask && matchesSearch;
              }), (task: SortingTask) => {
                ListItem() {
                  this.TaskCard(task)
                }
                .padding({ left: 16, right: 16, bottom: 12 })
              })
            }

            // 无符合条件的任务
            if ((this.taskFilter === 'inProgress' && this.userInProgressTasks === 0) ||
                (this.taskFilter === 'completed' && this.userCompletedTasks === 0) ||
                (this.currentSearchKeyword && this.tasks.filter(task => {
                  const isUserTask = task.assignUserId === UserManager.getCurrentUser()?.userId;
                  const matchesStatus = this.taskFilter === 'all' ||
                    (this.taskFilter === 'inProgress' && (task.taskStatus === '进行中' || task.taskStatus === '1' || task.taskStatus === 'IN_PROGRESS')) ||
                    (this.taskFilter === 'completed' && (task.taskStatus === '已完成' || task.taskStatus === '2' || task.taskStatus === 'COMPLETED'));
                  const matchesSearch = !this.currentSearchKeyword || 
                    (task.taskName || '').toLowerCase().includes(this.currentSearchKeyword.toLowerCase()) ||
                    (task.fruitType || '').toLowerCase().includes(this.currentSearchKeyword.toLowerCase()) ||
                    (task.batchNo || '').toLowerCase().includes(this.currentSearchKeyword.toLowerCase());
                  return isUserTask && matchesStatus && matchesSearch;
                }).length === 0)) {
              ListItem() {
                Column() {
                  Text('暂无符合条件的任务')
                    .fontSize(16)
                    .fontColor(COLORS.textSecondary)
                    .textAlign(TextAlign.Center)
                    .padding({ top: 40, bottom: 40 })
                }
                .width('100%')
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
          .backgroundColor(COLORS.background)
        }
        .width('100%')
        .height('100%')
      }
    }
    .width('100%')
    .height('100%')
  }

  // 任务卡片
  @Builder
  TaskCard(task: SortingTask) {
    Column() {
      Row() {
        Text(task.taskName || '任务')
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
      
      Text(`水果类型: ${task.fruitType || '未知'}`)
        .fontSize(14)
        .fontColor(COLORS.textSecondary)
        .width('100%')
        .margin({ top: 8 })
      
      Row() {
        Text(`总重量: ${task.target || 0}kg`)
          .fontSize(14)
          .fontColor(COLORS.textSecondary)
          .layoutWeight(1)
        Text(`已分拣: ${task.sortedWeight || 0}kg`)
          .fontSize(14)
          .fontColor(COLORS.textSecondary)
      }
      .width('100%')
      .margin({ top: 8 })
      
      Row() {
        Text(`进度: ${task.progress || 0}%`)
          .fontSize(14)
          .fontColor(COLORS.textSecondary)
          .layoutWeight(1)
        Text(`优先级: 中`)
          .fontSize(14)
          .fontColor(COLORS.textSecondary)
      }
      .width('100%')
      .margin({ top: 8 })
      
      Row({ space: 8 }) {
        if (task.taskStatus === '进行中' || task.taskStatus === '1' || task.taskStatus === 'IN_PROGRESS') {
          Button('分果录入')
            .height(36)
            .padding({ left: 16, right: 16 })
            .backgroundColor(COLORS.primary)
            .fontColor('#FFFFFF')
            .fontSize(14)
            .borderRadius(18)
            .onClick(async () => await this.showGradeInput(task))
          
          Button('异常上报')
            .height(36)
            .padding({ left: 16, right: 16 })
            .backgroundColor(COLORS.error)
            .fontColor('#FFFFFF')
            .fontSize(14)
            .borderRadius(18)
            .onClick(() => this.showExceptionReport(task))
          
          Button('完成任务')
            .height(36)
            .padding({ left: 16, right: 16 })
            .backgroundColor(COLORS.success)
            .fontColor('#FFFFFF')
            .fontSize(14)
            .borderRadius(18)
            .onClick(() => {
              this.selectedTask = task;
              this.showPhotoUploadDialog = true;
            })
        } else if (task.taskStatus === '待处理' || task.taskStatus === '待分配' || task.taskStatus === '0' || task.taskStatus === 'PENDING') {
          Button('接收任务')
            .height(36)
            .padding({ left: 16, right: 16 })
            .backgroundColor(COLORS.success)
            .fontColor('#FFFFFF')
            .fontSize(14)
            .borderRadius(18)
            .onClick(() => this.acceptTask(task))
        } else if (task.taskStatus === '已分配' || task.taskStatus === 'ASSIGNED') {
          Button('开始任务')
            .height(36)
            .padding({ left: 16, right: 16 })
            .backgroundColor(COLORS.secondary)
            .fontColor('#FFFFFF')
            .fontSize(14)
            .borderRadius(18)
            .onClick(() => this.startTask(task))
        }
      }
      .width('100%')
      .margin({ top: 12 })
    }
    .width('100%')
    .padding(16)
    .backgroundColor(COLORS.surface)
    .borderRadius(12)
    .borderWidth(2)
    .onClick(() => this.viewTaskDetail(task))
    .borderColor(
      task.taskStatus === '进行中' || task.taskStatus === '1' || task.taskStatus === 'IN_PROGRESS' ? COLORS.info :
      task.taskStatus === '已完成' || task.taskStatus === '2' || task.taskStatus === 'COMPLETED' ? COLORS.success :
      task.taskStatus === '待处理' || task.taskStatus === '待分配' || task.taskStatus === '0' || task.taskStatus === 'PENDING' ? COLORS.warning :
      COLORS.border
    )
    .shadow({ radius: 4, color: 'rgba(0,0,0,0.1)', offsetX: 0, offsetY: 2 })
  }

  // 任务接收页面
  @Builder
  TaskReceivePage() {
    Column() {
      Text('待接收任务')
        .fontSize(20)
        .fontWeight(FontWeight.Bold)
        .fontColor(COLORS.textPrimary)
        .width('100%')
        .padding({ top: 20, left: 16, right: 16, bottom: 12 })
      
      if (this.pendingTasks.length === 0) {
        Text('暂无待接收任务')
          .fontSize(16)
          .fontColor(COLORS.textSecondary)
          .width('100%')
          .textAlign(TextAlign.Center)
          .padding({ top: 40, bottom: 40 })
      } else {
        List() {
          ForEach(this.pendingTasks, (task: SortingTask) => {
            ListItem() {
              Column() {
                Row() {
                  Text(task.taskName || '任务')
                    .fontSize(16)
                    .fontWeight(FontWeight.Medium)
                    .fontColor(COLORS.textPrimary)
                    .layoutWeight(1)
                  Text(task.taskStatus || '未知')
                    .fontSize(12)
                    .fontColor(COLORS.warning)
                    .padding({ left: 8, right: 8, top: 4, bottom: 4 })
                    .backgroundColor('rgba(255,152,0,0.1)')
                    .borderRadius(4)
                }
                .width('100%')
                
                Text(`水果类型: ${task.fruitType || '未知'}`)
                  .fontSize(14)
                  .fontColor(COLORS.textSecondary)
                  .width('100%')
                  .margin({ top: 8 })
                
                Row() {
                  Text(`总重量: ${task.taskQuantity || 0}kg`)
                    .fontSize(14)
                    .fontColor(COLORS.textSecondary)
                    .layoutWeight(1)
                  Text(`优先级: 中`)
                    .fontSize(14)
                    .fontColor(COLORS.textSecondary)
                }
                .width('100%')
                .margin({ top: 8 })
                
                Text(`创建时间: ${task.createTime || '未知'}`)
                  .fontSize(14)
                  .fontColor(COLORS.textSecondary)
                  .width('100%')
                  .margin({ top: 8 })
                
                Button('接收任务')
                  .width('100%')
                  .height(40)
                  .backgroundColor(COLORS.success)
                  .fontColor('#FFFFFF')
                  .fontSize(16)
                  .fontWeight(FontWeight.Medium)
                  .borderRadius(20)
                  .margin({ top: 12 })
                  .onClick(() => this.acceptTask(task))
              }
              .width('100%')
              .padding(16)
              .backgroundColor(COLORS.surface)
              .borderRadius(12)
              .borderWidth(2)
              .borderColor(COLORS.warning)
              .shadow({ radius: 4, color: 'rgba(0,0,0,0.1)', offsetX: 0, offsetY: 2 })
            }
            .padding({ left: 16, right: 16, bottom: 12 })
          })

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
        .backgroundColor(COLORS.background)
      }
    }
    .width('100%')
    .height('100%')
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
              Text('已分拣')
                .fontSize(14)
                .fontColor('#666')
              Text(this.formatWeight(this.totalSortedWeight))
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
            this.AttendanceFunctionItem('考勤记录', '📅')
            this.SettingFunctionItem('设置', '⚙️')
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

        // 底部留白
        Blank()
          .height(80)
      }
      .width('100%')
      .padding({ bottom: 16 })
      .backgroundColor(COLORS.background)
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

  // 考勤记录功能项
  @Builder
  AttendanceFunctionItem(name: string, icon: string) {
    Row() {
      Row() {
        Text(icon)
          .fontSize(20)
      }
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
        url: 'pages/AttendanceRecord'
      });
    })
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

  // 提交等级录入数据
  async submitGradeInput(): Promise<void> {
    try {
      const currentUser = UserManager.getCurrentUser();
      if (!currentUser || !currentUser.userId) {
        promptAction.showToast({ message: '用户未登录' });
        return;
      }
      
      const taskId = this.selectedTask?.taskId || '';
      if (!taskId) {
        promptAction.showToast({ message: '任务ID不能为空' });
        return;
      }
      
      // 检查是否有数据需要提交
      if (this.specialGrade === 0 && this.firstGrade === 0 && this.secondGrade === 0 && this.subGrade === 0) {
        promptAction.showToast({ message: '请至少输入一种等级的重量' });
        return;
      }
      
      // 计算本次提交的总分拣量
      const currentSubmitWeight = this.specialGrade + this.firstGrade + this.secondGrade + this.subGrade;
      
      // 获取任务的总质量
      const taskTarget = this.selectedTask?.target || 0;
      
      // 获取当前已分拣的重量
      const currentSortedWeight = this.selectedTask?.sortedWeight || 0;
      
      // 计算提交后的总分拣量
      const totalAfterSubmit = currentSortedWeight + currentSubmitWeight;
      
      console.info('分拣量检查:', {
        taskTarget: taskTarget,
        currentSortedWeight: currentSortedWeight,
        currentSubmitWeight: currentSubmitWeight,
        totalAfterSubmit: totalAfterSubmit
      });
      
      // 检查分拣量是否超过总质量
      if (taskTarget > 0 && totalAfterSubmit > taskTarget) {
        promptAction.showToast({ message: `分拣量不能超过任务总质量(${taskTarget}kg)，当前已分拣${currentSortedWeight}kg，本次提交${currentSubmitWeight}kg，超出${totalAfterSubmit - taskTarget}kg` });
        return;
      }
      
      // 额外检查：本次提交的分拣量是否超过任务总质量
      if (taskTarget > 0 && currentSubmitWeight > taskTarget) {
        promptAction.showToast({ message: `本次提交的分拣量(${currentSubmitWeight}kg)不能超过任务总质量(${taskTarget}kg)` });
        return;
      }
      
      // 确保等级列表已加载
      if (this.gradeList.length === 0) {
        await this.loadSortingGrades();
      }
      
      const recordTime = this.formatDateTime(new Date());
      
      console.info('开始提交分果数据:', {
        taskId: taskId,
        specialGrade: this.specialGrade,
        firstGrade: this.firstGrade,
        secondGrade: this.secondGrade,
        subGrade: this.subGrade,
        recordUserId: currentUser.userId,
        recordTime: recordTime,
        gradeList: this.gradeList
      });
      
      // 提交特级果数据
      if (this.specialGrade > 0) {
        // 查找特级果的等级ID
        const specialGradeItem = this.gradeList.find(grade => grade.gradeName === '特级果');
        const specialGradeId = specialGradeItem?.gradeId || 'GRADE001';
        const specialGradeName = specialGradeItem?.gradeName || '特级果';
        
        console.info('提交特级果数据:', this.specialGrade, 'gradeId:', specialGradeId);
        const response1 = await ApiService.submitSortingResult({
          taskId: taskId,
          gradeId: specialGradeId,
          gradeName: specialGradeName,
          quantity: this.specialGrade,
          weight: this.specialGrade, // 使用重量作为数量
          badWeight: 0,
          recordUserId: currentUser.userId,
          recordTime: recordTime,
          remark: '特级果'
        });
        console.info('特级果提交结果:', response1);
      }
      
      // 提交一级果数据
      if (this.firstGrade > 0) {
        // 查找一级果的等级ID
        const firstGradeItem = this.gradeList.find(grade => grade.gradeName === '一级果');
        const firstGradeId = firstGradeItem?.gradeId || 'GRADE002';
        const firstGradeName = firstGradeItem?.gradeName || '一级果';
        
        console.info('提交一级果数据:', this.firstGrade, 'gradeId:', firstGradeId);
        const response2 = await ApiService.submitSortingResult({
          taskId: taskId,
          gradeId: firstGradeId,
          gradeName: firstGradeName,
          quantity: this.firstGrade,
          weight: this.firstGrade, // 使用重量作为数量
          badWeight: 0,
          recordUserId: currentUser.userId,
          recordTime: recordTime,
          remark: '一级果'
        });
        console.info('一级果提交结果:', response2);
      }
      
      // 提交二级果数据
      if (this.secondGrade > 0) {
        // 查找二级果的等级ID
        const secondGradeItem = this.gradeList.find(grade => grade.gradeName === '二级果');
        const secondGradeId = secondGradeItem?.gradeId || 'GRADE003';
        const secondGradeName = secondGradeItem?.gradeName || '二级果';
        
        console.info('提交二级果数据:', this.secondGrade, 'gradeId:', secondGradeId);
        const response3 = await ApiService.submitSortingResult({
          taskId: taskId,
          gradeId: secondGradeId,
          gradeName: secondGradeName,
          quantity: this.secondGrade,
          weight: this.secondGrade, // 使用重量作为数量
          badWeight: 0,
          recordUserId: currentUser.userId,
          recordTime: recordTime,
          remark: '二级果'
        });
        console.info('二级果提交结果:', response3);
      }
      
      // 提交次果数据
      if (this.subGrade > 0) {
        // 查找次果的等级ID
        const subGradeItem = this.gradeList.find(grade => grade.gradeName === '次果');
        const subGradeId = subGradeItem?.gradeId || 'GRADE004';
        const subGradeName = subGradeItem?.gradeName || '次果';
        
        console.info('提交次果数据:', this.subGrade, 'gradeId:', subGradeId);
        const response4 = await ApiService.submitSortingResult({
          taskId: taskId,
          gradeId: subGradeId,
          gradeName: subGradeName,
          quantity: 0,
          weight: 0,
          badWeight: this.subGrade,
          recordUserId: currentUser.userId,
          recordTime: recordTime,
          remark: '次果'
        });
        console.info('次果提交结果:', response4);
      }
      
      // 所有数据提交成功
      console.info('所有分果数据提交成功');
      this.showGradeInputDialog = false;
      promptAction.showToast({ message: '等级录入成功' });
      
      // 重新加载任务数据和分果结果数据，确保界面数据与后端一致
      console.info('重新加载任务数据');
      await this.loadTasks();
      console.info('重新加载分果结果数据');
      await this.loadSortingResults(currentUser.userId);
    } catch (error) {
      console.error('等级录入失败:', error);
      promptAction.showToast({ message: '等级录入失败' });
    }
  }

  // 等级录入弹窗
  @Builder
  GradeInputDialog() {
    Column() {
      Column() {
        // 弹窗标题
        Text('等级录入')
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
          text: this.selectedTask?.taskId || ''
        })
          .width('100%')
          .height(40)
          .border({ width: 1, color: COLORS.divider })
          .borderRadius(8)
          .padding({ left: 12, right: 12 })
          .backgroundColor(COLORS.surface)
          .margin({ bottom: 16 })

        // 水果类型
        Text('水果类型')
          .fontSize(14)
          .fontColor(COLORS.textSecondary)
          .margin({ bottom: 8 })
        TextInput({
          text: this.selectedTask?.fruitType || '未知'
        })
          .width('100%')
          .height(40)
          .border({ width: 1, color: COLORS.divider })
          .borderRadius(8)
          .padding({ left: 12, right: 12 })
          .backgroundColor(COLORS.surface)
          .margin({ bottom: 16 })

        // 特级果
        Text('特级果')
          .fontSize(14)
          .fontColor(COLORS.textSecondary)
          .margin({ bottom: 8 })
        TextInput({
          placeholder: '请输入重量 (kg)',
          text: this.specialGrade.toString()
        })
          .width('100%')
          .height(40)
          .border({ width: 1, color: COLORS.divider })
          .borderRadius(8)
          .padding({ left: 12, right: 12 })
          .backgroundColor(COLORS.surface)
          .margin({ bottom: 16 })
          .onChange((value: string) => {
            this.specialGrade = parseInt(value) || 0;
          })

        // 一级果
        Text('一级果')
          .fontSize(14)
          .fontColor(COLORS.textSecondary)
          .margin({ bottom: 8 })
        TextInput({
          placeholder: '请输入重量 (kg)',
          text: this.firstGrade.toString()
        })
          .width('100%')
          .height(40)
          .border({ width: 1, color: COLORS.divider })
          .borderRadius(8)
          .padding({ left: 12, right: 12 })
          .backgroundColor(COLORS.surface)
          .margin({ bottom: 16 })
          .onChange((value: string) => {
            this.firstGrade = parseInt(value) || 0;
          })

        // 二级果
        Text('二级果')
          .fontSize(14)
          .fontColor(COLORS.textSecondary)
          .margin({ bottom: 8 })
        TextInput({
          placeholder: '请输入重量 (kg)',
          text: this.secondGrade.toString()
        })
          .width('100%')
          .height(40)
          .border({ width: 1, color: COLORS.divider })
          .borderRadius(8)
          .padding({ left: 12, right: 12 })
          .backgroundColor(COLORS.surface)
          .margin({ bottom: 16 })
          .onChange((value: string) => {
            this.secondGrade = parseInt(value) || 0;
          })

        // 次果
        Text('次果')
          .fontSize(14)
          .fontColor(COLORS.textSecondary)
          .margin({ bottom: 8 })
        TextInput({
          placeholder: '请输入重量 (kg)',
          text: this.subGrade.toString()
        })
          .width('100%')
          .height(40)
          .border({ width: 1, color: COLORS.divider })
          .borderRadius(8)
          .padding({ left: 12, right: 12 })
          .backgroundColor(COLORS.surface)
          .margin({ bottom: 20 })
          .onChange((value: string) => {
            this.subGrade = parseInt(value) || 0;
          })

        // 按钮区域
        Row({
          space: 12
        }) {
          Button('取消')
            .width('48%')
            .height(44)
            .backgroundColor(COLORS.surface)
            .fontColor(COLORS.textPrimary)
            .border({ width: 1, color: COLORS.divider })
            .borderRadius(8)
            .fontSize(16)
            .onClick(() => {
              this.showGradeInputDialog = false;
            })
          Button('提交')
            .width('48%')
            .height(44)
            .backgroundColor(COLORS.secondary)
            .fontColor('#FFFFFF')
            .borderRadius(8)
            .fontSize(16)
            .onClick(() => {
              this.submitGradeInput();
            })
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

  // 提交次品统计数据
  async submitDefectStats(): Promise<void> {
    try {
      // 调用API提交次品统计数据
      const response = await ApiService.submitLossRecord({
        taskId: this.selectedTask?.taskId || '',
        lossType: this.defectType,
        lossQuantity: this.defectCount,
        lossReason: this.defectReason
      });
      if (response.code === 200) {
        this.showDefectDialog = false;
        promptAction.showToast({ message: '次品统计成功' });
        // 重新加载任务列表
        this.loadTasks();
      } else {
        promptAction.showToast({ message: response.msg || '次品统计失败' });
      }
    } catch (error) {
      console.error('次品统计失败:', error);
      promptAction.showToast({ message: '次品统计失败' });
    }
  }

  // 次品统计弹窗
  @Builder
  DefectStatsDialog() {
    Column() {
      Text('次品统计')
        .fontSize(18)
        .fontWeight(FontWeight.Bold)
        .fontColor(COLORS.textPrimary)
        .margin({ bottom: 20 })

      Text('任务ID')
        .fontSize(14)
        .fontColor(COLORS.textSecondary)
        .margin({ bottom: 8 })
      TextInput({
        placeholder: '请输入任务ID'
      })
        .width('100%')
        .height(40)
        .border({ width: 1, color: COLORS.divider })
        .borderRadius(8)
        .margin({ bottom: 16 })

      Text('次品类型')
        .fontSize(14)
        .fontColor(COLORS.textSecondary)
        .margin({ bottom: 8 })
      TextInput({
        placeholder: '请输入次品类型',
        text: this.defectType
      })
        .width('100%')
        .height(40)
        .border({ width: 1, color: COLORS.divider })
        .borderRadius(8)
        .margin({ bottom: 16 })

      Text('数量')
        .fontSize(14)
        .fontColor(COLORS.textSecondary)
        .margin({ bottom: 8 })
      TextInput({
        placeholder: '请输入数量',
        text: this.defectCount.toString()
      })
        .width('100%')
        .height(40)
        .border({ width: 1, color: COLORS.divider })
        .borderRadius(8)
        .margin({ bottom: 16 })

      Text('原因')
        .fontSize(14)
        .fontColor(COLORS.textSecondary)
        .margin({ bottom: 8 })
      TextInput({
        placeholder: '请输入原因',
        text: this.defectReason
      })
        .width('100%')
        .height(80)
        .border({ width: 1, color: COLORS.divider })
        .borderRadius(8)
        .margin({ bottom: 16 })

      Row({
        space: 12
      }) {
        Button('取消')
          .width('48%')
          .height(40)
          .backgroundColor(COLORS.surface)
          .fontColor(COLORS.textPrimary)
          .border({ width: 1, color: COLORS.divider })
          .borderRadius(8)
          .onClick(() => {
            this.showDefectDialog = false;
          })
        Button('提交')
          .width('48%')
          .height(40)
          .backgroundColor(COLORS.secondary)
          .fontColor('#FFFFFF')
          .borderRadius(8)
          .onClick(() => {
            this.submitDefectStats();
          })
      }
      .width('100%')
    }
    .width('80%')
    .backgroundColor(COLORS.surface)
    .borderRadius(12)
    .padding(20)
  }

  // 提交质检复核数据
  async submitQualityReviewData(): Promise<void> {
    try {
      // 调用API提交质检复核数据
      const response = await ApiService.submitSortingReview({
        taskId: this.selectedTask?.taskId || '',
        reviewStatus: this.reviewResult ? '通过' : '不通过',
        reviewComment: this.reviewComment
      });
      if (response.code === 200) {
        this.showReviewDialog = false;
        promptAction.showToast({ message: '质检复核成功' });
        // 重新加载任务列表
        this.loadTasks();
      } else {
        promptAction.showToast({ message: response.msg || '质检复核失败' });
      }
    } catch (error) {
      console.error('质检复核失败:', error);
      promptAction.showToast({ message: '质检复核失败' });
    }
  }

  // 质检复核弹窗
  @Builder
  QualityReviewDialog() {
    Column() {
      Text('质检复核')
        .fontSize(18)
        .fontWeight(FontWeight.Bold)
        .fontColor(COLORS.textPrimary)
        .margin({ bottom: 20 })

      Text('任务ID')
        .fontSize(14)
        .fontColor(COLORS.textSecondary)
        .margin({ bottom: 8 })
      TextInput({
        placeholder: '请输入任务ID'
      })
        .width('100%')
        .height(40)
        .border({ width: 1, color: COLORS.divider })
        .borderRadius(8)
        .margin({ bottom: 16 })

      Text('复核结果')
        .fontSize(14)
        .fontColor(COLORS.textSecondary)
        .margin({ bottom: 8 })
      Row({
        space: 16
      }) {
        Button(this.reviewResult ? '通过' : '不通过')
          .width('48%')
          .height(40)
          .backgroundColor(this.reviewResult ? COLORS.success : COLORS.error)
          .fontColor('#FFFFFF')
          .borderRadius(8)
          .onClick(() => {
            this.reviewResult = !this.reviewResult;
          })
      }
      .width('100%')
      .margin({ bottom: 16 })

      Text('复核意见')
        .fontSize(14)
        .fontColor(COLORS.textSecondary)
        .margin({ bottom: 8 })
      TextInput({
        placeholder: '请输入复核意见',
        text: this.reviewComment
      })
        .width('100%')
        .height(80)
        .border({ width: 1, color: COLORS.divider })
        .borderRadius(8)
        .margin({ bottom: 16 })

      Row({
        space: 12
      }) {
        Button('取消')
          .width('48%')
          .height(40)
          .backgroundColor(COLORS.surface)
          .fontColor(COLORS.textPrimary)
          .border({ width: 1, color: COLORS.divider })
          .borderRadius(8)
          .onClick(() => {
            this.showReviewDialog = false;
          })
        Button('提交')
          .width('48%')
          .height(40)
          .backgroundColor(COLORS.secondary)
          .fontColor('#FFFFFF')
          .borderRadius(8)
          .onClick(() => {
            this.submitQualityReviewData();
          })
      }
      .width('100%')
    }
    .width('80%')
    .backgroundColor(COLORS.surface)
    .borderRadius(12)
    .padding(20)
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

  // 照片上传弹窗
  @Builder
  PhotoUploadDialog() {
    // 使用Flex布局将弹窗居中显示
    Flex({
      direction: FlexDirection.Column,
      alignItems: ItemAlign.Center,
      justifyContent: FlexAlign.Center
    }) {
      Column() {
        // 弹窗标题栏
        Row({
          space: 12
        }) {
          Text('照片上传')
            .fontSize(18)
            .fontWeight(FontWeight.Bold)
            .fontColor(COLORS.textPrimary)
        }
        .width('100%')
        .justifyContent(FlexAlign.Center)
        .margin({ bottom: 24 })

        // 任务ID输入框
        Column() {
          Text('任务ID')
            .fontSize(14)
            .fontColor(COLORS.textSecondary)
            .margin({ bottom: 8 })
          TextInput({
            text: this.selectedTask?.taskId || ''
          })
            .width('100%')
            .height(48)
            .border({ width: 1, color: COLORS.divider })
            .borderRadius(8)
            .padding({ left: 12, right: 12 })
            .margin({ bottom: 20 })
        }

        // 照片选择按钮
        Button('选择照片')
          .width('100%')
          .height(48)
          .backgroundColor(COLORS.primary)
          .fontColor('#FFFFFF')
          .fontSize(16)
          .borderRadius(8)
          .margin({ bottom: 20 })
          .onClick(() => {
            this.selectPhoto();
          })

        // 照片选择状态显示
        if (this.hasSelectedPhoto) {
          Row() {
            Text('✓ 已选择照片')
              .fontSize(14)
              .fontColor(COLORS.success)
          }
          .width('100%')
          .justifyContent(FlexAlign.Center)
          .margin({ bottom: 20 })
        }

        // 备注输入框
        Column() {
          Text('备注')
            .fontSize(14)
            .fontColor(COLORS.textSecondary)
            .margin({ bottom: 8 })
          TextInput({
            placeholder: '请输入备注'
          })
            .width('100%')
            .height(80)
            .border({ width: 1, color: COLORS.divider })
            .borderRadius(8)
            .padding({ left: 12, right: 12, top: 12, bottom: 12 })
            .margin({ bottom: 24 })
        }

        // 操作按钮
        Row({
          space: 16
        }) {
          Button('取消')
            .width('48%')
            .height(44)
            .backgroundColor(COLORS.surface)
            .fontColor(COLORS.textPrimary)
            .border({ width: 1, color: COLORS.divider })
            .borderRadius(8)
            .onClick(() => {
              this.showPhotoUploadDialog = false;
            })
          Button('上传')
            .width('48%')
            .height(44)
            .backgroundColor(COLORS.secondary)
            .fontColor('#FFFFFF')
            .borderRadius(8)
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
      .width('80%')
      .backgroundColor(COLORS.surface)
      .borderRadius(16)
      .padding(24)
      .shadow({
        color: '#00000020',
        radius: 8,
        offsetX: 0,
        offsetY: 4
      })
    }
    .width('100%')
    .height('100%')
  }

  // 任务详情弹窗
  @Builder
  TaskDetailDialog() {
    Column() {
      Column() {
        Text('任务详情')
          .fontSize(18)
          .fontWeight(FontWeight.Bold)
          .fontColor(COLORS.textPrimary)
          .margin({ bottom: 20 })

        Column({ space: 12 }) {
          Row() {
            Text('任务名称:')
              .fontSize(14)
              .fontColor(COLORS.textSecondary)
              .width('30%')
            Text(this.selectedTask?.taskName || '未知')
              .fontSize(14)
              .fontColor(COLORS.textPrimary)
              .width('70%')
          }

          Row() {
            Text('任务状态:')
              .fontSize(14)
              .fontColor(COLORS.textSecondary)
              .width('30%')
            Text(this.selectedTask?.taskStatus || '未知')
              .fontSize(14)
              .fontColor(
                this.selectedTask?.taskStatus === '进行中' || this.selectedTask?.taskStatus === '1' || this.selectedTask?.taskStatus === 'IN_PROGRESS' ? COLORS.info :
                this.selectedTask?.taskStatus === '已完成' || this.selectedTask?.taskStatus === '2' || this.selectedTask?.taskStatus === 'COMPLETED' ? COLORS.success : COLORS.warning
              )
              .width('70%')
          }

          Row() {
            Text('水果类型:')
              .fontSize(14)
              .fontColor(COLORS.textSecondary)
              .width('30%')
            Text(this.selectedTask?.fruitType || '未知')
              .fontSize(14)
              .fontColor(COLORS.textPrimary)
              .width('70%')
          }

          Row() {
            Text('总重量:')
              .fontSize(14)
              .fontColor(COLORS.textSecondary)
              .width('30%')
            Text(`${this.selectedTask?.taskQuantity || 0}kg`)
              .fontSize(14)
              .fontColor(COLORS.textPrimary)
              .width('70%')
          }

          Row() {
            Text('批次号:')
              .fontSize(14)
              .fontColor(COLORS.textSecondary)
              .width('30%')
            Text(this.selectedTask?.batchNo || '未知')
              .fontSize(14)
              .fontColor(COLORS.textPrimary)
              .width('70%')
          }

          Row() {
            Text('创建时间:')
              .fontSize(14)
              .fontColor(COLORS.textSecondary)
              .width('30%')
            Text(this.selectedTask?.createTime || '未知')
              .fontSize(14)
              .fontColor(COLORS.textPrimary)
              .width('70%')
          }

          Row() {
            Text('更新时间:')
              .fontSize(14)
              .fontColor(COLORS.textSecondary)
              .width('30%')
            Text(this.selectedTask?.updateTime || '未知')
              .fontSize(14)
              .fontColor(COLORS.textPrimary)
              .width('70%')
          }

          Row() {
            Text('负责人:')
              .fontSize(14)
              .fontColor(COLORS.textSecondary)
              .width('30%')
            Text(this.selectedTask?.principalId || '未知')
              .fontSize(14)
              .fontColor(COLORS.textPrimary)
              .width('70%')
          }

          Row() {
            Text('备注:')
              .fontSize(14)
              .fontColor(COLORS.textSecondary)
              .width('30%')
            Text(this.selectedTask?.remark || '无')
              .fontSize(14)
              .fontColor(COLORS.textPrimary)
              .width('70%')
          }

          // 分果等级信息
          if (this.taskSortingResults.length > 0) {
            Text('分果等级:')
              .fontSize(16)
              .fontWeight(FontWeight.Bold)
              .fontColor(COLORS.textPrimary)
              .width('100%')
              .margin({ top: 16, bottom: 8 })

            // 显示有序的等级数据
            ForEach(this.getOrderedGradeData(), (item: GradeData) => {
              Row() {
                Text(`${item.grade}:`)
                  .fontSize(14)
                  .fontColor(COLORS.textSecondary)
                  .width('30%')
                Text(`${item.weight}kg`)
                  .fontSize(14)
                  .fontColor(COLORS.textPrimary)
                  .width('70%')
              }
            })
          } else {
            Text('分果等级:')
              .fontSize(16)
              .fontWeight(FontWeight.Bold)
              .fontColor(COLORS.textPrimary)
              .width('100%')
              .margin({ top: 16, bottom: 8 })
            Text('暂无分果数据')
              .fontSize(14)
              .fontColor(COLORS.textSecondary)
              .width('100%')
          }
        }
        .width('100%')
        .margin({ bottom: 20 })

        Row({ space: 12 }) {
          if (this.selectedTask?.taskStatus === '已完成' || this.selectedTask?.taskStatus === '2' || this.selectedTask?.taskStatus === 'COMPLETED') {
            // 已完成任务只显示关闭按钮
            Button('关闭')
              .width('100%')
              .height(40)
              .backgroundColor(COLORS.surface)
              .fontColor(COLORS.textPrimary)
              .border({ width: 1, color: COLORS.divider })
              .borderRadius(8)
              .onClick(() => {
                this.showTaskDetailDialog = false;
              })
          } else if (this.selectedTask?.taskStatus === '进行中' || this.selectedTask?.taskStatus === '1' || this.selectedTask?.taskStatus === 'IN_PROGRESS') {
            // 进行中任务只显示关闭和分果录入按钮
            Button('关闭')
              .width('50%')
              .height(40)
              .backgroundColor(COLORS.surface)
              .fontColor(COLORS.textPrimary)
              .border({ width: 1, color: COLORS.divider })
              .borderRadius(8)
              .onClick(() => {
                this.showTaskDetailDialog = false;
              })
            Button('分果录入')
              .width('50%')
              .height(40)
              .backgroundColor(COLORS.primary)
              .fontColor('#FFFFFF')
              .borderRadius(8)
              .onClick(() => {
                this.showGradeInputDialog = true;
                this.showTaskDetailDialog = false;
              })
          } else {
            // 其他未完成任务显示所有按钮
            Button('关闭')
              .width('30%')
              .height(40)
              .backgroundColor(COLORS.surface)
              .fontColor(COLORS.textPrimary)
              .border({ width: 1, color: COLORS.divider })
              .borderRadius(8)
              .onClick(() => {
                this.showTaskDetailDialog = false;
              })
            Button('分级录入')
              .width('35%')
              .height(40)
              .backgroundColor(COLORS.primary)
              .fontColor('#FFFFFF')
              .borderRadius(8)
              .onClick(() => {
                this.showGradeInputDialog = true;
                this.showTaskDetailDialog = false;
              })
            Button('批次交接')
              .width('35%')
              .height(40)
              .backgroundColor(COLORS.secondary)
              .fontColor('#FFFFFF')
              .borderRadius(8)
              .onClick(() => {
                this.showBatchHandoverDialog = true;
                this.showTaskDetailDialog = false;
              })
          }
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
    .alignItems(HorizontalAlign.Center)
    .justifyContent(FlexAlign.Center)
    .backgroundColor('rgba(0, 0, 0, 0.5)')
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
        taskName: this.selectedTask?.taskName || '',
        exceptionType: this.exceptionType,
        exceptionDetail: this.exceptionDetail,
        reporterName: currentUser.realName || currentUser.username || '',
        reportTime: new Date().toISOString().slice(0, 19) + 'Z', // ISO 8601格式，精确到秒
        status: '0', // 0-未处理
        remark: this.exceptionRemark || ''
      };

      console.info('[异常上报] 提交数据:', JSON.stringify(reportData));

      // 调用API提交异常上报数据 (POST /xm/exception)
      const response = await ApiService.addException(reportData);

      if (response.code === 200) {
        this.showExceptionDialog = false;
        promptAction.showToast({ message: '异常上报成功' });
        // 清空表单
        this.exceptionType = '';
        this.exceptionDetail = '';
        this.exceptionRemark = '';
      } else {
        promptAction.showToast({ message: response.msg || '异常上报失败' });
      }
    } catch (error) {
      console.error('异常上报失败:', error);
      promptAction.showToast({ message: '异常上报失败' });
    }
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
        TextInput({
          placeholder: '请输入异常类型（如：weather, quality, equipment等）',
          text: this.exceptionType
        })
          .width('100%')
          .height(40)
          .border({ width: 1, color: COLORS.divider })
          .borderRadius(8)
          .margin({ bottom: 16 })
          .onChange((value: string) => {
            this.exceptionType = value;
          })

        // 异常详情
        Text('异常详情 *')
          .fontSize(14)
          .fontColor(COLORS.textSecondary)
          .margin({ bottom: 8 })
          .width('100%')
        TextInput({
          placeholder: '请详细描述异常情况',
          text: this.exceptionDetail
        })
          .width('100%')
          .height(80)
          .border({ width: 1, color: COLORS.divider })
          .borderRadius(8)
          .margin({ bottom: 16 })
          .onChange((value: string) => {
            this.exceptionDetail = value;
          })

        // 备注
        Text('备注')
          .fontSize(14)
          .fontColor(COLORS.textSecondary)
          .margin({ bottom: 8 })
          .width('100%')
        TextInput({
          placeholder: '请输入备注信息（可选）',
          text: this.exceptionRemark
        })
          .width('100%')
          .height(40)
          .border({ width: 1, color: COLORS.divider })
          .borderRadius(8)
          .margin({ bottom: 20 })
          .onChange((value: string) => {
            this.exceptionRemark = value;
          })

        Row({
          space: 12
        }) {
          Button('取消')
            .width('48%')
            .height(40)
            .backgroundColor(COLORS.surface)
            .fontColor(COLORS.textPrimary)
            .border({ width: 1, color: COLORS.divider })
            .borderRadius(8)
            .onClick(() => {
              this.showExceptionDialog = false;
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

  // 批次交接弹窗
  @Builder
  BatchHandoverDialog() {
    Column() {
      Text('批次交接')
        .fontSize(18)
        .fontWeight(FontWeight.Bold)
        .fontColor(COLORS.textPrimary)
        .margin({ bottom: 20 })

      Text('任务ID')
        .fontSize(14)
        .fontColor(COLORS.textSecondary)
        .margin({ bottom: 8 })
      TextInput({
        text: this.selectedTask?.taskId || ''
      })
        .width('100%')
        .height(40)
        .border({ width: 1, color: COLORS.divider })
        .borderRadius(8)
        .margin({ bottom: 16 })

      Text('批次号')
        .fontSize(14)
        .fontColor(COLORS.textSecondary)
        .margin({ bottom: 8 })
      TextInput({
        placeholder: '请输入批次号',
        text: this.selectedTask?.batchNo || this.handoverBatchNo
      })
        .width('100%')
        .height(40)
        .border({ width: 1, color: COLORS.divider })
        .borderRadius(8)
        .margin({ bottom: 16 })

      Text('交接重量')
        .fontSize(14)
        .fontColor(COLORS.textSecondary)
        .margin({ bottom: 8 })
      TextInput({
        placeholder: '请输入交接重量',
        text: this.handoverWeight.toString()
      })
        .width('100%')
        .height(40)
        .border({ width: 1, color: COLORS.divider })
        .borderRadius(8)
        .margin({ bottom: 16 })

      Text('交接时间')
        .fontSize(14)
        .fontColor(COLORS.textSecondary)
        .margin({ bottom: 8 })
      TextInput({
        placeholder: '请输入交接时间',
        text: this.handoverTime || new Date().toLocaleString()
      })
        .width('100%')
        .height(40)
        .border({ width: 1, color: COLORS.divider })
        .borderRadius(8)
        .margin({ bottom: 16 })

      Text('接收人')
        .fontSize(14)
        .fontColor(COLORS.textSecondary)
        .margin({ bottom: 8 })
      TextInput({
        placeholder: '请输入接收人',
        text: this.handoverReceiver
      })
        .width('100%')
        .height(40)
        .border({ width: 1, color: COLORS.divider })
        .borderRadius(8)
        .margin({ bottom: 16 })

      Row({
        space: 12
      }) {
        Button('取消')
          .width('48%')
          .height(40)
          .backgroundColor(COLORS.surface)
          .fontColor(COLORS.textPrimary)
          .border({ width: 1, color: COLORS.divider })
          .borderRadius(8)
          .onClick(() => {
            this.showBatchHandoverDialog = false;
          })
        Button('提交')
          .width('48%')
          .height(40)
          .backgroundColor(COLORS.secondary)
          .fontColor('#FFFFFF')
          .borderRadius(8)
          .onClick(async () => {
            try {
              // 从等级列表中获取第一个等级作为默认等级
              const defaultGrade = this.gradeList.length > 0 ? this.gradeList[0] : null;
              const gradeId = defaultGrade?.gradeId || '1'; // 如果没有等级，使用默认值
              
              // 由于API中不存在批次交接方法，暂时使用分果结果上报方法模拟
              const response = await ApiService.submitSortingResult({
                taskId: this.selectedTask?.taskId || '',
                gradeId: gradeId,
                gradeName: '批次交接',
                quantity: 0,
                weight: this.handoverWeight,
                badWeight: 0,
                recordUserId: UserManager.getCurrentUser()?.userId || '',
                recordTime: this.formatDateTime(new Date()),
                remark: `批次交接: ${this.selectedTask?.batchNo || this.handoverBatchNo}, 接收人: ${this.handoverReceiver}`
              });
              if (response.code === 200) {
                this.showBatchHandoverDialog = false;
                promptAction.showToast({ message: '批次交接成功' });
                // 重新加载任务列表
                this.loadTasks();
              } else {
                promptAction.showToast({ message: response.msg || '批次交接失败' });
              }
            } catch (error) {
              console.error('批次交接失败:', error);
              promptAction.showToast({ message: '批次交接失败' });
            }
          })
      }
      .width('100%')
    }
    .width('80%')
    .backgroundColor(COLORS.surface)
    .borderRadius(12)
    .padding(20)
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

  // 修改密码弹窗
  @Builder
  ChangePasswordDialog() {
    // 使用Stack组件确保弹窗覆盖整个屏幕
    Stack() {
      // 背景遮罩
      Column()
        .width('100%')
        .height('100%')
        .backgroundColor('rgba(0, 0, 0, 0.5)')
        .onClick(() => {
          // 点击背景关闭弹窗
          this.showChangePasswordDialog = false;
        })

      // 弹窗内容 - 使用Column居中显示
      Column() {
        Column() {
          Text('修改密码')
            .fontSize(18)
            .fontWeight(FontWeight.Bold)
            .fontColor(COLORS.textPrimary)
            .margin({ bottom: 20 })

          // 旧密码输入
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

          // 新密码输入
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

          // 确认新密码输入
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
}  
