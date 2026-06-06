/**
 * 搬运工首页
 * 搬运工角色的主页面，包含搬运任务管理、扫码交接、任务完成确认等功能
 * 支持多标签页切换：首页、任务管理、扫码交接、个人中心
 */
import router from '@ohos.router';
import promptAction from '@ohos.promptAction';
import UserManager, { Role as UserRole } from '../utils/UserManager';
import photoAccessHelper from '@ohos.file.photoAccessHelper';
import { ApiService, HandlingTaskItem, ApiResponse, SalaryPayrollData, WorkStats, SalaryComponent, BoxHandoverScanRequest } from '../utils/ApiService';
import { AttendanceCard } from '../components/AttendanceCard';

// 颜色配置接口
interface ColorsInterface {
  primary: string;        // 主色
  secondary: string;      // 辅助色
  success: string;        // 成功色
  warning: string;        // 警告色
  error: string;          // 错误色
  info: string;           // 信息色
  background: string;     // 背景色
  surface: string;        // 表面色
  textPrimary: string;    // 主文本色
  textSecondary: string;  // 次文本色
  textDisabled: string;   // 禁用文本色
  divider: string;        // 分割线颜色
  cardShadow: string;     // 卡片阴影
  buttonShadow: string;   // 按钮阴影
}

const COLORS: ColorsInterface = {
  primary: '#1976D2',
  secondary: '#FF9800',
  success: '#4CAF50',
  warning: '#FFC107',
  error: '#F44336',
  info: '#2196F3',
  background: '#F5F7FA',
  surface: '#FFFFFF',
  textPrimary: '#333333',
  textSecondary: '#666666',
  textDisabled: '#999999',
  divider: '#E0E0E0',
  cardShadow: 'rgba(0,0,0,0.1)',
  buttonShadow: 'rgba(33,150,243,0.3)'
};

type MoverTaskStatus = '待分配' | '进行中' | '已完成' | '已拒绝';

type HandoverType = 'PACK_TO_MOVER' | 'MOVER_TO_WAREHOUSE';

// 使用HandlingTaskItem接口，确保与API返回数据结构一致
// 为了兼容性，添加一些额外的属性
interface MoverTask extends HandlingTaskItem {
  taskName?: string; // 任务名称
  source?: string; // 起始位置（兼容旧代码）
  destination?: string; // 目的位置（兼容旧代码）
  quantity?: number; // 数量（兼容旧代码）
  weight?: number; // 重量（兼容旧代码）
  taskStatus: MoverTaskStatus; // 任务状态
  salary: number; // 薪资
  assignUserId?: string; // 分配的用户ID
}


interface SalaryItem {
  month: string;
  completedCount: number;
  amount: number;
}

@Entry
@Component
struct IndexMover {
  @State currentTabIndex: number = 0;
  @State userName: string = '搬运工';
  @State userRole: string = '搬运工';
  @State currentUserId: string = 'MOVER001';
  @State isLoading: boolean = false;

  @State tasks: MoverTask[] = [];
  @State salaryList: SalaryItem[] = [];

  @State showHandoverDialog: boolean = false;
  @State showCompleteUploadDialog: boolean = false;
  @State showConfirmCompleteDialog: boolean = false; // 二次确认对话框
  @State showSalaryDetailDialog: boolean = false;
  @State showSettingsPage: boolean = false;
  @State showHelpDialog: boolean = false;
  @State showAboutDialog: boolean = false;

  @State selectedTask: MoverTask | null = null;
  @State handoverBoxCode: string = '';
  @State handoverToUserId: string = '';
  @State handoverType: HandoverType = 'PACK_TO_MOVER';

  @State completeProofUploaded: boolean = false;
  @State completeProofUris: string[] = [];

  // 接收任务界面的搜索变量
  @State receiveTaskSearchInput: string = '';
  @State receiveTaskSearchKeyword: string = '';
  
  // 已接收任务界面的搜索变量
  @State acceptedTaskSearchInput: string = '';
  @State acceptedTaskSearchKeyword: string = '';
  
  @State acceptedFilter: 'inProgress' | 'completed' | 'all' = 'all';

  // 统计数据
  @State completedTasks: number = 0;
  
  // 用户统计数据
  @State userCompletedTasks: number = 0;
  @State userInProgressTasks: number = 0;
  @State userMovedWeight: number = 0;
  
  // 时间信息
  @State currentTime: string = '';
  @State inProgressTasks: number = 0;
  @State totalSortedWeight: number = 0;
  
  // 工资信息
  @State monthlySalary: string = '¥0.00';
  @State totalSalary: string = '¥0.00';
  @State salaryPayrollList: SalaryPayrollData[] = [];
  
  // 修改密码
  @State showChangePasswordDialog: boolean = false;
  @State oldPassword: string = '';
  @State newPassword: string = '';
  @State confirmPassword: string = '';

  getPendingTasks(): MoverTask[] {
    // 接收页仅展示：未绑定用户 + 状态为待分配/待接收
    return this.tasks.filter((t: MoverTask) => {
      const unbound = !t.reportUserId || t.reportUserId === '' || t.reportUserId === 'null';
      const pending = t.taskStatus === '待分配';
      return unbound && pending;
    });
  }

  getInProgressTasks(): MoverTask[] {
    return this.tasks.filter((t: MoverTask) => t.taskStatus === '进行中' && (t.assignUserId === this.currentUserId || t.reportUserId === this.currentUserId));
  }

  getCompletedTasksByMe(): MoverTask[] {
    return this.tasks.filter((t: MoverTask) => t.taskStatus === '已完成' && (t.assignUserId === this.currentUserId || t.reportUserId === this.currentUserId));
  }

  getFilteredPendingTasks(): MoverTask[] {
    const keyword = this.receiveTaskSearchKeyword.trim().toLowerCase();
    const rows = this.getPendingTasks();
    if (!keyword) {
      return rows;
    }
    return rows.filter((t: MoverTask) => {
      return t.taskId.toLowerCase().includes(keyword)
        || (t.taskName && t.taskName.toLowerCase().includes(keyword))
        || (t.goodsName && t.goodsName.toLowerCase().includes(keyword))
        || (t.source && t.source.toLowerCase().includes(keyword))
        || (t.destination && t.destination.toLowerCase().includes(keyword));
    });
  }

  getFilteredAcceptedTasks(): MoverTask[] {
    const keyword = this.acceptedTaskSearchKeyword.trim().toLowerCase();
    let rows = this.tasks.filter((t: MoverTask) => (t.assignUserId === this.currentUserId || t.reportUserId === this.currentUserId) && (t.taskStatus === '进行中' || t.taskStatus === '已完成'));
    
    // 根据筛选条件过滤任务
    if (this.acceptedFilter !== 'all') {
      rows = rows.filter((t: MoverTask) => this.acceptedFilter === 'inProgress' ? t.taskStatus === '进行中' : t.taskStatus === '已完成');
    }
    
    if (!keyword) {
      return rows;
    }
    return rows.filter((t: MoverTask) => {
      return t.taskId.toLowerCase().includes(keyword)
        || (t.taskName && t.taskName.toLowerCase().includes(keyword))
        || (t.goodsName && t.goodsName.toLowerCase().includes(keyword))
        || (t.source && t.source.toLowerCase().includes(keyword))
        || (t.destination && t.destination.toLowerCase().includes(keyword));
    });
  }




