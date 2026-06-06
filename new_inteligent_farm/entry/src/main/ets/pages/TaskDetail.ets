/**
 * 任务详情页面
 * 展示任务的详细信息，包括任务状态、质量等级统计、异常记录等
 */
import router from '@ohos.router';
// import DatabaseManager, { Task, TaskDetail as DbTaskDetail, TaskStatus, ExceptionRecord, QualityInputData } from '../database/DatabaseManager';
import promptAction from '@ohos.promptAction';

// 任务状态枚举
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
  createTime: string;
  updateTime: string;
}

interface DbTaskDetail {
  id: string;
  taskId: string;
  startTime: string;
  endTime: string;
  totalCount: number;
  completedCount: number;
  qualityLevels: string;
  exceptionInfo: string;
  reviewStatus: string;
  capacityReport: number;
}

interface ExceptionRecord {
  id: string;
  taskId: string;
  type: string;
  description: string;
  images: string;
  createTime: string;
}

interface QualityInputData {
  quality_levels: string;
  completed_count: number;
}


// 质量等级
interface QualityLevel {
  level: string;
  count: number;
}

// 任务详情信息
interface TaskDetailInfo {
  id: string;
  productName: string;
  productType: string;
  taskType: string;
  status: string;
  totalWeight: number;
  sortedWeight: number;
  lossRate: string;
  assignee: string;
  deadline: string;
  createTime: string;
  updateTime: string;
  startTime: string;
  endTime: string;
  totalCount: number;
  completedCount: number;
  qualityLevels: QualityLevel[];
  exceptionInfo: string;
  reviewStatus: string;
  capacityReport: number;
}

@Entry
@Component
struct TaskDetail {
  @State task: TaskDetailInfo = {
    id: '',
    productName: '',
    productType: '',
    taskType: '',
    status: '',
    totalWeight: 0,
    sortedWeight: 0,
    lossRate: '',
    assignee: '',
    deadline: '',
    createTime: '',
    updateTime: '',
    startTime: '',
    endTime: '',
    totalCount: 0,
    completedCount: 0,
    qualityLevels: [],
    exceptionInfo: '',
    reviewStatus: '',
    capacityReport: 0
  };

  private taskId: string = '';

  // 对话框状态
  @State showReceiveDialog: boolean = false;
  @State showQualityInputDialog: boolean = false;
  @State showDefectDialog: boolean = false;
  @State showExceptionDialog: boolean = false;
  @State showReviewDialog: boolean = false;

  // 录入数据
  @State level1Count: number = 0;
  @State level2Count: number = 0;
  @State level3Count: number = 0;
  @State defectCount: number = 0;
  @State exceptionReason: string = '';
  @State reviewResult: boolean = true;
  @State reviewComment: string = '';

  async aboutToAppear() {
    const params = router.getParams();
    if (params) {
      const taskId = Reflect.get(params, 'taskId') as string;
      if (taskId) {
        this.taskId = taskId;
        await this.loadTaskData(taskId);
      }
    }
  }

  // 每次页面显示时重新加载数据
  async onPageShow() {
    if (this.taskId) {
      await this.loadTaskData(this.taskId);
    }
  }

  async loadTaskData(taskId: string) {
    // 暂时使用默认数据
    this.task = {
      id: taskId,
      productName: '其他产品',
      productType: '水果',
      taskType: '分果',
      status: '进行中',
      totalWeight: 0,
      sortedWeight: 0,
      lossRate: '0%',
      assignee: '未知',
      deadline: '-',
      createTime: '-',
      updateTime: '-',
      startTime: '-',
      endTime: '-',
      totalCount: 0,
      completedCount: 0,
      qualityLevels: [],
      exceptionInfo: '',
      reviewStatus: '',
      capacityReport: 0
    };
  }

  // 获取状态颜色
  getStatusColor(status: string): string {
    switch (status) {
      case '已完成':
        return '#4CAF50';
      case '进行中':
        return '#1976D2';
      case '已分配':
        return '#FF9800';
      case '异常':
        return '#F44336';
      default:
        return '#666666';
    }
  }

  // 获取进度百分比
  getProgressPercent(): number {
    if (this.task.totalWeight === 0) return 0;
    return Math.round((this.task.sortedWeight / this.task.totalWeight) * 100);
  }

