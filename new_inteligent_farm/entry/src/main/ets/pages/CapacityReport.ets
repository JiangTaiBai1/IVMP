/**
 * 产能上报页面
 * 用于上报和管理产能数据，支持查看任务信息、当前产能、预计产能
 * 以及按日期记录详细产能数据
 */
import { InfoRow } from '../components/InfoRow';

// 产能详情类型定义
interface CapacityDetail {
  date: string;      // 日期
  capacity: number;  // 产能数量
}

@Entry
@Component
struct CapacityReport {
  @State taskId: string = '2';
  @State productName: string = '橙子';
  @State productType: string = '赣南脐橙';
  @State totalCount: number = 2000;
  @State completedCount: number = 800;

  @State currentCapacity: number = 800;
  @State estimatedCapacity: number = 1200;

  @State capacityDetails: CapacityDetail[] = [
    { date: '2026-03-02', capacity: 800 },
    { date: '2026-03-03', capacity: 600 },
    { date: '2026-03-04', capacity: 600 }
  ];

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
        Text('产能上报')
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

      // 产能信息
      Column() {
        Text('产能信息')
          .fontSize(16)
          .fontWeight(FontWeight.Bold)
          .width('100%')
          .margin({ bottom: 15 })

        // 当前产能
        Row() {
          Text('当前产能:')
            .fontSize(14)
            .fontColor('#666')
            .flexGrow(1)
          TextInput({
            text: this.currentCapacity.toString()
          })
          .width('50%')
          .height(40)
          .border({ width: 1, color: '#E0E0E0' })
          .borderRadius(4)
          .padding({ left: 10 })
          .onChange((value: string) => {
            this.currentCapacity = parseInt(value) || 0;
          })
        }
        .width('100%')
        .margin({ bottom: 15 })

        // 预计产能
        Row() {
          Text('预计产能:')
            .fontSize(14)
            .fontColor('#666')
            .flexGrow(1)
          TextInput({
            text: this.estimatedCapacity.toString()
          })
          .width('50%')
          .height(40)
          .border({ width: 1, color: '#E0E0E0' })
          .borderRadius(4)
          .padding({ left: 10 })
          .onChange((value: string) => {
            this.estimatedCapacity = parseInt(value) || 0;
          })
        }
        .width('100%')
        .margin({ bottom: 20 })

        // 产能详情
        Text('产能详情')
          .fontSize(14)
          .fontWeight(FontWeight.Bold)
          .width('100%')
          .margin({ bottom: 10 })

        ForEach(
          this.capacityDetails,
          (detail: CapacityDetail, index: number): void => {
            Row() {
              Text(detail.date)
                .fontSize(14)
                .fontColor('#333')
                .width('40%')
              TextInput({
                text: detail.capacity.toString()
              })
              .width('50%')
              .height(40)
              .border({ width: 1, color: '#E0E0E0' })
              .borderRadius(4)
              .padding({ left: 10 })
              .onChange((value: string) => {
                this.capacityDetails[index].capacity = parseInt(value) || 0;
              })
            }
            .width('100%')
            .margin({ bottom: 10 })
          }
        )

        // 添加日期按钮
        Button('+ 添加日期')
          .width('100%')
          .height(40)
          .backgroundColor('#F5F5F5')
          .margin({ top: 10 })
          .onClick(() => {
            // 添加新的日期
            this.addNewDate();
          })
      }
      .width('100%')
      .padding(15)
      .backgroundColor('#FFFFFF')
      .margin({ top: 10 })

      // 提交按钮
      Button('提交产能')
        .width('100%')
        .height(45)
        .backgroundColor('#FF9800')
        .margin({ top: 20, bottom: 20 })
        .onClick(() => {
          // 提交产能
          this.submitCapacity();
        })
    }
    .width('100%')
    .height('100%')
    .backgroundColor('#F5F5F5')
  }

  addNewDate() {
    // 添加新的日期
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(today.getDate() + this.capacityDetails.length);
    const dateStr = tomorrow.toISOString().split('T')[0];
    
    this.capacityDetails.push({
      date: dateStr,
      capacity: 0
    });
  }

  submitCapacity() {
    // 提交产能数据
    console.log('提交产能数据:', {
      taskId: this.taskId,
      currentCapacity: this.currentCapacity,
      estimatedCapacity: this.estimatedCapacity,
      capacityDetails: this.capacityDetails
    });

    // 提交成功后返回上一页
    console.log('产能上报成功');
  }
}