  // 加载工资信息
  async loadSalaryInfo(): Promise<void> {
    try {
      // 获取当前月份
      const currentMonth = new Date().toISOString().slice(0, 7); // YYYY-MM
      console.info('加载工资信息，当前月份:', currentMonth);
      
      // 检查用户是否已登录
      const currentUser = UserManager.getCurrentUser();
      if (!currentUser || !currentUser.userId) {
        console.error('用户未登录');
        promptAction.showToast({ message: '请先登录' });
        router.replaceUrl({ url: 'pages/Login' });
        return;
      }
      console.info('当前用户:', currentUser);
      
      // 从API获取工资信息
      console.info('调用API获取工资信息...');
      const response = await ApiService.getSalaryPayrollList(1, 20);
      console.info('API响应:', JSON.stringify(response));
      
      if (response.code === 200) {
        console.info('API调用成功，返回数据:', JSON.stringify(response.data), '总数:', response.data?.length || 0);
        
        // 计算本月工资
        if (response.data && response.data.length > 0) {
          const monthlyData = response.data.find((item: SalaryPayrollData) => item.salaryMonth === currentMonth);
          if (monthlyData) {
            this.monthlySalary = `¥${monthlyData.actualSalary.toFixed(2)}`;
            console.info('本月工资:', this.monthlySalary);
          } else {
            // 如果没有当前月份的数据，本月工资显示为0
            this.monthlySalary = '¥0.00';
            console.info('没有当前月份的工资数据，本月工资显示为0');
          }
          
          // 计算累计工资
          const total: number = response.data.reduce((sum: number, item: SalaryPayrollData): number => sum + item.actualSalary, 0);
          this.totalSalary = `¥${total.toFixed(2)}`;
          console.info('累计工资:', this.totalSalary);
        }
        
        // 显示工资详情弹窗，无论是否有数据
        this.salaryPayrollList = response.data || [];
        console.info('工资列表:', JSON.stringify(this.salaryPayrollList));
        this.showSalaryDetailDialog = true;
        console.info('显示工资详情弹窗');
      } else {
        console.error('API调用失败:', response.msg);
        if (response.msg && (response.msg.includes('Token') || response.msg.includes('token') || response.msg.includes('未登录'))) {
          promptAction.showToast({ message: '登录已过期，请重新登录' });
          router.replaceUrl({ url: 'pages/Login' });
        } else {
          promptAction.showToast({ message: response.msg || '获取工资信息失败' });
        }
        // 即使API调用失败，也要显示弹窗，显示暂无数据
        this.salaryPayrollList = [];
        this.showSalaryDetailDialog = true;
      }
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
      this.salaryPayrollList = [];
      this.showSalaryDetailDialog = true;
    }
  }

  aboutToAppear() {
    this.loadTasks();
    // 更新当前时间
    this.updateCurrentTime();
  }

  // 加载搬运任务
  async loadTasks(): Promise<void> {
    this.isLoading = true;
    try {
      const response = await ApiService.getHandlingTaskList();
      if (response.code === 200) {
        // 将API返回的数据转换为MoverTask类型
        this.tasks = (response.rows || []).map((task: HandlingTaskItem) => {
          // 处理货物名：从remark中提取，删除"运输"二字
          let goodsName = task.goodsName || '';
          if (!goodsName && task.remark) {
            // 从remark中提取货物名，删除"运输"二字
            goodsName = task.remark.replace('运输', '').trim();
          }
          
          const moverTask: MoverTask = {
            createBy: task.createBy,
            createTime: task.createTime,
            updateBy: task.updateBy,
            updateTime: task.updateTime,
            remark: task.remark,
            taskId: task.taskId,
            planId: task.planId,
            startTime: task.startTime,
            endTime: task.endTime,
            handlingType: task.handlingType,
            sourceLocation: task.sourceLocation,
            targetLocation: task.targetLocation,
            handlingQuantity: task.handlingQuantity,
            unitWeight: task.unitWeight,
            totalWeight: task.totalWeight,
            equipmentUsed: task.equipmentUsed,
            taskStatus: this.mapTaskStatus(task.taskStatus),
            reportUserId: task.reportUserId,
            reportTime: task.reportTime,
            salary: task.totalWeight ? task.totalWeight * 0.05 : 0,
            assignUserId: task.assignUserId,
            goodsName: goodsName,
            taskName: task.remark, // 使用remark作为任务名称
            source: task.sourceLocation, // 兼容旧代码
            destination: task.targetLocation, // 兼容旧代码
            quantity: task.handlingQuantity, // 兼容旧代码
            weight: task.totalWeight // 兼容旧代码
          };
          return moverTask;
        });

        // 更新统计数据
        this.completedTasks = this.getCompletedTasksByMe().length;
        this.inProgressTasks = this.getInProgressTasks().length;
        this.totalSortedWeight = this.tasks.reduce((sum: number, task: MoverTask) => {
          if (task.taskStatus === '已完成' && (task.assignUserId === this.currentUserId || task.reportUserId === this.currentUserId)) {
            return sum + (task.totalWeight || 0);
          }
          return sum;
        }, 0);
        
        // 更新首页统计数据
        this.updateHomePageStats();
      } else {
        promptAction.showToast({ message: response.msg || '加载任务失败' });
      }
    } catch (error) {
      console.error('加载搬运任务失败:', error);
      promptAction.showToast({ message: '加载任务失败' });
    } finally {
      this.isLoading = false;
    }
  }

  // 映射任务状态
  mapTaskStatus(status: string): MoverTaskStatus {
    switch (status) {
      case '待分配':
      case '待接收':
      case '待执行':
      case 'PENDING':
        return '待分配';
      case '进行中':
      case 'IN_PROGRESS':
        return '进行中';
      case '已完成':
      case 'COMPLETED':
        return '已完成';
      case '已拒绝':
      case 'REJECTED':
        return '已拒绝';
      default:
        return '待分配';
    }
  }

  getTotalSalary(): number {
    return this.salaryList.reduce((sum: number, item: SalaryItem) => sum + item.amount, 0);
  }

  getCurrentMonthSalary(): number {
    const currentMonth = '2026-03';
    const item = this.salaryList.find((row: SalaryItem) => row.month === currentMonth);
    return item ? item.amount : 0;
  }

  async acceptTask(task: MoverTask): Promise<void> {
    try {
      const response = await ApiService.acceptHandlingTask(task.taskId);
      if (response.code === 200) {
        // 重新加载任务列表，确保数据与后端一致
        await this.loadTasks();
        promptAction.showToast({ message: `接单成功：${task.taskId}` });
      } else {
        promptAction.showToast({ message: response.msg || '接单失败' });
      }
    } catch (error) {
      console.error('接单失败:', error);
      promptAction.showToast({ message: '接单失败' });
    }
  }

