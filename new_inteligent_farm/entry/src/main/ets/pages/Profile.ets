/**
 * 个人中心页面
 * 展示用户个人信息、工作统计数据、工资信息等，提供设置和退出登录功能
 */
import router from '@ohos.router';
import promptAction from '@ohos.promptAction';
import UserManager from '../utils/UserManager';
import { ApiService, SalaryPayrollData } from '../utils/ApiService';

// 角色枚举
enum Role {
  SORTER = '分果员',
  PARTNER = '分果厂合作方'
}

interface Task {
  id: string;
  productName: string;
  productCategory: string;
  taskType: string;
  status: string;
  totalWeight: number;
  sortedWeight: number;
  lossRate: string;
  assignee: string;
  deadline: string;
  type: Role;
  createTime: string;
  updateTime: string;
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
  cardShadow: string;
  buttonShadow: string;
  gradientStart: string;
  gradientEnd: string;
}

// 颜色常量
const COLORS: ColorsInterface = {
  primary: '#2196F3',
  primaryLight: '#64B5F6',
  primaryDark: '#1976D2',
  secondary: '#FF9800',
  secondaryLight: '#FFB74D',
  secondaryDark: '#F57C00',
  accent: '#4CAF50',
  accentLight: '#81C784',
  accentDark: '#388E3C',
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
  divider: '#F0F0F0',
  gradientStart: '#2196F3',
  gradientEnd: '#1976D2',
  cardShadow: 'rgba(0,0,0,0.1)',
  buttonShadow: 'rgba(33,150,243,0.3)'
};

@Entry
@Component
struct Profile {
  @State userName: string = '分果员001';
  @State userRole: string = '分果员';
  @State completedTasks: number = 0;
  @State inProgressTasks: number = 0;
  @State totalWeight: number = 0;
  @State showSettingsPage: boolean = false;
  @State currentMonthSalary: number = 0;
  @State totalSalary: number = 0;
  @State loading: boolean = true;

  aboutToAppear(): void {
    console.info('========== Profile aboutToAppear 开始 ==========');
    this.loadUserStats();
    console.info('========== Profile aboutToAppear 结束 ==========');
  }

  async loadUserStats(): Promise<void> {
    try {
      // 从API获取分果结果列表
      const response = await ApiService.getSortingResultList(1, 100);
      if (response.code === 200 && response.rows) {
        // 计算用户的已分拣重量
        let sortedWeight = 0;
        
        for (const result of response.rows) {
          // 只计算当前用户的分果重量
          if (result.recordUserId === UserManager.getCurrentUser()?.userId) {
            const weight = result.weight || 0;
            sortedWeight += weight;
          }
        }
        
        this.totalWeight = sortedWeight;
        console.info('当前用户的已分拣总重量:', sortedWeight);
      }
      
      // 从API获取分果任务列表
      const taskResponse = await ApiService.getSortingTaskList(1, 100);
      if (taskResponse.code === 200 && taskResponse.rows) {
        const userId = UserManager.getCurrentUser()?.userId;
        let completed = 0;
        let inProgress = 0;
        
        for (const task of taskResponse.rows) {
          if (task.assignUserId === userId) {
            if (task.taskStatus === 'completed' || task.taskStatus === '2') {
              completed++;
            } else if (task.taskStatus === 'in_progress' || task.taskStatus === '1') {
              inProgress++;
            }
          }
        }
        
        this.completedTasks = completed;
        this.inProgressTasks = inProgress;
        console.info('当前用户的已完成任务数:', completed);
        console.info('当前用户的进行中任务数:', inProgress);
      }
      
      // 加载工资数据
      console.info('开始调用loadSalaryData...');
      await this.loadSalaryData();
      console.info('loadSalaryData调用完成');
    } catch (error) {
      console.error('========== loadUserStats 异常捕获 ==========');
      console.error('加载用户统计数据失败:', error);
      if (error instanceof Error) {
        console.error('错误消息:', error.message);
        console.error('错误堆栈:', error.stack);
      } else {
        console.error('错误类型:', typeof error);
        console.error('错误详情:', JSON.stringify(error));
      }
      // 出错时使用默认值
      this.completedTasks = 0;
      this.inProgressTasks = 0;
      this.totalWeight = 0;
    } finally {
      // 加载完成，更新状态
      this.loading = false;
      console.info('========== loadUserStats finally 块执行 ==========');
      console.info('Profile页面数据加载完成');
    }
  }
  
