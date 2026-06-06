/**
 * 订单接收页面
 * 用于接收待分配的订单任务，支持查看订单详情并进行接收操作
 */
import router from '@ohos.router';
// import DatabaseManager, { Task, Role, TaskStatus } from '../database/DatabaseManager';
import promptAction from '@ohos.promptAction';

// 角色枚举
enum Role {
  SORTER = '分果员',
  PARTNER = '分果厂合作方'
}

enum TaskStatus {
  PENDING = '待分配',
  ASSIGNED = '已分配',
  IN_PROGRESS = '进行中',
  COMPLETED = '已完成',
  EXCEPTION = '异常'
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

@Entry
@Component
struct OrderReceive {
  @State tasks: Task[] = [];
  @State pendingTasks: Task[] = [];

  aboutToAppear(): void {
    this.loadPendingTasks();
  }

  async loadPendingTasks(): Promise<void> {
    // 暂时使用空数据
    this.tasks = [];
    this.pendingTasks = [];
  }

  getStatusColor(status: string): string {
    switch (status) {
      case '已完成': return '#4CAF50';
      case '进行中': return '#1976D2';
      case '已分配': return '#FF9800';
      case '异常': return '#F44336';
      default: return '#666666';
    }
  }

  async receiveTask(task: Task): Promise<void> {
    // 暂时禁用数据库操作
    promptAction.showToast({ message: '订单接收成功' });
  }

  build() {
    Column() {
      // 顶部标题栏
      Row() {
        Text('订单接收')
          .fontSize(20)
          .fontWeight(FontWeight.Bold)
          .fontColor('#333')
      }
      .width('100%')
      .padding(16)
      .backgroundColor('#FFFFFF')
      .justifyContent(FlexAlign.Center)

      // 订单列表
      if (this.pendingTasks.length === 0) {
        Column() {
          Text('暂无待接收订单')
            .fontSize(16)
            .fontColor('#999')
            .margin({ top: 100 })
        }
        .width('100%')
        .height('100%')
        .justifyContent(FlexAlign.Center)
      } else {
        List() {
          ForEach(
            this.pendingTasks,
            (task: Task) => {
              ListItem() {
                Column() {
                  // 订单头部
                  Row() {
                    Text(task.productName)
                      .fontSize(16)
                      .fontWeight(FontWeight.Bold)
                      .fontColor('#333')
                    Blank()
                    Text(task.status)
                      .fontSize(12)
                      .fontColor(this.getStatusColor(task.status))
                      .fontWeight(FontWeight.Medium)
                      .padding({ left: 12, right: 12, top: 4, bottom: 4 })
                      .backgroundColor('#FFF3E0')
                      .borderRadius(12)
                  }
                  .width('100%')
                  .margin({ bottom: 12 })

                  // 订单信息
                  Column({ space: 8 }) {
                    Row() {
                      Text('任务类型: ')
                        .fontSize(14)
                        .fontColor('#666')
                      Text(task.taskType)
                        .fontSize(14)
                        .fontColor('#333')
                    }
                    .width('100%')

                    Row() {
                      Text('总重量: ')
                        .fontSize(14)
                        .fontColor('#666')
                      Text(`${task.totalWeight}kg`)
                        .fontSize(14)
                        .fontColor('#333')
                    }
                    .width('100%')

                    Row() {
                      Text('截止时间: ')
                        .fontSize(14)
                        .fontColor('#666')
                      Text(task.deadline)
                        .fontSize(14)
                        .fontColor('#333')
                    }
                    .width('100%')
                  }
                  .width('100%')
                  .margin({ bottom: 12 })

                  // 接收按钮
                  Button('接收订单')
                    .width('100%')
                    .height(40)
                    .backgroundColor('#1976D2')
                    .fontColor('#FFFFFF')
                    .fontSize(16)
                    .borderRadius(8)
                    .onClick(() => this.receiveTask(task))
                }
                .width('100%')
                .padding(16)
                .backgroundColor('#FFFFFF')
                .borderRadius(12)
                .margin({ bottom: 12 })
              }
            }
          )
        }
        .width('100%')
        .layoutWeight(1)
        .padding({ left: 16, right: 16, top: 12 })
        .backgroundColor('#F5F5F5')
      }
    }
    .width('100%')
    .height('100%')
    .backgroundColor('#F5F5F5')
  }
}