  // 获取显示状态
  getDisplayStatus(): string {
    if (this.task.status === '异常') {
      return '异常';
    }
    const progress = this.getProgressPercent();
    return progress >= 100 ? '已完成' : '进行中';
  }

  // 接收任务
  async receiveTask(): Promise<void> {
    // 暂时禁用数据库操作
    promptAction.showToast({ message: '任务接收成功' });
    this.showReceiveDialog = false;
  }

  // 等级录入
  showQualityInput(): void {
    this.showQualityInputDialog = true;
  }

  async confirmQualityInput(): Promise<void> {
    // 暂时禁用数据库操作
    promptAction.showToast({ message: '等级录入成功' });
    this.showQualityInputDialog = false;
  }

  // 次果统计
  showDefectInput(): void {
    this.showDefectDialog = true;
  }

  async confirmDefectInput(): Promise<void> {
    // 暂时禁用数据库操作
    promptAction.showToast({ message: '次果统计成功' });
    this.showDefectDialog = false;
  }

  // 异常上报
  showExceptionReport(): void {
    this.exceptionReason = '';
    this.showExceptionDialog = true;
  }

  async confirmExceptionReport(): Promise<void> {
    if (this.exceptionReason) {
      // 暂时禁用数据库操作
      promptAction.showToast({ message: '异常上报成功' });
      this.showExceptionDialog = false;
    }
  }

  // 质检复核
  showQualityReview(): void {
    this.reviewResult = true;
    this.reviewComment = '';
    this.showReviewDialog = true;
  }

  async confirmQualityReview(): Promise<void> {
    // 暂时禁用数据库操作
    promptAction.showToast({ message: '质检复核成功' });
    this.showReviewDialog = false;
  }

  // 操作按钮
  @Builder
  ActionButtons() {
    Column({ space: 12 }) {
      Text('操作')
        .fontSize(16)
        .fontWeight(FontWeight.Bold)
        .fontColor('#333')
        .width('100%')
        .margin({ bottom: 8 })

      if (this.task.status === '已分配') {
        Button('接收任务')
          .width('100%')
          .height(45)
          .fontSize(16)
          .fontColor('#FFFFFF')
          .backgroundColor('#1976D2')
          .borderRadius(8)
          .onClick(() => this.showReceiveDialog = true)
      } else if (this.getProgressPercent() >= 100) {
        // 已完成状态，不显示操作按钮
      } else {
        // 进行中状态
        Column({ space: 8 }) {
          Row({ space: 8 }) {
            Button('等级录入')
              .width('48%')
              .height(40)
              .fontSize(14)
              .fontColor('#FFFFFF')
              .backgroundColor('#4CAF50')
              .borderRadius(8)
              .onClick(() => this.showQualityInput())

            Button('次果统计')
              .width('48%')
              .height(40)
              .fontSize(14)
              .fontColor('#FFFFFF')
              .backgroundColor('#FF9800')
              .borderRadius(8)
              .onClick(() => this.showDefectInput())
          }
          .width('100%')

          Row({ space: 8 }) {
            Button('异常上报')
              .width('48%')
              .height(40)
              .fontSize(14)
              .fontColor('#FFFFFF')
              .backgroundColor('#F44336')
              .borderRadius(8)
              .onClick(() => this.showExceptionReport())

            Button('质检复核')
              .width('48%')
              .height(40)
              .fontSize(14)
              .fontColor('#FFFFFF')
              .backgroundColor('#9C27B0')
              .borderRadius(8)
              .onClick(() => this.showQualityReview())
          }
          .width('100%')
        }
      }
    }
    .width('100%')
    .margin({ top: 16 })
    .padding({ top: 16 })
    .border({
      width: { top: 1 },
      color: { top: '#F0F0F0' }
    })
  }

  // 接收任务对话框
  @Builder
  ReceiveDialog() {
    Column() {
      Column() {
        Text('确认接收任务？')
          .fontSize(18)
          .fontWeight(FontWeight.Bold)
          .margin({ bottom: 20 })

        Row({ space: 16 }) {
          Button('取消')
            .width(100)
            .onClick(() => this.showReceiveDialog = false)

          Button('确认')
            .width(100)
            .backgroundColor('#4CAF50')
            .onClick(() => this.receiveTask())
        }
      }
      .padding(20)
      .backgroundColor('#FFFFFF')
      .borderRadius(12)
    }
    .width('100%')
    .height('100%')
    .backgroundColor('rgba(0,0,0,0.5)')
    .justifyContent(FlexAlign.Center)
    .padding(20)
  }

