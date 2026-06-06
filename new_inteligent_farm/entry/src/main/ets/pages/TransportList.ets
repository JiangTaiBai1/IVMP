/**
 * 运输任务列表页面
 * 展示所有运输任务列表，支持分页加载和状态筛选
 */
import router from '@ohos.router';
import promptAction from '@ohos.promptAction';
import { ApiService, TransportTaskItem } from '../utils/ApiService';

@Entry
@Component
struct TransportList {
  @State transportItems: TransportTaskItem[] = [];
  @State total: number = 0;
  @State pageNum: number = 1;
  @State pageSize: number = 10;
  @State loading: boolean = false;
  @State error: string = '';

  async aboutToAppear(): Promise<void> {
    await this.loadTransportList();
  }

  async loadTransportList(): Promise<void> {
    this.loading = true;
    this.error = '';
    
    try {
      const response = await ApiService.getTransportList(this.pageNum, this.pageSize);
      this.transportItems = response.rows;
      this.total = response.total;
      this.pageNum = response.pageNum ?? this.pageNum;
      this.pageSize = response.pageSize ?? this.pageSize;
    } catch (err) {
      this.error = `加载失败: ${(err as Error).message}`;
      promptAction.showToast({ message: this.error });
    } finally {
      this.loading = false;
    }
  }

  @Builder
  TransportItemCard(item: TransportTaskItem) {
    Column() {
      Row() {
        Column() {
          Text(`任务ID: ${item.taskId}`)
            .fontSize(16)
            .fontWeight(FontWeight.Bold)
            .fontColor('#333333')
          Text(`状态: ${this.getStatusText(item.taskStatus)}`)
            .fontSize(14)
            .fontColor(this.getStatusColor(item.taskStatus))
            .margin({ top: 4 })
        }
        .layoutWeight(1)
        
        Column() {
          Text(`车辆: ${item.carLicense}`)
            .fontSize(14)
            .fontColor('#666666')
          Text(`司机: ${item.driverId}`)
            .fontSize(14)
            .fontColor('#666666')
            .margin({ top: 4 })
        }
      }
      .width('100%')
      .padding(16)
      
      Row() {
        Text(`起点: ${item.startLocation || '暂无'}`)
          .fontSize(12)
          .fontColor('#999999')
        Text(`终点: ${item.endLocation || '暂无'}`)
          .fontSize(12)
          .fontColor('#999999')
          .margin({ left: 16 })
      }
      .width('100%')
      .padding({ left: 16, right: 16 })
      
      Row() {
        Text(`运输路线: ${item.transportRoute || '暂无'}`)
          .fontSize(12)
          .fontColor('#999999')
      }
      .width('100%')
      .padding({ left: 16, right: 16, bottom: 16 })
    }
    .width('100%')
    .backgroundColor('#FFFFFF')
    .borderRadius(12)
    .shadow({ radius: 4, color: 'rgba(0,0,0,0.1)', offsetX: 0, offsetY: 2 })
    .margin({ bottom: 12 })
  }

  getStatusText(status: string): string {
    const statusMap: Record<string, string> = {
      'pending': '待处理',
      'transporting': '运输中',
      'completed': '已完成',
      'cancelled': '已取消'
    };
    return statusMap[status] || status;
  }

  getStatusColor(status: string): string {
    const colorMap: Record<string, string> = {
      'pending': '#FF9800',
      'transporting': '#2196F3',
      'completed': '#4CAF50',
      'cancelled': '#F44336'
    };
    return colorMap[status] || '#666666';
  }

  formatDate(dateString: string): string {
    if (!dateString) return '';
    try {
      const date = new Date(dateString);
      return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')} ${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
    } catch {
      return dateString;
    }
  }

  build() {
    Column() {
      // 标题栏
      Row() {
        Button() {
          Text('←')
            .fontSize(24)
            .fontColor('#333333')
        }
        .backgroundColor('transparent')
        .onClick(() => router.back())
        
        Text('运输任务列表')
          .fontSize(20)
          .fontWeight(FontWeight.Bold)
          .fontColor('#333333')
          .layoutWeight(1)
          .textAlign(TextAlign.Center)
        
        Blank()
          .width(40)
      }
      .width('100%')
      .height(56)
      .padding({ left: 16, right: 16 })
      .backgroundColor('#FFFFFF')
      .shadow({ radius: 4, color: 'rgba(0,0,0,0.1)', offsetX: 0, offsetY: 2 })

      // 数据展示
      Scroll() {
        Column() {
          if (this.loading) {
            Text('加载中...')
              .fontSize(16)
              .fontColor('#999999')
              .margin({ top: 50 })
          } else if (this.error) {
            Column() {
              Text('加载失败')
                .fontSize(16)
                .fontColor('#F44336')
                .margin({ bottom: 16 })
              Button('重新加载')
                .width(200)
                .height(44)
                .backgroundColor('#2196F3')
                .fontColor('#FFFFFF')
                .borderRadius(22)
                .onClick(() => this.loadTransportList())
            }
            .width('100%')
            .margin({ top: 50 })
            .alignItems(HorizontalAlign.Center)
          } else if (this.transportItems.length === 0) {
            Text('暂无运输任务')
              .fontSize(16)
              .fontColor('#999999')
              .margin({ top: 50 })
          } else {
            ForEach(this.transportItems, (item: TransportTaskItem) => {
              this.TransportItemCard(item)
            }, (item: TransportTaskItem) => item.taskId)
          }
          
          // 分页信息
          Row() {
            Text(`共 ${this.total} 条记录`)
              .fontSize(14)
              .fontColor('#999999')
            Text(`第 ${this.pageNum} 页，每页 ${this.pageSize} 条`)
              .fontSize(14)
              .fontColor('#999999')
              .margin({ left: 20 })
          }
          .width('100%')
          .padding(16)
          .margin({ top: 16 })
        }
        .width('100%')
        .padding(16)
      }
      .width('100%')
      .flexGrow(1)
      .backgroundColor('#F5F7FA')
    }
    .width('100%')
    .height('100%')
  }
}