  async rejectTask(task: MoverTask): Promise<void> {
    try {
      const response = await ApiService.rejectHandlingTask(task.taskId);
      if (response.code === 200) {
        // 重新加载任务列表，确保数据与后端一致
        await this.loadTasks();
        promptAction.showToast({ message: `已拒单：${task.taskId}` });
      } else {
        promptAction.showToast({ message: response.msg || '拒单失败' });
      }
    } catch (error) {
      console.error('拒单失败:', error);
      promptAction.showToast({ message: '拒单失败' });
    }
  }

  openHandoverDialog(task: MoverTask): void {
    this.selectedTask = task;
    this.handoverBoxCode = '';
    this.handoverToUserId = '';
    this.handoverType = 'PACK_TO_MOVER';
    this.showHandoverDialog = true;
  }

  async submitHandover(): Promise<void> {
    if (!this.selectedTask || !this.handoverBoxCode) {
      promptAction.showToast({ message: '请填写箱码' });
      return;
    }

    try {
      this.isLoading = true;
      const currentUser = UserManager.getCurrentUser();
      const token = UserManager.getAuthToken();
      if (!token || !currentUser || !currentUser.userId) {
        promptAction.showToast({ message: '请先登录' });
        return;
      }

      // 准备交接请求参数
      const request: BoxHandoverScanRequest = {
        boxCode: this.handoverBoxCode,
        fromUserId: this.handoverType === 'PACK_TO_MOVER' ? '' : currentUser.userId,
        toUserId: this.handoverType === 'PACK_TO_MOVER' ? currentUser.userId : this.handoverToUserId,
        scanType: this.handoverType === 'PACK_TO_MOVER' ? 'PACK_TO_MOVER' : 'MOVER_TO_WAREHOUSE',
        scanUserId: currentUser.userId,
        scanTime: new Date().toISOString().slice(0, 19).replace('T', ' ')
      };

      // 调用API进行扫码交接
      const response = await ApiService.boxHandoverScan(request);
      if (response.code === 200) {
        promptAction.showToast({ message: `扫码交接成功：${this.handoverBoxCode}` });
        this.showHandoverDialog = false;
        // 重新加载任务列表
        await this.loadTasks();
      } else {
        promptAction.showToast({ message: response.msg || '扫码交接失败' });
      }
    } catch (error) {
      console.error('扫码交接失败:', error);
      promptAction.showToast({ message: '扫码交接失败' });
    } finally {
      this.isLoading = false;
    }
  }

  openCompleteDialog(task: MoverTask): void {
    this.selectedTask = task;
    this.completeProofUploaded = false;
    this.completeProofUris = [];
    this.showCompleteUploadDialog = true;
  }

  async pickCompleteProofPhoto(): Promise<void> {
    try {
      const photoViewPicker = new photoAccessHelper.PhotoViewPicker();
      const result = await photoViewPicker.select({
        MIMEType: photoAccessHelper.PhotoViewMIMETypes.IMAGE_TYPE,
        maxSelectNumber: 1
      });

      if (result && result.photoUris && result.photoUris.length > 0) {
        this.completeProofUris = result.photoUris;
        this.completeProofUploaded = true;
        promptAction.showToast({ message: '照片选择成功' });
      } else {
        this.completeProofUploaded = false;
        this.completeProofUris = [];
        promptAction.showToast({ message: '未选择照片' });
      }
    } catch (error) {
      console.error('照片选择失败:', error);
      promptAction.showToast({ message: '照片选择失败' });
    }
  }

  // 打开完成确认对话框
  openConfirmCompleteDialog(): void {
    if (!this.selectedTask) {
      return;
    }
    if (!this.completeProofUploaded || this.completeProofUris.length < 1) {
      promptAction.showToast({ message: '请至少选择1张凭证照片' });
      return;
    }
    this.showConfirmCompleteDialog = true;
  }

  // 确认完成任务（二次确认）
  async confirmCompleteTask(): Promise<void> {
    if (!this.selectedTask) {
      return;
    }
    if (!this.completeProofUploaded || this.completeProofUris.length < 1) {
      promptAction.showToast({ message: '请至少选择1张凭证照片' });
      return;
    }

    try {
      // 上传凭证照片（这里简化处理，实际应该调用上传接口）
      const proofUrl = this.completeProofUris[0];
      
      // 调用完成任务接口
      const response = await ApiService.completeHandlingTask(this.selectedTask.taskId, proofUrl);
      if (response.code === 200) {
        // 重新加载任务列表，确保数据与后端一致
        await this.loadTasks();
        promptAction.showToast({ message: `任务完成：${this.selectedTask.taskId}` });
      } else {
        promptAction.showToast({ message: response.msg || '任务完成失败' });
      }
    } catch (error) {
      console.error('任务完成失败:', error);
      promptAction.showToast({ message: '任务完成失败' });
    } finally {
      this.showCompleteUploadDialog = false;
      this.showConfirmCompleteDialog = false;
    }
  }