  // 等级录入对话框
  @Builder
  QualityInputDialog() {
    Column() {
      Column() {
        Text('等级录入')
          .fontSize(18)
          .fontWeight(FontWeight.Bold)
          .margin({ bottom: 20 })

        Column({ space: 12 }) {
          Row() {
            Text('一级: ')
              .width(60)
            TextInput({
              placeholder: '请输入数量',
              text: this.level1Count.toString()
            })
              .type(InputType.Number)
              .width(150)
              .onChange((value: string) => {
                this.level1Count = parseInt(value) || 0;
              })
          }

          Row() {
            Text('二级: ')
              .width(60)
            TextInput({
              placeholder: '请输入数量',
              text: this.level2Count.toString()
            })
              .type(InputType.Number)
              .width(150)
              .onChange((value: string) => {
                this.level2Count = parseInt(value) || 0;
              })
          }

          Row() {
            Text('三级: ')
              .width(60)
            TextInput({
              placeholder: '请输入数量',
              text: this.level3Count.toString()
            })
              .type(InputType.Number)
              .width(150)
              .onChange((value: string) => {
                this.level3Count = parseInt(value) || 0;
              })
          }
        }
        .margin({ bottom: 20 })

        Row({ space: 16 }) {
          Button('取消')
            .width(100)
            .onClick(() => this.showQualityInputDialog = false)

          Button('确定')
            .width(100)
            .backgroundColor('#4CAF50')
            .onClick(() => this.confirmQualityInput())
        }
      }
      .padding(20)
      .backgroundColor('#FFFFFF')
      .borderRadius(12)
    }
    .width('100%')
    .height('100%')
    .backgroundColor('rgba(0,0,0,0.5)')
    .justifyContent(FlexAlign.Center)
    .padding(20)
  }

  // 次果统计对话框
  @Builder
  DefectDialog() {
    Column() {
      Column() {
        Text('次果统计')
          .fontSize(18)
          .fontWeight(FontWeight.Bold)
          .margin({ bottom: 20 })

        Row() {
          Text('次果数量: ')
            .width(80)
          TextInput({
            placeholder: '请输入数量',
            text: this.defectCount.toString()
          })
            .type(InputType.Number)
            .width(150)
            .onChange((value: string) => {
              this.defectCount = parseInt(value) || 0;
            })
        }
        .margin({ bottom: 20 })

        Row({ space: 16 }) {
          Button('取消')
            .width(100)
            .onClick(() => this.showDefectDialog = false)

          Button('确定')
            .width(100)
            .backgroundColor('#4CAF50')
            .onClick(() => this.confirmDefectInput())
        }
      }
      .padding(20)
      .backgroundColor('#FFFFFF')
      .borderRadius(12)
    }
    .width('100%')
    .height('100%')
    .backgroundColor('rgba(0,0,0,0.5)')
    .justifyContent(FlexAlign.Center)
    .padding(20)
  }

  // 异常原因选项
  private exceptionReasons: string[] = [
    '果实机械损伤',
    '果实色泽异常',
    '果实有异味',
    '其他原因'
  ];

