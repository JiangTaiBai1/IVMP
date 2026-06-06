/**
 * 打包工首页
 * 打包工角色的主页面，包含打包任务管理、耗材管理、抽检记录等功能
 * 支持多标签页切换：首页、打包任务、耗材管理、个人中心
 */
import router from '@ohos.router';
import promptAction from '@ohos.promptAction';
import photoAccessHelper from '@ohos.file.photoAccessHelper';
// import { generatePackingOrders, generateConsumables, generateExceptionReports } from '../utils/MockData';
import UserManager, { Role as UserRole, User } from '../utils/UserManager';
import { ApiService, PackingTaskItem, PackingBoxItem, ConsumableInventoryItem, UsageByInventoryResult, BoxHandoverScanRequest, ExceptionData, SalaryPayrollData, WorkStats, SalaryComponent } from '../utils/ApiService';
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
  primary: '#4CAF50',
  primaryLight: '#81C784',
  primaryDark: '#388E3C',
  secondary: '#FF9800',
  secondaryLight: '#FFB74D',
  secondaryDark: '#F57C00',
  accent: '#9C27B0',
  accentLight: '#CE93D8',
  accentDark: '#7B1FA2',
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

// 打包订单接口
interface PackingOrder {
  id: string;
  orderNo: string;
  productName: string;
  quantity: number;
  weight: number;
  deadline: string;
  status: string;
  priority: string;
}

// 耗材接口
interface Consumable {
  id: string;
  name: string;
  type: string;
  quantity: number;
  unit: string;
  status: string;
  storageLocation?: string;
}

// 补货申请接口
interface ReplenishmentRequest {
  id: string;
  consumableName: string;
  quantity: number;
  unit: string;
  reason: string;
  status: string;
  applyDate: string;
}

// 抽检记录接口
interface SamplingRecord {
  id: string;
  orderNo: string;
  productName: string;
  samplingQuantity: number;
  result: string;
  inspector: string;
  inspectDate: string;
}

interface UserWithPermissions extends User {
  permissions?: string[];
}

interface PackingTaskView extends PackingTaskItem {
  detailId?: string;
  packingSpec?: string;
  packingQuantity?: number;
  consumableType?: string;
  completeTime?: string;
  recordUserId?: string;
}

interface ConsumableInventoryView extends ConsumableInventoryItem {
  consumableQuantity?: number;
  consumableSpec?: string;
  storageLocation?: string;
}

@Entry
@Component
struct IndexPacker {
  // 状态变量
  @State currentTabIndex: number = 0;
  @State userName: string = '打包工张三';
  @State userRole: string = '打包工';
  
  // 订单状态（首页最近订单，仅当前角色已接收任务）
  @State orders: PackingOrder[] = [];
  
  // 耗材列表
  @State consumables: Consumable[] = [];

  // 补货申请
  @State replenishmentRequests: ReplenishmentRequest[] = [];

  // 抽检记录
  @State samplingRecords: SamplingRecord[] = [];

  // 新核心流程状态
  @State packingTasks: PackingTaskItem[] = [];
  @State selectedPackingTaskId: string = '';
  @State currentUserId: string = '';
  @State packingBoxes: PackingBoxItem[] = [];
  @State inventoryList: ConsumableInventoryItem[] = [];
  @State selectedInventoryId: string = '';
  @State handoverBoxCode: string = '';
  @State handoverTransportTaskId: string = '';
  @State handoverToUserId: string = '';
  @State handoverScanType: string = 'PACK_TO_WAREHOUSE';
  @State exceptionTaskId: string = '';
  @State exceptionType: string = '货损';
  @State exceptionDesc: string = '';
  @State acceptedTaskIds: string[] = []; // 存 detailId
  
  // 弹窗状态
  @State showConsumableReportDialog: boolean = false;
  @State showReplenishmentRequestDialog: boolean = false;
  @State showSamplingDialog: boolean = false;
  @State showTaskHandoverDialog: boolean = false;
  @State showTaskExceptionDialog: boolean = false;
  @State showCompleteUploadDialog: boolean = false;
  @State actionTaskId: string = '';
  @State completeTaskIdentity: string = '';
  @State completeProofUploaded: boolean = false;
  @State completeProofText: string = '';
  @State completeProofUris: string[] = [];
  @State isCompletingTask: boolean = false; // 是否正在完成任务
  @State currentCompletingTask: PackingTaskItem | null = null; // 当前正在完成的任务
  @State showTaskDetailDialog: boolean = false;
  @State detailTask: PackingTaskItem | null = null;
  @State showSalaryDetailDialog: boolean = false;
  @State showHelpDialog: boolean = false;
  @State showAboutDialog: boolean = false;
  
  // 表单数据
  @State selectedOrder: PackingOrder | null = null;
  @State reportConsumableId: string = '';
  @State reportQuantity: number = 0;
  @State replenishConsumableId: string = '';
  @State replenishQuantity: number = 0;
  @State replenishReason: string = '';
  @State samplingOrderId: string = '';
  @State samplingQuantity: number = 0;
  @State samplingResult: string = '合格';
  @State taskSearchInput: string = '';
  @State taskSearchKeyword: string = '';
  
  // 统计数据
  @State completedTasks: number = 0;
  @State inProgressTasks: number = 0;
  @State totalSortedWeight: number = 0;
  
  // 用户统计数据
  @State userCompletedTasks: number = 0;
  @State userInProgressTasks: number = 0;
  @State userPackedBoxes: number = 0;
  
  // 时间信息
  @State currentTime: string = '';
  
  // 工资信息
  @State monthlySalary: string = '¥0.00';
  @State totalSalary: string = '¥0.00';
  @State salaryList: SalaryPayrollData[] = [];
  
  // 修改密码
  @State showChangePasswordDialog: boolean = false;
  @State oldPassword: string = '';
  @State newPassword: string = '';
  @State confirmPassword: string = '';
  