  @Builder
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
        Text('已搬运')
          .fontSize(14)
          .fontColor('#666')
        Text(this.formatWeight(this.userMovedWeight))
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
            this.currentTabIndex = 2;
          })
      }
      .width('100%')
      .padding({ left: 16, right: 16 })

      this.TodayTasksContent()
    }
  }

  // 最近任务内容
  @Builder
  TodayTasksContent() {
    if (this.getPendingTasks().length === 0 && this.getInProgressTasks().length === 0) {
      Text('暂无任务')
        .fontSize(16)
        .fontColor(COLORS.textSecondary)
        .width('100%')
        .textAlign(TextAlign.Center)
        .padding({ top: 40, bottom: 40 })
    } else {
      ForEach(this.getTodayTasksForHome().slice(0, 2), (task: MoverTask) => {
        this.MoverTaskCard(task)
      }, (item: MoverTask) => item.taskId)
    }
  }

  // 获取最近任务列表
  getTodayTasksForHome(): MoverTask[] {
    const inProgressTasks = this.getInProgressTasks();
    return inProgressTasks.length > 0 ? inProgressTasks : this.getPendingTasks();
  }

  // 更新首页统计数据
  updateHomePageStats(): void {
    const userTasks = this.tasks.filter(t => t.reportUserId === UserManager.getCurrentUser()?.userId);
    this.userCompletedTasks = userTasks.filter(t => t.taskStatus === '已完成').length;
    this.userInProgressTasks = userTasks.filter(t => t.taskStatus === '进行中').length;
    this.userMovedWeight = userTasks.reduce((sum, t) => sum + (t.weight || t.totalWeight || 0), 0);
    console.info('搬运工首页统计数据已更新 - 已完成:', this.userCompletedTasks, ', 进行中:', this.userInProgressTasks, ', 已搬运:', this.userMovedWeight);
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

  // 底部导航栏
  @Builder
  BottomNavigation() {
    Row({ space: 0 }) {
      this.NavItem(0, '首页', '首页')
      this.NavItem(1, '接收', '接收')
      this.NavItem(2, '任务', '任务')
      this.NavItem(3, '我的', '我的')
    }
    .width('100%')
    .height(60)
    .backgroundColor('#FFFFFF')
    .borderRadius({ topLeft: 16, topRight: 16 })
    .shadow({ radius: 10, color: 'rgba(0,0,0,0.1)', offsetX: 0, offsetY: -4 })
    .padding({ top: 8, bottom: 8 })
    .justifyContent(FlexAlign.SpaceAround)
  }

  // 导航项
  @Builder
  NavItem(index: number, title: string, icon: string) {
    Column({ space: 4 }) {
      Text(this.currentTabIndex === index ? '●' : '○')
        .fontSize(20)
        .fontColor(this.currentTabIndex === index ? COLORS.primary : COLORS.textSecondary)
      Text(title)
        .fontSize(12)
        .fontColor(this.currentTabIndex === index ? COLORS.primary : COLORS.textSecondary)
    }
    .width('25%')
    .height('100%')
    .justifyContent(FlexAlign.Center)
    .onClick(() => {
      this.currentTabIndex = index;
    })
  }

  @Builder
  ReceiveTasksPage() {
    Column({ space: 8 }) {
      Column({ space: 8 }) {
        Text('任务接收')
          .fontSize(22)
          .fontWeight(FontWeight.Bold)
          .fontColor('#1F2D3D')
          .width('100%')

        Row({ space: 8 }) {
          TextInput({ placeholder: '输入任务ID/任务名/货物/地点', text: this.receiveTaskSearchInput })
            .layoutWeight(1)
            .height(36)
            .backgroundColor('#F5F7FA')
            .borderRadius(18)
            .padding({ left: 14, right: 14 })
            .fontSize(13)
            .onChange((value: string) => {
              this.receiveTaskSearchInput = value;
              // 当搜索框清空时，自动重新获取数据
              if (value.trim() === '') {
                this.receiveTaskSearchKeyword = '';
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
              this.receiveTaskSearchKeyword = this.receiveTaskSearchInput;
            })
        }
        .width('100%')
      }
      .width('100%')
      .padding({ left: 16, right: 16, top: 16, bottom: 10 })
      .backgroundColor('#FFFFFF')

      Scroll() {
        Column({ space: 12 }) {
          if (this.getFilteredPendingTasks().length === 0) {
            Text('暂无待分配任务')
              .fontSize(13)
              .fontColor('#7A869A')
              .width('100%')
              .padding({ left: 16, right: 16 })
          } else {
            ForEach(this.getFilteredPendingTasks(), (task: MoverTask) => {
              this.MoverTaskCard(task)
            })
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

  @Builder
  AcceptedTasksPage() {
    Column({ space: 8 }) {
      Column({ space: 8 }) {
        Text('任务管理')
          .fontSize(22)
          .fontWeight(FontWeight.Bold)
          .fontColor('#1F2D3D')
          .width('100%')

        Row({ space: 8 }) {
          TextInput({ placeholder: '输入任务ID/任务名/货物/地点', text: this.acceptedTaskSearchInput })
            .layoutWeight(1)
            .height(36)
            .backgroundColor('#F5F7FA')
            .borderRadius(18)
            .padding({ left: 14, right: 14 })
            .fontSize(13)
            .onChange((value: string) => {
              this.acceptedTaskSearchInput = value;
              // 当搜索框清空时，自动重新获取数据
              if (value.trim() === '') {
                this.acceptedTaskSearchKeyword = '';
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
              this.acceptedTaskSearchKeyword = this.acceptedTaskSearchInput;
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
          if (this.getFilteredAcceptedTasks().length === 0) {
            Text(this.acceptedFilter === 'inProgress' ? '暂无进行中任务' : this.acceptedFilter === 'completed' ? '暂无已完成任务' : '暂无任务')
              .fontSize(13)
              .fontColor('#7A869A')
              .width('100%')
              .padding({ left: 16, right: 16 })
          } else {
            ForEach(this.getFilteredAcceptedTasks(), (task: MoverTask) => {
              this.MoverTaskCard(task)
            })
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

  @Builder
  MoverTaskCard(task: MoverTask) {
    Column() {
      Row() {
        Text(task.taskId)
          .fontSize(16)
          .fontWeight(FontWeight.Medium)
          .fontColor(COLORS.textPrimary)
          .layoutWeight(1)
        Text(task.taskStatus)
          .fontSize(12)
          .fontColor(
            task.taskStatus === '进行中' ? COLORS.info :
            task.taskStatus === '已完成' ? COLORS.success :
            task.taskStatus === '待分配' ? COLORS.warning : COLORS.textSecondary
          )
          .padding({ left: 8, right: 8, top: 4, bottom: 4 })
          .backgroundColor(
            task.taskStatus === '进行中' ? 'rgba(33,150,243,0.1)' :
            task.taskStatus === '已完成' ? 'rgba(76,175,80,0.1)' :
            task.taskStatus === '待分配' ? 'rgba(255,152,0,0.1)' : 'rgba(158,158,158,0.12)'
          )
          .borderRadius(4)
      }
      .width('100%')

      Text(`货物: ${task.goodsName}`)
        .fontSize(14)
        .fontColor(COLORS.textSecondary)
        .width('100%')
        .margin({ top: 8 })

      Row() {
        Text(`起始: ${task.source}`)
          .fontSize(14)
          .fontColor(COLORS.textSecondary)
          .layoutWeight(1)
        Text(`目的: ${task.destination}`)
          .fontSize(14)
          .fontColor(COLORS.textSecondary)
      }
      .width('100%')
      .margin({ top: 8 })

      Row() {
        Text(`数量: ${task.quantity}`)
          .fontSize(14)
          .fontColor(COLORS.textSecondary)
          .layoutWeight(1)
        Text(`重量: ${task.weight}kg`)
          .fontSize(14)
          .fontColor(COLORS.textSecondary)
      }
      .width('100%')
      .margin({ top: 8 })

      Row({ space: 8 }) {
        if (task.taskStatus === '待分配') {
          Button('接单')
            .height(36)
            .padding({ left: 16, right: 16 })
            .backgroundColor(COLORS.primary)
            .fontColor('#FFFFFF')
            .fontSize(14)
            .borderRadius(18)
            .onClick(() => this.acceptTask(task))

          Button('拒单')
            .height(36)
            .padding({ left: 16, right: 16 })
            .backgroundColor('#ECEFF1')
            .fontColor(COLORS.textPrimary)
            .fontSize(14)
            .borderRadius(18)
            .onClick(() => this.rejectTask(task))
        }

        if (task.taskStatus === '进行中') {
          Button('扫码交接')
            .height(36)
            .padding({ left: 16, right: 16 })
            .backgroundColor(COLORS.secondary)
            .fontColor('#FFFFFF')
            .fontSize(14)
            .borderRadius(18)
            .onClick(() => this.openHandoverDialog(task))

          Button('确认完成')
            .height(36)
            .padding({ left: 16, right: 16 })
            .backgroundColor(COLORS.success)
            .fontColor('#FFFFFF')
            .fontSize(14)
            .borderRadius(18)
            .onClick(() => this.openCompleteDialog(task))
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
    .borderWidth(2)
    .borderColor(
      task.taskStatus === '进行中' ? COLORS.info :
      task.taskStatus === '已完成' ? COLORS.success :
      task.taskStatus === '待分配' ? COLORS.warning : COLORS.divider
    )
    .shadow({ radius: 4, color: 'rgba(0,0,0,0.1)', offsetX: 0, offsetY: 2 })
  }



  @Builder
  ProfilePage() {
    Stack() {
      Scroll() {
        Column() {
          // 用户信息卡片 - 居中对齐
          Column({ space: 6 }) {
            Text(this.userName)
              .fontSize(24)
              .fontWeight(FontWeight.Bold)
              .fontColor('#FFFFFF')
            Text(this.userRole)
              .fontSize(14)
              .fontColor('rgba(255,255,255,0.9)')

            // 添加位置和天气信息
            Row({ space: 12 }) {
              Text('重庆市巴南区')
                .fontSize(12)
                .fontColor('rgba(255,255,255,0.8)')
                .maxLines(1)
                .textOverflow({ overflow: TextOverflow.Ellipsis })
              Text('阴 16°C')
                .fontSize(12)
                .fontColor('rgba(255,255,255,0.8)')
            }
            .margin({ top: 8 })
          }
          .width('100%')
          .padding(24)
          .backgroundColor(COLORS.primary)
          .margin({ top: 0 })
          .shadow({ radius: 16, color: COLORS.buttonShadow, offsetX: 0, offsetY: 8 })
          .alignItems(HorizontalAlign.Center)

          // 工作统计
          Column() {
            Text('工作统计')
              .fontSize(18)
              .fontWeight(FontWeight.Bold)
              .fontColor(COLORS.textPrimary)
              .width('100%')
              .margin({ bottom: 16 })

            Row({ space: 12 }) {
              // 已完成任务卡片
              Column({ space: 8 }) {
                Row() {
                  Circle()
                    .width(10)
                    .height(10)
                    .fill(COLORS.primary)
                    .margin({ right: 6 })
                  Text('已完成')
                    .fontSize(12)
                    .fontColor(COLORS.textSecondary)
                }

                Text(this.completedTasks.toString())
                  .fontSize(32)
                  .fontWeight(FontWeight.Bold)
                  .fontColor(COLORS.primary)
                  .maxLines(1)
                  .textOverflow({ overflow: TextOverflow.Ellipsis })
                  .width('100%')
                  .textAlign(TextAlign.Center)

                Text('任务')
                  .fontSize(12)
                  .fontColor(COLORS.textDisabled)
              }
              .layoutWeight(1)
              .padding(20)
              .backgroundColor('#F0F7FF')
              .borderRadius(16)
              .alignItems(HorizontalAlign.Center)
              .shadow({ radius: 6, color: 'rgba(33,150,243,0.1)', offsetX: 0, offsetY: 4 })

              // 进行中任务卡片
              Column({ space: 8 }) {
                Row() {
                  Circle()
                    .width(10)
                    .height(10)
                    .fill(COLORS.secondary)
                    .margin({ right: 6 })
                  Text('进行中')
                    .fontSize(12)
                    .fontColor(COLORS.textSecondary)
                }

                Text(this.inProgressTasks.toString())
                  .fontSize(32)
                  .fontWeight(FontWeight.Bold)
                  .fontColor(COLORS.secondary)
                  .maxLines(1)
                  .textOverflow({ overflow: TextOverflow.Ellipsis })
                  .width('100%')
                  .textAlign(TextAlign.Center)

                Text('任务')
                  .fontSize(12)
                  .fontColor(COLORS.textDisabled)
              }
              .layoutWeight(1)
              .padding(20)
              .backgroundColor('#FFF8E1')
              .borderRadius(16)
              .alignItems(HorizontalAlign.Center)
              .shadow({ radius: 6, color: 'rgba(255,152,0,0.1)', offsetX: 0, offsetY: 4 })

              // 累计分拣卡片
              Column({ space: 8 }) {
                Row() {
                  Circle()
                    .width(10)
                    .height(10)
                    .fill(COLORS.success)
                    .margin({ right: 6 })
                  Text('累计分拣')
                    .fontSize(12)
                    .fontColor(COLORS.textSecondary)
                }

                // 使用自适应字体大小，避免换行
                Text(`${this.totalSortedWeight}kg`)
                  .fontSize(this.totalSortedWeight > 999 ? 24 : 32)
                  .fontWeight(FontWeight.Bold)
                  .fontColor(COLORS.success)
                  .maxLines(1)
                  .textOverflow({ overflow: TextOverflow.Ellipsis })
                  .width('100%')
                  .textAlign(TextAlign.Center)

                Text('重量')
                  .fontSize(12)
                  .fontColor(COLORS.textDisabled)
              }
              .layoutWeight(1)
              .padding(20)
              .backgroundColor('#E8F5E9')
              .borderRadius(16)
              .alignItems(HorizontalAlign.Center)
              .shadow({ radius: 6, color: 'rgba(76,175,80,0.1)', offsetX: 0, offsetY: 4 })
            }
            .width('100%')
          }
          .width('100%')
          .padding(20)
          .backgroundColor(COLORS.surface)
          .margin({ top: 16 })
          .borderRadius(16)
          .shadow({ radius: 10, color: COLORS.cardShadow, offsetX: 0, offsetY: 6 })

          // 工资信息
          Column() {
            Text('工资信息')
              .fontSize(18)
              .fontWeight(FontWeight.Bold)
              .fontColor(COLORS.textPrimary)
              .width('100%')
              .margin({ bottom: 16 })

            Row({ space: 12 }) {
              Column({ space: 8 }) {
                Row() {
                  Circle()
                    .width(10)
                    .height(10)
                    .fill(COLORS.secondary)
                    .margin({ right: 6 })
                  Text('本月工资')
                    .fontSize(12)
                    .fontColor(COLORS.textSecondary)
                }

                Text(this.monthlySalary || '¥0.00')
                  .fontSize(32)
                  .fontWeight(FontWeight.Bold)
                  .fontColor(COLORS.secondary)
                  .maxLines(1)
                  .textOverflow({ overflow: TextOverflow.Ellipsis })
                  .width('100%')
                  .textAlign(TextAlign.Center)
              }
              .layoutWeight(1)
              .padding(20)
              .backgroundColor('#FFF3E0')
              .borderRadius(16)
              .alignItems(HorizontalAlign.Center)
              .shadow({ radius: 6, color: 'rgba(255,152,0,0.1)', offsetX: 0, offsetY: 4 })

              Column({ space: 8 }) {
                Row() {
                  Circle()
                    .width(10)
                    .height(10)
                    .fill(COLORS.primary)
                    .margin({ right: 6 })
                  Text('累计工资')
                    .fontSize(12)
                    .fontColor(COLORS.textSecondary)
                }

                Text(this.totalSalary || '¥0.00')
                  .fontSize(32)
                  .fontWeight(FontWeight.Bold)
                  .fontColor(COLORS.primary)
                  .maxLines(1)
                  .textOverflow({ overflow: TextOverflow.Ellipsis })
                  .width('100%')
                  .textAlign(TextAlign.Center)
              }
              .layoutWeight(1)
              .padding(20)
              .backgroundColor('#F0F7FF')
              .borderRadius(16)
              .alignItems(HorizontalAlign.Center)
              .shadow({ radius: 6, color: 'rgba(33,150,243,0.1)', offsetX: 0, offsetY: 4 })
            }
            .width('100%')

            Button('查看详细工资')
              .width('100%')
              .height(44)
              .backgroundColor(COLORS.primary)
              .fontColor('#FFFFFF')
              .fontSize(16)
              .fontWeight(FontWeight.Medium)
              .borderRadius(22)
              .margin({ top: 16 })
              .shadow({
                radius: 10,
                color: 'rgba(33,150,243,0.3)',
                offsetX: 0,
                offsetY: 6
              })
              .onClick(() => {
                this.loadSalaryInfo();
              })
          }
          .width('100%')
          .padding(20)
          .backgroundColor(COLORS.surface)
          .margin({ top: 16 })
          .borderRadius(16)
          .shadow({ radius: 10, color: COLORS.cardShadow, offsetX: 0, offsetY: 6 })

          // 功能列表
          Column() {
            Text('功能')
              .fontSize(18)
              .fontWeight(FontWeight.Bold)
              .fontColor(COLORS.textPrimary)
              .width('100%')
              .margin({ bottom: 16 })

            Column({ space: 0 }) {
              this.FunctionItem('考勤记录', '📅', () => this.navigateToAttendanceRecord())
              this.FunctionItem('设置', '⚙️', () => this.openSettingsPage())
              this.FunctionItem('帮助', '❓', () => {
                this.showHelpDialog = true;
              })
              this.FunctionItem('关于', 'ℹ️', () => {
                this.showAboutDialog = true;
              })
            }
            .width('100%')
            .backgroundColor(COLORS.surface)
            .borderRadius(16)
            .shadow({ radius: 8, color: COLORS.cardShadow, offsetX: 0, offsetY: 4 })
          }
          .width('100%')
          .padding(20)
          .backgroundColor(COLORS.surface)
          .margin({ top: 16 })
          .borderRadius(16)
          .shadow({ radius: 10, color: COLORS.cardShadow, offsetX: 0, offsetY: 6 })

          // 底部留白，避免被导航栏遮挡
          Blank()
            .height(80)
        }
        .width('100%')
        .padding({ bottom: 16 })
        .backgroundColor(COLORS.background)
      }
      .width('100%')
      .height('100%')
      .backgroundColor(COLORS.background)

      // 设置页面
      if (this.showSettingsPage) {
        this.SettingsPage()
      }
    }
    .width('100%')
    .height('100%')
  }

  @Builder
  MenuItem(title: string, onClick: () => void) {
    Row() {
      Text(title)
        .fontSize(16)
        .fontColor(COLORS.textPrimary)
        .layoutWeight(1)
      Text('›')
        .fontSize(20)
        .fontColor('#C0C0C0')
    }
    .width('100%')
    .padding({ left: 16, right: 16, top: 16, bottom: 16 })
    .backgroundColor('#FFFFFF')
    .borderRadius(8)
    .margin({ bottom: 8 })
    .onClick(onClick)
  }

  @Builder
  HandoverDialog() {
    Column({ space: 12 }) {
      Text('扫码交接')
        .fontSize(18)
        .fontWeight(FontWeight.Bold)
        .fontColor(COLORS.textPrimary)

      Text(`任务: ${this.selectedTask?.taskId || '-'}`)
        .fontSize(13)
        .fontColor(COLORS.textSecondary)
        .width('100%')

      Row({ space: 8 }) {
        Button('来自打包')
          .layoutWeight(1)
          .height(36)
          .backgroundColor(this.handoverType === 'PACK_TO_MOVER' ? COLORS.primary : '#ECEFF1')
          .fontColor(this.handoverType === 'PACK_TO_MOVER' ? '#FFFFFF' : COLORS.textPrimary)
          .borderRadius(18)
          .onClick(() => { this.handoverType = 'PACK_TO_MOVER'; })

        Button('交接仓库')
          .layoutWeight(1)
          .height(36)
          .backgroundColor(this.handoverType === 'MOVER_TO_WAREHOUSE' ? COLORS.primary : '#ECEFF1')
          .fontColor(this.handoverType === 'MOVER_TO_WAREHOUSE' ? '#FFFFFF' : COLORS.textPrimary)
          .borderRadius(18)
          .onClick(() => { this.handoverType = 'MOVER_TO_WAREHOUSE'; })
      }
      .width('100%')

      Button('📷 扫码')
        .width('100%')
        .height(40)
        .backgroundColor(COLORS.primary)
        .fontColor('#FFFFFF')
        .fontSize(14)
        .borderRadius(10)
        .onClick(() => {
          router.pushUrl({
            url: 'pages/ScanPage',
            params: {
              backUrl: 'pages/IndexMover'
            }
          });
        })

      TextInput({ placeholder: '箱码 boxCode', text: this.handoverBoxCode })
        .width('100%')
        .height(40)
        .backgroundColor('#F5F7FA')
        .borderRadius(10)
        .onChange((value: string) => { this.handoverBoxCode = value; })

      TextInput({ placeholder: '接收人 userId（可选）', text: this.handoverToUserId })
        .width('100%')
        .height(40)
        .backgroundColor('#F5F7FA')
        .borderRadius(10)
        .onChange((value: string) => { this.handoverToUserId = value; })

      Row({ space: 10 }) {
        Button('取消')
          .layoutWeight(1)
          .height(38)
          .backgroundColor(COLORS.divider)
          .fontColor(COLORS.textPrimary)
          .borderRadius(19)
          .onClick(() => { this.showHandoverDialog = false; })

        Button('提交')
          .layoutWeight(1)
          .height(38)
          .backgroundColor(COLORS.primary)
          .fontColor('#FFFFFF')
          .borderRadius(19)
          .onClick(() => this.submitHandover())
      }
      .width('100%')
    }
    .width('88%')
    .padding(18)
    .backgroundColor('#FFFFFF')
    .borderRadius(16)
  }


  @Builder
  CompleteUploadDialog() {
    Column() {
      Row({ space: 12 }) {
        Text('照片上传')
          .fontSize(18)
          .fontWeight(FontWeight.Bold)
          .fontColor(COLORS.textPrimary)
      }
      .width('100%')
      .justifyContent(FlexAlign.Center)
      .margin({ bottom: 24 })

      Column() {
        Text('任务ID')
          .fontSize(14)
          .fontColor(COLORS.textSecondary)
          .margin({ bottom: 8 })
        TextInput({ text: this.selectedTask?.taskId || '' })
          .enabled(false)
          .width('100%')
          .height(48)
          .border({ width: 1, color: COLORS.divider })
          .borderRadius(8)
          .padding({ left: 12, right: 12 })
          .margin({ bottom: 20 })
      }

      Button('选择照片')
        .width('100%')
        .height(48)
        .backgroundColor(COLORS.primary)
        .fontColor('#FFFFFF')
        .fontSize(16)
        .borderRadius(8)
        .margin({ bottom: 20 })
        .onClick(() => this.pickCompleteProofPhoto())

      if (this.completeProofUploaded) {
        Row() {
          Text(`✓ 已选择照片（${this.completeProofUris.length}张）`)
            .fontSize(14)
            .fontColor(COLORS.success)
        }
        .width('100%')
        .justifyContent(FlexAlign.Center)
        .margin({ bottom: 20 })
      }

      Row({ space: 16 }) {
        Button('取消')
          .layoutWeight(1)
          .height(44)
          .backgroundColor(COLORS.surface)
          .fontColor(COLORS.textPrimary)
          .border({ width: 1, color: COLORS.divider })
          .borderRadius(8)
          .onClick(() => { this.showCompleteUploadDialog = false; })

        Button('上传并完成')
          .layoutWeight(1)
          .height(44)
          .backgroundColor(COLORS.secondary)
          .fontColor('#FFFFFF')
          .borderRadius(8)
          .onClick(() => this.openConfirmCompleteDialog())
      }
      .width('100%')
    }
    .width('80%')
    .backgroundColor(COLORS.surface)
    .borderRadius(16)
    .padding(24)
    .shadow({ color: '#00000020', radius: 8, offsetX: 0, offsetY: 4 })
  }

  // 工资详情弹窗
  @Builder
  SalaryDetailDialog() {
    Column() {
      Row() {
        Text('工资详情')
          .fontSize(18)
          .fontWeight(FontWeight.Bold)
          .fontColor(COLORS.textPrimary)
          .layoutWeight(1)
        Button('×')
          .width(32)
          .height(32)
          .backgroundColor('transparent')
          .fontColor(COLORS.textSecondary)
          .fontSize(20)
          .onClick(() => { this.showSalaryDetailDialog = false; })
      }
      .width('100%')
      .margin({ bottom: 20 })

      Scroll() {
        Column({ space: 16 }) {
          if (this.salaryPayrollList.length === 0) {
            Text('暂无工资数据')
              .fontSize(16)
              .fontColor(COLORS.textSecondary)
              .width('100%')
              .textAlign(TextAlign.Center)
              .padding({ top: 40, bottom: 40 })
          } else {
            ForEach(this.salaryPayrollList, (salary: SalaryPayrollData) => {
              Column() {
                Row() {
                  Text(`${salary.salaryMonth}月工资`)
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
                .margin({ bottom: 12 })

                // 工作统计
                if (salary.workStats && salary.workStats.length > 0) {
                  Column() {
                    Text('工作统计')
                      .fontSize(14)
                      .fontColor(COLORS.textSecondary)
                      .width('100%')
                      .margin({ bottom: 8 })
                    Row() {
                      ForEach(salary.workStats, (stat: WorkStats) => {
                        Column() {
                          Text(stat.key)
                            .fontSize(12)
                            .fontColor(COLORS.textSecondary)
                          Text(`${stat.count}`)
                            .fontSize(14)
                            .fontWeight(FontWeight.Medium)
                            .fontColor(COLORS.textPrimary)
                        }
                        .layoutWeight(1)
                        .alignItems(HorizontalAlign.Center)
                      })
                    }
                    .width('100%')
                  }
                  .width('100%')
                  .margin({ bottom: 12 })
                }

                // 工资组成
                if (salary.salaryComponents && salary.salaryComponents.length > 0) {
                  Column() {
                    Text('工资组成')
                      .fontSize(14)
                      .fontColor(COLORS.textSecondary)
                      .width('100%')
                      .margin({ bottom: 8 })
                    ForEach(salary.salaryComponents, (component: SalaryComponent) => {
                      Row() {
                        Text(component.componentName)
                          .fontSize(13)
                          .fontColor(COLORS.textSecondary)
                          .layoutWeight(1)
                        Text(`¥${component.amount.toFixed(2)}`)
                          .fontSize(13)
                          .fontColor(COLORS.textPrimary)
                      }
                      .width('100%')
                      .margin({ bottom: 4 })
                    })
                  }
                  .width('100%')
                }
              }
              .width('100%')
              .padding(16)
              .backgroundColor('#F5F7FA')
              .borderRadius(12)
            })
          }
        }
        .width('100%')
        .padding({ bottom: 20 })
      }
      .layoutWeight(1)
      .width('100%')
    }
    .width('88%')
    .height('70%')
    .padding(20)
    .backgroundColor('#FFFFFF')
    .borderRadius(16)
  }



  // 二次确认完成任务对话框
  @Builder
  ConfirmCompleteDialog() {
    Column({ space: 16 }) {
      Text('确认完成任务')
        .fontSize(18)
        .fontWeight(FontWeight.Bold)
        .fontColor(COLORS.textPrimary)

      Text('您确定要完成此任务吗？')
        .fontSize(14)
        .fontColor(COLORS.textSecondary)
        .textAlign(TextAlign.Center)

      Text(`任务ID: ${this.selectedTask?.taskId || '-'}`)
        .fontSize(13)
        .fontColor(COLORS.textSecondary)

      Row({ space: 16 }) {
        Button('取消')
          .layoutWeight(1)
          .height(44)
          .backgroundColor(COLORS.surface)
          .fontColor(COLORS.textPrimary)
          .border({ width: 1, color: COLORS.divider })
          .borderRadius(8)
          .onClick(() => { this.showConfirmCompleteDialog = false; })

        Button('确认完成')
          .layoutWeight(1)
          .height(44)
          .backgroundColor(COLORS.success)
          .fontColor('#FFFFFF')
          .borderRadius(8)
          .onClick(() => this.confirmCompleteTask())
      }
    }
    .width('70%')
    .backgroundColor(COLORS.surface)
    .borderRadius(16)
    .padding(24)
    .shadow({ color: '#00000020', radius: 8, offsetX: 0, offsetY: 4 })
  }

  navigateToAttendanceRecord(): void {
    router.pushUrl({ url: 'pages/AttendanceRecord' });
  }

  navigateToSalaryDetail(): void {
    router.pushUrl({ url: 'pages/SalaryDetail' });
  }

  logout(): void {
    UserManager.logout();
  }

  openSettingsPage(): void {
    this.showSettingsPage = true;
  }
  
  closeSettingsPage(): void {
    this.showSettingsPage = false;
  }

  // 设置页面
  @Builder
  SettingsPage() {
    Column() {
      // 顶部标题栏
      Row() {
        Text('返回')
          .fontSize(16)
          .fontColor(COLORS.textPrimary)
          .margin({ left: 16 })
          .onClick(() => this.closeSettingsPage())

        Text('设置')
          .fontSize(18)
          .fontWeight(FontWeight.Bold)
          .fontColor(COLORS.textPrimary)
          .layoutWeight(1)
          .textAlign(TextAlign.Center)

        Blank()
          .width(40)
      }
      .width('100%')
      .height(56)
      .alignItems(VerticalAlign.Center)
      .backgroundColor(COLORS.surface)

      // 功能列表
      Column({ space: 0 }) {
        // 修改密码
        Row() {
          Text('❓')
            .fontSize(20)
            .margin({ left: 16, right: 12 })

          Text('修改密码')
            .fontSize(16)
            .fontColor(COLORS.textPrimary)
            .layoutWeight(1)

          Text('›')
            .fontSize(20)
            .fontColor(COLORS.textDisabled)
            .margin({ right: 16 })
        }
        .width('100%')
        .height(56)
        .alignItems(VerticalAlign.Center)
        .backgroundColor(COLORS.surface)
        .onClick(() => {
          this.closeSettingsPage();
          this.showChangePasswordDialog = true;
        })

        // 分割线
        Row()
          .width('100%')
          .height(1)
          .backgroundColor(COLORS.divider)

        // 退出登录
        Row() {
          Text('📦')
            .fontSize(20)
            .margin({ left: 16, right: 12 })

          Text('退出登录')
            .fontSize(16)
            .fontColor(COLORS.error)
            .layoutWeight(1)

          Text('›')
            .fontSize(20)
            .fontColor(COLORS.textDisabled)
            .margin({ right: 16 })
        }
        .width('100%')
        .height(56)
        .alignItems(VerticalAlign.Center)
        .backgroundColor(COLORS.surface)
        .onClick(() => {
          this.closeSettingsPage();
          UserManager.logout();
          router.replaceUrl({ url: 'pages/Login' });
        })
      }
      .width('100%')

      // 底部留白
      Blank()
        .layoutWeight(1)
    }
    .width('100%')
    .height('100%')
    .backgroundColor('#F5F7FA')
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
      this.showChangePasswordDialog = true;
    })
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
        .fontColor(COLORS.textPrimary)
        .layoutWeight(1)

      Text('›')
        .fontSize(20)
        .fontColor(COLORS.textDisabled)
    }
    .width('100%')
    .padding({ left: 20, right: 20, top: 20, bottom: 20 })
    .backgroundColor(COLORS.surface)
    .onClick(() => {
      if (onClick) {
        onClick();
      } else {
        promptAction.showToast({ message: `${name}功能开发中` });
      }
    })
  }

  onPageShow() {
    const currentUser = UserManager.getCurrentUser();
    if (currentUser) {
      this.userName = currentUser.realName || currentUser.username || '搬运工';
      this.userRole = currentUser.role || '搬运工';
      this.currentUserId = currentUser.userId || 'MOVER001';
    } else {
      this.userName = '搬运工';
      this.userRole = '搬运工';
      this.currentUserId = 'MOVER001';
    }

    // 不再自动加载工资信息，只在用户点击查看按钮时触发
  }

  async checkRolePermission(): Promise<void> {
    const currentUser = UserManager.getCurrentUser();
    if (!currentUser || currentUser.role !== UserRole.MOVER) {
      router.replaceUrl({ url: 'pages/Login' });
    } else {
      // 加载搬运任务数据
      await this.loadTasks();
    }
  }

  build() {
    Stack({ alignContent: Alignment.Bottom }) {
      // 主内容区域
      if (this.currentTabIndex === 0) {
        this.HomePage()
      } else if (this.currentTabIndex === 1) {
        this.ReceiveTasksPage()
      } else if (this.currentTabIndex === 2) {
        this.AcceptedTasksPage()
      } else {
        this.ProfilePage()
      }

      // 底部导航栏-固定在底部
      this.BottomNavigation()

      if (this.showHandoverDialog) {
        Stack() {
          Row()
            .width('100%')
            .height('100%')
            .backgroundColor('rgba(0,0,0,0.5)')
            .onClick(() => { this.showHandoverDialog = false; })
          this.HandoverDialog()
        }
        .width('100%')
        .height('100%')
        .alignContent(Alignment.Center)
      }

      if (this.showCompleteUploadDialog) {
        Stack() {
          Row()
            .width('100%')
            .height('100%')
            .backgroundColor('rgba(0,0,0,0.5)')
            .onClick(() => { this.showCompleteUploadDialog = false; })
          this.CompleteUploadDialog()
        }
        .width('100%')
        .height('100%')
        .alignContent(Alignment.Center)
      }



      if (this.showConfirmCompleteDialog) {
        Stack() {
          Row()
            .width('100%')
            .height('100%')
            .backgroundColor('rgba(0,0,0,0.5)')
            .onClick(() => { this.showConfirmCompleteDialog = false; })
          this.ConfirmCompleteDialog()
        }
        .width('100%')
        .height('100%')
        .alignContent(Alignment.Center)
      }

      // 修改密码弹窗
      if (this.showChangePasswordDialog) {
        this.ChangePasswordDialog()
      }

      // 工资详情弹窗
      if (this.showSalaryDetailDialog) {
        Stack() {
          Row()
            .width('100%')
            .height('100%')
            .backgroundColor('rgba(0,0,0,0.5)')
            .onClick(() => { this.showSalaryDetailDialog = false; })
          this.SalaryDetailDialog()
        }
        .width('100%')
        .height('100%')
        .alignContent(Alignment.Center)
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
    .onAppear(async () => {
      await this.checkRolePermission();
    })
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
                Text('如何完成搬运任务？')
                  .fontSize(16)
                  .fontWeight(FontWeight.Medium)
                  .fontColor(COLORS.textPrimary)
                Text('1. 在"接收任务"页面选择待执行的任务\n2. 点击"接单"按钮接受任务\n3. 前往指定位置进行货物搬运\n4. 完成搬运后上传凭证照片\n5. 点击"完成任务"结束任务')
                  .fontSize(14)
                  .fontColor(COLORS.textSecondary)
                  .textAlign(TextAlign.Start)
              }
              .width('100%')
              .padding(16)
              .backgroundColor(COLORS.background)
              .borderRadius(12)

              Column({ space: 8 }) {
                Text('如何进行交接操作？')
                  .fontSize(16)
                  .fontWeight(FontWeight.Medium)
                  .fontColor(COLORS.textPrimary)
                Text('1. 在任务详情页面点击"交接"\n2. 选择交接类型（入库/出库）\n3. 扫描箱码或输入箱码\n4. 点击"确认交接"完成操作')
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
                Text('工资由基本工资、绩效奖金和加班费组成。完成搬运任务可获得劳务费，具体金额根据任务难度和货物重量计算。')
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
                Text('📦')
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
}

export default IndexMover;
