/**
 * 工资详情页面
 * 展示用户的工资明细列表，支持查看各月份的工资详情
 */
import router from '@ohos.router';
import promptAction from '@ohos.promptAction';
import { ApiService, SalaryPayrollData, WorkStats, SalaryComponent } from '../utils/ApiService';
import UserManager from '../utils/UserManager';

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
  divider: string;        // 分割线颜色
}

// 颜色配置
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
  divider: '#E0E0E0'
};

@Entry
@Component
struct SalaryDetailPage {
  @State salaryList: SalaryPayrollData[] = [];
  @State loading: boolean = false;
  @State totalSalary: number = 0;

  aboutToAppear(): void {
    // 获取传递的参数
    const params = router.getParams() as Record<string, string>;
    if (params) {
      if (params['salaryList']) {
        try {
          this.salaryList = JSON.parse(params['salaryList']) as SalaryPayrollData[];
        } catch (e) {
          console.error('解析工资列表失败:', e);
        }
      }
    }

    // 如果没有数据，从服务器加载
    if (this.salaryList.length === 0) {
      this.loadSalaryData();
    }
  }

  // 加载工资数据
  async loadSalaryData(): Promise<void> {
    try {
      this.loading = true;
      // 检查登录状态
      const currentUser = UserManager.getCurrentUser();
      const token = UserManager.getAuthToken();
      console.info('当前用户:', currentUser);
      console.info('当前token:', token ? '存在' : '不存在');
      
      if (!token) {
        console.error('未登录，无法获取工资数据');
        promptAction.showToast({ message: '请先登录' });
        this.loading = false;
        return;
      }
      
      // 检查userId是否存在
      if (!currentUser || !currentUser.userId) {
        console.error('用户ID不存在');
        promptAction.showToast({ message: '用户信息不完整' });
        this.loading = false;
        return;
      }
      
      // 获取所有月份的工资数据
      console.info('加载所有月份工资数据...');
      const response = await ApiService.getMySalaryList(currentUser.userId);
      if (response.code === 200) {
        this.salaryList = response.data || [];
        console.info('工资数据加载成功, 数量:', this.salaryList.length);
        console.info('工资数据详情:', JSON.stringify(this.salaryList));
        
        // 计算累计工资
        this.totalSalary = this.salaryList.reduce((sum, salary) => {
          return sum + (salary.actualSalary || 0);
        }, 0);
        console.info('累计工资:', this.totalSalary);
      } else {
        console.error('获取工资数据失败:', response.msg || '未知错误');
        promptAction.showToast({ message: response.msg || '获取工资数据失败' });
      }
    } catch (error) {
      console.error('加载工资数据失败:', error);
      promptAction.showToast({ message: '加载工资数据失败' });
    } finally {
      this.loading = false;
    }
  }

  // 返回上一页
  goBack(): void {
    router.back();
  }

  build() {
    Stack() {
      Column() {
        // 标题栏
        Row() {
          Image('/common/icon_back.png')
            .width(24)
            .height(24)
            .fillColor(COLORS.textPrimary)
            .onClick(() => this.goBack())

          Text('工资详情')
            .fontSize(18)
            .fontWeight(FontWeight.Bold)
            .fontColor(COLORS.textPrimary)
            .layoutWeight(1)
            .textAlign(TextAlign.Center)

          Blank()
            .width(24)
        }
        .width('100%')
        .height(56)
        .padding({ left: 16, right: 16 })
        .backgroundColor(COLORS.surface)

        // 累计工资显示
        Column() {
          Row() {
            Text('累计工资')
              .fontSize(14)
              .fontColor(COLORS.textSecondary)
              .layoutWeight(1)
              .textAlign(TextAlign.Center)
            Text(`¥${this.totalSalary.toFixed(2)}`)
              .fontSize(24)
              .fontWeight(FontWeight.Bold)
              .fontColor(COLORS.secondary)
              .layoutWeight(2)
              .textAlign(TextAlign.Center)
          }
          .width('100%')
          .padding({ top: 20, bottom: 20 })
        }
        .width('100%')
        .backgroundColor(COLORS.surface)
        .margin({ top: 8 })
        .borderRadius(12)
        .margin({ left: 16, right: 16 })

        // 工资列表
        Scroll() {
          Column({ space: 16 }) {
            if (this.loading) {
              Column() {
                Text('加载中...')
                  .fontSize(16)
                  .fontColor(COLORS.textSecondary)
              }
              .width('100%')
              .padding(48)
            } else if (this.salaryList.length === 0) {
              Column({ space: 12 }) {
                Text('💰')
                  .fontSize(48)
                Text('暂无工资数据')
                  .fontSize(16)
                  .fontColor(COLORS.textSecondary)
                  .width('100%')
                  .textAlign(TextAlign.Center)
                  .padding({ top: 40, bottom: 40 })
              }
              .width('100%')
              .padding(48)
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
                .margin({ left: 16, right: 16, bottom: 8 })
                .backgroundColor('#F5F7FA')
                .borderRadius(12)
              })
            }
          }
          .width('100%')
          .padding({ bottom: 80 })
        }
        .width('100%')
        .layoutWeight(1)
        .backgroundColor(COLORS.background)
      }
      .width('100%')
      .height('100%')
      .backgroundColor(COLORS.background)
    }
    .width('100%')
    .height('100%')
  }


}
