/**
 * 对账确认页面
 * 用于展示对账明细，包括各项费用明细和总金额
 * 支持确认对账操作
 */
import { InfoRow } from '../components/InfoRow';

// 对账项类型定义
interface ReconciliationItem {
  item: string;   // 费用项目名称
  amount: number; // 金额
  unit: string;   // 单位
}

@Entry
@Component
struct Reconciliation {
  @State taskId: string = '2';
  @State productName: string = '橙子';
  @State productType: string = '赣南脐橙';
  @State totalCount: number = 2000;
  @State completedCount: number = 1600;

  @State reconciliationItems: ReconciliationItem[] = [
    { item: '分果费用', amount: 1600, unit: '元' },
    { item: '质检费用', amount: 400, unit: '元' },
    { item: '包装费用', amount: 800, unit: '元' },
    { item: '运输费用', amount: 1200, unit: '元' }
  ];
  
  @State totalAmount: number = 4000;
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
        Text('对账确认')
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

      // 对账明细
      Column() {
        Text('对账明细')
          .fontSize(16)
          .fontWeight(FontWeight.Bold)
          .width('100%')
          .margin({ bottom: 10 })

        ForEach(
          this.reconciliationItems,
          (item: ReconciliationItem): void => {
            Row() {
              Text(item.item)
                .fontSize(14)
                .fontColor('#333')
                .flexGrow(1)
              Text(`${item.amount} ${item.unit}`)
                .fontSize(14)
                .fontColor('#666')
            }
            .width('100%')
            .padding({ top: 8, bottom: 8 })
            .border({ width: { bottom: 1 }, color: '#F0F0F0' })
          }
        )

        // 总金额
        Row() {
          Text('总金额:')
            .fontSize(16)
            .fontWeight(FontWeight.Bold)
            .fontColor('#333')
            .flexGrow(1)
          Text(`${this.totalAmount} 元`)
            .fontSize(16)
            .fontWeight(FontWeight.Bold)
            .fontColor('#2196F3')
        }
        .width('100%')
        .padding({ top: 12, bottom: 12 })
        .margin({ top: 10 })
      }
      .width('100%')
      .padding(15)
      .backgroundColor('#FFFFFF')
      .margin({ top: 10 })

      // 对账确认
      Column() {
        Text('对账确认')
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
          Text('我确认以上对账明细无误，同意进行对账确认')
            .fontSize(14)
            .fontColor('#333')
            .flexGrow(1)
        }
        .width('100%')
        .margin({ bottom: 20 })

        // 对账备注
        Text('对账备注')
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
      Button('确认对账')
        .width('100%')
        .height(45)
        .backgroundColor('#9C27B0')
        .margin({ top: 20, bottom: 20 })
        .enabled(this.isConfirmed)
        .onClick(() => {
          // 提交对账结果
          this.submitReconciliation();
        })
    }
    .width('100%')
    .height('100%')
    .backgroundColor('#F5F5F5')
  }

  submitReconciliation() {
    if (!this.isConfirmed) {
      console.log('请确认对账');
      return;
    }

    // 提交对账结果
    console.log('提交对账结果:', {
      taskId: this.taskId,
      totalAmount: this.totalAmount,
      reconciliationItems: this.reconciliationItems
    });

    // 提交成功后返回上一页
    console.log('对账确认成功');
  }
}


