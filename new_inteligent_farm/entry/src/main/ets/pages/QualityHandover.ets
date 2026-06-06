/**
 * 质检交接页面
 * 用于展示质检交接信息，包括任务详情、质量等级统计等
 * 支持确认交接操作
 */
import { InfoRow } from '../components/InfoRow';

// 质量等级类型定义
interface QualityLevel {
  level: string;   // 等级名称
  count: number;   // 数量（kg）
}

@Entry
@Component
struct QualityHandover {
  @State taskId: string = '2';
  @State productName: string = '橙子';
  @State productType: string = '赣南脐橙';
  @State totalCount: number = 2000;
  @State completedCount: number = 1600;

  @State qualityLevels: QualityLevel[] = [
    { level: '一级', count: 800 },
    { level: '二级', count: 500 },
    { level: '三级', count: 200 },
    { level: '次果', count: 100 }
  ];
  
  @State handoverStatus: string = '待交接';
  @State isConfirmed: boolean = false;

  build() {
    Column() {
      // 头部返回按钮
      Row() {
        Text('← 返回')
          .fontSize(16)
          .fontColor('#2196F3')
          .onClick(() => {
            // 返回上一页
            console.log('返回上一页');
          })
        Text('质检交接')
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
        InfoRow({label: '总数量', value: this.totalCount.toString() + 'kg'})
        InfoRow({label: '已完成', value: this.completedCount.toString() + 'kg'})
        InfoRow({label: '交接状态', value: this.handoverStatus})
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
              Text(`${(level.count / this.completedCount * 100).toFixed(2)}%`)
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

      // 交接确认
      Column() {
        Text('交接确认')
          .fontSize(16)
          .fontWeight(FontWeight.Bold)
          .width('100%')
          .margin({ bottom: 10 })

        Row() {
          Checkbox()
            .width(20)
            .height(20)
            .margin({ right: 10 })
            .onChange((isChecked: boolean) => {
              this.isConfirmed = isChecked;
            })
          Text('我确认以上质量等级统计无误，同意进行质检交接')
            .fontSize(14)
            .fontColor('#333')
            .flexGrow(1)
        }
        .width('100%')
        .margin({ bottom: 20 })

        // 交接备注
        Text('交接备注')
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
      Button('确认交接')
        .width('100%')
        .height(45)
        .backgroundColor('#4CAF50')
        .margin({ top: 20, bottom: 20 })
        .enabled(this.isConfirmed)
        .onClick(() => {
          // 提交交接结果
          this.submitHandover();
        })
    }
    .width('100%')
    .height('100%')
    .backgroundColor('#F5F5F5')
  }

  submitHandover() {
    if (!this.isConfirmed) {
      console.log('请确认质检交接');
      return;
    }

    // 提交交接结果
    console.log('提交交接结果:', {
      taskId: this.taskId,
      handoverStatus: '已交接',
      qualityLevels: this.qualityLevels
    });

    // 提交成功后返回上一页
    console.log('质检交接成功');
  }
}