  // 工作台页面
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
          await this.loadPackerCoreData();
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
        Text('已打包')
          .fontSize(14)
          .fontColor('#666')
        Text(`${this.userPackedBoxes}`)
          .fontSize(24)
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
    if (this.orders.length === 0 && this.getAvailableTasks().length === 0) {
      Text('暂无任务')
        .fontSize(16)
        .fontColor(COLORS.textSecondary)
        .width('100%')
        .textAlign(TextAlign.Center)
        .padding({ top: 40, bottom: 40 })
    } else {
      this.ShowTodayTasks()
    }
  }

  // 显示最近任务
  @Builder
  ShowTodayTasks() {
    ForEach(this.getTodayTasksForHome().slice(0, 2), (item: PackingOrder | PackingTaskItem) => {
      if ((item as PackingOrder).id) {
        this.NewOrderCard(item as PackingOrder)
      } else {
        this.AvailableTaskCard(item as PackingTaskItem)
      }
    }, (item: PackingOrder | PackingTaskItem) => (item as PackingOrder).id || (item as PackingTaskItem).taskId)
  }

  // 获取最近任务列表
  getTodayTasksForHome(): (PackingOrder | PackingTaskItem)[] {
    const inProgressOrders = this.orders.filter(o => o.status === '进行中');
    if (inProgressOrders.length > 0) {
      return inProgressOrders;
    } else if (this.getAvailableTasks().length > 0) {
      return this.getAvailableTasks();
    }
    return this.orders;
  }

  // 更新首页统计数据
  updateHomePageStats(): void {
    const completedOrders = this.orders.filter(o => o.status === '已完成');
    const inProgressOrders = this.orders.filter(o => o.status === '进行中');
    
    this.userCompletedTasks = completedOrders.length;
    this.userInProgressTasks = inProgressOrders.length;
    this.userPackedBoxes = this.orders.reduce((sum, o) => sum + (o.quantity || 0), 0);
    console.info('打包工首页统计数据已更新 - 已完成:', this.userCompletedTasks, ', 进行中:', this.userInProgressTasks, ', 已打包:', this.userPackedBoxes);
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
      this.NavItem(1, '接单', '接单')
      this.NavItem(2, '任务', '任务')
      this.NavItem(3, '耗材', '耗材')
      this.NavItem(4, '我的', '我的')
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
    .width('20%')
    .height('100%')
    .justifyContent(FlexAlign.Center)
    .onClick(() => {
      this.currentTabIndex = index;
    })
  }

  // 可接收任务卡片
  @Builder
  AvailableTaskCard(task: PackingTaskItem) {
    Column() {
      Row() {
        Text(this.getTaskIdentity(task))
          .fontSize(16)
          .fontWeight(FontWeight.Medium)
          .fontColor(COLORS.textPrimary)
          .layoutWeight(1)
        Text('待接收')
          .fontSize(12)
          .fontColor(COLORS.warning)
          .padding({ left: 8, right: 8, top: 4, bottom: 4 })
          .backgroundColor('rgba(255,193,7,0.1)')
          .borderRadius(4)
      }
      .width('100%')

      Text(`耗材类型: ${(task as PackingTaskView).consumableType || '-'}`)
        .fontSize(14)
        .fontColor(COLORS.textSecondary)
        .width('100%')
        .margin({ top: 8 })

      Row() {
        Text(`规格: ${(task as PackingTaskView).packingSpec || '-'}`)
          .fontSize(14)
          .fontColor(COLORS.textSecondary)
          .layoutWeight(1)
        Text(`数量: ${(task as PackingTaskView).packingQuantity || 0}`)
          .fontSize(14)
          .fontColor(COLORS.textSecondary)
      }
      .width('100%')
      .margin({ top: 8 })

      Button('接收任务')
        .height(36)
        .width('100%')
        .backgroundColor(COLORS.primary)
        .fontColor('#FFFFFF')
        .fontSize(14)
        .borderRadius(18)
        .margin({ top: 12 })
        .onClick(() => this.acceptTask(task))
    }
    .width('100%')
    .padding(16)
    .margin({ left: 16, right: 16, bottom: 8 })
    .backgroundColor(COLORS.surface)
    .borderRadius(12)
    .borderWidth(2)
    .borderColor(COLORS.warning)
    .shadow({ radius: 4, color: 'rgba(0,0,0,0.1)', offsetX: 0, offsetY: 2 })
  }

  // 获取可接收的任务
  getAvailableTasks(): PackingTaskItem[] {
    return this.packingTasks.filter((task: PackingTaskItem) => {
      const raw = task as PackingTaskView;
      // 可接收的任务是那些还没有被分配给用户的任务
      return !raw.recordUserId || raw.recordUserId === '';
    });
  }
  
  getTaskIdentity(task: PackingTaskItem): string {
    const raw = task as PackingTaskView;
    return raw.detailId || task.taskId;
  }

  getTaskDisplayStatus(task: PackingTaskItem): string {
    const raw = task as PackingTaskView;
    const completeTime = raw.completeTime || '';
    if (completeTime.length > 0) {
      return '已完成';
    }

    const recordUserId = raw.recordUserId || '';
    const acceptedByMe = this.acceptedTaskIds.includes(this.getTaskIdentity(task))
      || (this.currentUserId.length > 0 && recordUserId === this.currentUserId);

    if (acceptedByMe) {
      return '进行中';
    }
    return '待接单';
  }

  isTaskOwnedByCurrentUser(task: PackingTaskItem): boolean {
    const raw = task as PackingTaskView;
    const recordUserId = raw.recordUserId || '';
    const taskIdentity = this.getTaskIdentity(task);
    return (this.currentUserId.length > 0 && recordUserId === this.currentUserId)
      || this.acceptedTaskIds.includes(taskIdentity);
  }

  getAcceptedPackingTasks(): PackingTaskItem[] {
    return this.packingTasks.filter((task: PackingTaskItem) => {
      const status = this.getTaskDisplayStatus(task);
      return status === '进行中' || status === '已完成';
    });
  }

  getFilteredAcceptedPackingTasks(): PackingTaskItem[] {
    const keyword = this.taskSearchKeyword.trim().toLowerCase();
    if (!keyword) {
      return this.getAcceptedPackingTasks();
    }

    return this.getAcceptedPackingTasks().filter((task: PackingTaskItem) => {
      const raw = task as PackingTaskView;
      const identity = this.getTaskIdentity(task).toLowerCase();
      const taskId = (task.taskId || '').toLowerCase();
      const typeText = (raw.consumableType || '').toLowerCase();
      const specText = (raw.packingSpec || '').toLowerCase();
      return identity.includes(keyword)
        || taskId.includes(keyword)
        || typeText.includes(keyword)
        || specText.includes(keyword);
    });
  }

  getInProgressPackingTasks(): PackingTaskItem[] {
    return this.getFilteredAcceptedPackingTasks().filter((task: PackingTaskItem) => {
      return this.getTaskDisplayStatus(task) === '进行中';
    });
  }

  getCompletedPackingTasks(): PackingTaskItem[] {
    return this.getFilteredAcceptedPackingTasks().filter((task: PackingTaskItem) => {
      return this.getTaskDisplayStatus(task) === '已完成';
    });
  }

  getCompletedTasksByCurrentUser(): PackingTaskItem[] {
    return this.getCompletedPackingTasks().filter((task: PackingTaskItem) => this.isTaskOwnedByCurrentUser(task));
  }

  getTaskTypeLabel(task: PackingTaskItem): string {
    const raw = task as PackingTaskView;
    return raw.consumableType || '其他';
  }

  getTaskTypeList(tasks: PackingTaskItem[]): string[] {
    const types: string[] = [];
    tasks.forEach((task: PackingTaskItem) => {
      const typeLabel = this.getTaskTypeLabel(task);
      if (!types.includes(typeLabel)) {
        types.push(typeLabel);
      }
    });
    return types;
  }

  getTasksByType(tasks: PackingTaskItem[], typeLabel: string): PackingTaskItem[] {
    return tasks.filter((task: PackingTaskItem) => this.getTaskTypeLabel(task) === typeLabel);
  }

  getReceivablePackingTasks(): PackingTaskItem[] {
    return this.packingTasks.filter((task: PackingTaskItem) => {
      const raw = task as PackingTaskView;
      const completeTime = raw.completeTime || '';
      const recordUserId = raw.recordUserId || '';
      const taskIdentity = this.getTaskIdentity(task);
      const acceptedByMe = this.acceptedTaskIds.includes(taskIdentity)
        || (this.currentUserId.length > 0 && recordUserId === this.currentUserId);
      const acceptedByOthers = recordUserId.length > 0 && (!this.currentUserId || recordUserId !== this.currentUserId);

      if (completeTime.length > 0) {
        return false;
      }
      if (acceptedByMe) {
        return false;
      }
      if (acceptedByOthers) {
        return false;
      }
      return true;
    });
  }

  // 接单页面
  @Builder
  ReceiveTasksPage() {
    Column({ space: 8 }) {
      Column({ space: 6 }) {
        Text('接收任务')
          .fontSize(22)
          .fontWeight(FontWeight.Bold)
          .fontColor('#1F2D3D')
          .width('100%')

        Text('仅展示未被接收且未完成的任务')
          .fontSize(12)
          .fontColor('#7A869A')
          .width('100%')

        Row() {
          Text(`可接任务 ${this.getReceivablePackingTasks().length} 条`)
            .fontSize(13)
            .fontColor('#7A869A')
            .layoutWeight(1)

          if (this.hasPerm('list')) {
            Button('刷新')
              .height(30)
              .padding({ left: 12, right: 12 })
              .backgroundColor(COLORS.primary)
              .fontColor('#FFFFFF')
              .fontSize(12)
              .borderRadius(15)
              .onClick(() => this.loadPackerCoreData())
          }
        }
        .width('100%')
      }
      .width('100%')
      .padding({ left: 16, right: 16, top: 16, bottom: 8 })
      .backgroundColor('#FFFFFF')

      Scroll() {
        Column({ space: 12 }) {
          if (this.getReceivablePackingTasks().length === 0) {
            Column({ space: 6 }) {
              Text('当前没有可接收任务')
                .fontSize(15)
                .fontWeight(FontWeight.Medium)
                .fontColor('#1F2D3D')

              Text('已接收或已完成任务不会出现在此处')
                .fontSize(12)
                .fontColor('#7A869A')
            }
            .width('100%')
            .padding(20)
            .margin({ left: 16, right: 16, top: 8 })
            .backgroundColor('#FFFFFF')
            .borderRadius(12)
          } else {
            ForEach(this.getReceivablePackingTasks(), (task: PackingTaskItem) => {
              Column({ space: 10 }) {
                Row() {
                  Text(this.getTaskIdentity(task))
                    .fontSize(15)
                    .fontWeight(FontWeight.Medium)
                    .fontColor('#1F2D3D')
                    .layoutWeight(1)
                  Text('待接单')
                    .fontSize(11)
                    .fontColor('#D48806')
                    .padding({ left: 8, right: 8, top: 3, bottom: 3 })
                    .backgroundColor('rgba(255,152,0,0.12)')
                    .borderRadius(10)
                }
                .width('100%')

                Text(`任务ID: ${task.taskId}`)
                  .fontSize(12)
                  .fontColor('#7A869A')
                  .width('100%')

                Text(`${(task as PackingTaskView).consumableType || '-'} ｜ 规格: ${(task as PackingTaskView).packingSpec || '-'} ｜ 数量: ${(task as PackingTaskView).packingQuantity || 0}`)
                  .fontSize(12)
                  .fontColor(COLORS.textSecondary)
                  .width('100%')

                Row({ space: 8 }) {
                  if (this.hasPerm('add')) {
                    Button('接单')
                      .layoutWeight(1)
                      .height(34)
                      .backgroundColor(COLORS.primary)
                      .fontColor('#FFFFFF')
                      .fontSize(12)
                      .borderRadius(17)
                      .onClick(() => this.acceptTask(task))
                  }

                  Button('拒单')
                    .layoutWeight(1)
                    .height(34)
                    .backgroundColor('#F5F7FA')
                    .fontColor('#7A869A')
                    .fontSize(12)
                    .borderRadius(17)
                    .onClick(() => {
                      promptAction.showToast({ message: `已拒单：${this.getTaskIdentity(task)}` });
                    })
                }
                .width('100%')
              }
              .width('100%')
              .padding(14)
              .margin({ left: 16, right: 16, bottom: 8 })
              .backgroundColor('#FFFFFF')
              .borderRadius(12)
              .shadow({ radius: 6, color: 'rgba(0,0,0,0.06)', offsetX: 0, offsetY: 2 })
            })
          }

          Blank().height(12)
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

  // 核心作业页面（任务管理）
  @Builder
  OrdersPage() {
    Column({ space: 8 }) {
      Column({ space: 8 }) {
        Text('任务管理')
          .fontSize(22)
          .fontWeight(FontWeight.Bold)
          .fontColor('#1F2D3D')
          .width('100%')

        Row({ space: 8 }) {
          TextInput({ placeholder: '输入任务ID/任务号/类型/规格', text: this.taskSearchInput })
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

          Button('确认')
            .height(36)
            .padding({ left: 14, right: 14 })
            .backgroundColor(COLORS.primary)
            .fontColor('#FFFFFF')
            .fontSize(12)
            .borderRadius(18)
            .onClick(() => {
              this.taskSearchKeyword = this.taskSearchInput;
            })

          Button('刷新')
            .height(36)
            .padding({ left: 14, right: 14 })
            .backgroundColor('#E9EEF5')
            .fontColor('#2F3A4A')
            .fontSize(12)
            .borderRadius(18)
            .onClick(() => this.loadPackerCoreData())
        }
        .width('100%')
      }
      .width('100%')
      .padding({ left: 16, right: 16, top: 16, bottom: 10 })
      .backgroundColor('#FFFFFF')

      Scroll() {
        Column({ space: 12 }) {
          Text(`进行中任务（${this.getInProgressPackingTasks().length}）`)
            .fontSize(16)
            .fontWeight(FontWeight.Medium)
            .fontColor('#1F2D3D')
            .width('100%')
            .padding({ left: 16, right: 16, top: 4 })

          if (this.getInProgressPackingTasks().length === 0) {
            Text('暂无进行中任务')
              .fontSize(13)
              .fontColor('#7A869A')
              .width('100%')
              .padding({ left: 16, right: 16 })
          } else {
            ForEach(this.getInProgressPackingTasks(), (task: PackingTaskItem) => {
              Column() {
                Row() {
                  Text(this.getTaskIdentity(task))
                    .fontSize(16)
                    .fontWeight(FontWeight.Medium)
                    .fontColor(COLORS.textPrimary)
                    .layoutWeight(1)
                  Text('进行中')
                    .fontSize(12)
                    .fontColor(COLORS.info)
                    .padding({ left: 8, right: 8, top: 4, bottom: 4 })
                    .backgroundColor('rgba(33,150,243,0.1)')
                    .borderRadius(4)
                }
                .width('100%')

                Text(`任务ID: ${task.taskId}`)
                  .fontSize(14)
                  .fontColor(COLORS.textSecondary)
                  .width('100%')
                  .margin({ top: 8 })

                Text(`耗材类型: ${(task as PackingTaskView).consumableType || '-'}`)
                  .fontSize(14)
                  .fontColor(COLORS.textSecondary)
                  .width('100%')
                  .margin({ top: 4 })

                Row() {
                  Text(`规格: ${(task as PackingTaskView).packingSpec || '-'}`)
                    .fontSize(14)
                    .fontColor(COLORS.textSecondary)
                    .layoutWeight(1)
                  Text(`数量: ${(task as PackingTaskView).packingQuantity || 0}`)
                    .fontSize(14)
                    .fontColor(COLORS.textSecondary)
                }
                .width('100%')
                .margin({ top: 8 })

                Row({ space: 8 }) {
                  Button('扫码交接')
                    .height(36)
                    .padding({ left: 16, right: 16 })
                    .backgroundColor(COLORS.info)
                    .fontColor('#FFFFFF')
                    .fontSize(14)
                    .borderRadius(18)
                    .onClick(() => this.openTaskHandoverDialog(task))

                  Button('提交异常')
                    .height(36)
                    .padding({ left: 16, right: 16 })
                    .backgroundColor(COLORS.error)
                    .fontColor('#FFFFFF')
                    .fontSize(14)
                    .borderRadius(18)
                    .onClick(() => this.openTaskExceptionDialog(task))

                  Button('确认完成任务')
                    .height(36)
                    .padding({ left: 16, right: 16 })
                    .backgroundColor(COLORS.success)
                    .fontColor('#FFFFFF')
                    .fontSize(14)
                    .borderRadius(18)
                    .onClick(() => this.openCompleteUploadDialogByTask(task))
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
              .borderColor(COLORS.info)
              .shadow({ radius: 4, color: 'rgba(0,0,0,0.1)', offsetX: 0, offsetY: 2 })
              .onClick(() => this.openTaskDetailDialog(task))
            })
          }

          Text(`已完成任务（${this.getCompletedTasksByCurrentUser().length}）`)
            .fontSize(16)
            .fontWeight(FontWeight.Medium)
            .fontColor('#1F2D3D')
            .width('100%')
            .padding({ left: 16, right: 16, top: 8 })

          if (this.getCompletedTasksByCurrentUser().length === 0) {
            Text('暂无已完成任务')
              .fontSize(13)
              .fontColor('#7A869A')
              .width('100%')
              .padding({ left: 16, right: 16 })
          } else {
            ForEach(this.getCompletedTasksByCurrentUser(), (task: PackingTaskItem) => {
              Column() {
                Row() {
                  Text(this.getTaskIdentity(task))
                    .fontSize(16)
                    .fontWeight(FontWeight.Medium)
                    .fontColor(COLORS.textPrimary)
                    .layoutWeight(1)
                  Text('已完成')
                    .fontSize(12)
                    .fontColor(COLORS.success)
                    .padding({ left: 8, right: 8, top: 4, bottom: 4 })
                    .backgroundColor('rgba(76,175,80,0.1)')
                    .borderRadius(4)
                }
                .width('100%')

                Text(`任务ID: ${task.taskId}`)
                  .fontSize(14)
                  .fontColor(COLORS.textSecondary)
                  .width('100%')
                  .margin({ top: 8 })

                Text(`耗材类型: ${(task as PackingTaskView).consumableType || '-'}`)
                  .fontSize(14)
                  .fontColor(COLORS.textSecondary)
                  .width('100%')
                  .margin({ top: 4 })

                Row() {
                  Text(`规格: ${(task as PackingTaskView).packingSpec || '-'}`)
                    .fontSize(14)
                    .fontColor(COLORS.textSecondary)
                    .layoutWeight(1)
                  Text(`数量: ${(task as PackingTaskView).packingQuantity || 0}`)
                    .fontSize(14)
                    .fontColor(COLORS.textSecondary)
                }
                .width('100%')
                .margin({ top: 8 })

                Text(`完成时间: ${(task as PackingTaskView).completeTime || '-'}`)
                  .fontSize(14)
                  .fontColor(COLORS.textSecondary)
                  .width('100%')
                  .margin({ top: 4 })
              }
              .width('100%')
              .padding(16)
              .margin({ left: 16, right: 16, bottom: 8 })
              .backgroundColor(COLORS.surface)
              .borderRadius(12)
              .borderWidth(2)
              .borderColor(COLORS.success)
              .shadow({ radius: 4, color: 'rgba(0,0,0,0.1)', offsetX: 0, offsetY: 2 })
              .onClick(() => this.openTaskDetailDialog(task))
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
  
  // 耗材页面
  @Builder
  ConsumablesPage() {
    Scroll() {
      Column({ space: 16 }) {
        Text('耗材管理')
          .fontSize(20)
          .fontWeight(FontWeight.Bold)
          .fontColor(COLORS.textPrimary)
          .width('100%')
          .padding({ left: 16, right: 16, top: 16, bottom: 8 })

        // 耗材列表
        ForEach(this.consumables, (consumable: Consumable) => {
          this.ConsumableCard(consumable)
        })

        // 补货申请记录
        Text('补货申请记录')
          .fontSize(18)
          .fontWeight(FontWeight.Bold)
          .fontColor(COLORS.textPrimary)
          .width('100%')
          .padding({ left: 16, right: 16, top: 16, bottom: 8 })

        ForEach(this.replenishmentRequests, (request: ReplenishmentRequest) => {
          this.ReplenishmentRequestCard(request)
        })
      }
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
              Text('已分拣')
                .fontSize(14)
                .fontColor('#666')
              Text(`${this.totalSortedWeight}kg`)
                .fontSize(20)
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
      .backgroundColor(COLORS.background)
    }
    .width('100%')
    .height('100%')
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
        this.salaryList = response.data || [];
        console.info('工资列表:', JSON.stringify(this.salaryList));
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
        this.salaryList = [];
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
      this.salaryList = [];
      this.showSalaryDetailDialog = true;
    }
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
          if (this.salaryList.length === 0) {
            Text('暂无工资数据')
              .fontSize(16)
              .fontColor(COLORS.textSecondary)
              .width('100%')
              .textAlign(TextAlign.Center)
              .padding({ top: 40, bottom: 40 })
          } else {
            ForEach(this.salaryList, (salary: SalaryPayrollData) => {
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
  
  // 统计卡片
  @Builder
  StatCard(title: string, value: string, color: string) {
    Column({ space: 6 }) {
      // 装饰性背景
      Column() {
        Text(value)
          .fontSize(18)
          .fontWeight(FontWeight.Bold)
          .fontColor(color)
      }
      .width(44)
      .height(44)
      .backgroundColor(color + '20') // 20% opacity
      .borderRadius(22)
      .justifyContent(FlexAlign.Center)
      .alignItems(HorizontalAlign.Center)
      Text(title)
        .fontSize(11)
        .fontColor(COLORS.textSecondary)
        .fontWeight(FontWeight.Medium)
        .maxLines(2)
        .textAlign(TextAlign.Center)
    }
    .width('32%')
    .padding(8)
    .backgroundColor(COLORS.surface)
    .borderRadius(12)
    .shadow({
      radius: 4,
      color: 'rgba(0,0,0,0.06)',
      offsetX: 0,
      offsetY: 2
    })
    .alignItems(HorizontalAlign.Center)
    .gesture(
      TapGesture()
        .onAction(() => {
          // 点击反馈
          promptAction.showToast({ message: title });
        })
    )
  }
  
  // 操作卡片
  @Builder
  ActionCard(title: string, icon: string, onClick: () => void): void {
    Column({ space: 10 }) {
      // 图标背景
      Column() {
        Image(icon)
          .width(28)
          .height(28)
          .fillColor(COLORS.primary)
      }
      .width(56)
      .height(56)
      .backgroundColor(COLORS.primary + '15') // 15% opacity
      .borderRadius(28)
      .justifyContent(FlexAlign.Center)
      .alignItems(HorizontalAlign.Center)
      Text(title)
        .fontSize(13)
        .fontColor(COLORS.textPrimary)
        .fontWeight(FontWeight.Medium)
        .maxLines(2)
        .textAlign(TextAlign.Center)
    }
    .width('25%')
    .padding(12)
    .backgroundColor(COLORS.surface)
    .borderRadius(16)
    .shadow({
      radius: 6,
      color: 'rgba(0,0,0,0.08)',
      offsetX: 0,
      offsetY: 4
    })
    .alignItems(HorizontalAlign.Center)
    .gesture(
      TapGesture()
        .onAction(() => {
          // 点击反馈
          promptAction.showToast({ message: title });
          onClick();
        })
    )
    .animation({
      duration: 200,
      curve: Curve.EaseOut
    })
  }
  
  // 订单卡片
  @Builder
  OrderCard(order: PackingOrder) {
    Column({ space: 12 }) {
      Row() {
        Text(order.orderNo)
          .fontSize(16)
          .fontWeight(FontWeight.Medium)
          .fontColor(COLORS.textPrimary)
          .layoutWeight(1)
        Text(order.status)
          .fontSize(12)
          .fontColor(
            order.status === '待处理' ? COLORS.warning :
            order.status === '处理中' ? COLORS.info : COLORS.success
          )
          .padding({ left: 8, right: 8, top: 4, bottom: 4 })
          .backgroundColor(
            order.status === '待处理' ? 'rgba(255,152,0,0.1)' :
            order.status === '处理中' ? 'rgba(33,150,243,0.1)' : 'rgba(76,175,80,0.1)'
          )
          .borderRadius(4)
      }
      .width('100%')
      
      Row() {
        Text(`产品: ${order.productName}`)
          .fontSize(14)
          .fontColor(COLORS.textSecondary)
          .layoutWeight(1)
        Text(`数量: ${order.quantity}箱`)
          .fontSize(14)
          .fontColor(COLORS.textSecondary)
      }
      .width('100%')
      
      Row() {
        Text(`重量: ${order.weight}kg`)
          .fontSize(14)
          .fontColor(COLORS.textSecondary)
          .layoutWeight(1)
        Text(`截止: ${order.deadline}`)
          .fontSize(14)
          .fontColor(COLORS.textSecondary)
      }
      .width('100%')
      
      Row() {
        if (order.status === '待处理') {
          Button('开始处理')
            .width(100)
            .height(36)
            .backgroundColor(COLORS.primary)
            .fontColor('#FFFFFF')
            .fontSize(14)
            .borderRadius(18)
            .onClick(() => this.startProcessingOrder(order))
        } else if (order.status === '处理中') {
          Button('完成打包')
            .width(100)
            .height(36)
            .backgroundColor(COLORS.success)
            .fontColor('#FFFFFF')
            .fontSize(14)
            .borderRadius(18)
            .onClick(() => this.completeOrder(order))
        } else {
          Button('查看详情')
            .width(100)
            .height(36)
            .backgroundColor(COLORS.info)
            .fontColor('#FFFFFF')
            .fontSize(14)
            .borderRadius(18)
            .onClick(() => this.viewOrderDetail(order))
        }
        
        if (order.status === '处理中' || order.status === '已完成') {
          Button('抽检复核')
            .width(100)
            .height(36)
            .backgroundColor(COLORS.secondary)
            .fontColor('#FFFFFF')
            .fontSize(14)
            .borderRadius(18)
            .onClick(() => this.performSampling(order))
        }
      }
      .width('100%')
      .justifyContent(FlexAlign.End)
    }
    .width('100%')
    .padding(16)
    .backgroundColor(COLORS.surface)
    .borderRadius(16)
    .shadow({ radius: 6, color: 'rgba(0,0,0,0.08)', offsetX: 0, offsetY: 4 })
    .margin({ left: 16, right: 16 })
  }
  
  // 新订单卡片（参考图中样式）
  @Builder
  NewOrderCard(order: PackingOrder) {
    Column() {
      Row() {
        Text(order.orderNo)
          .fontSize(16)
          .fontWeight(FontWeight.Medium)
          .fontColor(COLORS.textPrimary)
          .layoutWeight(1)
        Text(order.status)
          .fontSize(12)
          .fontColor(order.status === '已完成' ? COLORS.success : COLORS.info)
          .padding({ left: 8, right: 8, top: 4, bottom: 4 })
          .backgroundColor(order.status === '已完成' ? 'rgba(76,175,80,0.1)' : 'rgba(33,150,243,0.1)')
          .borderRadius(4)
      }
      .width('100%')

      Text(`耗材类型: ${order.productName}`)
        .fontSize(14)
        .fontColor(COLORS.textSecondary)
        .width('100%')
        .margin({ top: 8 })

      Row() {
        Text(`数量: ${order.quantity}`)
          .fontSize(14)
          .fontColor(COLORS.textSecondary)
          .layoutWeight(1)
        Text(`截止: ${order.deadline}`)
          .fontSize(14)
          .fontColor(COLORS.textSecondary)
      }
      .width('100%')
      .margin({ top: 8 })

      Row({ space: 8 }) {
        Button('查看详情')
          .height(36)
          .padding({ left: 16, right: 16 })
          .backgroundColor(COLORS.primary)
          .fontColor('#FFFFFF')
          .fontSize(14)
          .borderRadius(18)
          .onClick(() => this.viewOrderDetail(order))
      }
      .width('100%')
      .margin({ top: 12 })
    }
    .width('100%')
    .padding(16)
    .margin({ left: 16, right: 16, bottom: 10 })
    .backgroundColor(COLORS.surface)
    .borderRadius(12)
    .borderWidth(2)
    .borderColor(order.status === '已完成' ? COLORS.success : COLORS.info)
    .shadow({ radius: 4, color: 'rgba(0,0,0,0.1)', offsetX: 0, offsetY: 2 })
  }
  
  // 耗材卡片
  @Builder
  ConsumableCard(consumable: Consumable) {
    Column({ space: 12 }) {
      Row() {
        Text(consumable.name)
          .fontSize(16)
          .fontWeight(FontWeight.Medium)
          .fontColor(COLORS.textPrimary)
          .layoutWeight(1)
        Text(consumable.status)
          .fontSize(12)
          .fontColor(
            consumable.status === '充足' ? COLORS.success : COLORS.warning
          )
          .padding({ left: 8, right: 8, top: 4, bottom: 4 })
          .backgroundColor(
            consumable.status === '充足' ? 'rgba(76,175,80,0.1)' : 'rgba(255,152,0,0.1)'
          )
          .borderRadius(4)
      }
      .width('100%')
      
      Row() {
        Text(`规格: ${consumable.type}`)
          .fontSize(14)
          .fontColor(COLORS.textSecondary)
          .layoutWeight(1)
        Text(`库存: ${consumable.quantity}${consumable.unit}`)
          .fontSize(14)
          .fontColor(COLORS.textSecondary)
      }
      .width('100%')

      Text(`库位: ${consumable.storageLocation || '-'}`)
        .fontSize(13)
        .fontColor(COLORS.textSecondary)
        .width('100%')
      
      Row() {
        Button('上报使用')
          .width(100)
          .height(36)
          .backgroundColor(COLORS.info)
          .fontColor('#FFFFFF')
          .fontSize(14)
          .borderRadius(18)
          .onClick(() => this.reportConsumableUsage(consumable))
        
        if (consumable.status === '不足') {
          Button('申请补货')
            .width(100)
            .height(36)
            .backgroundColor(COLORS.secondary)
            .fontColor('#FFFFFF')
            .fontSize(14)
            .borderRadius(18)
            .onClick(() => this.applyForReplenishment(consumable))
        }
      }
      .width('100%')
      .justifyContent(FlexAlign.End)
    }
    .width('100%')
    .padding(16)
    .backgroundColor(COLORS.surface)
    .borderRadius(16)
    .shadow({ radius: 6, color: 'rgba(0,0,0,0.08)', offsetX: 0, offsetY: 4 })
    .margin({ left: 16, right: 16 })
  }
  
  // 补货申请卡片
  @Builder
  ReplenishmentRequestCard(request: ReplenishmentRequest) {
    Column({ space: 12 }) {
      Row() {
        Text(request.consumableName)
          .fontSize(16)
          .fontWeight(FontWeight.Medium)
          .fontColor(COLORS.textPrimary)
          .layoutWeight(1)
        Text(request.status)
          .fontSize(12)
          .fontColor(
            request.status === '已批准' ? COLORS.success :
            request.status === '处理中' ? COLORS.info : COLORS.warning
          )
          .padding({ left: 8, right: 8, top: 4, bottom: 4 })
          .backgroundColor(
            request.status === '已批准' ? 'rgba(76,175,80,0.1)' :
            request.status === '处理中' ? 'rgba(33,150,243,0.1)' : 'rgba(255,152,0,0.1)'
          )
          .borderRadius(4)
      }
      .width('100%')
      
      Row() {
        Text(`数量: ${request.quantity}${request.unit}`)
          .fontSize(14)
          .fontColor(COLORS.textSecondary)
          .layoutWeight(1)
        Text(`申请日期: ${request.applyDate}`)
          .fontSize(14)
          .fontColor(COLORS.textSecondary)
      }
      .width('100%')
      
      Text(`原因: ${request.reason}`)
        .fontSize(14)
        .fontColor(COLORS.textSecondary)
        .width('100%')
    }
    .width('100%')
    .padding(16)
    .backgroundColor(COLORS.surface)
    .borderRadius(16)
    .shadow({ radius: 6, color: 'rgba(0,0,0,0.08)', offsetX: 0, offsetY: 4 })
    .margin({ left: 16, right: 16 })
  }
  
  // 用户信息头部
  @Builder
  ProfileHeader() {
    Column({ space: 20 }) {
      Image('/common/icon_avatar.png')
        .width(100)
        .height(100)
        .borderRadius(50)
        .backgroundColor(COLORS.border)
        .shadow({ radius: 12, color: 'rgba(0,0,0,0.1)', offsetX: 0, offsetY: 6 })
      
      Text(this.userName)
        .fontSize(24)
        .fontWeight(FontWeight.Bold)
        .fontColor(COLORS.textPrimary)
      
      Text('打包工')
        .fontSize(14)
        .fontColor(COLORS.textSecondary)
        .padding({ left: 16, right: 16, top: 6, bottom: 6 })
        .backgroundColor(COLORS.divider)
        .borderRadius(16)
      
      // 统计信息
      Row() {
        this.StatItem('已完成', '120', '订单')
        this.StatItem('抽检', '45', '次')
        this.StatItem('耗材', '8', '种')
      }
      .width('100%')
      .justifyContent(FlexAlign.SpaceEvenly)
    }
    .width('100%')
    .padding(32)
    .backgroundColor(COLORS.surface)
    .borderRadius(20)
    .shadow({ radius: 8, color: 'rgba(0,0,0,0.08)', offsetX: 0, offsetY: 4 })
    .alignItems(HorizontalAlign.Center)
  }
  
  // 统计项
  @Builder
  StatItem(label: string, value: string, unit: string) {
    Column({ space: 4 }) {
      Text(value)
        .fontSize(20)
        .fontWeight(FontWeight.Bold)
        .fontColor(COLORS.primary)
      
      Text(`${label}${unit}`)
        .fontSize(12)
        .fontColor(COLORS.textSecondary)
    }
    .alignItems(HorizontalAlign.Center)
  }
  
  // 抽检记录卡片
  @Builder
  SamplingRecordsCard() {
    Column({ space: 16 }) {
      Text('抽检记录')
        .fontSize(18)
        .fontWeight(FontWeight.Bold)
        .fontColor(COLORS.textPrimary)
        .width('100%')
      
      ForEach(this.samplingRecords, (record: SamplingRecord) => {
        Column({ space: 12 }) {
          Row() {
            Text(record.orderNo)
              .fontSize(16)
              .fontWeight(FontWeight.Medium)
              .fontColor(COLORS.textPrimary)
              .layoutWeight(1)
            Text(record.result)
              .fontSize(12)
              .fontColor(record.result === '合格' ? COLORS.success : COLORS.error)
              .padding({ left: 8, right: 8, top: 4, bottom: 4 })
              .backgroundColor(record.result === '合格' ? 'rgba(76,175,80,0.1)' : 'rgba(244,67,54,0.1)')
              .borderRadius(4)
          }
          .width('100%')
          
          Row() {
            Text(`产品: ${record.productName}`)
              .fontSize(14)
              .fontColor(COLORS.textSecondary)
              .layoutWeight(1)
            Text(`抽检数量: ${record.samplingQuantity}箱`)
              .fontSize(14)
              .fontColor(COLORS.textSecondary)
          }
          .width('100%')
          
          Text(`检测日期: ${record.inspectDate} 检测人: ${record.inspector}`)
            .fontSize(12)
            .fontColor(COLORS.textDisabled)
            .width('100%')
        }
        .width('100%')
        .padding(16)
        .backgroundColor(COLORS.surface)
        .borderRadius(16)
        .shadow({ radius: 6, color: 'rgba(0,0,0,0.08)', offsetX: 0, offsetY: 4 })
      })
    }
    .width('100%')
    .padding(16)
    .backgroundColor(COLORS.surface)
    .borderRadius(20)
    .shadow({ radius: 6, color: 'rgba(0,0,0,0.08)', offsetX: 0, offsetY: 4 })
  }
  
  // 耗材上报弹窗
  @Builder
  ConsumableReportDialog() {
    Column({ space: 20 }) {
      Text('上报耗材使用')
        .fontSize(20)
        .fontWeight(FontWeight.Bold)
        .fontColor(COLORS.textPrimary)
      
      // 耗材选择
      Column({ space: 8 }) {
        Text('选择耗材')
          .fontSize(14)
          .fontColor(COLORS.textSecondary)
          .width('100%')
        
        ForEach(this.consumables, (consumable: Consumable) => {
          Row() {
            Radio({ value: consumable.id, group: 'consumable' })
              .checked(this.reportConsumableId === consumable.id)
              .onChange((isChecked: boolean) => {
                if (isChecked) {
                  this.reportConsumableId = consumable.id;
                }
              })
            Text(consumable.name)
              .fontSize(14)
              .fontColor(COLORS.textPrimary)
              .margin({ left: 8 })
          }
          .width('100%')
        })
      }
      .width('100%')
      
      // 使用数量
      Column({ space: 8 }) {
        Text('使用数量')
          .fontSize(14)
          .fontColor(COLORS.textSecondary)
          .width('100%')
        
        TextInput({
          placeholder: '请输入使用数量',
          text: this.reportQuantity.toString()
        })

          .width('100%')
          .height(48)
          .backgroundColor(COLORS.divider)
          .borderRadius(12)
          .padding({ left: 16, right: 16 })
          .onChange((value: string) => {
            this.reportQuantity = parseFloat(value) || 0;
          })
      }
      .width('100%')
      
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
            this.showConsumableReportDialog = false;
            this.resetReportForm();
          })
        
        Button('提交')
          .layoutWeight(1)
          .height(48)
          .backgroundColor(COLORS.primary)
          .fontColor('#FFFFFF')
          .fontSize(16)
          .fontWeight(FontWeight.Medium)
          .borderRadius(12)
          .shadow({ radius: 4, color: 'rgba(76,175,80,0.3)', offsetX: 0, offsetY: 4 })
          .onClick(() => this.submitConsumableReport())
      }
      .width('100%')
    }
    .width('90%')
    .padding(24)
    .backgroundColor(COLORS.surface)
    .borderRadius(20)
    .shadow({ radius: 12, color: 'rgba(0,0,0,0.15)', offsetX: 0, offsetY: 8 })
  }
  
  // 补货申请弹窗
  @Builder
  ReplenishmentRequestDialog() {
    Column({ space: 20 }) {
      Text('申请耗材补货')
        .fontSize(20)
        .fontWeight(FontWeight.Bold)
        .fontColor(COLORS.textPrimary)
      
      // 耗材选择
      Column({ space: 8 }) {
        Text('选择耗材')
          .fontSize(14)
          .fontColor(COLORS.textSecondary)
          .width('100%')
        
        ForEach(this.consumables, (consumable: Consumable) => {
          Row() {
            Radio({ value: consumable.id, group: 'replenish' })
              .checked(this.replenishConsumableId === consumable.id)
              .onChange((isChecked: boolean) => {
                if (isChecked) {
                  this.replenishConsumableId = consumable.id;
                }
              })
            Text(consumable.name)
              .fontSize(14)
              .fontColor(COLORS.textPrimary)
              .margin({ left: 8 })
          }
          .width('100%')
        })
      }
      .width('100%')
      
      // 申请数量
      Column({ space: 8 }) {
        Text('申请数量')
          .fontSize(14)
          .fontColor(COLORS.textSecondary)
          .width('100%')
        
        TextInput({
          placeholder: '请输入申请数量',
          text: this.replenishQuantity.toString()
        })

          .width('100%')
          .height(48)
          .backgroundColor(COLORS.divider)
          .borderRadius(12)
          .padding({ left: 16, right: 16 })
          .onChange((value: string) => {
            this.replenishQuantity = parseFloat(value) || 0;
          })
      }
      .width('100%')
      
      // 申请原因
      Column({ space: 8 }) {
        Text('申请原因')
          .fontSize(14)
          .fontColor(COLORS.textSecondary)
          .width('100%')
        
        TextInput({
          placeholder: '请输入申请原因',
          text: this.replenishReason
        })
          .width('100%')
          .height(80)
          .backgroundColor(COLORS.divider)
          .borderRadius(12)
          .padding({ left: 16, right: 16, top: 12, bottom: 12 })
          .onChange((value: string) => {
            this.replenishReason = value;
          })
      }
      .width('100%')
      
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
            this.showReplenishmentRequestDialog = false;
            this.resetReplenishForm();
          })
        
        Button('提交')
          .layoutWeight(1)
          .height(48)
          .backgroundColor(COLORS.primary)
          .fontColor('#FFFFFF')
          .fontSize(16)
          .fontWeight(FontWeight.Medium)
          .borderRadius(12)
          .shadow({ radius: 4, color: 'rgba(76,175,80,0.3)', offsetX: 0, offsetY: 4 })
          .onClick(() => this.submitReplenishmentRequest())
      }
      .width('100%')
    }
    .width('90%')
    .padding(24)
    .backgroundColor(COLORS.surface)
    .borderRadius(20)
    .shadow({ radius: 12, color: 'rgba(0,0,0,0.15)', offsetX: 0, offsetY: 8 })
  }
  
  // 抽检弹窗
  @Builder
  SamplingDialog() {
    Column({ space: 20 }) {
      Text('抽检复核')
        .fontSize(20)
        .fontWeight(FontWeight.Bold)
        .fontColor(COLORS.textPrimary)
      
      // 订单选择
      Column({ space: 8 }) {
        Text('选择订单')
          .fontSize(14)
          .fontColor(COLORS.textSecondary)
          .width('100%')
        
        ForEach(this.orders.filter(order => order.status === '处理中' || order.status === '已完成'), (order: PackingOrder) => {
          Row() {
            Radio({ value: order.id, group: 'sampling' })
              .checked(this.samplingOrderId === order.id)
              .onChange((isChecked: boolean) => {
                if (isChecked) {
                  this.samplingOrderId = order.id;
                }
              })
            Text(`${order.orderNo} - ${order.productName}`)
              .fontSize(14)
              .fontColor(COLORS.textPrimary)
              .margin({ left: 8 })
          }
          .width('100%')
        })
      }
      .width('100%')
      
      // 抽检数量
      Column({ space: 8 }) {
        Text('抽检数量')
          .fontSize(14)
          .fontColor(COLORS.textSecondary)
          .width('100%')
        
        TextInput({
          placeholder: '请输入抽检数量',
          text: this.samplingQuantity.toString()
        })

          .width('100%')
          .height(48)
          .backgroundColor(COLORS.divider)
          .borderRadius(12)
          .padding({ left: 16, right: 16 })
          .onChange((value: string) => {
            this.samplingQuantity = parseFloat(value) || 0;
          })
      }
      .width('100%')
      
      // 抽检结果
      Column({ space: 8 }) {
        Text('抽检结果')
          .fontSize(14)
          .fontColor(COLORS.textSecondary)
          .width('100%')
        
        Row({ space: 24 }) {
          Radio({ value: '合格', group: 'result' })
            .checked(this.samplingResult === '合格')
            .onChange((isChecked: boolean) => {
              if (isChecked) {
                this.samplingResult = '合格';
              }
            })
          Text('合格')
            .fontSize(14)
            .fontColor(COLORS.textPrimary)
            .margin({ left: -16 })
          
          Radio({ value: '不合格', group: 'result' })
            .checked(this.samplingResult === '不合格')
            .onChange((isChecked: boolean) => {
              if (isChecked) {
                this.samplingResult = '不合格';
              }
            })
          Text('不合格')
            .fontSize(14)
            .fontColor(COLORS.textPrimary)
            .margin({ left: -16 })
        }
        .width('100%')
      }
      .width('100%')
      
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
            this.showSamplingDialog = false;
            this.resetSamplingForm();
          })
        
        Button('提交')
          .layoutWeight(1)
          .height(48)
          .backgroundColor(COLORS.primary)
          .fontColor('#FFFFFF')
          .fontSize(16)
          .fontWeight(FontWeight.Medium)
          .borderRadius(12)
          .shadow({ radius: 4, color: 'rgba(76,175,80,0.3)', offsetX: 0, offsetY: 4 })
          .onClick(() => this.submitSampling())
      }
      .width('100%')
    }
    .width('90%')
    .padding(24)
    .backgroundColor(COLORS.surface)
    .borderRadius(20)
    .shadow({ radius: 12, color: 'rgba(0,0,0,0.15)', offsetX: 0, offsetY: 8 })
  }
  
  // 开始处理订单
  startProcessingOrder(order: PackingOrder) {
    const index = this.orders.findIndex(o => o.id === order.id);
    if (index !== -1) {
      this.orders[index].status = '处理中';
      promptAction.showToast({ message: '开始处理订单' });
    }
  }
  
  // 完成订单
  completeOrder(order: PackingOrder) {
    const index = this.orders.findIndex(o => o.id === order.id);
    if (index !== -1) {
      this.orders[index].status = '已完成';
      promptAction.showToast({ message: '订单打包完成' });
    }
  }
  
  // 查看订单详情
  viewOrderDetail(order: PackingOrder) {
    promptAction.showToast({ message: `查看订单 ${order.orderNo} 详情` });
  }
  
  // 上报耗材使用
  reportConsumableUsage(consumable: Consumable) {
    this.reportConsumableId = consumable.id;
    this.showConsumableReportDialog = true;
  }
  
  // 申请补货
  applyForReplenishment(consumable: Consumable) {
    this.replenishConsumableId = consumable.id;
    this.showReplenishmentRequestDialog = true;
  }
  
  // 执行抽检
  performSampling(order: PackingOrder) {
    this.samplingOrderId = order.id;
    this.showSamplingDialog = true;
  }
  
  // 提交耗材上报
  submitConsumableReport() {
    if (!this.reportConsumableId || this.reportQuantity <= 0) {
      promptAction.showToast({ message: '请填写完整信息' });
      return;
    }
    
    const consumable = this.consumables.find(c => c.id === this.reportConsumableId);
    if (consumable) {
      consumable.quantity -= this.reportQuantity;
      if (consumable.quantity <= 0) {
        consumable.quantity = 0;
        consumable.status = '不足';
      } else if (consumable.quantity < 50) {
        consumable.status = '不足';
      } else {
        consumable.status = '充足';
      }
    }
    
    promptAction.showToast({ message: '耗材使用上报成功' });
    this.showConsumableReportDialog = false;
    this.resetReportForm();
  }
  
  // 提交补货申请
  submitReplenishmentRequest() {
    if (!this.replenishConsumableId || this.replenishQuantity <= 0 || !this.replenishReason) {
      promptAction.showToast({ message: '请填写完整信息' });
      return;
    }
    
    const consumable = this.consumables.find(c => c.id === this.replenishConsumableId);
    if (consumable) {
      const newRequest: ReplenishmentRequest = {
        id: (this.replenishmentRequests.length + 1).toString(),
        consumableName: consumable.name,
        quantity: this.replenishQuantity,
        unit: consumable.unit,
        reason: this.replenishReason,
        status: '处理中',
        applyDate: new Date().toISOString().split('T')[0]
      };
      this.replenishmentRequests.unshift(newRequest);
    }
    
    promptAction.showToast({ message: '补货申请提交成功' });
    this.showReplenishmentRequestDialog = false;
    this.resetReplenishForm();
  }
  
  // 提交抽检
  submitSampling() {
    if (!this.samplingOrderId || this.samplingQuantity <= 0) {
      promptAction.showToast({ message: '请填写完整信息' });
      return;
    }
    
    const order = this.orders.find(o => o.id === this.samplingOrderId);
    if (order) {
      const newRecord: SamplingRecord = {
        id: (this.samplingRecords.length + 1).toString(),
        orderNo: order.orderNo,
        productName: order.productName,
        samplingQuantity: this.samplingQuantity,
        result: this.samplingResult,
        inspector: this.userName,
        inspectDate: new Date().toISOString().split('T')[0]
      };
      this.samplingRecords.unshift(newRecord);
    }
    
    promptAction.showToast({ message: '抽检记录提交成功' });
    this.showSamplingDialog = false;
    this.resetSamplingForm();
  }
  
  // 重置上报表单
  resetReportForm() {
    this.reportConsumableId = '';
    this.reportQuantity = 0;
  }
  
  // 重置补货表单
  resetReplenishForm() {
    this.replenishConsumableId = '';
    this.replenishQuantity = 0;
    this.replenishReason = '';
  }
  
  // 重置抽检表单
  resetSamplingForm() {
    this.samplingOrderId = '';
    this.samplingQuantity = 0;
    this.samplingResult = '合格';
  }
  
  // 跳转到订单页面
  goToOrdersPage() {
    this.currentTabIndex = 1;
  }
  
  // 退出登录
  logout(): void {
    UserManager.logout();
  }

  // 跳转到考勤记录页面
  navigateToAttendanceRecord(): void {
    router.pushUrl({
      url: 'pages/AttendanceRecord'
    });
  }

  // 跳转到工资明细页面
  navigateToSalaryDetail(): void {
    router.pushUrl({
      url: 'pages/SalaryDetail'
    });
  }

  async loadPackerCoreData(): Promise<void> {
    const token = UserManager.getAuthToken() || '';
    console.info(`[Packer][loadPackerCoreData] start tokenLength=${token.length}`);

    try {
      const taskResp = await ApiService.getPackingTaskList(1, 30);
      const rows = taskResp.rows || [];
      this.packingTasks = rows;
      console.info(`[Packer][getPackingTaskList] code=${taskResp.code}, total=${taskResp.total}, rows=${rows.length}`);

      // 首页最近订单：只展示当前角色已接收/归属任务
      const myRows = rows.filter((t: PackingTaskItem) => this.isTaskOwnedByCurrentUser(t));
      this.orders = myRows.map((t: PackingTaskItem) => {
        const raw = t as PackingTaskView;
        const statusText = this.getTaskDisplayStatus(t);
        return {
          id: this.getTaskIdentity(t),
          orderNo: this.getTaskIdentity(t),
          productName: raw.consumableType || '包装任务',
          quantity: raw.packingQuantity || 0,
          weight: 0,
          deadline: raw.completeTime || '-',
          status: statusText,
          priority: '普通'
        } as PackingOrder;
      });
    } catch (error) {
      console.error('[Packer][getPackingTaskList] 加载打包任务失败:', error);
      this.packingTasks = [];
      this.orders = [];
    }

    try {
      const invResp = await ApiService.getConsumableInventoryList(1, 50);
      const invRows = invResp.rows || [];
      this.inventoryList = invRows;
      console.info(`[Packer][getConsumableInventoryList] code=${invResp.code}, total=${invResp.total}, rows=${invRows.length}`);

      this.consumables = invRows.map((inv: ConsumableInventoryItem) => {
        const raw = inv as ConsumableInventoryView;
        const qty = raw.consumableQuantity ?? inv.quantity ?? 0;
        return {
          id: inv.inventoryId,
          name: inv.consumableType || inv.consumableName || '耗材',
          type: raw.consumableSpec || inv.consumableType || '-',
          quantity: qty,
          unit: inv.unit || '个',
          status: inv.status || (qty <= 10 ? '不足' : '充足'),
          storageLocation: raw.storageLocation || '-'
        } as Consumable;
      });
    } catch (error) {
      console.error('[Packer][getConsumableInventoryList] 加载耗材库存失败:', error);
      this.inventoryList = [];
      this.consumables = [];
    }

    // 补货申请与抽检记录当前未提供对应查询接口，先清空，避免显示旧模拟数据
    this.replenishmentRequests = [];
    this.samplingRecords = [];
    
    // 更新首页统计数据
    this.updateHomePageStats();
  }

  aboutToAppear() {
    this.loadPackerCoreData();
    // 更新当前时间
    this.updateCurrentTime();
  }

  async loadBoxManifestByTask(): Promise<void> {
    if (!this.selectedPackingTaskId) {
      promptAction.showToast({ message: '请先选择任务' });
      return;
    }
    try {
      this.packingBoxes = await ApiService.getPackingBoxManifest(this.selectedPackingTaskId);
    } catch (error) {
      console.error('加载箱码清单失败:', error);
      promptAction.showToast({ message: '加载箱码清单失败' });
    }
  }

  openTaskHandoverDialog(task: PackingTaskItem): void {
    this.actionTaskId = task.taskId;
    this.selectedPackingTaskId = task.taskId;
    this.handoverBoxCode = '';
    this.handoverToUserId = '';
    this.showTaskHandoverDialog = true;
  }

  async submitHandoverScan(): Promise<void> {
    if (!this.handoverBoxCode) {
      promptAction.showToast({ message: '请输入箱码' });
      return;
    }
    try {
      const data: BoxHandoverScanRequest = {
        boxCode: this.handoverBoxCode,
        transportTaskId: this.handoverTransportTaskId,
        toUserId: this.handoverToUserId,
        scanType: this.handoverScanType,
        scanTime: new Date().toISOString()
      };
      const resp = await ApiService.handoverScanByBoxCode(data);
      promptAction.showToast({ message: resp.msg || '扫码交接成功' });
      this.showTaskHandoverDialog = false;
      await this.loadBoxManifestByTask();
    } catch (error) {
      console.error('扫码交接失败:', error);
      promptAction.showToast({ message: '扫码交接失败' });
    }
  }

  openTaskExceptionDialog(task: PackingTaskItem): void {
    this.actionTaskId = task.taskId;
    this.exceptionTaskId = task.taskId;
    this.exceptionType = '货损';
    this.exceptionDesc = '';
    this.showTaskExceptionDialog = true;
  }

  openTaskDetailDialog(task: PackingTaskItem): void {
    this.detailTask = task;
    this.showTaskDetailDialog = true;
  }

  openCompleteUploadDialogByTask(task: PackingTaskItem): void {
    this.currentCompletingTask = task;
    this.completeTaskIdentity = this.getTaskIdentity(task);
    // 直接打开照片上传对话框
    this.completeProofUploaded = false;
    this.completeProofText = '';
    this.completeProofUris = [];
    this.showCompleteUploadDialog = true;
  }

  openCompleteUploadDialog(): void {
    this.completeProofUploaded = false;
    this.completeProofText = '';
    this.completeProofUris = [];
    this.showCompleteUploadDialog = true;
  }

  async pickCompleteProofPhoto(): Promise<void> {
    try {
      const photoViewPicker = new photoAccessHelper.PhotoViewPicker();
      const result = await photoViewPicker.select({
        MIMEType: photoAccessHelper.PhotoViewMIMETypes.IMAGE_TYPE,
        maxSelectNumber: 9
      });

      if (result && result.photoUris && result.photoUris.length > 0) {
        this.completeProofUris = result.photoUris;
        this.completeProofUploaded = true;
        this.completeProofText = `已选择${result.photoUris.length}张完成凭证照片`;
        promptAction.showToast({ message: `已选择${result.photoUris.length}张照片` });
      } else {
        this.completeProofUploaded = false;
        this.completeProofText = '';
        this.completeProofUris = [];
        promptAction.showToast({ message: '未选择照片' });
      }
    } catch (error) {
      console.error('选择照片失败:', error);
      promptAction.showToast({ message: '选择照片失败，请重试' });
    }
  }

  async submitTaskComplete(): Promise<void> {
    if (!this.completeProofUploaded || this.completeProofUris.length < 1) {
      promptAction.showToast({ message: '请至少选择1张凭证照片' });
      return;
    }

    if (this.isCompletingTask) {
      promptAction.showToast({ message: '正在处理中，请稍候' });
      return;
    }

    this.isCompletingTask = true;

    try {
      console.info(`开始完成任务: ${this.completeTaskIdentity}`);
      
      // 调用API完成任务，上传图片作为凭证
      const response = await ApiService.completePackingTask(this.completeTaskIdentity, this.completeProofUris[0]);
      
      if (response.code === 200) {
        console.info(`任务完成成功: ${this.completeTaskIdentity}`);
        
        // 关闭弹窗
        this.showCompleteUploadDialog = false;
        this.showTaskDetailDialog = false;

        // 刷新任务列表
        await this.loadPackerCoreData();

        promptAction.showToast({ message: '任务完成成功！' });
        
        // 重置状态
        this.currentCompletingTask = null;
        this.completeProofUris = [];
        this.completeProofUploaded = false;
        this.completeProofText = '';
      } else {
        console.warn(`任务完成失败: ${response.msg || '未知错误'}`);
        promptAction.showToast({ message: response.msg || '任务完成失败，请重试' });
      }
    } catch (error) {
      console.error('任务完成失败:', error);
      promptAction.showToast({ message: '网络异常，请检查网络后重试' });
    } finally {
      this.isCompletingTask = false;
    }
  }

  async acceptTask(task: PackingTaskItem): Promise<void> {
    if (!task.taskId) {
      promptAction.showToast({ message: '任务ID不存在' });
      return;
    }
    
    const currentUser = UserManager.getCurrentUser();
    if (!currentUser || !currentUser.userId) {
      promptAction.showToast({ message: '用户未登录' });
      return;
    }
    
    try {
      // 调用API接受任务，绑定用户ID
      const response = await ApiService.acceptPackingTask(task.taskId, currentUser.userId);
      if (response.code === 200) {
        promptAction.showToast({ message: '任务接受成功' });
        // 刷新任务列表
        await this.loadPackerCoreData();
      } else {
        promptAction.showToast({ message: response.msg || '任务接受失败' });
      }
    } catch (error) {
      console.error('任务接受失败:', error);
      promptAction.showToast({ message: '任务接受失败' });
    }
  }

  async submitPackerException(): Promise<void> {
    if (!this.exceptionTaskId || !this.exceptionDesc) {
      promptAction.showToast({ message: '请填写异常任务与描述' });
      return;
    }
    try {
      const body: ExceptionData = {
        taskId: this.exceptionTaskId,
        taskName: this.exceptionTaskId,
        exceptionType: this.exceptionType,
        exceptionDetail: this.exceptionDesc,
        reporterName: this.userName,
        reportTime: new Date().toISOString().slice(0, 10)
      };
      const resp = await ApiService.reportException(body);
      promptAction.showToast({ message: resp.msg || '异常上报成功' });
      this.exceptionDesc = '';
      this.showTaskExceptionDialog = false;
    } catch (error) {
      console.error('异常上报失败:', error);
      promptAction.showToast({ message: '异常上报失败' });
    }
  }

  // 功能列表项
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
      this.openSettingsPage();
    })
  }

  // 工资明细功能项
  @Builder
  SalaryFunctionItem(name: string, icon: string) {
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
      this.navigateToSalaryDetail();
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

  openSettingsPage(): void {
    router.pushUrl({
      url: 'pages/SettingsPage'
    });
  }
  
  // 页面显示时获取用户信息
  onPageShow() {
    const currentUser = UserManager.getCurrentUser();
    if (currentUser) {
      // 使用真实姓名，如果没有则使用用户名
      this.userName = currentUser.realName || currentUser.username || '打包工';
      this.userRole = currentUser.role || '打包工';
      this.currentUserId = currentUser.userId || '';
    } else {
      this.userName = '打包工';
      this.userRole = '打包工';
      this.currentUserId = '';
    }

    const token = UserManager.getAuthToken() || '';
    console.info(`[Packer][onPageShow] role=${currentUser?.role || '-'}, userId=${this.currentUserId}, tokenLength=${token.length}`);

    this.checkRolePermission();
    this.loadPackerCoreData();
    // 不再自动加载工资信息，只在用户点击查看按钮时触发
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

  // 检查角色权限
  hasPerm(action: 'list' | 'query' | 'export' | 'add' | 'edit' | 'remove'): boolean {
    const currentUser: UserWithPermissions | null = UserManager.getCurrentUser() as UserWithPermissions | null;
    const perms = currentUser?.permissions || [];
    const key = `xm:控制路由:${action}`;
    return perms.length === 0 || perms.includes(key);
  }

  checkRolePermission(): void {
    const currentUser = UserManager.getCurrentUser();
    if (!currentUser || currentUser.role !== UserRole.PACKER) {
      // 无权限，返回登录页
      router.replaceUrl({ url: 'pages/Login' });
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
        this.OrdersPage()
      } else if (this.currentTabIndex === 3) {
        this.ConsumablesPage()
      } else {
        this.ProfilePage()
      }

      // 底部导航栏-固定在底部
      this.BottomNavigation()

      // 耗材上报弹窗
      if (this.showConsumableReportDialog) {
        Stack() {
          Row()
            .width('100%')
            .height('100%')
            .backgroundColor('rgba(0,0,0,0.5)')
            .onClick(() => {
              this.showConsumableReportDialog = false;
              this.resetReportForm();
            })

          this.ConsumableReportDialog()
        }
        .width('100%')
        .height('100%')
        .alignContent(Alignment.Center)
      }

      // 补货申请弹窗
      if (this.showReplenishmentRequestDialog) {
        Stack() {
          Row()
            .width('100%')
            .height('100%')
            .backgroundColor('rgba(0,0,0,0.5)')
            .onClick(() => {
              this.showReplenishmentRequestDialog = false;
              this.resetReplenishForm();
            })

          this.ReplenishmentRequestDialog()
        }
        .width('100%')
        .height('100%')
        .alignContent(Alignment.Center)
      }

      // 抽检弹窗
      if (this.showSamplingDialog) {
        Stack() {
          Row()
            .width('100%')
            .height('100%')
            .backgroundColor('rgba(0,0,0,0.5)')
            .onClick(() => {
              this.showSamplingDialog = false;
              this.resetSamplingForm();
            })

          this.SamplingDialog()
        }
        .width('100%')
        .height('100%')
        .alignContent(Alignment.Center)
      }

      if (this.showTaskHandoverDialog) {
        Stack() {
          Row()
            .width('100%')
            .height('100%')
            .backgroundColor('rgba(0,0,0,0.5)')
            .onClick(() => {
              this.showTaskHandoverDialog = false;
            })

          this.TaskHandoverDialog()
        }
        .width('100%')
        .height('100%')
        .alignContent(Alignment.Center)
      }

      if (this.showTaskExceptionDialog) {
        Stack() {
          Row()
            .width('100%')
            .height('100%')
            .backgroundColor('rgba(0,0,0,0.5)')
            .onClick(() => {
              this.showTaskExceptionDialog = false;
            })

          this.TaskExceptionDialog()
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
            .onClick(() => {
              this.showCompleteUploadDialog = false;
            })

          this.CompleteUploadDialog()
        }
        .width('100%')
        .height('100%')
        .alignContent(Alignment.Center)
      }

      if (this.showTaskDetailDialog) {
        Stack() {
          Row()
            .width('100%')
            .height('100%')
            .backgroundColor('rgba(0,0,0,0.45)')
            .onClick(() => {
              this.showTaskDetailDialog = false;
            })

          this.TaskDetailDialog()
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
            .onClick(() => {
              this.showSalaryDetailDialog = false;
            })

          this.SalaryDetailDialog()
        }
        .width('100%')
        .height('100%')
        .alignContent(Alignment.Center)
      }
      
      // 设置页面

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
                Text('如何完成包装任务？')
                  .fontSize(16)
                  .fontWeight(FontWeight.Medium)
                  .fontColor(COLORS.textPrimary)
                Text('1. 在"接收任务"页面选择待执行的任务\n2. 点击"接单"按钮接受任务\n3. 根据订单要求进行产品包装\n4. 完成包装后上传凭证照片\n5. 点击"完成任务"结束任务')
                  .fontSize(14)
                  .fontColor(COLORS.textSecondary)
                  .textAlign(TextAlign.Start)
              }
              .width('100%')
              .padding(16)
              .backgroundColor(COLORS.background)
              .borderRadius(12)

              Column({ space: 8 }) {
                Text('如何管理耗材？')
                  .fontSize(16)
                  .fontWeight(FontWeight.Medium)
                  .fontColor(COLORS.textPrimary)
                Text('1. 在"耗材管理"页面查看耗材库存\n2. 点击"上报消耗"记录使用情况\n3. 点击"申请补货"提交补货需求\n4. 定期检查库存，及时补货')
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
                Text('工资由基本工资、绩效奖金和加班费组成。完成包装任务可获得劳务费，具体金额根据任务难度和包装数量计算。')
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

  @Builder
  CompleteUploadDialog() {
    Column({ space: 20 }) {
      // 标题区域
      Column({ space: 4 }) {
        Row({ space: 12 }) {
          Text('📷')
            .fontSize(24)
          
          Text('上传完成凭证')
            .fontSize(18)
            .fontWeight(FontWeight.Bold)
            .fontColor(COLORS.textPrimary)
        }
        .width('100%')
        .justifyContent(FlexAlign.Center)

        Text('请上传能够证明任务已完成的照片')
          .fontSize(13)
          .fontColor('#7A869A')
          .width('100%')
          .textAlign(TextAlign.Center)
      }

      // 任务ID显示
      Column({ space: 8 }) {
        Text('任务编号')
          .fontSize(13)
          .fontColor(COLORS.textSecondary)
          .width('100%')
          .padding({ left: 8 })

        Row() {
          Text(this.completeTaskIdentity)
            .fontSize(15)
            .fontWeight(FontWeight.Medium)
            .fontColor(COLORS.textPrimary)
            .layoutWeight(1)
            .padding({ left: 12 })
        }
        .width('100%')
        .height(44)
        .backgroundColor('#F5F7FA')
        .borderRadius(10)
      }

      // 照片选择区域
      Column({ space: 12 }) {
        if (!this.completeProofUploaded) {
          Column({ space: 8 }) {
            Button('+ 选择照片')
              .width('100%')
              .height(120)
              .backgroundColor('#F5F7FA')
              .fontColor('#7A869A')
              .fontSize(14)
              .border({ width: 2, color: COLORS.divider, style: BorderStyle.Dashed })
              .borderRadius(12)
              .onClick(() => {
                this.pickCompleteProofPhoto();
              })

            Text('支持选择1-9张照片作为凭证')
              .fontSize(12)
              .fontColor('#7A869A')
              .width('100%')
              .textAlign(TextAlign.Center)
          }
        } else {
          // 已选择照片的展示
          Column({ space: 12 }) {
            Row({ space: 8 }) {
              ForEach(this.completeProofUris.slice(0, 4), (uri: string, index: number) => {
                Image(uri)
                  .width(70)
                  .height(70)
                  .objectFit(ImageFit.Cover)
                  .borderRadius(8)
                
                if (index === 3 && this.completeProofUris.length > 4) {
                  Stack() {
                    Text(`+${this.completeProofUris.length - 4}`)
                      .fontSize(16)
                      .fontWeight(FontWeight.Bold)
                      .fontColor('#FFFFFF')
                  }
                  .width(70)
                  .height(70)
                  .backgroundColor('#E0E0E0')
                  .borderRadius(8)
                }
              })
            }
            .width('100%')

            Button('更换照片')
              .width('100%')
              .height(36)
              .backgroundColor(COLORS.surface)
              .fontColor(COLORS.textSecondary)
              .fontSize(13)
              .border({ width: 1, color: COLORS.divider })
              .borderRadius(18)
              .onClick(() => {
                this.pickCompleteProofPhoto();
              })
          }
        }
      }

      // 按钮区域
      Row({ space: 12 }) {
        Button('取消')
          .layoutWeight(1)
          .height(44)
          .backgroundColor('#F5F7FA')
          .fontColor('#5C6B7A')
          .fontSize(15)
          .borderRadius(22)
          .onClick(() => {
            this.showCompleteUploadDialog = false;
            this.currentCompletingTask = null;
            this.completeProofUris = [];
            this.completeProofUploaded = false;
          })

        Button(this.isCompletingTask ? '上传中...' : '上传并完成')
          .layoutWeight(1)
          .height(44)
          .backgroundColor(this.completeProofUploaded ? COLORS.success : '#E0E0E0')
          .fontColor('#FFFFFF')
          .fontSize(15)
          .borderRadius(22)
          .enabled(!this.isCompletingTask && this.completeProofUploaded)
          .shadow({
            radius: 8,
            color: 'rgba(76,175,80,0.3)',
            offsetX: 0,
            offsetY: 4
          })
          .onClick(() => this.submitTaskComplete())
      }
      .width('100%')
    }
    .width('85%')
    .backgroundColor('#FFFFFF')
    .borderRadius(20)
    .padding(24)
    .shadow({
      color: '#00000020',
      radius: 8,
      offsetX: 0,
      offsetY: 4
    })
  }

  @Builder
  TaskDetailDialog() {
    Column({ space: 10 }) {
      Text('任务详情')
        .fontSize(20)
        .fontWeight(FontWeight.Bold)
        .fontColor('#1F2D3D')
        .width('100%')

      Text(`明细ID: ${this.detailTask ? this.getTaskIdentity(this.detailTask) : '-'}`)
        .fontSize(14)
        .fontColor(COLORS.textSecondary)
        .width('100%')

      Text(`任务ID: ${this.detailTask ? this.detailTask.taskId : '-'}`)
        .fontSize(13)
        .fontColor(COLORS.textSecondary)
        .width('100%')

      Text(`耗材: ${this.detailTask ? ((this.detailTask as PackingTaskView).consumableType || '-') : '-'}`)
        .fontSize(13)
        .fontColor(COLORS.textSecondary)
        .width('100%')

      Text(`规格: ${this.detailTask ? ((this.detailTask as PackingTaskView).packingSpec || '-') : '-'}`)
        .fontSize(13)
        .fontColor(COLORS.textSecondary)
        .width('100%')

      Text(`数量: ${this.detailTask ? ((this.detailTask as PackingTaskView).packingQuantity || 0) : 0}`)
        .fontSize(13)
        .fontColor(COLORS.textSecondary)
        .width('100%')

      Text(`状态: ${this.detailTask ? this.getTaskDisplayStatus(this.detailTask) : '-'}`)
        .fontSize(13)
        .fontColor(COLORS.info)
        .width('100%')

      Row({ space: 10 }) {
        Button('关闭')
          .layoutWeight(1)
          .height(38)
          .backgroundColor('#F5F7FA')
          .fontColor(COLORS.textPrimary)
          .borderRadius(19)
          .onClick(() => { this.showTaskDetailDialog = false; })

        Button('确认完成任务')
          .layoutWeight(1)
          .height(38)
          .backgroundColor(COLORS.success)
          .fontColor('#FFFFFF')
          .borderRadius(19)
          .onClick(() => {
            if (this.detailTask) {
              this.openCompleteUploadDialogByTask(this.detailTask);
            }
          })
      }
      .width('100%')
      .margin({ top: 6 })
    }
    .width('84%')
    .padding(20)
    .backgroundColor('#FFFFFF')
    .borderRadius(16)
    .shadow({ radius: 10, color: 'rgba(0,0,0,0.12)', offsetX: 0, offsetY: 6 })
  }

  @Builder
  TaskHandoverDialog() {
    Flex({ direction: FlexDirection.Column }) {
      Text('扫码交接')
        .fontSize(20)
        .fontWeight(FontWeight.Bold)
        .fontColor(COLORS.textPrimary)

      Text(`任务ID: ${this.actionTaskId}`)
        .fontSize(13)
        .fontColor(COLORS.textSecondary)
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
              backUrl: 'pages/IndexPacker',
              planId: this.actionTaskId || '',
              type: 'box'
            }
          });
        })

      TextInput({ placeholder: '箱码 boxCode', text: this.handoverBoxCode })
        .width('100%').height(40).backgroundColor('#F5F7FA').borderRadius(10)
        .onChange((v: string) => { this.handoverBoxCode = v; })

      TextInput({ placeholder: '接收人 toUserId（可选）', text: this.handoverToUserId })
        .width('100%').height(40).backgroundColor('#F5F7FA').borderRadius(10)
        .onChange((v: string) => { this.handoverToUserId = v; })

      Row({ space: 10 }) {
        Button('取消')
          .layoutWeight(1)
          .height(38)
          .backgroundColor(COLORS.divider)
          .fontColor(COLORS.textPrimary)
          .borderRadius(19)
          .onClick(() => { this.showTaskHandoverDialog = false; })

        Button('提交')
          .layoutWeight(1)
          .height(38)
          .backgroundColor(COLORS.primary)
          .fontColor('#FFFFFF')
          .borderRadius(19)
          .onClick(() => this.submitHandoverScan())
      }
      .width('100%')
    }
    .width('88%')
    .padding(18)
    .backgroundColor('#FFFFFF')
    .borderRadius(16)
  }

  @Builder
  TaskExceptionDialog() {
    Flex({ direction: FlexDirection.Column }) {
      Text('提交异常')
        .fontSize(20)
        .fontWeight(FontWeight.Bold)
        .fontColor(COLORS.textPrimary)

      Text(`任务ID: ${this.actionTaskId}`)
        .fontSize(13)
        .fontColor(COLORS.textSecondary)
        .width('100%')

      TextInput({ placeholder: '异常类型（货损/积压）', text: this.exceptionType })
        .width('100%').height(40).backgroundColor('#F5F7FA').borderRadius(10)
        .onChange((v: string) => { this.exceptionType = v; })

      TextInput({ placeholder: '异常描述', text: this.exceptionDesc })
        .width('100%').height(80).backgroundColor('#F5F7FA').borderRadius(10)
        .onChange((v: string) => { this.exceptionDesc = v; })

      Row({ space: 10 }) {
        Button('取消')
          .layoutWeight(1)
          .height(38)
          .backgroundColor(COLORS.divider)
          .fontColor(COLORS.textPrimary)
          .borderRadius(19)
          .onClick(() => { this.showTaskExceptionDialog = false; })

        Button('提交')
          .layoutWeight(1)
          .height(38)
          .backgroundColor(COLORS.error)
          .fontColor('#FFFFFF')
          .borderRadius(19)
          .onClick(() => this.submitPackerException())
      }
      .width('100%')
    }
    .width('88%')
    .padding(18)
    .backgroundColor('#FFFFFF')
    .borderRadius(16)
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