  // 异常上报对话框
  @Builder
  ExceptionDialog() {
    Column() {
      Column() {
        Text('异常上报')
          .fontSize(18)
          .fontWeight(FontWeight.Bold)
          .margin({ bottom: 20 })

        Text('请选择异常原因:')
          .fontSize(14)
          .fontColor('#666')
          .width('100%')
          .margin({ bottom: 12 })

        // 异常原因选项列表
        Column({ space: 8 }) {
          ForEach(
            this.exceptionReasons,
            (reason: string) => {
              Row() {
                Text(reason)
                  .fontSize(14)
                  .fontColor(this.exceptionReason === reason ? '#1976D2' : '#333')
                  .layoutWeight(1)

                if (this.exceptionReason === reason) {
                  Circle()
                    .width(16)
                    .height(16)
                    .fill('#1976D2')
                } else {
                  Circle()
                    .width(16)
                    .height(16)
                    .fill('#E0E0E0')
                }
              }
              .width('100%')
              .padding(12)
              .backgroundColor(this.exceptionReason === reason ? '#E3F2FD' : '#F5F5F5')
              .borderRadius(8)
              .onClick(() => {
                this.exceptionReason = reason;
              })
            }
          )
        }
        .width('100%')
        .margin({ bottom: 16 })

        // 其他原因时显示文本输入框
        if (this.exceptionReason === '其他原因') {
          Text('请详细描述异常原因:')
            .fontSize(14)
            .fontColor('#666')
            .width('100%')
            .margin({ bottom: 8 })

          TextArea({ placeholder: '请输入详细异常原因' })
            .width('100%')
            .height(80)
            .border({ width: 1, color: '#E0E0E0' })
            .borderRadius(4)
            .padding({ left: 10, top: 10 })
            .onChange((value: string) => {
              this.exceptionReason = `其他原因: ${value}`;
            })
            .margin({ bottom: 16 })
        }

        Row({ space: 16 }) {
          Button('取消')
            .width(100)
            .onClick(() => {
              this.showExceptionDialog = false;
              this.exceptionReason = '';
            })

          Button('上报')
            .width(100)
            .backgroundColor('#F44336')
            .enabled(this.exceptionReason !== '')
            .onClick(() => this.confirmExceptionReport())
        }
      }
      .padding(20)
      .backgroundColor('#FFFFFF')
      .borderRadius(12)
      .width('90%')
    }
    .width('100%')
    .height('100%')
    .backgroundColor('rgba(0,0,0,0.5)')
    .justifyContent(FlexAlign.Center)
    .padding(20)
  }

  // 质检复核对话框
  @Builder
  ReviewDialog() {
    Column() {
      Column() {
        Text('质检复核')
          .fontSize(18)
          .fontWeight(FontWeight.Bold)
          .margin({ bottom: 20 })

        Row({ space: 16 }) {
          Button('合格')
            .width(100)
            .fontColor(this.reviewResult ? '#FFFFFF' : '#333')
            .backgroundColor(this.reviewResult ? '#4CAF50' : '#F5F5F5')
            .onClick(() => this.reviewResult = true)

          Button('不合格')
            .width(100)
            .fontColor(!this.reviewResult ? '#FFFFFF' : '#333')
            .backgroundColor(!this.reviewResult ? '#F44336' : '#F5F5F5')
            .onClick(() => this.reviewResult = false)
        }
        .margin({ bottom: 20 })

        Text('复核意见:')
          .fontSize(14)
          .fontColor('#666')
          .width('100%')
          .margin({ bottom: 8 })

        TextArea()
          .width('100%')
          .height(100)
          .border({ width: 1, color: '#E0E0E0' })
          .borderRadius(4)
          .padding({ left: 10, top: 10 })
          .onChange((value: string) => {
            this.reviewComment = value;
          })
        .margin({ bottom: 20 })

        Row({ space: 16 }) {
          Button('取消')
            .width(100)
            .onClick(() => this.showReviewDialog = false)

          Button('确认')
            .width(100)
            .backgroundColor('#4CAF50')
            .onClick(() => this.confirmQualityReview())
        }
      }
      .padding(20)
      .backgroundColor('#FFFFFF')
      .borderRadius(12)
    }
    .width('100%')
    .height('100%')
    .backgroundColor('rgba(0,0,0,0.5)')
    .justifyContent(FlexAlign.Center)
    .padding(20)
  }