  // 加载工资数据
  async loadSalaryData(): Promise<void> {
    console.info('========== loadSalaryData 开始 ==========');
    try {
      console.info('1. 开始加载工资数据...');
      
      const currentUser = UserManager.getCurrentUser();
      console.info('2. 当前用户:', JSON.stringify(currentUser));
      
      const token = UserManager.getAuthToken();
      console.info('3. 当前token:', token ? '存在，长度:' + token.length : '不存在');
      
      if (!token || !currentUser?.userId) {
        console.warn('4. 未登录或用户信息不完整，跳过工资数据加载');
        return;
      }
      
      console.info('5. 用户已登录，开始调用API...');
      
      // 获取所有月份的工资数据（使用getMySalaryList，传入明确的userId）
      console.info('6. 调用API获取工资数据，userId:', currentUser.userId);
      const salaryResponse = await ApiService.getMySalaryList(currentUser.userId);
      console.info('工资API响应:', JSON.stringify(salaryResponse));
      
      if (salaryResponse.code === 200) {
        // 直接使用 response.data（与 SalaryDetail 页面保持一致）
        const salaryList: SalaryPayrollData[] = salaryResponse.data || [];
        console.info('工资数据加载成功, 数量:', salaryList.length);
        console.info('工资数据详情:', JSON.stringify(salaryList));
        
        // 计算累计工资
        this.totalSalary = salaryList.reduce((sum: number, salary: SalaryPayrollData): number => {
          return sum + (salary.actualSalary || salary.totalSalary || 0);
        }, 0);
        console.info('累计工资:', this.totalSalary);
        
        // 获取本月工资
        const now = new Date();
        const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
        console.info('当前月份:', currentMonth);
        
        const currentMonthData = salaryList.find((item: SalaryPayrollData): boolean => item.salaryMonth === currentMonth);
        if (currentMonthData) {
          this.currentMonthSalary = currentMonthData.actualSalary || currentMonthData.totalSalary || 0;
        } else {
          this.currentMonthSalary = 0;
        }
        console.info('本月工资:', this.currentMonthSalary);
      } else {
        console.warn('获取工资数据失败，code:', salaryResponse.code, 'msg:', salaryResponse.msg);
      }
    } catch (error) {
      console.error('8. 加载工资数据失败:', error);
      if (error instanceof Error) {
        console.error('错误详情:', error.message, error.stack);
      }
    } finally {
      console.info('9. loadSalaryData 结束 ==========');
    }
  }
  
  // 打开工资详情页面
  openSalaryDetail(): void {
    router.pushUrl({
      url: 'pages/SalaryDetail'
    });
  }

  // 跳转到考勤记录页面
  navigateToAttendanceRecord(): void {
    router.pushUrl({
      url: 'pages/AttendanceRecord'
    });
  }

  logout(): void {
    router.replaceUrl({
      url: 'pages/Login'
    });
  }
  
  openSettingsPage(): void {
    this.showSettingsPage = true;
  }
  
