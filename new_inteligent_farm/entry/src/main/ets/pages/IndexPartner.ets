/**
 * 合作方首页
 * 分果厂合作方角色的主页面，包含任务审核、粗分果记录管理、对账结算等功能
 * 支持多标签页切换：首页、任务审核、粗分果记录、个人中心
 */
import router from '@ohos.router';
import promptAction from '@ohos.promptAction';
import UserManager, { Role as UserRole } from '../utils/UserManager';
import { ApiService, SortingTask, SortingFullData, RoughSummary, GradeSummary, QualityReviewDetail, SortingGrade, SortingResult, SortingReview, ExceptionReportRequest, ExceptionData, RoughRecord, RoughRecordListResponse, ApiResponse, PartnerSettlement, SalaryPayrollData, WorkStats, SalaryComponent } from '../utils/ApiService';
import photoAccessHelper from '@ohos.file.photoAccessHelper';
import fs from '@ohos.file.fs';

// 合作方结算数据扩展接口
interface PartnerSettlementRaw extends PartnerSettlement {
  settlementStatus?: string;
  settlementMonth?: string;
  settlementAmount?: number;
  totalTaskAmount?: number;
}

// API响应接口
interface ApiResult<T> {
  code?: number;
  msg?: string;
  data?: T;
}


// 颜色定义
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
struct IndexPartner {
  // 状态
  @State currentTabIndex: number = 0;
  @State sortingTasks: SortingTask[] = [];
  @State isLoading: boolean = true;
  @State userName: string = '分果厂合作方01';
  @State userRole: string = '分果厂合作方';
  @State taskSearchText: string = '';
  @State taskSearchKeyword: string = '';
  @State taskStatusFilter: string = '未审核';
  @State approvedTaskIds: string[] = [];
  @State roughSearchText: string = '';
  @State roughSearchKeyword: string = '';
  
  // 弹窗状态
  @State showChangePasswordDialog: boolean = false;
  @State showTaskDetailDialog: boolean = false;
  @State showSortingResultDialog: boolean = false;
  @State showQualityReviewDialog: boolean = false;
  @State showRoughSummaryDialog: boolean = false;
  @State showExceptionDialog: boolean = false;
  @State showReconciliationDialog: boolean = false;
  @State showRoughListDialog: boolean = false; // 粗分果记录列表弹窗
  @State showRoughDetailDialog: boolean = false; // 粗分果记录详情弹窗
  @State showReviewDialog: boolean = false; // 审核弹窗

  // 粗分果记录列表
  @State roughRecords: RoughRecord[] = [];
  @State selectedRoughRecord: RoughRecord | null = null;

  // 表单数据
  @State selectedTask: SortingTask | null = null;
  @State selectedTaskFullData: SortingFullData | null = null;
  @State selectedRoughSummary: RoughSummary | null = null;
  @State oldPassword: string = '';
  @State newPassword: string = '';
  @State confirmPassword: string = '';

  // 分果结果上报表单
  @State resultGradeId: string = '';
  @State resultQuantity: string = '';
  @State resultWeight: string = '';
  @State resultBadWeight: string = '';
  @State resultRemark: string = '';

  // 质检复核表单
  @State reviewGradeId: string = '';
  @State reviewStatus: string = 'PASS';
  @State reviewComment: string = '';
  @State selectedReviewId: string = '';
  @State reviewListCache: SortingReview[] = [];

  // 异常反馈表单
  @State exceptionTitle: string = '';
  @State exceptionDescription: string = '';
  @State exceptionType: string = '设备故障';

  // 对账确认表单
  @State reconciliationAmount: string = '';
  @State reconciliationComment: string = '';
  @State settlementPartnerId: string = '';
  @State settlementMonth: string = '';
  @State settlementId: string = '';
  @State settlementInvoiceNo: string = '';
  @State settlementList: PartnerSettlement[] = [];
  @State settlementDetailText: string = '';
  @State settlementOverwrite: boolean = false;
  @State showSettlementDetailDialog: boolean = false;
  @State selectedSettlementDetail: PartnerSettlement | null = null;
  @State settlementStatusFilter: string = '全部';
  @State showSettlementStatusDropdown: boolean = false;
  @State showSettlementConfirmDialog: boolean = false;
  @State settlementSearchText: string = '';
  @State settlementSearchKeyword: string = '';
  @State settlementConfirmArmed: boolean = false;
  
  // 工资信息
  @State monthlySalary: string = '¥0.00';
  @State totalSalary: string = '¥0.00';
  @State salaryList: SalaryPayrollData[] = [];
  @State showSalaryDetailDialog: boolean = false;

  aboutToAppear() {
    this.loadUserInfo();
    this.loadSortingTasks();
    this.loadRoughList();
  }

  // 加载用户信息
  loadUserInfo(): void {
    const currentUser = UserManager.getCurrentUser();
    if (currentUser) {
      this.userName = currentUser.realName || currentUser.username || '未知用户';
      this.userRole = currentUser.role || '合作伙伴';
    }
  }



  // 登出
  logout(): void {
    UserManager.logout();
    router.replaceUrl({ url: 'pages/Login' });
  }