  build() {
    Stack() {
      Column() {
        Scroll() {
          Column() {
            // 顶部返回按钮
            Row() {
              Button('返回')
                .fontSize(14)
                .fontColor('#1976D2')
                .backgroundColor('transparent')
                .onClick(() => {
                  router.back();
                })

              Blank()
              Blank()
            }
            .width('100%')
            .padding(16)
            .backgroundColor('#FFFFFF')

            // 任务基本信息卡片
            Column() {
              // 产品名称
              Text(this.task.productName)
                .fontSize(24)
                .fontWeight(FontWeight.Bold)
                .fontColor('#333')
                .margin({ bottom: 8 })

              // 产品类别和任务类型
              Row() {
                Text(this.task.productType)
                  .fontSize(14)
                  .fontColor('#666')
                  .padding({ left: 12, right: 12, top: 4, bottom: 4 })
                  .backgroundColor('#F5F5F5')
                  .borderRadius(8)
                  .margin({ right: 8 })

                Text(this.task.taskType)
                  .fontSize(14)
                  .fontColor('#666')
                  .padding({ left: 12, right: 12, top: 4, bottom: 4 })
                  .backgroundColor('#E3F2FD')
                  .borderRadius(8)
              }
              .margin({ bottom: 16 })

              // 任务编号
              Row() {
                Text('任务编号: ')
                  .fontSize(14)
                  .fontColor('#999')
                Text(this.task.id)
                  .fontSize(14)
                  .fontColor('#333')
              }
              .width('100%')
              .margin({ bottom: 8 })

              // 状态
              Row() {
                Text('状态: ')
                  .fontSize(14)
                  .fontColor('#999')
                Text(this.getDisplayStatus())
                  .fontSize(14)
                  .fontColor(this.getStatusColor(this.getDisplayStatus()))
                  .fontWeight(FontWeight.Bold)
              }
              .width('100%')
              .margin({ bottom: 8 })

              // 负责人
              Row() {
                Text('负责人: ')
                  .fontSize(14)
                  .fontColor('#999')
                Text(this.task.assignee)
                  .fontSize(14)
                  .fontColor('#333')
              }
              .width('100%')
              .margin({ bottom: 8 })

              // 截止时间
              Row() {
                Text('截止时间: ')
                  .fontSize(14)
                  .fontColor('#999')
                Text(this.task.deadline)
                  .fontSize(14)
                  .fontColor('#333')
              }
              .width('100%')
              .margin({ bottom: 8 })

              // 创建时间
              Row() {
                Text('创建时间: ')
                  .fontSize(14)
                  .fontColor('#999')
                Text(this.task.createTime)
                  .fontSize(14)
                  .fontColor('#333')
              }
              .width('100%')
              .margin({ bottom: 8 })

              // 更新时间
              Row() {
                Text('更新时间: ')
                  .fontSize(14)
                  .fontColor('#999')
                Text(this.task.updateTime)
                  .fontSize(14)
                  .fontColor('#333')
              }
              .width('100%')
            }
            .width('100%')
            .padding(20)
            .backgroundColor('#FFFFFF')
            .borderRadius(16)
            .margin({ left: 16, right: 16, bottom: 12 })

            // 进度信息卡片
            Column() {
              Text('进度信息')
                .fontSize(18)
                .fontWeight(FontWeight.Bold)
                .fontColor('#333')
                .margin({ bottom: 16 })
                .width('100%')

              // 进度数据
              Row({ space: 16 }) {
                Column({ space: 4 }) {
                  Text('总重量')
                    .fontSize(12)
                    .fontColor('#999')
                  Text(`${this.task.totalWeight}kg`)
                    .fontSize(16)
                    .fontWeight(FontWeight.Bold)
                    .fontColor('#333')
                }
                .layoutWeight(1)
                .alignItems(HorizontalAlign.Center)

                Column({ space: 4 }) {
                  Text('已分果')
                    .fontSize(12)
                    .fontColor('#999')
                  Text(`${this.task.sortedWeight}kg`)
                    .fontSize(16)
                    .fontWeight(FontWeight.Bold)
                    .fontColor('#1976D2')
                }
                .layoutWeight(1)
                .alignItems(HorizontalAlign.Center)

                Column({ space: 4 }) {
                  Text('损耗率')
                    .fontSize(12)
                    .fontColor('#999')
                  Text(this.task.lossRate)
                    .fontSize(16)
                    .fontWeight(FontWeight.Bold)
                    .fontColor('#FF9800')
                }
                .layoutWeight(1)
                .alignItems(HorizontalAlign.Center)

                Column({ space: 4 }) {
                  Text('进度')
                    .fontSize(12)
                    .fontColor('#999')
                  Text(`${this.getProgressPercent()}%`)
                    .fontSize(16)
                    .fontWeight(FontWeight.Bold)
                    .fontColor('#4CAF50')
                }
                .layoutWeight(1)
                .alignItems(HorizontalAlign.Center)
              }
              .width('100%')
              .margin({ bottom: 16 })

              // 进度条
              Progress({
                value: this.getProgressPercent(),
                total: 100,
                type: ProgressType.Linear
              })
                .width('100%')
                .height(8)
                .color('#1976D2')
                .backgroundColor('#F0F0F0')
            }
            .width('100%')
            .padding(20)
            .backgroundColor('#FFFFFF')
            .borderRadius(16)
            .margin({ left: 16, right: 16, bottom: 12 })

            // 分果详情卡片
            Column() {
              Text('分果详情')
                .fontSize(18)
                .fontWeight(FontWeight.Bold)
                .fontColor('#333')
                .margin({ bottom: 16 })
                .width('100%')

              // 开始时间和结束时间
              Row() {
                Column({ space: 4 }) {
                  Text('开始时间')
                    .fontSize(12)
                    .fontColor('#999')
                  Text(this.task.startTime || '未开始')
                    .fontSize(14)
                    .fontColor('#333')
                }
                .layoutWeight(1)

                Column({ space: 4 }) {
                  Text('结束时间')
                    .fontSize(12)
                    .fontColor('#999')
                  Text(this.task.endTime || '未结束')
                    .fontSize(14)
                    .fontColor('#333')
                }
                .layoutWeight(1)
              }
              .width('100%')
              .margin({ bottom: 16 })

              // 总数量和已完成数量
              Row() {
                Column({ space: 4 }) {
                  Text('总数量')
                    .fontSize(12)
                    .fontColor('#999')
                  Text(`${this.task.totalCount}`)
                    .fontSize(14)
                    .fontColor('#333')
                }
                .layoutWeight(1)

                Column({ space: 4 }) {
                  Text('已完成')
                    .fontSize(12)
                    .fontColor('#999')
                  Text(`${this.task.completedCount}`)
                    .fontSize(14)
                    .fontColor('#1976D2')
                }
                .layoutWeight(1)
              }
              .width('100%')
              .margin({ bottom: 16 })

              // 质量等级
              if (this.task.qualityLevels.length > 0) {
                Text('质量等级分布')
                  .fontSize(14)
                  .fontColor('#333')
                  .margin({ bottom: 8 })
                  .width('100%')

                Column({ space: 8 }) {
                  ForEach(
                    this.task.qualityLevels,
                    (level: QualityLevel, index: number): void => {
                      Row() {
                        Text(level.level)
                          .fontSize(14)
                          .fontColor('#666')
                          .layoutWeight(1)

                        Text(`${level.count}kg`)
                          .fontSize(14)
                          .fontColor('#333')
                          .fontWeight(FontWeight.Bold)
                      }
                      .width('100%')
                      .padding({ top: 8, bottom: 8 })
                      .border({
                        width: { bottom: 1 },
                        color: { bottom: '#F0F0F0' }
                      })
                    }
                  )
                }
                .width('100%')
                .margin({ bottom: 16 })
              }

              // 产能上报
              Row() {
                Text('产能上报: ')
                  .fontSize(14)
                  .fontColor('#999')
                Text(`${this.task.capacityReport}kg`)
                  .fontSize(14)
                  .fontColor('#333')
              }
              .width('100%')
              .margin({ bottom: 8 })

              // 质检状态
              Row() {
                Text('质检状态: ')
                  .fontSize(14)
                  .fontColor('#999')
                Text(this.task.reviewStatus || '待质检')
                  .fontSize(14)
                  .fontColor('#333')
              }
              .width('100%')
              .margin({ bottom: 8 })

              // 异常信息
              if (this.task.exceptionInfo) {
                Column({ space: 4 }) {
                  Text('异常信息:')
                    .fontSize(14)
                    .fontColor('#999')
                    .width('100%')

                  Text(this.task.exceptionInfo)
                    .fontSize(14)
                    .fontColor('#F44336')
                    .width('100%')
                }
                .width('100%')
                .padding(12)
                .backgroundColor('#FFEBEE')
                .borderRadius(8)
                .margin({ top: 8 })
              }

              // 操作按钮
              if (this.task.status !== '异常') {
                this.ActionButtons()
              }
            }
            .width('100%')
            .padding(20)
            .backgroundColor('#FFFFFF')
            .borderRadius(16)
            .margin({ left: 16, right: 16, bottom: 20 })

          }
          .width('100%')
        }
        .width('100%')
        .height('100%')
        .backgroundColor('#F5F5F5')
      }

      // 对话框渲染
      if (this.showReceiveDialog) {
        this.ReceiveDialog()
      }

      if (this.showQualityInputDialog) {
        this.QualityInputDialog()
      }

      if (this.showDefectDialog) {
        this.DefectDialog()
      }

      if (this.showExceptionDialog) {
        this.ExceptionDialog()
      }

      if (this.showReviewDialog) {
        this.ReviewDialog()
      }
    }
  }
}