  closeSettingsPage(): void {
    this.showSettingsPage = false;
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

  // 功能列表项
  @Builder
  FunctionItem(name: string, icon: string, onClick?: () => void) {
    Row() {
      Text(icon)
        .fontSize(24)
        .margin({ right: 16 })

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

  // 设置页面
  @Builder
  SettingsPage() {
    Column() {
      // 顶部标题栏
      Row() {
        Button() {
          Text('←')
            .fontSize(24)
            .fontColor(COLORS.textPrimary)
        }
        .backgroundColor('transparent')
        .onClick(() => this.closeSettingsPage())

        Text('设置')
          .fontSize(20)
          .fontWeight(FontWeight.Bold)
          .fontColor(COLORS.textPrimary)
          .layoutWeight(1)
          .textAlign(TextAlign.Center)

        Blank()
          .width(40)
      }
      .width('100%')
      .height(56)
      .padding({ left: 16, right: 16 })
      .backgroundColor(COLORS.surface)
      .shadow({ radius: 4, color: COLORS.cardShadow, offsetX: 0, offsetY: 2 })

      Scroll() {
        Column({ space: 16 }) {
          // 账号设置
          Column() {
            Text('账号设置')
              .fontSize(18)
              .fontWeight(FontWeight.Bold)
              .fontColor(COLORS.textPrimary)
              .width('100%')
              .margin({ bottom: 16 })

            Column({ space: 0 }) {
              // 修改密码
              Row() {
                Text('🔐')
                  .fontSize(24)
                  .margin({ right: 16 })

                Text('修改密码')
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
                this.closeSettingsPage();
                promptAction.showToast({ message: '修改密码功能开发中' });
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
          .borderRadius(16)
          .shadow({ radius: 10, color: COLORS.cardShadow, offsetX: 0, offsetY: 6 })

          // 退出登录按钮
          Button('退出登录')
            .width('100%')
            .height(52)
            .backgroundColor(COLORS.error)
            .fontColor('#FFFFFF')
            .fontSize(16)
            .fontWeight(FontWeight.Medium)
            .borderRadius(26)
            .margin({ top: 24 })
            .shadow({
              radius: 10,
              color: 'rgba(244, 67, 54, 0.3)',
              offsetX: 0,
              offsetY: 6
            })
            .onClick(() => this.logout())

          Blank()
        }
        .width('100%')
        .padding(16)
      }
      .width('100%')
      .layoutWeight(1)
      .backgroundColor('#F5F7FA')
    }
    .width('100%')
    .height('100%')
  }

  build() {
    Stack() {
      // 加载状态显示
      if (this.loading) {
        Column() {
          Text('加载中...')
            .fontSize(16)
            .fontColor(COLORS.textSecondary)
        }
        .width('100%')
        .height('100%')
        .justifyContent(FlexAlign.Center)
        .backgroundColor(COLORS.background)
      } else {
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

          // 统计信息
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

              // 累计分果卡片
              Column({ space: 8 }) {
                Row() {
                  Circle()
                    .width(10)
                    .height(10)
                    .fill(COLORS.success)
                    .margin({ right: 6 })
                  Text('累计分果')
                    .fontSize(12)
                    .fontColor(COLORS.textSecondary)
                }

                // 使用自适应字体大小，避免换行
                Text(this.formatWeight(this.totalWeight))
                  .fontSize(this.totalWeight > 999 ? 24 : 32)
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
              // 本月工资卡片
              Column({ space: 8 }) {
                Text('本月工资')
                  .fontSize(12)
                  .fontColor(COLORS.textSecondary)
                Text(`¥${this.currentMonthSalary.toFixed(2)}`)
                  .fontSize(24)
                  .fontWeight(FontWeight.Bold)
                  .fontColor(COLORS.secondary)
              }
              .layoutWeight(1)
              .padding(20)
              .backgroundColor('#FFF8E1')
              .borderRadius(16)
              .alignItems(HorizontalAlign.Center)
              .shadow({ radius: 6, color: 'rgba(255,152,0,0.1)', offsetX: 0, offsetY: 4 })

              // 累计工资卡片
              Column({ space: 8 }) {
                Text('累计工资')
                  .fontSize(12)
                  .fontColor(COLORS.textSecondary)
                Text(`¥${this.totalSalary.toFixed(2)}`)
                  .fontSize(24)
                  .fontWeight(FontWeight.Bold)
                  .fontColor(COLORS.info)
              }
              .layoutWeight(1)
              .padding(20)
              .backgroundColor('#E3F2FD')
              .borderRadius(16)
              .alignItems(HorizontalAlign.Center)
              .shadow({ radius: 6, color: 'rgba(33,150,243,0.1)', offsetX: 0, offsetY: 4 })
            }
            .width('100%')

            // 查看详细工资按钮
            Button('查看详细工资')
              .width('100%')
              .height(48)
              .backgroundColor(COLORS.primary)
              .fontColor('#FFFFFF')
              .fontSize(16)
              .fontWeight(FontWeight.Medium)
              .borderRadius(24)
              .margin({ top: 16 })
              .onClick(() => this.openSalaryDetail())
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
              this.FunctionItem('考勤记录', '📝', () => this.navigateToAttendanceRecord())
              this.FunctionItem('设置', '⚙️', () => this.openSettingsPage())
              this.FunctionItem('帮助', '❓', () => {
                promptAction.showToast({ message: '帮助功能开发中' });
              })
              this.FunctionItem('关于', 'ℹ️', () => {
                promptAction.showToast({ message: '关于功能开发中' });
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

          Blank()
            .width('100%')
          }
          .width('100%')
        }
        .width('100%')
        .height('100%')
        .backgroundColor(COLORS.background)
      }

      // 设置页面
      if (this.showSettingsPage) {
        this.SettingsPage()
      }
    }
    .width('100%')
    .height('100%')
  }
}