  // 首页 - 工作台
  @Builder
  WorkbenchPage() {
    Scroll() {
      Column({ space: 12 }) {
        // 顶部欢迎区
        Column({ space: 12 }) {
          Row() {
            Column({ space: 4 }) {
              Text('分果合作方工作台')
                .fontSize(22)
                .fontWeight(FontWeight.Bold)
                .fontColor(COLORS.textPrimary)

              Text(`欢迎你，${this.userName}`)
                .fontSize(13)
                .fontColor(COLORS.textSecondary)
            }
            .layoutWeight(1)

            Button('刷新数据')
              .height(36)
              .padding({ left: 16, right: 16 })
              .backgroundColor(COLORS.primary)
              .fontColor('#FFFFFF')
              .fontSize(14)
              .borderRadius(18)
              .onClick(() => {
                this.loadSortingTasks();
                this.loadRoughList();
              })
          }
          .width('100%')
          .justifyContent(FlexAlign.SpaceBetween)
          .alignItems(VerticalAlign.Center)

          Row({ space: 10 }) {
            Text('今日重点：已完成任务审核与异常跟进')
              .fontSize(12)
              .fontColor('#0D47A1')
              .padding({ left: 12, right: 12, top: 8, bottom: 8 })
              .backgroundColor('#EAF3FF')
              .borderRadius(14)
          }
          .width('100%')
        }
        .width('100%')
        .padding({ top: 12, left: 16, right: 16, bottom: 8 })

        // 统计卡片
        Row({ space: 10 }) {
          Column({ space: 8 }) {
            Text('总任务数')
              .fontSize(12)
              .fontColor('#5F6B7A')

            Text(`${this.sortingTasks.length}`)
              .fontSize(28)
              .fontWeight(FontWeight.Bold)
              .fontColor('#1565C0')
              .maxLines(1)

            Text('当前可审核任务池')
              .fontSize(10)
              .fontColor('#8A94A6')
              .maxLines(1)
          }
          .layoutWeight(1)
          .height(116)
          .padding({ left: 12, right: 12, top: 12, bottom: 10 })
          .backgroundColor('#EEF5FF')
          .borderRadius(16)
          .shadow({ radius: 6, color: 'rgba(21,101,192,0.12)', offsetX: 0, offsetY: 3 })
          .alignItems(HorizontalAlign.Start)

          Column({ space: 8 }) {
            Text('粗分记录')
              .fontSize(12)
              .fontColor('#5F6B7A')

            Text(`${this.roughRecords.length}`)
              .fontSize(28)
              .fontWeight(FontWeight.Bold)
              .fontColor('#2E7D32')
              .maxLines(1)

            Text('今日已同步记录')
              .fontSize(10)
              .fontColor('#8A94A6')
              .maxLines(1)
          }
          .layoutWeight(1)
          .height(116)
          .padding({ left: 12, right: 12, top: 12, bottom: 10 })
          .backgroundColor('#EEFAF0')
          .borderRadius(16)
          .shadow({ radius: 6, color: 'rgba(46,125,50,0.12)', offsetX: 0, offsetY: 3 })
          .alignItems(HorizontalAlign.Start)

          Column({ space: 8 }) {
            Text('总重量')
              .fontSize(12)
              .fontColor('#5F6B7A')

            Text(`${this.roughRecords.reduce((sum, r) => sum + (r.bigWeight || 0) + (r.mediumWeight || 0) + (r.smallWeight || 0) + (r.badWeight || 0), 0).toFixed(0)} kg`)
              .fontSize(24)
              .fontWeight(FontWeight.Bold)
              .fontColor('#EF6C00')
              .maxLines(1)

            Text('累计入库重量')
              .fontSize(10)
              .fontColor('#8A94A6')
              .maxLines(1)
          }
          .layoutWeight(1)
          .height(116)
          .padding({ left: 12, right: 12, top: 12, bottom: 10 })
          .backgroundColor('#FFF6EA')
          .borderRadius(16)
          .shadow({ radius: 6, color: 'rgba(239,108,0,0.12)', offsetX: 0, offsetY: 3 })
          .alignItems(HorizontalAlign.Start)
        }
        .width('100%')
        .padding({ left: 16, right: 16, top: 8 })



        // 审核任务
        Column() {
          Row() {
            Text('待审核任务')
              .fontSize(18)
              .fontWeight(FontWeight.Bold)
              .fontColor(COLORS.textPrimary)
              .layoutWeight(1)

            Button('查看全部')
              .height(36)
              .padding({ left: 16, right: 16 })
              .backgroundColor(COLORS.warning)
              .fontColor('#FFFFFF')
              .fontSize(14)
              .borderRadius(18)
              .onClick(() => {
                this.currentTabIndex = 1;
              })
          }
          .width('100%')
          .padding({ left: 16, right: 16, top: 16, bottom: 8 })
          .justifyContent(FlexAlign.SpaceBetween)
          
          // 显示最近1-2个待审核任务
          if (this.sortingTasks.length === 0) {
            Text('暂无待审核任务')
              .fontSize(14)
              .fontColor(COLORS.textSecondary)
              .margin({ top: 12, bottom: 12 })
              .width('100%')
              .textAlign(TextAlign.Center)
          } else {
            ForEach(this.sortingTasks.slice(0, 2), (task: SortingTask) => {
              Column() {
                Row() {
                  Text(`${task.taskName || `任务 ${task.taskId?.substring(0, 8) || '未知'}`}`)
                    .fontSize(14)
                    .fontWeight(FontWeight.Medium)
                    .fontColor(COLORS.textPrimary)
                    .layoutWeight(1)
                  
                  Text(`${task.taskStatus || '未知状态'}`)
                    .fontSize(12)
                    .fontColor(COLORS.warning)
                }
                .width('100%')
                
                Row() {
                  Text(`批次: ${task.batchNo || '未知'}`)
                    .fontSize(12)
                    .fontColor(COLORS.textSecondary)
                    .layoutWeight(1)
                  Text(`水果: ${task.fruitType || '未知'}`)
                    .fontSize(12)
                    .fontColor(COLORS.textSecondary)
                    .layoutWeight(1)
                }
                .width('100%')
                .margin({ top: 8 })
              }
              .width('100%')
              .padding(12)
              .margin({ left: 16, right: 16, bottom: 8 })
              .backgroundColor(COLORS.surface)
              .borderRadius(8)
              .shadow({ radius: 2, color: 'rgba(0,0,0,0.05)', offsetX: 0, offsetY: 1 })
              .onClick(() => this.viewTaskDetail(task))
            })
          }
        }
        .width('100%')
        .padding({ bottom: 8 })

        // 粗分果记录入口
        Column() {
          Row() {
            Text('最近粗分记录')
              .fontSize(18)
              .fontWeight(FontWeight.Bold)
              .fontColor(COLORS.textPrimary)
              .layoutWeight(1)

            Button('查看全部')
              .height(36)
              .padding({ left: 16, right: 16 })
              .backgroundColor(COLORS.info)
              .fontColor('#FFFFFF')
              .fontSize(14)
              .borderRadius(18)
              .onClick(() => {
                this.currentTabIndex = 2;
              })
          }
          .width('100%')
          .padding({ left: 16, right: 16, top: 16, bottom: 8 })
          .justifyContent(FlexAlign.SpaceBetween)
          
          // 显示最近3条粗分果记录
          if (this.roughRecords.length === 0) {
            Text('暂无粗分果记录')
              .fontSize(14)
              .fontColor(COLORS.textSecondary)
              .margin({ top: 12, bottom: 12 })
              .width('100%')
              .textAlign(TextAlign.Center)
          } else {
            ForEach(this.roughRecords.slice(0, 3), (record: RoughRecord) => {
              Column() {
                Row() {
                  Text(`任务ID: ${record.taskId || '未知'}`)
                    .fontSize(14)
                    .fontWeight(FontWeight.Medium)
                    .fontColor(COLORS.textPrimary)
                    .layoutWeight(1)
                  
                  Text(`${record.recordTime || '未知时间'}`)
                    .fontSize(12)
                    .fontColor(COLORS.textSecondary)
                }
                .width('100%')
                
                Row() {
                  Text(`大果: ${record.bigWeight || 0}kg`)
                    .fontSize(12)
                    .fontColor(COLORS.textSecondary)
                    .layoutWeight(1)
                  Text(`中果: ${record.mediumWeight || 0}kg`)
                    .fontSize(12)
                    .fontColor(COLORS.textSecondary)
                    .layoutWeight(1)
                  Text(`小果: ${record.smallWeight || 0}kg`)
                    .fontSize(12)
                    .fontColor(COLORS.textSecondary)
                    .layoutWeight(1)
                  Text(`坏果: ${record.badWeight || 0}kg`)
                    .fontSize(12)
                    .fontColor(COLORS.error)
                    .layoutWeight(1)
                }
                .width('100%')
                .margin({ top: 8 })
              }
              .width('100%')
              .padding(12)
              .margin({ left: 16, right: 16, bottom: 8 })
              .backgroundColor(COLORS.surface)
              .borderRadius(8)
              .shadow({ radius: 2, color: 'rgba(0,0,0,0.05)', offsetX: 0, offsetY: 1 })
              .onClick(() => this.viewRoughRecordDetail(record))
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

  // 统计卡片
  @Builder
  StatCard(title: string, value: string, color: string) {
    Column({ space: 8 }) {
      Column() {
        Text(value)
          .fontSize(20)
          .fontWeight(FontWeight.Bold)
          .fontColor(color)
      }
      .width(100)
      .height(80)
      .backgroundColor(color + '20') // 20% opacity
      .borderRadius(12)
      .justifyContent(FlexAlign.Center)
      .alignItems(HorizontalAlign.Center)
      Text(title)
        .fontSize(12)
        .fontColor(COLORS.textSecondary)
    }
    .width('33.33%')
    .alignItems(HorizontalAlign.Center)
  }

  // 操作卡片
  @Builder
  ActionCard(title: string, icon: string, color: string, onClick: () => void) {
    Column({ space: 8 }) {
      Row() {
        Text(icon)
          .fontSize(36)
      }
      .width(64)
      .height(64)
      .backgroundColor(`${color}20`)
      .borderRadius(16)
      .justifyContent(FlexAlign.Center)
      
      Text(title)
        .fontSize(14)
        .fontColor(COLORS.textPrimary)
        .fontWeight(FontWeight.Medium)
    }
    .width('100%')
    .height(100)
    .justifyContent(FlexAlign.Center)
    .onClick(onClick)
  }



  // 任务页面
  @Builder
  TaskPage() {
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
      } else if (this.sortingTasks.length === 0) {
        // 无任务状态
        Column() {
          Text('暂无分果任务')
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
            .onClick(() => this.loadSortingTasks())
        }
        .width('100%')
        .height('100%')
        .justifyContent(FlexAlign.Center)
        .alignItems(HorizontalAlign.Center)
      } else {
        // 有任务状态
        List() {
          // 搜索框
          ListItem() {
            Row({ space: 10 }) {
              Row({ space: 8 }) {
                Text('🔍')
                  .fontSize(14)
                  .fontColor(COLORS.textSecondary)

                TextInput({ placeholder: '搜索任务名称/批次/水果/任务ID', text: this.taskSearchText })
                  .layoutWeight(1)
                  .height(36)
                  .backgroundColor('#F3F5F7')
                  .borderRadius(18)
                  .onChange((value: string) => {
                    this.taskSearchText = value;
                    // 当搜索框清空时，自动重新获取数据
                    if (value.trim() === '') {
                      this.taskSearchKeyword = '';
                    }
                  })
              }
              .layoutWeight(1)
              .height(40)
              .padding({ left: 12, right: 12 })
              .backgroundColor('#F3F5F7')
              .borderRadius(20)

              Button('确认')
                .height(32)
                .padding({ left: 14, right: 14 })
                .backgroundColor(COLORS.primary)
                .fontColor('#FFFFFF')
                .fontSize(12)
                .borderRadius(16)
                .onClick(() => {
                  this.taskSearchKeyword = this.taskSearchText.trim();
                })

              if (this.taskSearchText.length > 0 || this.taskSearchKeyword.length > 0) {
                Button('清除')
                  .height(32)
                  .padding({ left: 14, right: 14 })
                  .backgroundColor(COLORS.background)
                  .fontColor(COLORS.textSecondary)
                  .fontSize(12)
                  .borderRadius(16)
                  .onClick(() => {
                    this.taskSearchText = '';
                    this.taskSearchKeyword = '';
                  })
              }
            }
            .width('100%')
            .padding({ left: 16, right: 16, top: 16, bottom: 8 })
          }

          // 审核筛选
          ListItem() {
            Row({ space: 10 }) {
              Button('未审核')
                .height(32)
                .padding({ left: 18, right: 18 })
                .backgroundColor(this.taskStatusFilter === '未审核' ? COLORS.primary : COLORS.background)
                .fontColor(this.taskStatusFilter === '未审核' ? '#FFFFFF' : COLORS.textPrimary)
                .fontSize(12)
                .borderRadius(16)
                .onClick(() => {
                  this.taskStatusFilter = '未审核';
                })

              Button('已审核')
                .height(32)
                .padding({ left: 18, right: 18 })
                .backgroundColor(this.taskStatusFilter === '已审核' ? COLORS.primary : COLORS.background)
                .fontColor(this.taskStatusFilter === '已审核' ? '#FFFFFF' : COLORS.textPrimary)
                .fontSize(12)
                .borderRadius(16)
                .onClick(() => {
                  this.taskStatusFilter = '已审核';
                })
            }
            .width('100%')
            .padding({ left: 16, right: 16, bottom: 12 })
          }

          // 任务列表
          ForEach(this.getFilteredTasks(), (task: SortingTask) => {
            ListItem() {
              this.TaskCard(task)
            }
            .padding({ left: 16, right: 16, bottom: 12 })
          })

          if (this.getFilteredTasks().length === 0) {
            ListItem() {
              Column() {
                Text('未找到符合条件的任务')
                  .fontSize(14)
                  .fontColor(COLORS.textSecondary)
              }
              .width('100%')
              .padding({ top: 12, bottom: 12 })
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
        .backgroundColor(COLORS.background)
      }
    }
    .width('100%')
    .height('100%')
  }

  // 获取任务类型颜色
  getTaskTypeColor(taskType: string | undefined): ResourceColor {
    if (!taskType) return '#666';
    const type = taskType.toLowerCase();
    if (type === '粗分' || type === 'rough' || type === '1') return '#FF6B6B';
    if (type === '细分' || type === 'sorting' || type === '2') return '#4ECDC4';
    return '#666';
  }

  // 获取任务类型背景色
  getTaskTypeBgColor(taskType: string | undefined): ResourceColor {
    if (!taskType) return '#F5F5F5';
    const type = taskType.toLowerCase();
    if (type === '粗分' || type === 'rough' || type === '1') return '#FFE5E5';
    if (type === '细分' || type === 'sorting' || type === '2') return '#E5F7F5';
    return '#F5F5F5';
  }

  // 格式化任务类型显示
  formatTaskType(taskType: string | undefined): string {
    if (!taskType) return '未知类型';
    const type = taskType.toLowerCase();
    if (type === '粗分' || type === 'rough' || type === '1') return '粗分果';
    if (type === '细分' || type === 'sorting' || type === '2') return '细分果';
    return taskType;
  }

  // 格式化任务状态显示
  formatTaskStatus(status: string | undefined): string {
    if (!status) return '待分配';
    const statusLower = status.toLowerCase();
    if (statusLower === '待执行' || statusLower === '0' || statusLower === 'pending' || statusLower === '待处理') return '待执行';
    if (statusLower === '进行中' || statusLower === '1' || statusLower === 'in_progress' || statusLower === '处理中') return '进行中';
    if (statusLower === '已完成' || statusLower === '2' || statusLower === 'completed' || statusLower === '完成') return '已完成';
    return status;
  }

  // 任务审核筛选匹配（仅已完成任务）
  isTaskStatusMatch(task: SortingTask): boolean {
    const statusText = this.formatTaskStatus(task.taskStatus);
    if (statusText !== '已完成') {
      return false;
    }

    const taskId = task.taskId || '';
    const isApproved = this.approvedTaskIds.indexOf(taskId) >= 0;
    if (this.taskStatusFilter === '已审核') {
      return isApproved;
    }
    return !isApproved;
  }

  isTaskSearchMatch(task: SortingTask): boolean {
    const keyword = this.taskSearchKeyword.trim().toLowerCase();
    if (!keyword) {
      return true;
    }

    const taskName = (task.taskName || '').toLowerCase();
    const fruitType = (task.fruitType || '').toLowerCase();
    const batchNo = (task.batchNo || '').toLowerCase();
    const taskId = (task.taskId || '').toLowerCase();
    return taskName.includes(keyword) || fruitType.includes(keyword) || batchNo.includes(keyword) || taskId.includes(keyword);
  }

  getFilteredTasks(): SortingTask[] {
    return this.sortingTasks.filter(task => this.isTaskStatusMatch(task) && this.isTaskSearchMatch(task));
  }

  // 获取审核标签颜色
  getAuditTagColor(task: SortingTask): ResourceColor {
    const taskId = task.taskId || '';
    const isApproved = this.approvedTaskIds.indexOf(taskId) >= 0;
    return isApproved ? COLORS.primary : COLORS.warning;
  }

  getAuditTagBgColor(task: SortingTask): string {
    const taskId = task.taskId || '';
    const isApproved = this.approvedTaskIds.indexOf(taskId) >= 0;
    return isApproved ? 'rgba(25,118,210,0.12)' : 'rgba(255,152,0,0.14)';
  }

  getAuditTagText(task: SortingTask): string {
    const taskId = task.taskId || '';
    const isApproved = this.approvedTaskIds.indexOf(taskId) >= 0;
    return isApproved ? '已审核' : '待审核';
  }

  // 任务卡片
  @Builder
  TaskCard(task: SortingTask) {
    Column() {
      Row() {
        // 任务类型标签
        Text(this.formatTaskType(task.taskType))
          .fontSize(11)
          .fontColor(this.getTaskTypeColor(task.taskType))
          .padding({ left: 6, right: 6, top: 2, bottom: 2 })
          .backgroundColor(this.getTaskTypeBgColor(task.taskType))
          .borderRadius(4)
          .margin({ right: 8 })

        Text(task.taskName || `任务 ${task.taskId?.substring(0, 8) || '未知'}`)
          .fontSize(16)
          .fontWeight(FontWeight.Medium)
          .fontColor(COLORS.textPrimary)
          .layoutWeight(1)

        Text(this.getAuditTagText(task))
          .fontSize(12)
          .fontWeight(FontWeight.Medium)
          .fontColor(this.getAuditTagColor(task))
          .padding({ left: 10, right: 10, top: 4, bottom: 4 })
          .backgroundColor(this.getAuditTagBgColor(task))
          .borderRadius(12)
      }
      .width('100%')
      
      Text(`水果类型: ${task.fruitType || '待分配'}`)
        .fontSize(14)
        .fontColor(COLORS.textSecondary)
        .width('100%')
        .margin({ top: 8 })
      
      Row() {
        Text(`任务数量: ${task.taskQuantity || '待分配'}KG`)
          .fontSize(14)
          .fontColor(COLORS.textSecondary)
          .layoutWeight(1)
        Text(`批次号: ${task.batchNo || '待分配'}`)
          .fontSize(14)
          .fontColor(COLORS.textSecondary)
      }
      .width('100%')
      .margin({ top: 8 })
      
      Row() {
        Text(`创建时间: ${task.createTime || '未知'}`)
          .fontSize(14)
          .fontColor(COLORS.textSecondary)
          .width('100%')
      }
      .width('100%')
      .margin({ top: 8 })
      
      Row({ space: 8 }) {
        Button('查看详情')
          .height(34)
          .padding({ left: 14, right: 14 })
          .backgroundColor(COLORS.background)
          .fontColor(COLORS.textPrimary)
          .fontSize(13)
          .borderRadius(17)
          .onClick(() => this.viewTaskDetail(task))

        if (this.approvedTaskIds.indexOf(task.taskId || '') < 0) {
          Button('审核任务')
            .height(36)
            .padding({ left: 16, right: 16 })
            .backgroundColor(COLORS.success)
            .fontColor('#FFFFFF')
            .fontSize(14)
            .borderRadius(18)
            .onClick(() => this.reviewTask(task))
        }
      }
      .width('100%')
      .margin({ top: 12 })
    }
    .width('100%')
    .padding(16)
    .backgroundColor(COLORS.surface)
    .borderRadius(12)
    .shadow({ radius: 4, color: 'rgba(0,0,0,0.1)', offsetX: 0, offsetY: 2 })
    .onClick(() => this.viewTaskDetail(task))
  }

  // 获取任务数量 - 支持多种状态值匹配
  getTaskCount(status: string): number {
    return this.sortingTasks.filter(task => {
      const taskStatus = task.taskStatus || '';
      // 支持多种状态值格式
      if (status === '待执行') {
        // 状态为空或未知时，默认归类为待执行
        return taskStatus === '待执行' || taskStatus === '0' || taskStatus === 'PENDING' || taskStatus === '待处理' || taskStatus === '';
      } else if (status === '进行中') {
        return taskStatus === '进行中' || taskStatus === '1' || taskStatus === 'IN_PROGRESS' || taskStatus === '处理中';
      } else if (status === '已完成') {
        return taskStatus === '已完成' || taskStatus === '2' || taskStatus === 'COMPLETED' || taskStatus === '完成';
      }
      return taskStatus === status;
    }).length;
  }

  // 获取状态颜色
  getStatusColor(status?: string): ResourceColor {
    const s = status || '';
    if (s === '进行中' || s === '1' || s === 'IN_PROGRESS' || s === '处理中') {
      return COLORS.info;
    } else if (s === '已完成' || s === '2' || s === 'COMPLETED' || s === '完成') {
      return COLORS.success;
    } else {
      return COLORS.warning;
    }
  }

  // 获取状态背景颜色
  getStatusBgColor(status?: string): string {
    const s = status || '';
    if (s === '进行中' || s === '1' || s === 'IN_PROGRESS' || s === '处理中') {
      return 'rgba(33,150,243,0.1)';
    } else if (s === '已完成' || s === '2' || s === 'COMPLETED' || s === '完成') {
      return 'rgba(76,175,80,0.1)';
    } else {
      return 'rgba(255,152,0,0.1)';
    }
  }

  normalizeSettlementStatus(rawStatus: string | undefined): string {
    const s = (rawStatus || '').toLowerCase();
    if (s.includes('invoice') || s.includes('invoiced') || s.includes('开票')) {
      return '已开票';
    }
    if (s.includes('pay') || s.includes('paid') || s.includes('付款')) {
      return '已付款';
    }
    if (s.includes('confirm') || s.includes('confirmed') || s.includes('确认')) {
      return '已确认';
    }
    if (!rawStatus || rawStatus.length === 0) {
      return '待确认';
    }
    return rawStatus;
  }

  getSettlementStatusIcon(rawStatus: string | undefined): string {
    const status = this.normalizeSettlementStatus(rawStatus);
    if (status === '已开票') {
      return '🧾';
    }
    if (status === '已付款') {
      return '💰';
    }
    if (status === '已确认') {
      return '✅';
    }
    return '⏳';
  }

  getSettlementStatusTagColor(rawStatus: string | undefined): ResourceColor {
    const status = this.normalizeSettlementStatus(rawStatus);
    if (status === '已开票') {
      return '#8E24AA';
    }
    if (status === '已付款') {
      return COLORS.success;
    }
    if (status === '已确认') {
      return COLORS.info;
    }
    return COLORS.warning;
  }

  getSettlementStatusTagBgColor(rawStatus: string | undefined): string {
    const status = this.normalizeSettlementStatus(rawStatus);
    if (status === '已开票') {
      return 'rgba(142,36,170,0.12)';
    }
    if (status === '已付款') {
      return 'rgba(76,175,80,0.12)';
    }
    if (status === '已确认') {
      return 'rgba(33,150,243,0.12)';
    }
    return 'rgba(255,152,0,0.14)';
  }

  // 查看任务详情
  async viewTaskDetail(task: SortingTask): Promise<void> {
    this.selectedTask = task;
    this.isLoading = true;
    try {
      // 加载分果Full聚合数据
      const response = await ApiService.getSortingFullData(task.taskId);
      console.info('获取到的任务详情数据:', JSON.stringify(response));
      // API返回的数据结构是 {code, msg, data}，需要从data中获取实际数据
      const apiResponse = response as ApiResult<SortingFullData>;
      const fullData = apiResponse.data !== undefined ? apiResponse.data : response as SortingFullData;
      console.info('results数据:', JSON.stringify(fullData.results));
      console.info('results长度:', fullData.results ? fullData.results.length : 0);
      console.info('gradeSummary数据:', JSON.stringify(fullData.gradeSummary));
      console.info('gradeSummary长度:', fullData.gradeSummary ? fullData.gradeSummary.length : 0);
      this.selectedTaskFullData = fullData;
      // 加载粗分汇总数据
      try {
        const roughSummary = await ApiService.getRoughSummary(task.taskId);
        this.selectedRoughSummary = roughSummary;
      } catch (error) {
        console.error('加载粗分汇总失败:', error);
        this.selectedRoughSummary = null;
      }
      this.showTaskDetailDialog = true;
    } catch (error) {
      console.error('加载任务详情失败:', error);
      promptAction.showToast({ message: '加载任务详情失败' });
    } finally {
      this.isLoading = false;
    }
  }

  // 接收任务
  async acceptTask(task: SortingTask): Promise<void> {
    try {
      const currentUser = UserManager.getCurrentUser();
      if (!currentUser || !currentUser.userId) {
        promptAction.showToast({ message: '用户未登录' });
        return;
      }
      
      const response = await ApiService.assignSortingTask(task.taskId, currentUser.userId);
      if (response.code === 200) {
        promptAction.showToast({ message: '任务接收成功' });
        // 重新加载任务列表
        this.loadSortingTasks();
      } else {
        promptAction.showToast({ message: `任务接收失败: ${response.msg}` });
      }
    } catch (error) {
      console.error('接收任务失败:', error);
      promptAction.showToast({ message: '任务接收失败' });
    }
  }

  // 上传任务结果
  uploadTaskResult(task: SortingTask): void {
    this.selectedTask = task;
    this.resultGradeId = '';
    this.resultQuantity = '';
    this.resultWeight = '';
    this.resultBadWeight = '';
    this.resultRemark = '';
    this.showSortingResultDialog = true;
  }

  // 加载已审核任务ID（严格以复核接口为准）
  async loadApprovedTaskIds(): Promise<void> {
    try {
      const reviewResp = await ApiService.getSortingReviewList(1, 500);
      if (reviewResp.code === 200 && reviewResp.rows) {
        const taskIdSet: string[] = [];
        for (const item of reviewResp.rows) {
          if (item.taskId && taskIdSet.indexOf(item.taskId) < 0) {
            taskIdSet.push(item.taskId);
          }
        }
        this.approvedTaskIds = taskIdSet;
      } else {
        this.approvedTaskIds = [];
      }
    } catch (error) {
      console.error('加载审核任务ID失败:', error);
      this.approvedTaskIds = [];
    }
  }

  // 加载分果任务
  async loadSortingTasks(): Promise<void> {
    console.info('开始加载分果任务');
    this.isLoading = true;
    try {
      // 使用getSortingTaskList获取所有分果任务
      console.info('调用ApiService.getSortingTaskList()');
      const response = await ApiService.getSortingTaskList();
      console.info('分果任务列表响应 code:', response.code);
      console.info('分果任务列表响应 msg:', response.msg);
      console.info('分果任务列表响应 total:', response.total);
      console.info('分果任务列表响应 rows:', JSON.stringify(response.rows));
      
      if (response.code === 200) {
        if (response.rows && response.rows.length > 0) {
          // 处理API返回的数据，将sortStatus的值赋给taskStatus
          for (const task of response.rows) {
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
          
          // 仅保留已完成任务，供质检审核
          this.sortingTasks = response.rows.filter(task => {
            const status = this.formatTaskStatus(task.taskStatus);
            return status === '已完成';
          });

          // 按更新时间排序，确保最新的任务在前面
          this.sortingTasks.sort((a, b) => {
            const timeA = a.updateTime ? new Date(a.updateTime).getTime() : 0;
            const timeB = b.updateTime ? new Date(b.updateTime).getTime() : 0;
            return timeB - timeA; // 降序排序，最新的在前
          });

          // 再加载后端复核记录，严格判断已审核/未审核
          await this.loadApprovedTaskIds();
          
          console.info('加载分果任务成功, 已完成任务数量:', this.sortingTasks.length);
          // 打印第一个任务的详细信息
          if (this.sortingTasks.length > 0) {
            console.info('第一个任务:', JSON.stringify(this.sortingTasks[0]));
          }
        } else {
          this.sortingTasks = [];
          console.info('没有获取到任务数据');
          promptAction.showToast({ message: '暂无分果任务' });
        }
      } else {
        console.error('加载分果任务失败:', response.msg);
        this.sortingTasks = [];
        this.approvedTaskIds = [];
        promptAction.showToast({ message: '加载分果任务失败' });
      }
    } catch (error) {
      console.error('加载分果任务失败:', error);
      this.sortingTasks = [];
      this.approvedTaskIds = [];
      promptAction.showToast({ message: '加载分果任务失败' });
    } finally {
      this.isLoading = false;
      console.info('加载分果任务结束, 当前任务数量:', this.sortingTasks.length);
    }
  }

  // 加载粗分汇总数据
  async loadRoughSummary(taskId: string): Promise<void> {
    try {
      const roughSummary = await ApiService.getRoughSummary(taskId);
      this.selectedRoughSummary = roughSummary;
      this.showRoughSummaryDialog = true;
    } catch (error) {
      console.error('加载粗分汇总失败:', error);
      promptAction.showToast({ message: '加载粗分汇总失败' });
    }
  }

  // 加载粗分果记录列表
  async loadRoughList(): Promise<void> {
    console.info('开始加载粗分果记录列表');
    try {
      const response = await ApiService.getRoughList();
      console.info('粗分果记录列表响应:', response);
      if (response.code === 200) {
        this.roughRecords = response.rows || [];
        console.info('加载粗分果记录列表成功, 数量:', this.roughRecords.length);
      } else {
        console.error('加载粗分果记录列表失败:', response.msg);
        promptAction.showToast({ message: '加载粗分果记录列表失败' });
      }
    } catch (error) {
      console.error('加载粗分果记录列表失败:', error);
      promptAction.showToast({ message: '加载粗分果记录列表失败' });
    }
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

  // 查看粗分果记录详情
  viewRoughRecordDetail(record: RoughRecord): void {
    this.selectedRoughRecord = record;
    this.showRoughDetailDialog = true;
  }

  // 重置分果结果表单
  resetSortingResultForm(): void {
    this.resultGradeId = '';
    this.resultQuantity = '';
    this.resultWeight = '';
    this.resultBadWeight = '';
    this.resultRemark = '';
  }

  // 重置质检复核表单
  resetQualityReviewForm(): void {
    this.reviewGradeId = '';
    this.reviewStatus = 'PASS';
    this.reviewComment = '';
    this.selectedReviewId = '';
  }

  // 提交分果结果
  async submitSortingResult(): Promise<void> {
    if (!this.selectedTask) {
      promptAction.showToast({ message: '任务信息不存在' });
      return;
    }

    const currentUser = UserManager.getCurrentUser();
    if (!currentUser || !currentUser.userId) {
      promptAction.showToast({ message: '用户未登录' });
      return;
    }

    try {
      const result: Partial<SortingResult> = {
        taskId: this.selectedTask.taskId,
        gradeId: this.resultGradeId,
        quantity: parseInt(this.resultQuantity) || 0,
        weight: parseFloat(this.resultWeight) || 0,
        badWeight: parseFloat(this.resultBadWeight) || 0,
        recordUserId: currentUser.userId,
        remark: this.resultRemark
      };

      const response = await ApiService.submitSortingResult(result);
      if (response.code === 200) {
        promptAction.showToast({ message: '分果结果提交成功' });
        this.showSortingResultDialog = false;
        this.resetSortingResultForm();
        // 重新加载任务列表
        this.loadSortingTasks();
      } else {
        promptAction.showToast({ message: `提交失败: ${response.msg}` });
      }
    } catch (error) {
      console.error('提交分果结果失败:', error);
      promptAction.showToast({ message: '提交分果结果失败' });
    }
  }

  getFilteredRoughRecords(): RoughRecord[] {
    const keyword = this.roughSearchKeyword.trim().toLowerCase();
    if (!keyword) {
      return this.roughRecords;
    }

    return this.roughRecords.filter((record: RoughRecord) => {
      const taskId = (record.taskId || '').toLowerCase();
      const recordUserId = (record.recordUserId || '').toLowerCase();
      const remark = (record.remark || '').toLowerCase();
      const recordTime = (record.recordTime || '').toLowerCase();
      return taskId.includes(keyword) || recordUserId.includes(keyword) || remark.includes(keyword) || recordTime.includes(keyword);
    });
  }

  // 粗分果页面
  @Builder
  RoughPage() {
    Scroll() {
      Column({ space: 16 }) {
        // 顶部导航栏
        Row() {
          Text('粗分果记录')
            .fontSize(20)
            .fontWeight(FontWeight.Bold)
            .fontColor(COLORS.textPrimary)

          Button('刷新')
            .height(36)
            .padding({ left: 16, right: 16 })
            .backgroundColor(COLORS.primary)
            .fontColor('#FFFFFF')
            .fontSize(14)
            .borderRadius(18)
            .onClick(() => this.loadRoughList())
        }
        .width('100%')
        .padding({ top: 8, left: 16, right: 16, bottom: 8 })
        .justifyContent(FlexAlign.SpaceBetween)
        .alignItems(VerticalAlign.Center)

        // 搜索栏（与任务界面交互一致）
        Row({ space: 10 }) {
          Row({ space: 8 }) {
            Text('🔍')
              .fontSize(14)
              .fontColor(COLORS.textSecondary)

            TextInput({ placeholder: '搜索任务ID/记录人/备注/时间', text: this.roughSearchText })
              .layoutWeight(1)
              .height(36)
              .backgroundColor('#F3F5F7')
              .borderRadius(18)
              .onChange((value: string) => {
                this.roughSearchText = value;
                // 当搜索框清空时，自动重新获取数据
                if (value.trim() === '') {
                  this.roughSearchKeyword = '';
                }
              })
          }
          .layoutWeight(1)
          .height(40)
          .padding({ left: 12, right: 12 })
          .backgroundColor('#F3F5F7')
          .borderRadius(20)

          Button('确认')
            .height(32)
            .padding({ left: 14, right: 14 })
            .backgroundColor(COLORS.primary)
            .fontColor('#FFFFFF')
            .fontSize(12)
            .borderRadius(16)
            .onClick(() => {
              this.roughSearchKeyword = this.roughSearchText.trim();
            })

          if (this.roughSearchText.length > 0 || this.roughSearchKeyword.length > 0) {
            Button('清除')
              .height(32)
              .padding({ left: 14, right: 14 })
              .backgroundColor(COLORS.background)
              .fontColor(COLORS.textSecondary)
              .fontSize(12)
              .borderRadius(16)
              .onClick(() => {
                this.roughSearchText = '';
                this.roughSearchKeyword = '';
              })
          }
        }
        .width('100%')
        .padding({ left: 16, right: 16 })

        // 统计卡片
        Row({ space: 12 }) {
          Column({ space: 6 }) {
            Text('总记录数')
              .fontSize(14)
              .fontColor('#666')
            Text(`${this.getFilteredRoughRecords().length}`)
              .fontSize(24)
              .fontWeight(FontWeight.Bold)
              .fontColor(COLORS.primary)
          }
          .layoutWeight(1)
          .padding(16)
          .backgroundColor('#F0F7FF')
          .borderRadius(12)
          .alignItems(HorizontalAlign.Center)

          Column({ space: 6 }) {
            Text('总重量')
              .fontSize(14)
              .fontColor('#666')
            Text(`${this.getFilteredRoughRecords().reduce((sum, r) => sum + (r.bigWeight || 0) + (r.mediumWeight || 0) + (r.smallWeight || 0) + (r.badWeight || 0), 0).toFixed(0)}kg`)
              .fontSize(20)
              .fontWeight(FontWeight.Bold)
              .fontColor(COLORS.success)
          }
          .layoutWeight(1)
          .padding(16)
          .backgroundColor('#E8F5E9')
          .borderRadius(12)
          .alignItems(HorizontalAlign.Center)
        }
        .width('100%')
        .padding({ left: 16, right: 16 })

        // 粗分果记录列表
        Column() {
          Row() {
            Text('粗分果记录列表')
              .fontSize(18)
              .fontWeight(FontWeight.Bold)
              .fontColor(COLORS.textPrimary)
              .layoutWeight(1)

            Text(`共${this.getFilteredRoughRecords().length}条记录`)
              .fontSize(12)
              .fontColor(COLORS.textSecondary)
          }
          .width('100%')
          .padding({ left: 16, right: 16, top: 12, bottom: 8 })
          .justifyContent(FlexAlign.SpaceBetween)

          if (this.getFilteredRoughRecords().length === 0) {
            Text('暂无符合条件的粗分果记录')
              .fontSize(16)
              .fontColor(COLORS.textSecondary)
              .margin({ top: 40, bottom: 40 })
              .width('100%')
              .textAlign(TextAlign.Center)
          } else {
            ForEach(this.getFilteredRoughRecords(), (record: RoughRecord) => {
              Column() {
                Row() {
                  Text(`任务ID: ${record.taskId || '未知'}`)
                    .fontSize(14)
                    .fontWeight(FontWeight.Medium)
                    .fontColor(COLORS.textPrimary)
                    .layoutWeight(1)

                  Text(`${record.recordTime || '未知时间'}`)
                    .fontSize(12)
                    .fontColor(COLORS.textSecondary)
                }
                .width('100%')

                Row() {
                  Text(`大果: ${record.bigWeight || 0}kg`)
                    .fontSize(12)
                    .fontColor(COLORS.textSecondary)
                    .layoutWeight(1)
                  Text(`中果: ${record.mediumWeight || 0}kg`)
                    .fontSize(12)
                    .fontColor(COLORS.textSecondary)
                    .layoutWeight(1)
                  Text(`小果: ${record.smallWeight || 0}kg`)
                    .fontSize(12)
                    .fontColor(COLORS.textSecondary)
                    .layoutWeight(1)
                  Text(`坏果: ${record.badWeight || 0}kg`)
                    .fontSize(12)
                    .fontColor(COLORS.error)
                    .layoutWeight(1)
                }
                .width('100%')
                .margin({ top: 8 })

                if (record.recordUserId) {
                  Text(`记录人: ${record.recordUserId}`)
                    .fontSize(12)
                    .fontColor(COLORS.textSecondary)
                    .width('100%')
                    .margin({ top: 4 })
                }

                if (record.remark) {
                  Text(`备注: ${record.remark}`)
                    .fontSize(12)
                    .fontColor(COLORS.textSecondary)
                    .width('100%')
                    .margin({ top: 4 })
                }
              }
              .width('100%')
              .padding(16)
              .margin({ left: 16, right: 16, bottom: 12 })
              .backgroundColor(COLORS.surface)
              .borderRadius(12)
              .shadow({ radius: 4, color: 'rgba(0,0,0,0.1)', offsetX: 0, offsetY: 2 })
              .onClick(() => {
                this.viewRoughRecordDetail(record);
              })
            })
          }
        }
        .width('100%')
        .padding({ bottom: 16 })
      }
      .width('100%')
      .padding({ bottom: 80 })
    }
    .width('100%')
    .height('100%')
    .backgroundColor(COLORS.background)
  }

  // 对账页面
  @Builder
  SettlementPage() {
    Scroll() {
      Column({ space: 14 }) {
        Row() {
          Column({ space: 4 }) {
            Text('对账结算')
              .fontSize(22)
              .fontWeight(FontWeight.Bold)
              .fontColor('#1F2D3D')

            Text('账单查询与确认（不含付款与开票操作）')
              .fontSize(12)
              .fontColor('#7A869A')
          }
          .layoutWeight(1)

          Button('刷新')
            .height(34)
            .padding({ left: 14, right: 14 })
            .backgroundColor(COLORS.primary)
            .fontColor('#FFFFFF')
            .fontSize(13)
            .borderRadius(17)
            .onClick(() => this.loadSettlementList())
        }
        .width('100%')
        .padding({ left: 16, right: 16, top: 12 })
        .justifyContent(FlexAlign.SpaceBetween)

        // 状态筛选（下拉样式）
        Column({ space: 6 }) {
          Text('状态筛选')
            .fontSize(12)
            .fontColor('#7A869A')
            .width('100%')

          Column({ space: 0 }) {
            Row() {
              Text(this.settlementStatusFilter)
                .fontSize(14)
                .fontColor('#1F2D3D')
                .layoutWeight(1)

              Text(this.showSettlementStatusDropdown ? '▲' : '▼')
                .fontSize(12)
                .fontColor('#7A869A')
            }
            .width('100%')
            .height(40)
            .padding({ left: 12, right: 12 })
            .backgroundColor('#FFFFFF')
            .borderRadius(10)
            .onClick(() => {
              this.showSettlementStatusDropdown = !this.showSettlementStatusDropdown;
            })

            if (this.showSettlementStatusDropdown) {
              Column({ space: 0 }) {
                ForEach(['全部', '已确认', '已付款', '已开票'], (option: string) => {
                  Row() {
                    Text(option)
                      .fontSize(13)
                      .fontColor(this.settlementStatusFilter === option ? COLORS.primary : '#1F2D3D')
                      .layoutWeight(1)

                    if (this.settlementStatusFilter === option) {
                      Text('✓')
                        .fontSize(12)
                        .fontColor(COLORS.primary)
                    }
                  }
                  .width('100%')
                  .height(36)
                  .padding({ left: 12, right: 12 })
                  .backgroundColor('#FFFFFF')
                  .onClick(() => {
                    this.settlementStatusFilter = option;
                    this.showSettlementStatusDropdown = false;
                  })
                })
              }
              .width('100%')
              .borderRadius(10)
              .margin({ top: 4 })
              .backgroundColor('#FFFFFF')
            }
          }
          .width('100%')
        }
        .width('100%')
        .padding({ left: 16, right: 16 })

        // 顶部统一搜索
        Row({ space: 8 }) {
          Row({ space: 8 }) {
            Text('🔎')
              .fontSize(13)
              .fontColor('#7A869A')

            TextInput({ placeholder: '输入合作方ID或结算单号', text: this.settlementSearchText })
              .layoutWeight(1)
              .height(36)
              .backgroundColor('#FFFFFF')
              .borderRadius(18)
              .onChange((value: string) => {
                this.settlementSearchText = value;
                // 当搜索框清空时，自动重新获取数据
                if (value.trim() === '') {
                  this.settlementSearchKeyword = '';
                }
              })
          }
          .layoutWeight(1)
          .height(40)
          .padding({ left: 12, right: 12 })
          .backgroundColor('#FFFFFF')
          .borderRadius(20)

          Button('确认')
            .height(34)
            .padding({ left: 14, right: 14 })
            .backgroundColor(COLORS.primary)
            .fontColor('#FFFFFF')
            .fontSize(12)
            .borderRadius(17)
            .onClick(() => {
              this.settlementSearchKeyword = this.settlementSearchText.trim();
            })

          if (this.settlementSearchText.length > 0 || this.settlementSearchKeyword.length > 0) {
            Button('清除')
              .height(34)
              .padding({ left: 12, right: 12 })
              .backgroundColor(COLORS.background)
              .fontColor(COLORS.textSecondary)
              .fontSize(12)
              .borderRadius(17)
              .onClick(() => {
                this.settlementSearchText = '';
                this.settlementSearchKeyword = '';
              })
          }
        }
        .width('100%')
        .padding({ left: 16, right: 16 })
        Row({ space: 8 }) {
          Text('账单查询与确认（不含付款/开票）')
            .fontSize(12)
            .fontColor('#7A869A')
            .padding({ left: 12, right: 12, top: 8, bottom: 8 })
            .backgroundColor('#F3F6FA')
            .borderRadius(14)
            .width('100%')
        }
        .width('100%')
        .padding({ left: 16, right: 16 })

        if (this.getFilteredSettlementList().length > 0) {
          Column({ space: 8 }) {
            Text(`结算列表（${this.getFilteredSettlementList().length}）`) 
              .fontSize(13)
              .fontColor(COLORS.textSecondary)
              .width('100%')

            ForEach(this.getFilteredSettlementList(), (item: PartnerSettlement) => {
              Column({ space: 10 }) {
                Row() {
                  Text(`${item.settlementId || ''}`)
                    .fontSize(15)
                    .fontWeight(FontWeight.Medium)
                    .fontColor(COLORS.textPrimary)
                    .layoutWeight(1)

                  Text(`${this.getSettlementStatusIcon(item.status)} ${this.normalizeSettlementStatus(item.status)}`)
                    .fontSize(11)
                    .fontWeight(FontWeight.Medium)
                    .fontColor(this.getSettlementStatusTagColor(item.status))
                    .padding({ left: 8, right: 8, top: 3, bottom: 3 })
                    .backgroundColor(this.getSettlementStatusTagBgColor(item.status))
                    .borderRadius(10)
                }
                .width('100%')

                Text(`月份: ${item.month || '-'}    金额: ${item.amount || 0}`)
                  .fontSize(12)
                  .fontColor(COLORS.textSecondary)
                  .width('100%')

                Text(`合作方: ${item.partnerId || '-'}    发票号: ${item.invoiceNo || '未开票'}`)
                  .fontSize(12)
                  .fontColor('#6F7C8E')
                  .width('100%')

                Text(`创建: ${item.createTime || '-'}    更新: ${item.updateTime || '-'}`)
                  .fontSize(11)
                  .fontColor('#97A1AF')
                  .width('100%')

                if (this.getSettlementDueTip(item).length > 0) {
                  Text(this.getSettlementDueTip(item))
                    .fontSize(12)
                    .fontWeight(FontWeight.Medium)
                    .fontColor('#D32F2F')
                    .width('100%')
                    .padding({ left: 8, right: 8, top: 4, bottom: 4 })
                    .backgroundColor('rgba(211,47,47,0.10)')
                    .borderRadius(8)
                }

              }
              .width('100%')
              .padding(12)
              .backgroundColor(this.settlementId === (item.settlementId || '') ? '#EEF6FF' : '#FFFFFF')
              .borderRadius(12)
              .shadow({ radius: 4, color: 'rgba(0,0,0,0.06)', offsetX: 0, offsetY: 2 })
              .onClick(() => {
                this.openSettlementDetailDialog(item);
              })
            })
          }
          .width('100%')
          .padding({ left: 16, right: 16, bottom: 20 })
        } else {
          Text('暂无符合筛选条件的结算单，请调整筛选或先生成账单')
            .fontSize(14)
            .fontColor(COLORS.textSecondary)
            .width('100%')
            .textAlign(TextAlign.Center)
            .padding({ left: 16, right: 16, bottom: 20 })
        }
      }
      .width('100%')
      .padding({ bottom: 80 })
    }
    .width('100%')
    .height('100%')
    .backgroundColor(COLORS.background)
  }

  // 结算详情弹窗
  @Builder
  SettlementDetailDialog() {
    Column({ space: 14 }) {
      Row() {
        Text('结算详情')
          .fontSize(20)
          .fontWeight(FontWeight.Bold)
          .fontColor(COLORS.textPrimary)
          .layoutWeight(1)

        Button('✕')
          .fontSize(20)
          .fontColor(COLORS.textSecondary)
          .backgroundColor('transparent')
          .onClick(() => {
            this.showSettlementDetailDialog = false;
          })
      }
      .width('100%')

      if (this.selectedSettlementDetail) {
        // 基础信息卡
        Column({ space: 8 }) {
          Text('基础信息')
            .fontSize(13)
            .fontWeight(FontWeight.Medium)
            .fontColor('#1F2D3D')
            .width('100%')

          Text(`结算单ID: ${this.selectedSettlementDetail.settlementId || '-'}`)
            .fontSize(13)
            .fontColor(COLORS.textPrimary)
            .width('100%')

          Text(`合作方: ${this.selectedSettlementDetail.partnerId || '-'}`)
            .fontSize(13)
            .fontColor(COLORS.textSecondary)
            .width('100%')

          Row({ space: 8 }) {
            Text(`${this.getSettlementStatusIcon(this.selectedSettlementDetail.status)} ${this.normalizeSettlementStatus(this.selectedSettlementDetail.status)}`)
              .fontSize(11)
              .fontWeight(FontWeight.Medium)
              .fontColor(this.getSettlementStatusTagColor(this.selectedSettlementDetail.status))
              .padding({ left: 8, right: 8, top: 3, bottom: 3 })
              .backgroundColor(this.getSettlementStatusTagBgColor(this.selectedSettlementDetail.status))
              .borderRadius(10)

            Text(`金额: ${this.selectedSettlementDetail.amount || 0}`)
              .fontSize(13)
              .fontColor(COLORS.textSecondary)
          }
          .width('100%')
        }
        .width('100%')
        .padding(12)
        .backgroundColor('#F8FAFD')
        .borderRadius(10)

        // 时间信息卡
        Column({ space: 8 }) {
          Text('时间信息')
            .fontSize(13)
            .fontWeight(FontWeight.Medium)
            .fontColor('#1F2D3D')
            .width('100%')

          Text(`账期: ${this.selectedSettlementDetail.month || '-'}`)
            .fontSize(13)
            .fontColor(COLORS.textSecondary)
            .width('100%')

          Text(`创建时间: ${this.selectedSettlementDetail.createTime || '-'}`)
            .fontSize(13)
            .fontColor(COLORS.textSecondary)
            .width('100%')

          Text(`更新时间: ${this.selectedSettlementDetail.updateTime || '-'}`)
            .fontSize(13)
            .fontColor(COLORS.textSecondary)
            .width('100%')
        }
        .width('100%')
        .padding(12)
        .backgroundColor('#F8FAFD')
        .borderRadius(10)

        // 开票信息卡
        Column({ space: 8 }) {
          Text('开票信息')
            .fontSize(13)
            .fontWeight(FontWeight.Medium)
            .fontColor('#1F2D3D')
            .width('100%')

          Text(`发票号: ${this.selectedSettlementDetail.invoiceNo || '未开票'}`)
            .fontSize(13)
            .fontColor(COLORS.textSecondary)
            .width('100%')

          TextInput({ placeholder: '填写发票号后点击开票', text: this.settlementInvoiceNo })
            .width('100%')
            .height(36)
            .backgroundColor('#FFFFFF')
            .borderRadius(8)
            .onChange((value: string) => {
              this.settlementInvoiceNo = value;
            })
        }
        .width('100%')
        .padding(12)
        .backgroundColor('#F8FAFD')
        .borderRadius(10)

        Row({ space: 8 }) {
          if (this.normalizeSettlementStatus(this.selectedSettlementDetail.status) === '已确认' || this.normalizeSettlementStatus(this.selectedSettlementDetail.status) === '已付款' || this.normalizeSettlementStatus(this.selectedSettlementDetail.status) === '已开票') {
            Button('已确认不可重复操作')
              .layoutWeight(1)
              .height(38)
              .backgroundColor('#E0E0E0')
              .fontColor('#8A8A8A')
              .fontSize(13)
              .borderRadius(19)
              .enabled(false)
          } else {
            Button('确认账单')
              .layoutWeight(1)
              .height(38)
              .backgroundColor('#5E35B1')
              .fontColor('#FFFFFF')
              .fontSize(13)
              .borderRadius(19)
              .onClick(() => this.confirmSettlement())
          }
        }
        .width('100%')
      }
    }
    .width('84%')
    .padding(18)
    .backgroundColor(COLORS.surface)
    .borderRadius(16)
    .shadow({ radius: 12, color: 'rgba(0,0,0,0.15)', offsetX: 0, offsetY: 8 })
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

          Text('分果厂合作方')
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
              Text(`${this.getTaskCount('已完成')}`)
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
              Text(`${this.getTaskCount('进行中')}`)
                .fontSize(24)
                .fontWeight(FontWeight.Bold)
                .fontColor(COLORS.primary)
            }
            .layoutWeight(1)
            .padding(16)
            .backgroundColor('#FFF8E1')
            .borderRadius(12)
            .alignItems(HorizontalAlign.Center)

            Column({ space: 6 }) {
              Text('待执行')
                .fontSize(14)
                .fontColor('#666')
              Text(`${this.getTaskCount('待执行')}`)
                .fontSize(24)
                .fontWeight(FontWeight.Bold)
                .fontColor(COLORS.secondary)
            }
            .layoutWeight(1)
            .padding(16)
            .backgroundColor('#F0F7FF')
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
            this.FunctionItem('帮助', '❓')
            this.FunctionItem('关于', 'ℹ️')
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
  FunctionItem(name: string, icon: string) {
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
      promptAction.showToast({ message: `${name}功能开发中` });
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

  // 菜单项
  @Builder
  MenuItem(title: string, onClick: () => void) {
    Row() {
      Text(title)
        .fontSize(16)
        .fontColor(COLORS.textPrimary)
        .layoutWeight(1)

      Text('>')
        .fontSize(16)
        .fontColor(COLORS.textSecondary)
    }
    .width('100%')
    .padding(16)
    .onClick(onClick)
  }

  // 底部导航栏
  @Builder
  BottomNavigation() {
    Row() {
      this.NavItem('首页', 0, '/common/icon_home.png')
      this.NavItem('任务', 1, '/common/icon_task.png')
      this.NavItem('粗分果', 2, '/common/icon_rough.png')
      this.NavItem('我的', 3, '/common/icon_profile.png')
    }
    .width('100%')
    .height(60)
    .backgroundColor(COLORS.surface)
    .border({ width: { top: 1 }, color: COLORS.divider })
  }

  // 导航项
  @Builder
  NavItem(title: string, index: number, icon: string) {
    Column({ space: 4 }) {
      Image(icon)
        .width(24)
        .height(24)
        .fillColor(this.currentTabIndex === index ? COLORS.primary : COLORS.textSecondary)

      Text(title)
        .fontSize(12)
        .fontColor(this.currentTabIndex === index ? COLORS.primary : COLORS.textSecondary)
    }
    .layoutWeight(1)
    .onClick(() => {
      this.currentTabIndex = index;
    })
  }

  // 修改密码弹窗
  @Builder
  ChangePasswordDialog() {
    Column() {
      Text('修改密码')
        .fontSize(18)
        .fontWeight(FontWeight.Bold)
        .fontColor(COLORS.textPrimary)
        .margin({ bottom: 16 })
      
      Column({ space: 12 }) {
        TextInput({
          placeholder: '请输入原密码'
        })
        .width('100%')
        .height(48)
        .padding({ left: 12, right: 12 })
        .backgroundColor(COLORS.background)
        .borderRadius(8)
        .onChange((value: string) => {
          this.oldPassword = value;
        })
        
        TextInput({
          placeholder: '请输入新密码'
        })
        .width('100%')
        .height(48)
        .padding({ left: 12, right: 12 })
        .backgroundColor(COLORS.background)
        .borderRadius(8)
        .onChange((value: string) => {
          this.newPassword = value;
        })
        
        TextInput({
          placeholder: '请确认新密码'
        })
        .width('100%')
        .height(48)
        .padding({ left: 12, right: 12 })
        .backgroundColor(COLORS.background)
        .borderRadius(8)
        .onChange((value: string) => {
          this.confirmPassword = value;
        })
      }
      .width('100%')
      
      Row({ space: 16 }) {
        Button('取消')
          .layoutWeight(1)
          .height(48)
          .backgroundColor(COLORS.background)
          .fontColor(COLORS.textPrimary)
          .fontSize(16)
          .fontWeight(FontWeight.Medium)
          .borderRadius(12)
          .onClick(() => {
            this.showChangePasswordDialog = false;
            this.oldPassword = '';
            this.newPassword = '';
            this.confirmPassword = '';
          })
        
        Button('确认修改')
          .layoutWeight(1)
          .height(48)
          .backgroundColor(COLORS.primary)
          .fontColor('#FFFFFF')
          .fontSize(16)
          .fontWeight(FontWeight.Medium)
          .borderRadius(12)
          .onClick(() => {
            if (this.newPassword !== this.confirmPassword) {
              promptAction.showToast({ message: '两次输入的密码不一致' });
              return;
            }
            promptAction.showToast({ message: '密码修改成功' });
            this.showChangePasswordDialog = false;
            this.oldPassword = '';
            this.newPassword = '';
            this.confirmPassword = '';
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

  // 任务详情弹窗
  @Builder
  TaskDetailDialog() {
    Column({ space: 16 }) {
      // 标题
      Row() {
        Text('任务详情')
          .fontSize(20)
          .fontWeight(FontWeight.Bold)
          .fontColor(COLORS.textPrimary)
          .layoutWeight(1)
        
        Button('✕')
          .fontSize(20)
          .fontColor(COLORS.textSecondary)
          .backgroundColor('transparent')
          .onClick(() => {
            this.showTaskDetailDialog = false;
            this.selectedTask = null;
            this.selectedTaskFullData = null;
            this.selectedRoughSummary = null;
          })
      }
      .width('100%')
      
      if (this.selectedTask) {
        // 基本信息
        Column({ space: 8 }) {
          Text('基本信息')
            .fontSize(16)
            .fontWeight(FontWeight.Medium)
            .fontColor(COLORS.textPrimary)
            .width('100%')
          
          // 任务类型标签
          if (this.selectedTask.taskType) {
            Row() {
              Text('任务类型: ')
                .fontSize(14)
                .fontColor(COLORS.textSecondary)
              
              Text(this.formatTaskType(this.selectedTask.taskType))
                .fontSize(12)
                .fontColor(this.getTaskTypeColor(this.selectedTask.taskType))
                .padding({ left: 6, right: 6, top: 2, bottom: 2 })
                .backgroundColor(this.getTaskTypeBgColor(this.selectedTask.taskType))
                .borderRadius(4)
            }
            .width('100%')
          }
          
          if (this.selectedTask.taskName) {
            Text(`任务名称: ${this.selectedTask.taskName}`)
              .fontSize(14)
              .fontColor(COLORS.textSecondary)
              .width('100%')
          }
          
          if (this.selectedTask.fruitType) {
            Text(`水果类型: ${this.selectedTask.fruitType}`)
              .fontSize(14)
              .fontColor(COLORS.textSecondary)
              .width('100%')
          }
          
          if (this.selectedTask.batchNo) {
            Text(`批次号: ${this.selectedTask.batchNo}`)
              .fontSize(14)
              .fontColor(COLORS.textSecondary)
              .width('100%')
          }
          
          if (this.selectedTask.taskStatus) {
            Text(`任务状态: ${this.selectedTask.taskStatus}`)
              .fontSize(14)
              .fontColor(
                this.selectedTask.taskStatus === '进行中' ? COLORS.info :
                this.selectedTask.taskStatus === '已完成' ? COLORS.success : COLORS.warning
              )
              .width('100%')
          }
          
          if (this.selectedTask.taskQuantity) {
            Text(`数量: ${this.selectedTask.taskQuantity}KG`)
              .fontSize(14)
              .fontColor(COLORS.textSecondary)
              .width('100%')
          }
          
          if (this.selectedTask.createTime) {
            Text(`创建时间: ${this.selectedTask.createTime}`)
              .fontSize(14)
              .fontColor(COLORS.textSecondary)
              .width('100%')
          }
        }
        .width('100%')
        .padding(12)
        .backgroundColor(COLORS.background)
        .borderRadius(8)
        

        
        // 操作按钮
        Row({ space: 12 }) {
          if (this.selectedTask.taskStatus === '进行中') {
            Button('上报结果')
              .layoutWeight(1)
              .height(40)
              .backgroundColor(COLORS.primary)
              .fontColor('#FFFFFF')
              .fontSize(14)
              .borderRadius(20)
              .onClick(() => {
                this.showTaskDetailDialog = false;
                this.showSortingResultDialog = true;
              })
            
            Button('质检复核')
              .layoutWeight(1)
              .height(40)
              .backgroundColor(COLORS.secondary)
              .fontColor('#FFFFFF')
              .fontSize(14)
              .borderRadius(20)
              .onClick(() => {
                this.showTaskDetailDialog = false;
                this.showQualityReviewDialog = true;
              })
            
            Button('完成任务')
              .layoutWeight(1)
              .height(40)
              .backgroundColor(COLORS.success)
              .fontColor('#FFFFFF')
              .fontSize(14)
              .borderRadius(20)
              .onClick(() => {
                if (this.selectedTask) {
                  this.completeTask(this.selectedTask);
                  this.showTaskDetailDialog = false;
                }
              })
          } else if (this.selectedTask.taskStatus === '待执行') {
            Button('接收任务')
              .layoutWeight(1)
              .height(40)
              .backgroundColor(COLORS.success)
              .fontColor('#FFFFFF')
              .fontSize(14)
              .borderRadius(20)
              .onClick(() => {
                if (this.selectedTask) {
                  this.acceptTask(this.selectedTask);
                  this.showTaskDetailDialog = false;
                }
              })
          }
        }
        .width('100%')
        .margin({ top: 8 })
      }
    }
    .width('85%')
    .padding(20)
    .backgroundColor(COLORS.surface)
    .borderRadius(16)
    .shadow({ radius: 12, color: 'rgba(0,0,0,0.15)', offsetX: 0, offsetY: 8 })
  }

  // 分果结果上报弹窗
  @Builder
  SortingResultDialog() {
    Column({ space: 16 }) {
      // 标题
      Row() {
        Text('上报分果结果')
          .fontSize(20)
          .fontWeight(FontWeight.Bold)
          .fontColor(COLORS.textPrimary)
          .layoutWeight(1)
        
        Button('✕')
          .fontSize(20)
          .fontColor(COLORS.textSecondary)
          .backgroundColor('transparent')
          .onClick(() => {
            this.showSortingResultDialog = false;
            this.resetSortingResultForm();
          })
      }
      .width('100%')
      
      // 等级选择
      Column({ space: 8 }) {
        Text('等级')
          .fontSize(14)
          .fontColor(COLORS.textSecondary)
          .width('100%')
        
        TextInput({ placeholder: '请输入等级ID', text: this.resultGradeId })
          .width('100%')
          .height(44)
          .backgroundColor(COLORS.background)
          .borderRadius(8)
          .onChange((value: string) => {
            this.resultGradeId = value;
          })
      }
      .width('100%')
      
      // 数量
      Column({ space: 8 }) {
        Text('数量')
          .fontSize(14)
          .fontColor(COLORS.textSecondary)
          .width('100%')
        
        TextInput({ placeholder: '请输入数量', text: this.resultQuantity })
          .width('100%')
          .height(44)
          .backgroundColor(COLORS.background)
          .borderRadius(8)
          .type(InputType.Number)
          .onChange((value: string) => {
            this.resultQuantity = value;
          })
      }
      .width('100%')
      
      // 重量
      Column({ space: 8 }) {
        Text('重量(kg)')
          .fontSize(14)
          .fontColor(COLORS.textSecondary)
          .width('100%')
        
        TextInput({ placeholder: '请输入重量', text: this.resultWeight })
          .width('100%')
          .height(44)
          .backgroundColor(COLORS.background)
          .borderRadius(8)
          .type(InputType.Number)
          .onChange((value: string) => {
            this.resultWeight = value;
          })
      }
      .width('100%')
      
      // 坏果重量
      Column({ space: 8 }) {
        Text('坏果重量(kg)')
          .fontSize(14)
          .fontColor(COLORS.textSecondary)
          .width('100%')
        
        TextInput({ placeholder: '请输入坏果重量', text: this.resultBadWeight })
          .width('100%')
          .height(44)
          .backgroundColor(COLORS.background)
          .borderRadius(8)
          .type(InputType.Number)
          .onChange((value: string) => {
            this.resultBadWeight = value;
          })
      }
      .width('100%')
      
      // 备注
      Column({ space: 8 }) {
        Text('备注')
          .fontSize(14)
          .fontColor(COLORS.textSecondary)
          .width('100%')
        
        TextInput({ placeholder: '请输入备注', text: this.resultRemark })
          .width('100%')
          .height(44)
          .backgroundColor(COLORS.background)
          .borderRadius(8)
          .onChange((value: string) => {
            this.resultRemark = value;
          })
      }
      .width('100%')
      
      // 按钮
      Row({ space: 12 }) {
        Button('取消')
          .layoutWeight(1)
          .height(44)
          .backgroundColor(COLORS.background)
          .fontColor(COLORS.textPrimary)
          .fontSize(14)
          .borderRadius(22)
          .onClick(() => {
            this.showSortingResultDialog = false;
            this.resetSortingResultForm();
          })
        
        Button('确认上报')
          .layoutWeight(1)
          .height(44)
          .backgroundColor(COLORS.primary)
          .fontColor('#FFFFFF')
          .fontSize(14)
          .borderRadius(22)
          .onClick(() => this.submitSortingResult())
      }
      .width('100%')
      .margin({ top: 8 })
    }
    .width('80%')
    .padding(20)
    .backgroundColor(COLORS.surface)
    .borderRadius(16)
    .shadow({ radius: 12, color: 'rgba(0,0,0,0.15)', offsetX: 0, offsetY: 8 })
  }

  // 质检复核弹窗
  @Builder
  QualityReviewDialog() {
    Column({ space: 16 }) {
      // 标题
      Row() {
        Text('质检复核')
          .fontSize(20)
          .fontWeight(FontWeight.Bold)
          .fontColor(COLORS.textPrimary)
          .layoutWeight(1)
        
        Button('✕')
          .fontSize(20)
          .fontColor(COLORS.textSecondary)
          .backgroundColor('transparent')
          .onClick(() => {
            this.showQualityReviewDialog = false;
            this.resetQualityReviewForm();
          })
      }
      .width('100%')
      
      // 等级选择
      Column({ space: 8 }) {
        Text('等级')
          .fontSize(14)
          .fontColor(COLORS.textSecondary)
          .width('100%')
        
        TextInput({ placeholder: '请输入等级ID', text: this.reviewGradeId })
          .width('100%')
          .height(44)
          .backgroundColor(COLORS.background)
          .borderRadius(8)
          .onChange((value: string) => {
            this.reviewGradeId = value;
          })
      }
      .width('100%')
      
      // 复核状态
      Column({ space: 8 }) {
        Text('复核状态')
          .fontSize(14)
          .fontColor(COLORS.textSecondary)
          .width('100%')
        
        Row({ space: 12 }) {
          Button('通过')
            .layoutWeight(1)
            .height(40)
            .backgroundColor(this.reviewStatus === 'PASS' ? COLORS.success : COLORS.background)
            .fontColor(this.reviewStatus === 'PASS' ? '#FFFFFF' : COLORS.textPrimary)
            .fontSize(14)
            .borderRadius(20)
            .onClick(() => {
              this.reviewStatus = 'PASS';
            })
          
          Button('不通过')
            .layoutWeight(1)
            .height(40)
            .backgroundColor(this.reviewStatus === 'REJECT' ? COLORS.error : COLORS.background)
            .fontColor(this.reviewStatus === 'REJECT' ? '#FFFFFF' : COLORS.textPrimary)
            .fontSize(14)
            .borderRadius(20)
            .onClick(() => {
              this.reviewStatus = 'REJECT';
            })
        }
        .width('100%')
      }
      .width('100%')
      
      // 复核意见
      Column({ space: 8 }) {
        Text('复核意见')
          .fontSize(14)
          .fontColor(COLORS.textSecondary)
          .width('100%')
        
        TextInput({ placeholder: '请输入复核意见', text: this.reviewComment })
          .width('100%')
          .height(44)
          .backgroundColor(COLORS.background)
          .borderRadius(8)
          .onChange((value: string) => {
            this.reviewComment = value;
          })
      }
      .width('100%')
      
      // 按钮
      Row({ space: 12 }) {
        Button('取消')
          .layoutWeight(1)
          .height(44)
          .backgroundColor(COLORS.background)
          .fontColor(COLORS.textPrimary)
          .fontSize(14)
          .borderRadius(22)
          .onClick(() => {
            this.showQualityReviewDialog = false;
            this.resetQualityReviewForm();
          })
        
        Button('确认复核')
          .layoutWeight(1)
          .height(44)
          .backgroundColor(COLORS.primary)
          .fontColor('#FFFFFF')
          .fontSize(14)
          .borderRadius(22)
          .onClick(() => this.submitQualityReview())
      }
      .width('100%')
      .margin({ top: 8 })
    }
    .width('80%')
    .padding(20)
    .backgroundColor(COLORS.surface)
    .borderRadius(16)
    .shadow({ radius: 12, color: 'rgba(0,0,0,0.15)', offsetX: 0, offsetY: 8 })
  }

  // 粗分汇总弹窗
  @Builder
  RoughSummaryDialog() {
    Column({ space: 16 }) {
      // 标题
      Row() {
        Text('粗分汇总')
          .fontSize(20)
          .fontWeight(FontWeight.Bold)
          .fontColor(COLORS.textPrimary)
          .layoutWeight(1)
        
        Button('✕')
          .fontSize(20)
          .fontColor(COLORS.textSecondary)
          .backgroundColor('transparent')
          .onClick(() => {
            this.showRoughSummaryDialog = false;
          })
      }
      .width('100%')
      
      if (this.selectedRoughSummary) {
        Column({ space: 12 }) {
          // 总重量
          Row() {
            Text('总重量')
              .fontSize(14)
              .fontColor(COLORS.textSecondary)
              .layoutWeight(1)
            
            Text(`${this.selectedRoughSummary.totalWeight?.toFixed(2) || '0.00'} kg`)
              .fontSize(16)
              .fontWeight(FontWeight.Medium)
              .fontColor(COLORS.textPrimary)
          }
          .width('100%')
          
          // 大果
          Row() {
            Text('大果重量')
              .fontSize(14)
              .fontColor(COLORS.textSecondary)
              .layoutWeight(1)
            
            Text(`${this.selectedRoughSummary.bigWeight?.toFixed(2) || '0.00'} kg`)
              .fontSize(16)
              .fontWeight(FontWeight.Medium)
              .fontColor(COLORS.textPrimary)
          }
          .width('100%')
          
          // 中果
          Row() {
            Text('中果重量')
              .fontSize(14)
              .fontColor(COLORS.textSecondary)
              .layoutWeight(1)
            
            Text(`${this.selectedRoughSummary.mediumWeight?.toFixed(2) || '0.00'} kg`)
              .fontSize(16)
              .fontWeight(FontWeight.Medium)
              .fontColor(COLORS.textPrimary)
          }
          .width('100%')
          
          // 小果
          Row() {
            Text('小果重量')
              .fontSize(14)
              .fontColor(COLORS.textSecondary)
              .layoutWeight(1)
            
            Text(`${this.selectedRoughSummary.smallWeight?.toFixed(2) || '0.00'} kg`)
              .fontSize(16)
              .fontWeight(FontWeight.Medium)
              .fontColor(COLORS.textPrimary)
          }
          .width('100%')
          
          // 坏果
          Row() {
            Text('坏果重量')
              .fontSize(14)
              .fontColor(COLORS.textSecondary)
              .layoutWeight(1)
            
            Text(`${this.selectedRoughSummary.badWeight?.toFixed(2) || '0.00'} kg`)
              .fontSize(16)
              .fontWeight(FontWeight.Medium)
              .fontColor(COLORS.error)
          }
          .width('100%')
          
          // 坏果率
          Row() {
            Text('坏果率')
              .fontSize(14)
              .fontColor(COLORS.textSecondary)
              .layoutWeight(1)
            
            Text(`${((this.selectedRoughSummary.badRate || 0) * 100).toFixed(2)}%`)
              .fontSize(16)
              .fontWeight(FontWeight.Medium)
              .fontColor(COLORS.error)
          }
          .width('100%')
        }
        .width('100%')
        .padding(12)
        .backgroundColor(COLORS.background)
        .borderRadius(8)
      } else {
        Text('暂无粗分汇总数据')
          .fontSize(14)
          .fontColor(COLORS.textSecondary)
          .width('100%')
          .textAlign(TextAlign.Center)
          .margin({ top: 20, bottom: 20 })
      }
      
      // 关闭按钮
      Button('关闭')
        .width('100%')
        .height(44)
        .backgroundColor(COLORS.primary)
        .fontColor('#FFFFFF')
        .fontSize(14)
        .borderRadius(22)
        .onClick(() => {
          this.showRoughSummaryDialog = false;
        })
    }
    .width('80%')
    .padding(20)
    .backgroundColor(COLORS.surface)
    .borderRadius(16)
    .shadow({ radius: 12, color: 'rgba(0,0,0,0.15)', offsetX: 0, offsetY: 8 })
  }

  // 审核弹窗
  @Builder
  ReviewDialog() {
    Column({ space: 16 }) {
      // 标题
      Row() {
        Text('任务审核')
          .fontSize(20)
          .fontWeight(FontWeight.Bold)
          .fontColor(COLORS.textPrimary)
          .layoutWeight(1)
        
        Button('✕')
          .fontSize(20)
          .fontColor(COLORS.textSecondary)
          .backgroundColor('transparent')
          .onClick(() => {
            this.showReviewDialog = false;
          })
      }
      .width('100%')
      
      if (this.selectedTask) {
        Column({ space: 12 }) {
          // 任务信息
          Column() {
            Text('任务信息')
              .fontSize(16)
              .fontWeight(FontWeight.Medium)
              .fontColor(COLORS.textPrimary)
              .width('100%')
              .margin({ bottom: 8 })

            Text(`任务名称: ${this.selectedTask.taskName || '未命名'}`)
              .fontSize(14)
              .fontColor(COLORS.textPrimary)
              .width('100%')

            Text(`任务类型: ${this.formatTaskType(this.selectedTask.taskType)}`)
              .fontSize(14)
              .fontColor(COLORS.textSecondary)
              .width('100%')
              .margin({ top: 4 })

            Text(`任务状态: ${this.formatTaskStatus(this.selectedTask.taskStatus)}`)
              .fontSize(14)
              .fontColor(COLORS.textSecondary)
              .width('100%')
              .margin({ top: 4 })

            if (this.selectedTaskFullData) {
              Text(`整体坏果率: ${((this.selectedTaskFullData.badRate || 0) * 100).toFixed(2)}%`)
                .fontSize(14)
                .fontColor(COLORS.error)
                .width('100%')
                .margin({ top: 4 })
            }
          }
          .width('100%')
          .padding(16)
          .backgroundColor(COLORS.background)
          .borderRadius(12)

          // 审核说明（整任务审核，不区分果子等级）
          Column({ space: 8 }) {
            Text('审核范围')
              .fontSize(14)
              .fontColor(COLORS.textSecondary)
              .width('100%')

            Row() {
              Text('整任务审核（自动覆盖全部果子等级）')
                .fontSize(13)
                .fontColor(COLORS.primary)
                .padding({ left: 10, right: 10, top: 6, bottom: 6 })
                .backgroundColor('#EAF3FF')
                .borderRadius(14)
            }
            .width('100%')
          }
          .width('100%')

          // 审核状态
          Column({ space: 8 }) {
            Text('审核状态')
              .fontSize(14)
              .fontColor(COLORS.textSecondary)
              .width('100%')

            Row({ space: 12 }) {
              Button('通过')
                .height(40)
                .padding({ left: 24, right: 24 })
                .backgroundColor(this.reviewStatus === 'PASS' ? COLORS.success : COLORS.background)
                .fontColor(this.reviewStatus === 'PASS' ? '#FFFFFF' : COLORS.textPrimary)
                .fontSize(14)
                .borderRadius(20)
                .onClick(() => {
                  this.reviewStatus = 'PASS';
                })

              Button('驳回')
                .height(40)
                .padding({ left: 24, right: 24 })
                .backgroundColor(this.reviewStatus === 'REJECT' ? COLORS.error : COLORS.background)
                .fontColor(this.reviewStatus === 'REJECT' ? '#FFFFFF' : COLORS.textPrimary)
                .fontSize(14)
                .borderRadius(20)
                .onClick(() => {
                  this.reviewStatus = 'REJECT';
                })
            }
            .width('100%')
          }
          .width('100%')

          // 审核意见
          Column({ space: 8 }) {
            Text('审核意见')
              .fontSize(14)
              .fontColor(COLORS.textSecondary)
              .width('100%')

            TextInput({ placeholder: '请输入审核意见', text: this.reviewComment })
              .width('100%')
              .height(80)
              .backgroundColor(COLORS.background)
              .borderRadius(8)
              .onChange((value: string) => {
                this.reviewComment = value;
              })
          }
          .width('100%')
        }
        .width('100%')
      }
      
      // 按钮
      Row({ space: 12 }) {
        Button('取消')
          .layoutWeight(1)
          .height(44)
          .backgroundColor(COLORS.background)
          .fontColor(COLORS.textPrimary)
          .fontSize(14)
          .borderRadius(22)
          .onClick(() => {
            this.showReviewDialog = false;
          })

        Button('删除复核')
          .layoutWeight(1)
          .height(44)
          .backgroundColor(COLORS.error)
          .fontColor('#FFFFFF')
          .fontSize(14)
          .borderRadius(22)
          .enabled(!!this.selectedReviewId)
          .opacity(this.selectedReviewId ? 1 : 0.4)
          .onClick(() => {
            this.deleteCurrentQualityReview();
          })

        Button('保存复核')
          .layoutWeight(1)
          .height(44)
          .backgroundColor(COLORS.primary)
          .fontColor('#FFFFFF')
          .fontSize(14)
          .borderRadius(22)
          .onClick(() => {
            this.submitTaskReview();
          })
      }
      .width('100%')
    }
    .width('80%')
    .padding(20)
    .backgroundColor(COLORS.surface)
    .borderRadius(16)
    .shadow({ radius: 12, color: 'rgba(0,0,0,0.15)', offsetX: 0, offsetY: 8 })
  }

  // 粗分果记录详情弹窗
  @Builder
  RoughDetailDialog() {
    Column({ space: 16 }) {
      // 标题
      Row() {
        Text('粗分果记录详情')
          .fontSize(20)
          .fontWeight(FontWeight.Bold)
          .fontColor(COLORS.textPrimary)
          .layoutWeight(1)
        
        Button('✕')
          .fontSize(20)
          .fontColor(COLORS.textSecondary)
          .backgroundColor('transparent')
          .onClick(() => {
            this.showRoughDetailDialog = false;
          })
      }
      .width('100%')
      
      if (this.selectedRoughRecord) {
        Column({ space: 12 }) {
          // 基本信息
          Column({ space: 8 }) {
            Text('基本信息')
              .fontSize(16)
              .fontWeight(FontWeight.Medium)
              .fontColor(COLORS.textPrimary)
              .width('100%')
            
            Row() {
              Text('任务ID')
                .fontSize(14)
                .fontColor(COLORS.textSecondary)
                .layoutWeight(1)
              
              Text(this.selectedRoughRecord.taskId || '未知')
                .fontSize(14)
                .fontWeight(FontWeight.Medium)
                .fontColor(COLORS.textPrimary)
            }
            .width('100%')
            
            Row() {
              Text('记录时间')
                .fontSize(14)
                .fontColor(COLORS.textSecondary)
                .layoutWeight(1)
              
              Text(this.selectedRoughRecord.recordTime || '未知时间')
                .fontSize(14)
                .fontWeight(FontWeight.Medium)
                .fontColor(COLORS.textPrimary)
            }
            .width('100%')
            
            if (this.selectedRoughRecord.recordUserId) {
              Row() {
                Text('记录人')
                  .fontSize(14)
                  .fontColor(COLORS.textSecondary)
                  .layoutWeight(1)
                
                Text(this.selectedRoughRecord.recordUserId)
                  .fontSize(14)
                  .fontWeight(FontWeight.Medium)
                  .fontColor(COLORS.textPrimary)
              }
              .width('100%')
            }
          }
          .width('100%')
          .padding(16)
          .backgroundColor(COLORS.background)
          .borderRadius(12)
          
          // 重量数据
          Column({ space: 8 }) {
            Text('重量数据')
              .fontSize(16)
              .fontWeight(FontWeight.Medium)
              .fontColor(COLORS.textPrimary)
              .width('100%')
            
            Row() {
              Text('大果')
                .fontSize(14)
                .fontColor(COLORS.textSecondary)
                .layoutWeight(1)
              
              Text(`${this.selectedRoughRecord.bigWeight || 0} kg`)
                .fontSize(14)
                .fontWeight(FontWeight.Medium)
                .fontColor(COLORS.textPrimary)
            }
            .width('100%')
            
            Row() {
              Text('中果')
                .fontSize(14)
                .fontColor(COLORS.textSecondary)
                .layoutWeight(1)
              
              Text(`${this.selectedRoughRecord.mediumWeight || 0} kg`)
                .fontSize(14)
                .fontWeight(FontWeight.Medium)
                .fontColor(COLORS.textPrimary)
            }
            .width('100%')
            
            Row() {
              Text('小果')
                .fontSize(14)
                .fontColor(COLORS.textSecondary)
                .layoutWeight(1)
              
              Text(`${this.selectedRoughRecord.smallWeight || 0} kg`)
                .fontSize(14)
                .fontWeight(FontWeight.Medium)
                .fontColor(COLORS.textPrimary)
            }
            .width('100%')
            
            Row() {
              Text('坏果')
                .fontSize(14)
                .fontColor(COLORS.textSecondary)
                .layoutWeight(1)
              
              Text(`${this.selectedRoughRecord.badWeight || 0} kg`)
                .fontSize(14)
                .fontWeight(FontWeight.Medium)
                .fontColor(COLORS.error)
            }
            .width('100%')
            
            // 总重量
            Row() {
              Text('总重量')
                .fontSize(14)
                .fontColor(COLORS.textSecondary)
                .layoutWeight(1)
              
              Text(`${((this.selectedRoughRecord.bigWeight || 0) + (this.selectedRoughRecord.mediumWeight || 0) + (this.selectedRoughRecord.smallWeight || 0) + (this.selectedRoughRecord.badWeight || 0))} kg`)
                .fontSize(14)
                .fontWeight(FontWeight.Medium)
                .fontColor(COLORS.success)
            }
            .width('100%')
          }
          .width('100%')
          .padding(16)
          .backgroundColor(COLORS.background)
          .borderRadius(12)
          
          // 备注
          if (this.selectedRoughRecord.remark) {
            Column({ space: 8 }) {
              Text('备注')
                .fontSize(16)
                .fontWeight(FontWeight.Medium)
                .fontColor(COLORS.textPrimary)
                .width('100%')
              
              Text(this.selectedRoughRecord.remark)
                .fontSize(14)
                .fontColor(COLORS.textPrimary)
                .width('100%')
                .maxLines(0)
            }
            .width('100%')
            .padding(16)
            .backgroundColor(COLORS.background)
            .borderRadius(12)
          }
        }
        .width('100%')
      } else {
        Text('暂无记录详情')
          .fontSize(16)
          .fontColor(COLORS.textSecondary)
          .width('100%')
          .textAlign(TextAlign.Center)
          .margin({ top: 40, bottom: 40 })
      }
      
      // 关闭按钮
      Button('关闭')
        .width('100%')
        .height(44)
        .backgroundColor(COLORS.primary)
        .fontColor('#FFFFFF')
        .fontSize(14)
        .borderRadius(22)
        .onClick(() => {
          this.showRoughDetailDialog = false;
        })
    }
    .width('80%')
    .padding(20)
    .backgroundColor(COLORS.surface)
    .borderRadius(16)
    .shadow({ radius: 12, color: 'rgba(0,0,0,0.15)', offsetX: 0, offsetY: 8 })
  }

  // 粗分果记录列表弹窗
  @Builder
  RoughListDialog() {
    Column({ space: 16 }) {
      // 标题
      Row() {
        Text('粗分果记录列表')
          .fontSize(20)
          .fontWeight(FontWeight.Bold)
          .fontColor(COLORS.textPrimary)
          .layoutWeight(1)
        
        Button('✕')
          .fontSize(20)
          .fontColor(COLORS.textSecondary)
          .backgroundColor('transparent')
          .onClick(() => {
            this.showRoughListDialog = false;
          })
      }
      .width('100%')
      
      // 记录列表
      if (this.roughRecords.length > 0) {
        List({ space: 12 }) {
          ForEach(this.roughRecords, (record: RoughRecord) => {
            ListItem() {
              Column({ space: 8 }) {
                // 任务ID和时间
                Row() {
                  Text(`任务ID: ${record.taskId || '未知'}`)
                    .fontSize(14)
                    .fontWeight(FontWeight.Medium)
                    .fontColor(COLORS.textPrimary)
                    .layoutWeight(1)
                  
                  Text(`${record.recordTime || '未知时间'}`)
                    .fontSize(12)
                    .fontColor(COLORS.textSecondary)
                }
                .width('100%')
                
                // 重量数据
                Row() {
                  Column({ space: 4 }) {
                    Text('大果')
                      .fontSize(12)
                      .fontColor(COLORS.textSecondary)
                    Text(`${record.bigWeight || 0} kg`)
                      .fontSize(14)
                      .fontWeight(FontWeight.Medium)
                      .fontColor(COLORS.textPrimary)
                  }
                  .layoutWeight(1)
                  
                  Column({ space: 4 }) {
                    Text('中果')
                      .fontSize(12)
                      .fontColor(COLORS.textSecondary)
                    Text(`${record.mediumWeight || 0} kg`)
                      .fontSize(14)
                      .fontWeight(FontWeight.Medium)
                      .fontColor(COLORS.textPrimary)
                  }
                  .layoutWeight(1)
                  
                  Column({ space: 4 }) {
                    Text('小果')
                      .fontSize(12)
                      .fontColor(COLORS.textSecondary)
                    Text(`${record.smallWeight || 0} kg`)
                      .fontSize(14)
                      .fontWeight(FontWeight.Medium)
                      .fontColor(COLORS.textPrimary)
                  }
                  .layoutWeight(1)
                  
                  Column({ space: 4 }) {
                    Text('坏果')
                      .fontSize(12)
                      .fontColor(COLORS.error)
                    Text(`${record.badWeight || 0} kg`)
                      .fontSize(14)
                      .fontWeight(FontWeight.Medium)
                      .fontColor(COLORS.error)
                  }
                  .layoutWeight(1)
                }
                .width('100%')
                
                // 记录人
                if (record.recordUserId) {
                  Text(`记录人: ${record.recordUserId}`)
                    .fontSize(12)
                    .fontColor(COLORS.textSecondary)
                    .width('100%')
                }
                
                // 备注
                if (record.remark) {
                  Text(`备注: ${record.remark}`)
                    .fontSize(12)
                    .fontColor(COLORS.textSecondary)
                    .width('100%')
                }
              }
              .width('100%')
              .padding(16)
              .backgroundColor(COLORS.background)
              .borderRadius(12)
            }
          })
        }
        .width('100%')
        .height('60%')
        .layoutWeight(1)
      } else {
        Text('暂无粗分果记录')
          .fontSize(16)
          .fontColor(COLORS.textSecondary)
          .width('100%')
          .textAlign(TextAlign.Center)
          .margin({ top: 40, bottom: 40 })
      }
      
      // 关闭按钮
      Button('关闭')
        .width('100%')
        .height(44)
        .backgroundColor(COLORS.primary)
        .fontColor('#FFFFFF')
        .fontSize(14)
        .borderRadius(22)
        .onClick(() => {
          this.showRoughListDialog = false;
        })
    }
    .width('85%')
    .height('80%')
    .padding(20)
    .backgroundColor(COLORS.surface)
    .borderRadius(16)
    .shadow({ radius: 12, color: 'rgba(0,0,0,0.15)', offsetX: 0, offsetY: 8 })
  }

  // 异常反馈弹窗
  @Builder
  ExceptionDialog() {
    Column({ space: 16 }) {
      // 标题
      Row() {
        Text('异常反馈')
          .fontSize(20)
          .fontWeight(FontWeight.Bold)
          .fontColor(COLORS.textPrimary)
          .layoutWeight(1)
        
        Button('✕')
          .fontSize(20)
          .fontColor(COLORS.textSecondary)
          .backgroundColor('transparent')
          .onClick(() => {
            this.showExceptionDialog = false;
            this.resetExceptionForm();
          })
      }
      .width('100%')
      
      // 异常标题
      Column({ space: 8 }) {
        Text('异常标题')
          .fontSize(14)
          .fontColor(COLORS.textSecondary)
          .width('100%')
        
        TextInput({ placeholder: '请输入异常标题', text: this.exceptionTitle })
          .width('100%')
          .height(44)
          .backgroundColor(COLORS.background)
          .borderRadius(8)
          .onChange((value: string) => {
            this.exceptionTitle = value;
          })
      }
      .width('100%')
      
      // 异常类型
      Column({ space: 8 }) {
        Text('异常类型')
          .fontSize(14)
          .fontColor(COLORS.textSecondary)
          .width('100%')
        
        Row({ space: 8 }) {
          Button('设备故障')
            .layoutWeight(1)
            .height(40)
            .backgroundColor(this.exceptionType === '设备故障' ? COLORS.primary : COLORS.background)
            .fontColor(this.exceptionType === '设备故障' ? '#FFFFFF' : COLORS.textPrimary)
            .fontSize(14)
            .borderRadius(20)
            .onClick(() => {
              this.exceptionType = '设备故障';
            })
          
          Button('质量问题')
            .layoutWeight(1)
            .height(40)
            .backgroundColor(this.exceptionType === '质量问题' ? COLORS.primary : COLORS.background)
            .fontColor(this.exceptionType === '质量问题' ? '#FFFFFF' : COLORS.textPrimary)
            .fontSize(14)
            .borderRadius(20)
            .onClick(() => {
              this.exceptionType = '质量问题';
            })
          
          Button('其他')
            .layoutWeight(1)
            .height(40)
            .backgroundColor(this.exceptionType === '其他' ? COLORS.primary : COLORS.background)
            .fontColor(this.exceptionType === '其他' ? '#FFFFFF' : COLORS.textPrimary)
            .fontSize(14)
            .borderRadius(20)
            .onClick(() => {
              this.exceptionType = '其他';
            })
        }
        .width('100%')
      }
      .width('100%')
      
      // 异常描述
      Column({ space: 8 }) {
        Text('异常描述')
          .fontSize(14)
          .fontColor(COLORS.textSecondary)
          .width('100%')
        
        TextInput({ placeholder: '请详细描述异常情况', text: this.exceptionDescription })
          .width('100%')
          .height(80)
          .backgroundColor(COLORS.background)
          .borderRadius(8)
          .onChange((value: string) => {
            this.exceptionDescription = value;
          })
      }
      .width('100%')
      
      // 按钮
      Row({ space: 12 }) {
        Button('取消')
          .layoutWeight(1)
          .height(44)
          .backgroundColor(COLORS.background)
          .fontColor(COLORS.textPrimary)
          .fontSize(14)
          .borderRadius(22)
          .onClick(() => {
            this.showExceptionDialog = false;
            this.resetExceptionForm();
          })
        
        Button('提交反馈')
          .layoutWeight(1)
          .height(44)
          .backgroundColor(COLORS.primary)
          .fontColor('#FFFFFF')
          .fontSize(14)
          .borderRadius(22)
          .onClick(() => this.submitException())
      }
      .width('100%')
      .margin({ top: 8 })
    }
    .width('80%')
    .padding(20)
    .backgroundColor(COLORS.surface)
    .borderRadius(16)
    .shadow({ radius: 12, color: 'rgba(0,0,0,0.15)', offsetX: 0, offsetY: 8 })
  }

  // 对账确认弹窗
  @Builder
  ReconciliationDialog() {
    Column({ space: 14 }) {
      Row() {
        Text('合作方对账结算')
          .fontSize(20)
          .fontWeight(FontWeight.Bold)
          .fontColor(COLORS.textPrimary)
          .layoutWeight(1)

        Button('✕')
          .fontSize(20)
          .fontColor(COLORS.textSecondary)
          .backgroundColor('transparent')
          .onClick(() => {
            this.showReconciliationDialog = false;
            this.resetReconciliationForm();
          })
      }
      .width('100%')

      Column({ space: 8 }) {
        Text('合作方ID')
          .fontSize(13)
          .fontColor(COLORS.textSecondary)
          .width('100%')
        TextInput({ placeholder: '请输入 partnerId', text: this.settlementPartnerId })
          .width('100%')
          .height(40)
          .backgroundColor(COLORS.background)
          .borderRadius(8)
          .onChange((value: string) => {
            this.settlementPartnerId = value;
          })
      }
      .width('100%')

      Column({ space: 8 }) {
        Text('账期月份（YYYY-MM）')
          .fontSize(13)
          .fontColor(COLORS.textSecondary)
          .width('100%')
        TextInput({ placeholder: '例如 2026-03', text: this.settlementMonth })
          .width('100%')
          .height(40)
          .backgroundColor(COLORS.background)
          .borderRadius(8)
          .onChange((value: string) => {
            this.settlementMonth = value;
          })
      }
      .width('100%')

      Column({ space: 8 }) {
        Text('结算单ID')
          .fontSize(13)
          .fontColor(COLORS.textSecondary)
          .width('100%')
        TextInput({ placeholder: '用于确认/付款/开票', text: this.settlementId })
          .width('100%')
          .height(40)
          .backgroundColor(COLORS.background)
          .borderRadius(8)
          .onChange((value: string) => {
            this.settlementId = value;
          })
      }
      .width('100%')

      Column({ space: 8 }) {
        Text('发票号（开票时必填）')
          .fontSize(13)
          .fontColor(COLORS.textSecondary)
          .width('100%')
        TextInput({ placeholder: '例如 FP202603001', text: this.settlementInvoiceNo })
          .width('100%')
          .height(40)
          .backgroundColor(COLORS.background)
          .borderRadius(8)
          .onChange((value: string) => {
            this.settlementInvoiceNo = value;
          })
      }
      .width('100%')

      Row({ space: 10 }) {
        Button(this.settlementOverwrite ? '覆盖生成: 开' : '覆盖生成: 关')
          .layoutWeight(1)
          .height(36)
          .backgroundColor(this.settlementOverwrite ? COLORS.warning : COLORS.background)
          .fontColor(this.settlementOverwrite ? '#FFFFFF' : COLORS.textPrimary)
          .fontSize(12)
          .borderRadius(18)
          .onClick(() => {
            this.settlementOverwrite = !this.settlementOverwrite;
          })

        Button('查询列表')
          .layoutWeight(1)
          .height(36)
          .backgroundColor(COLORS.info)
          .fontColor('#FFFFFF')
          .fontSize(12)
          .borderRadius(18)
          .onClick(() => this.loadSettlementList())
      }
      .width('100%')

      Row({ space: 8 }) {
        Button('生成账单')
          .layoutWeight(1)
          .height(36)
          .backgroundColor(COLORS.primary)
          .fontColor('#FFFFFF')
          .fontSize(12)
          .borderRadius(18)
          .onClick(() => this.generateSettlement())

        Button('在线确认')
          .layoutWeight(1)
          .height(36)
          .backgroundColor('#5E35B1')
          .fontColor('#FFFFFF')
          .fontSize(12)
          .borderRadius(18)
          .onClick(() => this.confirmSettlement())
      }
      .width('100%')

      if (this.settlementList.length > 0) {
        Column({ space: 8 }) {
          Text(`结算单 ${this.settlementList.length} 条（点击可自动填充结算单ID）`)
            .fontSize(12)
            .fontColor(COLORS.textSecondary)
            .width('100%')

          Scroll() {
            Column({ space: 6 }) {
              ForEach(this.settlementList, (item: PartnerSettlement) => {
                Row() {
                  Column({ space: 3 }) {
                    Text(`${item.settlementId || ''}`)
                      .fontSize(13)
                      .fontWeight(FontWeight.Medium)
                      .fontColor(COLORS.textPrimary)
                      .width('100%')

                    Row({ space: 6 }) {
                      Text(this.normalizeSettlementStatus(item.status))
                        .fontSize(11)
                        .fontWeight(FontWeight.Medium)
                        .fontColor(this.getSettlementStatusTagColor(item.status))
                        .padding({ left: 8, right: 8, top: 3, bottom: 3 })
                        .backgroundColor(this.getSettlementStatusTagBgColor(item.status))
                        .borderRadius(10)

                      Text(`月份: ${item.month || '-'}`)
                        .fontSize(11)
                        .fontColor(COLORS.textSecondary)
                    }
                    .width('100%')

                    Text(`金额: ${item.amount || 0}`)
                      .fontSize(11)
                      .fontColor(COLORS.primary)
                      .width('100%')
                  }
                  .layoutWeight(1)

                  if (this.settlementId === (item.settlementId || '')) {
                    Text('已选')
                      .fontSize(11)
                      .fontColor(COLORS.success)
                  }
                }
                .width('100%')
                .padding({ left: 10, right: 10, top: 8, bottom: 8 })
                .backgroundColor(this.settlementId === (item.settlementId || '') ? '#E8F5E9' : '#FFFFFF')
                .borderRadius(8)
                .onClick(() => {
                  this.settlementId = item.settlementId || '';
                  this.settlementPartnerId = item.partnerId || this.settlementPartnerId;
                  this.settlementMonth = item.month || this.settlementMonth;
                  this.settlementDetailText = `已选择结算单：${item.settlementId || ''}（${item.status || '-'}）`;
                })
              })
            }
            .width('100%')
          }
          .height(170)
          .width('100%')
        }
        .width('100%')
        .padding(10)
        .backgroundColor('#F7FAFF')
        .borderRadius(8)
      }
      if (this.settlementDetailText.length > 0) {
        Text(this.settlementDetailText)
          .fontSize(12)
          .fontColor(COLORS.textSecondary)
          .width('100%')
          .maxLines(4)
      }
    }
    .width('88%')
    .padding(18)
    .backgroundColor(COLORS.surface)
    .borderRadius(16)
    .shadow({ radius: 12, color: 'rgba(0,0,0,0.15)', offsetX: 0, offsetY: 8 })
  }





  // 按任务加载复核列表缓存
  async loadReviewListByTask(taskId: string): Promise<void> {
    try {
      const listResp = await ApiService.getSortingReviewList(1, 200);
      this.reviewListCache = (listResp.rows || []).filter(item => item.taskId === taskId);
    } catch (error) {
      console.error('加载质检复核列表失败:', error);
      this.reviewListCache = [];
    }
  }

  // 根据等级回填复核表单
  fillReviewFormByGrade(gradeId: string): void {
    this.reviewGradeId = gradeId;
    const existed = this.reviewListCache.find(item => item.gradeId === gradeId);
    if (existed) {
      this.selectedReviewId = existed.reviewId || '';
      this.reviewStatus = existed.reviewStatus || 'PASS';
      this.reviewComment = existed.reviewComment || '';
    } else {
      this.selectedReviewId = '';
      this.reviewStatus = 'PASS';
      this.reviewComment = '';
    }
  }

  // 删除当前等级复核
  async deleteCurrentQualityReview(): Promise<void> {
    if (!this.selectedReviewId) {
      promptAction.showToast({ message: '当前等级暂无可删除复核记录' });
      return;
    }
    try {
      const response = await ApiService.deleteSortingReview(this.selectedReviewId);
      if (response.code === 200) {
        promptAction.showToast({ message: '删除复核成功' });
        if (this.selectedTask) {
          await this.loadReviewListByTask(this.selectedTask.taskId);
          this.fillReviewFormByGrade(this.reviewGradeId);
          await this.viewTaskDetail(this.selectedTask);
        }
      } else {
        promptAction.showToast({ message: response.msg || '删除失败' });
      }
    } catch (error) {
      console.error('删除质检复核失败:', error);
      promptAction.showToast({ message: '删除失败' });
    }
  }

  // 提交质检复核（新增/更新）
  async submitQualityReview(): Promise<void> {
    if (!this.selectedTask) {
      promptAction.showToast({ message: '未选择任务' });
      return;
    }

    if (!this.reviewGradeId) {
      promptAction.showToast({ message: '请选择等级' });
      return;
    }

    const currentUser = UserManager.getCurrentUser();
    if (!currentUser || !currentUser.userId) {
      promptAction.showToast({ message: '用户未登录' });
      return;
    }

    try {
      const now = new Date();
      const year = now.getFullYear();
      const month = String(now.getMonth() + 1).padStart(2, '0');
      const day = String(now.getDate()).padStart(2, '0');
      const hours = String(now.getHours()).padStart(2, '0');
      const minutes = String(now.getMinutes()).padStart(2, '0');
      const seconds = String(now.getSeconds()).padStart(2, '0');
      const formattedDate = `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;

      const existed = this.reviewListCache.find(item => item.gradeId === this.reviewGradeId);
      let response: object;

      if (existed && existed.reviewId) {
        response = await ApiService.updateSortingReviewByValues(
          existed.reviewId,
          this.selectedTask.taskId,
          this.reviewGradeId,
          this.reviewStatus,
          this.reviewComment,
          currentUser.userId,
          formattedDate
        );
      } else {
        response = await ApiService.createSortingReviewByValues(
          this.selectedTask.taskId,
          this.reviewGradeId,
          this.reviewStatus,
          this.reviewComment,
          currentUser.userId,
          formattedDate
        );
      }

      const responseData: ApiResponse<object> = response as ApiResponse<object>;
      if (responseData.code === 200) {
        promptAction.showToast({ message: existed ? '质检复核更新成功' : '质检复核提交成功' });
        await this.loadReviewListByTask(this.selectedTask.taskId);
        this.fillReviewFormByGrade(this.reviewGradeId);
        await this.viewTaskDetail(this.selectedTask);
      } else {
        promptAction.showToast({ message: `提交失败: ${responseData.msg}` });
      }
    } catch (error) {
      console.error('提交质检复核失败:', error);
      promptAction.showToast({ message: '提交质检复核失败' });
    }
  }

  // 重置异常反馈表单
  resetExceptionForm(): void {
    this.exceptionTitle = '';
    this.exceptionDescription = '';
    this.exceptionType = '设备故障';
  }

  // 重置对账确认表单
  resetReconciliationForm(): void {
    this.reconciliationAmount = '';
    this.reconciliationComment = '';
    this.settlementPartnerId = '';
    this.settlementMonth = '';
    this.settlementId = '';
    this.settlementInvoiceNo = '';
    this.settlementDetailText = '';
    this.settlementOverwrite = false;
  }

  // 提交异常反馈
  async submitException(): Promise<void> {
    if (!this.selectedTask) {
      promptAction.showToast({ message: '未选择任务' });
      return;
    }
    
    if (!this.exceptionTitle) {
      promptAction.showToast({ message: '请输入异常标题' });
      return;
    }
    
    if (!this.exceptionDescription) {
      promptAction.showToast({ message: '请输入异常描述' });
      return;
    }
    
    try {
      const exception: ExceptionData = {
        taskId: this.selectedTask.taskId,
        taskName: this.selectedTask.taskName || '',
        exceptionType: this.exceptionType,
        exceptionDetail: this.exceptionDescription,
        reporterName: this.userName,
        reportTime: new Date().toISOString().slice(0, 10)
      };
      
      // 调用异常上报API
      const response = await ApiService.reportException(exception);
      if (response.code === 200) {
        promptAction.showToast({ message: '异常反馈提交成功' });
        this.showExceptionDialog = false;
        this.resetExceptionForm();
      } else {
        promptAction.showToast({ message: `提交失败: ${response.msg}` });
      }
    } catch (error) {
      console.error('提交异常反馈失败:', error);
      promptAction.showToast({ message: '提交异常反馈失败' });
    }
  }

  normalizeSettlement(item: PartnerSettlement): PartnerSettlement {
    const raw = item as PartnerSettlementRaw;

    return {
      settlementId: raw.settlementId,
      partnerId: raw.partnerId,
      month: raw.month || raw.settlementMonth,
      amount: raw.amount !== undefined ? raw.amount : (raw.settlementAmount !== undefined ? raw.settlementAmount : raw.totalTaskAmount),
      status: raw.status || raw.settlementStatus,
      invoiceNo: raw.invoiceNo,
      payTime: raw.payTime,
      remark: raw.remark,
      createTime: raw.createTime,
      updateTime: raw.updateTime
    };
  }

  getFilteredSettlementList(): PartnerSettlement[] {
    const keyword = this.settlementSearchKeyword.trim().toLowerCase();
    return this.settlementList.filter((item: PartnerSettlement) => {
      const statusPass = this.settlementStatusFilter === '全部' || this.normalizeSettlementStatus(item.status) === this.settlementStatusFilter;
      const settlementId = (item.settlementId || '').toLowerCase();
      const partnerId = (item.partnerId || '').toLowerCase();
      const searchPass = !keyword || settlementId.includes(keyword) || partnerId.includes(keyword);
      return statusPass && searchPass;
    });
  }

  getSettlementDueTip(item: PartnerSettlement): string {
    if (!item.month || item.month.length < 7) {
      return '';
    }
    const due = new Date(`${item.month}-01 00:00:00`);
    due.setMonth(due.getMonth() + 1);
    due.setDate(0);
    due.setHours(23, 59, 59, 0);

    const now = new Date();
    const diffMs = due.getTime() - now.getTime();
    if (diffMs <= 0) {
      return '已过账期';
    }

    const hoursLeft = Math.floor(diffMs / (1000 * 60 * 60));
    const daysLeft = Math.floor(hoursLeft / 24);
    if (daysLeft <= 1) {
      return `距账期仅剩 ${hoursLeft} 小时`;
    }
    if (daysLeft <= 3) {
      return `距账期仅剩 ${daysLeft} 天`;
    }
    return '';
  }

  isSettlementUrgent(item: PartnerSettlement): boolean {
    const tip = this.getSettlementDueTip(item);
    return tip.length > 0;
  }

  async loadSettlementList(): Promise<void> {
    try {
      const response = await ApiService.getPartnerSettlementList(1, 50);
      if (response.code === 200) {
        const rows = response.rows || [];
        this.settlementList = rows.map((item: PartnerSettlement) => this.normalizeSettlement(item));
      } else {
        this.settlementList = [];
        promptAction.showToast({ message: response.msg || '查询结算列表失败' });
      }
    } catch (error) {
      console.error('查询结算列表失败:', error);
      promptAction.showToast({ message: '查询结算列表失败' });
    }
  }

  async generateSettlement(): Promise<void> {
    if (!this.settlementPartnerId) {
      const currentUser = UserManager.getCurrentUser();
      this.settlementPartnerId = currentUser?.userId || '';
    }
    if (!this.settlementMonth) {
      const now = new Date();
      const month = String(now.getMonth() + 1).padStart(2, '0');
      this.settlementMonth = `${now.getFullYear()}-${month}`;
    }
    if (!this.settlementPartnerId || !this.settlementMonth) {
      promptAction.showToast({ message: '缺少合作方或账期信息，无法生成账单' });
      return;
    }
    try {
      const response = await ApiService.generatePartnerSettlement(this.settlementPartnerId, this.settlementMonth, this.settlementOverwrite);
      if (response.code === 200) {
        promptAction.showToast({ message: '账单生成成功' });
        await this.loadSettlementList();
      } else {
        promptAction.showToast({ message: response.msg || '账单生成失败' });
      }
    } catch (error) {
      console.error('账单生成失败:', error);
      promptAction.showToast({ message: '账单生成失败' });
    }
  }

  async confirmSettlement(): Promise<void> {
    if (!this.settlementId) {
      promptAction.showToast({ message: '请选择结算单后再确认' });
      return;
    }
    this.showSettlementConfirmDialog = true;
  }

  async doConfirmSettlement(): Promise<void> {
    if (!this.settlementId) {
      promptAction.showToast({ message: '请选择结算单后再确认' });
      return;
    }
    try {
      const response = await ApiService.confirmPartnerSettlement(this.settlementId);
      if (response.code === 200) {
        promptAction.showToast({ message: '账单确认成功' });
        await this.loadSettlementList();
        await this.loadSettlementDetail();
      } else {
        promptAction.showToast({ message: response.msg || '账单确认失败' });
      }
    } catch (error) {
      console.error('账单确认失败:', error);
      promptAction.showToast({ message: '账单确认失败' });
    }
  }

  async paySettlement(): Promise<void> {
    promptAction.showToast({ message: '当前角色仅支持账单查询与确认，不支持付款' });
  }

  async invoiceSettlement(): Promise<void> {
    promptAction.showToast({ message: '当前角色仅支持账单查询与确认，不支持开票' });
  }

  async loadSettlementDetail(): Promise<void> {
    if (!this.settlementId) {
      promptAction.showToast({ message: '请输入结算单ID' });
      return;
    }
    try {
      const detail = await ApiService.getPartnerSettlementDetail(this.settlementId);
      this.selectedSettlementDetail = detail;
      this.settlementDetailText = `结算单: ${detail.settlementId || ''} | 状态: ${detail.status || ''} | 月份: ${detail.month || ''} | 金额: ${detail.amount || 0}`;
    } catch (error) {
      console.error('查询结算详情失败:', error);
      promptAction.showToast({ message: '查询结算详情失败' });
    }
  }

  async openSettlementDetailDialog(item: PartnerSettlement): Promise<void> {
    this.settlementId = item.settlementId || '';
    this.settlementPartnerId = item.partnerId || this.settlementPartnerId;
    this.settlementMonth = item.month || this.settlementMonth;
    this.settlementInvoiceNo = item.invoiceNo || this.settlementInvoiceNo;
    await this.loadSettlementDetail();
    this.showSettlementDetailDialog = true;
  }

  // 提交对账确认
  async submitReconciliation(): Promise<void> {
    await this.confirmSettlement();
  }

  // 打开异常反馈弹窗
  openExceptionDialog(task: SortingTask): void {
    this.selectedTask = task;
    this.resetExceptionForm();
    this.showExceptionDialog = true;
  }

  // 打开对账确认弹窗
  async openReconciliationDialog(task: SortingTask): Promise<void> {
    this.selectedTask = task;
    this.resetReconciliationForm();

    // 默认带入当前任务负责人和月份
    this.settlementPartnerId = task.assignUserId || '';
    if (task.endTime && task.endTime.length >= 7) {
      this.settlementMonth = task.endTime.substring(0, 7);
    }

    await this.loadSettlementList();
    this.showReconciliationDialog = true;
  }

  // 审核任务
  async reviewTask(task: SortingTask): Promise<void> {
    this.selectedTask = task;
    this.reviewStatus = 'PASS';
    this.reviewComment = '';

    try {
      const response = await ApiService.getSortingFullData(task.taskId);
      const apiResponse = response as ApiResult<SortingFullData>;
      const fullData = apiResponse.data !== undefined ? apiResponse.data : response as SortingFullData;
      this.selectedTaskFullData = fullData;
      await this.loadReviewListByTask(task.taskId);
      this.showReviewDialog = true;
    } catch (error) {
      console.error('加载审核数据失败:', error);
      promptAction.showToast({ message: '加载审核数据失败' });
    }
  }

  // 提交审核结果（整任务：自动覆盖全部等级）
  async submitTaskReview(): Promise<void> {
    if (!this.selectedTask) {
      promptAction.showToast({ message: '任务信息不存在' });
      return;
    }

    if (!this.selectedTaskFullData || !this.selectedTaskFullData.gradeConfigs || this.selectedTaskFullData.gradeConfigs.length === 0) {
      promptAction.showToast({ message: '任务没有可审核等级配置' });
      return;
    }

    const currentUser = UserManager.getCurrentUser();
    if (!currentUser || !currentUser.userId) {
      promptAction.showToast({ message: '用户未登录' });
      return;
    }

    try {
      const now = new Date();
      const year = now.getFullYear();
      const month = String(now.getMonth() + 1).padStart(2, '0');
      const day = String(now.getDate()).padStart(2, '0');
      const hours = String(now.getHours()).padStart(2, '0');
      const minutes = String(now.getMinutes()).padStart(2, '0');
      const seconds = String(now.getSeconds()).padStart(2, '0');
      const formattedDate = `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;

      let successCount = 0;
      for (const grade of this.selectedTaskFullData.gradeConfigs) {
        const existed = this.reviewListCache.find(item => item.gradeId === grade.gradeId);
        let response: ApiResponse<object>;

        if (existed && existed.reviewId) {
          response = await ApiService.updateSortingReviewByValues(
            existed.reviewId,
            this.selectedTask.taskId,
            grade.gradeId,
            this.reviewStatus,
            this.reviewComment,
            currentUser.userId,
            formattedDate
          );
        } else {
          response = await ApiService.createSortingReviewByValues(
            this.selectedTask.taskId,
            grade.gradeId,
            this.reviewStatus,
            this.reviewComment,
            currentUser.userId,
            formattedDate
          );
        }

        const responseData: ApiResponse<object> = response as ApiResponse<object>;
        if (responseData.code === 200) {
          successCount++;
        }
      }

      await this.loadReviewListByTask(this.selectedTask.taskId);
      await this.viewTaskDetail(this.selectedTask);

      if (successCount === this.selectedTaskFullData.gradeConfigs.length) {
        if (this.selectedTask) {
          const currentUserId = currentUser.userId;
          await ApiService.approveSortingTask(this.selectedTask.taskId, currentUserId);
        }
        await this.loadSortingTasks();
        promptAction.showToast({ message: '整任务审核提交成功，任务状态已更新为已审批并刷新' });
        this.showReviewDialog = false;
      } else {
        await this.loadSortingTasks();
        promptAction.showToast({ message: `审核部分成功：${successCount}/${this.selectedTaskFullData.gradeConfigs.length}` });
      }
    } catch (error) {
      console.error('提交任务审核失败:', error);
      promptAction.showToast({ message: '提交任务审核失败' });
    }
  }

  // 完成任务
  async completeTask(task: SortingTask): Promise<void> {
    const currentUser = UserManager.getCurrentUser();
    if (!currentUser || !currentUser.userId) {
      promptAction.showToast({ message: '用户未登录' });
      return;
    }
    
    try {
      const response = await ApiService.completeSortingTask(task.taskId, currentUser.userId);
      if (response.code === 200) {
        promptAction.showToast({ message: '任务完成成功' });
        // 重新加载任务列表
        this.loadSortingTasks();
      } else {
        promptAction.showToast({ message: `任务完成失败: ${response.msg}` });
      }
    } catch (error) {
      console.error('完成任务失败:', error);
      promptAction.showToast({ message: '完成任务失败' });
    }
  }

  // 渲染
  build() {
    Stack({ alignContent: Alignment.Center }) {
      Column() {
        // 页面内容
        Tabs({ index: this.currentTabIndex }) {
          TabContent() {
            this.WorkbenchPage()
          }
          .tabBar({
            icon: '/common/icon_home.png',
            text: '工作台'
          })

          TabContent() {
            this.TaskPage()
          }
          .tabBar({
            icon: '/common/icon_task.png',
            text: '任务'
          })

          TabContent() {
            this.RoughPage()
          }
          .tabBar({
            icon: '/common/icon_rough.png',
            text: '粗分果'
          })

          TabContent() {
            this.SettlementPage()
          }
          .tabBar({
            icon: '/common/icon_profile.png',
            text: '对账'
          })

          TabContent() {
            this.ProfilePage()
          }
          .tabBar({
            icon: '/common/icon_profile.png',
            text: '我的'
          })
        }
        .width('100%')
        .layoutWeight(1)
        .barPosition(BarPosition.End)
        .barMode(BarMode.Fixed)
        .onChange((index: number) => {
          this.currentTabIndex = index;
          // 切换到粗分果页面时自动加载数据
          if (index === 2) {
            this.loadRoughList();
          }
          // 切换到对账页面时加载结算列表
          if (index === 3) {
            this.loadSettlementList();
          }
        })
      }
      .width('100%')
      .height('100%')
      .backgroundColor(COLORS.background)



      // 修改密码弹窗
      if (this.showChangePasswordDialog) {
        Stack() {
          // 遮罩
          Row()
            .width('100%')
            .height('100%')
            .backgroundColor('rgba(0,0,0,0.5)')
            .onClick(() => {
              this.showChangePasswordDialog = false;
              this.oldPassword = '';
              this.newPassword = '';
              this.confirmPassword = '';
            })

          // 弹窗
          this.ChangePasswordDialog()
        }
        .width('100%')
        .height('100%')
        .alignContent(Alignment.Center)
      }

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
              this.selectedTaskFullData = null;
              this.selectedRoughSummary = null;
            })

          // 弹窗
          this.TaskDetailDialog()
        }
        .width('100%')
        .height('100%')
        .alignContent(Alignment.Center)
      }

      // 分果结果上报弹窗
      if (this.showSortingResultDialog) {
        Stack() {
          // 遮罩
          Row()
            .width('100%')
            .height('100%')
            .backgroundColor('rgba(0,0,0,0.5)')
            .onClick(() => {
              this.showSortingResultDialog = false;
              this.resetSortingResultForm();
            })

          // 弹窗
          this.SortingResultDialog()
        }
        .width('100%')
        .height('100%')
        .alignContent(Alignment.Center)
      }

      // 质检复核弹窗
      if (this.showQualityReviewDialog) {
        Stack() {
          // 遮罩
          Row()
            .width('100%')
            .height('100%')
            .backgroundColor('rgba(0,0,0,0.5)')
            .onClick(() => {
              this.showQualityReviewDialog = false;
              this.resetQualityReviewForm();
            })

          // 弹窗
          this.QualityReviewDialog()
        }
        .width('100%')
        .height('100%')
        .alignContent(Alignment.Center)
      }

      // 粗分汇总弹窗
      if (this.showRoughSummaryDialog) {
        Stack() {
          // 遮罩
          Row()
            .width('100%')
            .height('100%')
            .backgroundColor('rgba(0,0,0,0.5)')
            .onClick(() => {
              this.showRoughSummaryDialog = false;
            })

          // 弹窗
          this.RoughSummaryDialog()
        }
        .width('100%')
        .height('100%')
        .alignContent(Alignment.Center)
      }

      // 粗分果记录列表弹窗
      if (this.showRoughListDialog) {
        Stack() {
          // 遮罩
          Row()
            .width('100%')
            .height('100%')
            .backgroundColor('rgba(0,0,0,0.5)')
            .onClick(() => {
              this.showRoughListDialog = false;
            })

          // 弹窗
          this.RoughListDialog()
        }
        .width('100%')
        .height('100%')
        .alignContent(Alignment.Center)
      }

      // 粗分果记录详情弹窗
      if (this.showRoughDetailDialog) {
        Stack() {
          // 遮罩
          Row()
            .width('100%')
            .height('100%')
            .backgroundColor('rgba(0,0,0,0.5)')
            .onClick(() => {
              this.showRoughDetailDialog = false;
            })

          // 弹窗
          this.RoughDetailDialog()
        }
        .width('100%')
        .height('100%')
        .alignContent(Alignment.Center)
      }

      // 结算详情弹窗
      if (this.showSettlementDetailDialog) {
        Stack() {
          Row()
            .width('100%')
            .height('100%')
            .backgroundColor('rgba(0,0,0,0.5)')
            .onClick(() => {
              this.showSettlementDetailDialog = false;
            })

          this.SettlementDetailDialog()
        }
        .width('100%')
        .height('100%')
        .alignContent(Alignment.Center)
      }

      // 审核弹窗
      if (this.showReviewDialog) {
        Stack() {
          // 遮罩
          Row()
            .width('100%')
            .height('100%')
            .backgroundColor('rgba(0,0,0,0.5)')
            .onClick(() => {
              this.showReviewDialog = false;
            })

          // 弹窗
          this.ReviewDialog()
        }
        .width('100%')
        .height('100%')
        .alignContent(Alignment.Center)
      }

      // 异常反馈弹窗
      if (this.showExceptionDialog) {
        Stack() {
          // 遮罩
          Row()
            .width('100%')
            .height('100%')
            .backgroundColor('rgba(0,0,0,0.5)')
            .onClick(() => {
              this.showExceptionDialog = false;
              this.resetExceptionForm();
            })

          // 弹窗
          this.ExceptionDialog()
        }
        .width('100%')
        .height('100%')
        .alignContent(Alignment.Center)
      }

      // 对账确认弹窗
      if (this.showReconciliationDialog) {
        Stack() {
          // 遮罩
          Row()
            .width('100%')
            .height('100%')
            .backgroundColor('rgba(0,0,0,0.5)')
            .onClick(() => {
              this.showReconciliationDialog = false;
              this.resetReconciliationForm();
            })

          // 弹窗
          this.ReconciliationDialog()
        }
        .width('100%')
        .height('100%')
        .alignContent(Alignment.Center)
      }
    }
    .width('100%')
    .height('100%')
  }
}