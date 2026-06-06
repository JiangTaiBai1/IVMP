/**
 * 质检复核页面
 * 用于对质检录入的数据进行复核确认
 * 支持通过或拒绝质检结果，并添加复核意见
 */
import { InfoRow } from '../components/InfoRow';
import router from '@ohos.router';
// import DatabaseManager, { TaskDetailUpdateData } from '../database/DatabaseManager';

// 质量等级类型定义
interface QualityLevel {
  level: string;   // 等级名称
  count: number;   // 数量
}

// 解析质量等级类型
interface ParsedQualityLevel {
  level: string;      // 等级名称
  count: number;      // 数量
  inputCount?: number; // 输入数量（可选）
}

@Entry
@Component
struct QualityReview {
  @State taskId: string = '';
  @State productName: string = '';
  @State productType: string = '';
  @State totalCount: number = 0;
  @State completedCount: number = 0;

  @State qualityLevels: QualityLevel[] = [];

  @State reviewResult: string = '';
  @State isPassed: boolean = false;

  async aboutToAppear() {
    // 获取路由参数
    const params = router.getParams();
    if (params) {
      const taskId = Reflect.get(params, 'taskId') as string;
      if (taskId) {
        this.taskId = taskId;
        await this.loadTaskData(taskId);
      }
    }
  }

  // 根据任务ID加载任务数据
  async loadTaskData(taskId: string) {
    // 暂时使用默认数据
    this.productName = '其他产品';
    this.productType = '水果';
    this.totalCount = 0;
    this.completedCount = 0;
    this.qualityLevels = this.getDefaultQualityLevels();
  }

  // 获取默认质量等级
  getDefaultQualityLevels(): QualityLevel[] {
    return [
      { level: '一级', count: 500 },
      { level: '二级', count: 300 },
      { level: '三级', count: 150 },
      { level: '次果', count: 50 }
    ];
  }

  build() {
    Column() {
      // 头部返回按钮
      Row() {
        Text('← 返回')
          .fontSize(16)
          .fontColor('#2196F3')
          .onClick(() => {
            // 返回上一页
            router.back();
          })
        Text('质检复核')
          .fontSize(18)
          .fontWeight(FontWeight.Bold)
          .flexGrow(1)
          .textAlign(TextAlign.Center)
      }
      .width('100%')
      .padding(15)
      .backgroundColor('#FFFFFF')
      .shadow({
        radius: 4,
        color: '#0000001A',
        offsetX: 0,
        offsetY: 2
      })

      // 任务信息
      Column() {
        InfoRow({label: '任务ID', value: this.taskId})
        InfoRow({label: '产品名称', value: this.productName})
        InfoRow({label: '产品类型', value: this.productType})
        InfoRow({label: '总数量', value: this.totalCount.toString()})
        InfoRow({label: '已完成', value: this.completedCount.toString()})
      }
      .width('100%')
      .padding(15)
      .backgroundColor('#FFFFFF')
      .margin({ top: 10 })

      // 质量等级统计
      Column() {
        Text('质量等级统计')
          .fontSize(16)
          .fontWeight(FontWeight.Bold)
          .width('100%')
          .margin({ bottom: 10 })

        ForEach(
          this.qualityLevels,
          (level: QualityLevel): void => {
            Row() {
              Text(level.level)
                .fontSize(14)
                .fontColor('#333')
                .flexGrow(1)
              Text(level.count.toString() + 'kg')
                .fontSize(14)
                .fontColor('#666')
              Text(`${(level.count / this.totalCount * 100).toFixed(2)}%`)
                .fontSize(14)
                .fontColor('#2196F3')
            }
            .width('100%')
            .padding({ top: 8, bottom: 8 })
            .border({ width: { bottom: 1 }, color: '#F0F0F0' })
          }
        )
      }
      .width('100%')
      .padding(15)
      .backgroundColor('#FFFFFF')
      .margin({ top: 10 })

      // 质检复核
      Column() {
        Text('质检复核')
          .fontSize(16)
          .fontWeight(FontWeight.Bold)
          .width('100%')
          .margin({ bottom: 10 })

        // 质检结果选择
        Row() {
          Text('通过')
            .fontSize(14)
            .fontColor(this.isPassed ? '#2196F3' : '#666')
            .padding({ left: 20, right: 20, top: 10, bottom: 10 })
            .backgroundColor(this.isPassed ? '#E3F2FD' : '#F5F5F5')
            .borderRadius(20)
            .margin({ right: 20 })
            .onClick(() => {
              this.isPassed = true;
              this.reviewResult = '通过';
            })

          Text('不通过')
            .fontSize(14)
            .fontColor(!this.isPassed ? '#FF5722' : '#666')
            .padding({ left: 20, right: 20, top: 10, bottom: 10 })
            .backgroundColor(!this.isPassed ? '#FFEBEE' : '#F5F5F5')
            .borderRadius(20)
            .onClick(() => {
              this.isPassed = false;
              this.reviewResult = '不通过';
            })
        }
        .width('100%')
        .margin({ bottom: 20 })

        // 复核意见
        Text('复核意见')
          .fontSize(14)
          .fontColor('#666')
          .width('100%')
          .margin({ bottom: 5 })

        TextArea()
          .width('100%')
          .height(100)
          .border({ width: 1, color: '#E0E0E0' })
          .borderRadius(4)
          .padding({ left: 10, top: 10 })
      }
      .width('100%')
      .padding(15)
      .backgroundColor('#FFFFFF')
      .margin({ top: 10 })

      // 提交按钮
      Button('确认复核')
        .width('100%')
        .height(45)
        .backgroundColor('#4CAF50')
        .margin({ top: 20, bottom: 20 })
        .onClick(() => {
          // 提交复核结果
          this.submitReview();
        })
    }
    .width('100%')
    .height('100%')
    .backgroundColor('#F5F5F5')
  }

  async submitReview() {
    if (!this.reviewResult) {
      console.log('请选择质检结果');
      return;
    }

    // 暂时禁用数据库操作
    // 提交复核结果
    console.log('提交复核结果:', {
      taskId: this.taskId,
      result: this.reviewResult,
      isPassed: this.isPassed
    });

    // 提交成功后返回上一页
    console.log('质检复核成功');
    router.back();
  }
}


