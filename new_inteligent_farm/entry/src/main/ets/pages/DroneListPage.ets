/**
 * 无人机列表页面
 * 展示无人机信息列表，包括无人机ID、型号、状态、维护记录等
 * 支持异常上报功能，可对无人机进行异常情况上报
 */
import router from '@ohos.router';
import promptAction from '@ohos.promptAction';
import UserManager, { User } from '../utils/UserManager';
import { ApiService, DroneInfo, DroneListResponse, ExceptionData, ExceptionAddData } from '../utils/ApiService';

@Entry
@Component
struct DroneListPage {
  @State droneList: DroneInfo[] = [];
  @State loading: boolean = false;
  @State showExceptionDialog: boolean = false;
  @State selectedDrone: DroneInfo | null = null;
  @State exceptionType: string = '';
  @State exceptionDetail: string = '';
  @State exceptionRemark: string = '';


  aboutToAppear(): void {
    this.loadDroneList();
  }

  // 加载无人机列表
  async loadDroneList(): Promise<void> {
    try {
      this.loading = true;
      console.info('开始加载无人机列表...');

      const response: DroneListResponse = await ApiService.getDroneList();
      console.info('获取无人机列表响应:', response);

      if (response.code === 200 && response.rows) {
        this.droneList = response.rows;
        console.info('无人机列表加载成功, 数量:', this.droneList.length);
      } else {
        console.error('获取无人机列表失败:', response.msg);
        promptAction.showToast({ message: `获取无人机列表失败: ${response.msg}` });
      }
    } catch (error) {
      console.error('加载无人机列表失败:', error);
      promptAction.showToast({ message: '加载无人机列表失败' });
    } finally {
      this.loading = false;
    }
  }

  // 获取状态对应的颜色
  getStatusColor(status: string): string {
    switch (status) {
      case '空闲':
        return '#4CAF50';
      case '作业':
        return '#2196F3';
      case '维修':
        return '#FF9800';
      default:
        return '#9E9E9E';
    }
  }

  // 返回上一页
  goBack(): void {
    router.back();
  }

  // 打开异常上报对话框
  openExceptionDialog(drone: DroneInfo): void {
    this.selectedDrone = drone;
    this.exceptionType = '设备故障';
    this.exceptionDetail = '';
    this.showExceptionDialog = true;
  }

  // 提交异常上报
  async submitExceptionReport(): Promise<void> {
    try {
      // 检查必填字段
      if (!this.exceptionType || this.exceptionType.trim() === '') {
        promptAction.showToast({ message: '请选择异常类型' });
        return;
      }
      if (!this.exceptionDetail || this.exceptionDetail.trim() === '') {
        promptAction.showToast({ message: '请输入异常详情' });
        return;
      }
      
      const currentUser: User | null = UserManager.getCurrentUser();
      if (!currentUser || !currentUser.userId) {
        promptAction.showToast({ message: '用户未登录' });
        return;
      }
      
      // 构造异常上报数据
      const reportData: ExceptionAddData = {
        taskId: this.selectedDrone?.droneId || '',
        taskName: `无人机 ${this.selectedDrone?.droneModel || ''}`,
        exceptionType: this.exceptionType,
        exceptionDetail: this.exceptionDetail,
        reporterName: currentUser.realName || currentUser.username || '',
        reportTime: new Date().toISOString().slice(0, 19) + 'Z', // ISO 8601格式，精确到秒
        status: '0', // 0-未处理
        remark: this.exceptionRemark || ''
      };
      
      console.info('[异常上报] 提交数据:', JSON.stringify(reportData));
      
      // 调用API提交异常上报数据
      const response = await ApiService.addException(reportData);
      
      if (response.code === 200) {
        // 构造维护记录
        let maintenanceLog = `${new Date().toISOString().slice(0, 19).replace('T', ' ')} - ${this.exceptionType}: ${this.exceptionDetail}`;
        if (this.exceptionRemark) {
          maintenanceLog += ` (备注: ${this.exceptionRemark})`;
        }
        
        // 调用更新无人机状态API（PUT请求）
        const updateResponse = await ApiService.updateDroneStatus(
          this.selectedDrone!.droneId,
          '异常',
          maintenanceLog
        );
        
        if (updateResponse.code === 200) {
          this.showExceptionDialog = false;
          promptAction.showToast({ message: '异常上报成功' });
          
          // 更新本地无人机状态为异常
          const updatedDrone = this.droneList.find(d => d.droneId === this.selectedDrone!.droneId);
          if (updatedDrone) {
            updatedDrone.status = '异常';
            updatedDrone.maintenanceLog = maintenanceLog;
            updatedDrone.updateTime = new Date().toISOString().slice(0, 19).replace('T', ' ');
          }
          
          // 重置表单
          this.resetExceptionForm();
        } else {
          promptAction.showToast({ message: `更新无人机状态失败: ${updateResponse.msg || '未知错误'}` });
        }
      } else {
        promptAction.showToast({ message: `异常上报失败: ${response.msg || '未知错误'}` });
      }
    } catch (error) {
      console.error('异常上报失败:', error);
      promptAction.showToast({ message: '异常上报失败，请稍后重试' });
    } finally {
      this.loading = false;
    }
  }
  
  // 重置异常上报表单
  resetExceptionForm(): void {
    this.exceptionType = '';
    this.exceptionDetail = '';
    this.exceptionRemark = '';
    this.selectedDrone = null;
  }

  // 取消异常上报
  cancelExceptionReport(): void {
    this.showExceptionDialog = false;
    this.resetExceptionForm();
  }

  build() {
    Column() {
      // 页面标题栏
      Row() {
        Text('←')
          .fontSize(24)
          .onClick(() => this.goBack())
        Text('无人机信息')
          .fontSize(18)
          .fontWeight(FontWeight.Bold)
          .margin({ left: 12 })
      }
      .width('100%')
      .padding({ top: 16, left: 16, right: 16, bottom: 16 })
      .backgroundColor('#FFFFFF')

      // 加载状态
      if (this.loading) {
        Column() {
          Text('加载中...')
            .fontSize(16)
            .fontColor('#999999')
        }
        .width('100%')
        .height(300)
        .justifyContent(FlexAlign.Center)
      }
      // 空数据提示
      else if (this.droneList.length === 0) {
        Column() {
          Text('🚁')
            .fontSize(64)
          Text('暂无无人机信息')
            .fontSize(16)
            .fontColor('#999999')
            .margin({ top: 16 })
        }
        .width('100%')
        .height(300)
        .justifyContent(FlexAlign.Center)
      }
      // 无人机列表
      else {
        List() {
          ForEach(this.droneList, (drone: DroneInfo) => {
            ListItem() {
              Column() {
                Row() {
                  Text(drone.droneId)
                    .fontSize(18)
                    .fontWeight(FontWeight.Bold)
                    .fontColor('#333333')
                  Text(drone.status)
                    .fontSize(14)
                    .fontColor(this.getStatusColor(drone.status))
                    .backgroundColor(this.getStatusColor(drone.status) + '20')
                    .padding({ left: 8, right: 8, top: 2, bottom: 2 })
                    .borderRadius(4)
                    .margin({ left: 'auto' })
                }
                .width('100%')
                .margin({ bottom: 8 })

                Text(drone.droneModel)
                  .fontSize(14)
                  .fontColor('#666666')
                  .width('100%')
                  .margin({ bottom: 8 })

                Text(`维护记录: ${drone.maintenanceLog}`)
                  .fontSize(14)
                  .fontColor('#666666')
                  .width('100%')
                  .margin({ bottom: 8 })

                Text(`操作员ID: ${drone.operatorId}`)
                  .fontSize(14)
                  .fontColor('#666666')
                  .width('100%')
                  .margin({ bottom: 8 })

                Text(`更新时间: ${drone.updateTime}`)
                  .fontSize(12)
                  .fontColor('#999999')
                  .width('100%')

                Button('异常上报')
                  .fontSize(14)
                  .fontColor('#FFFFFF')
                  .backgroundColor('#FF5722')
                  .padding({ left: 16, right: 16, top: 8, bottom: 8 })
                  .borderRadius(8)
                  .margin({ top: 12 })
                  .onClick(() => this.openExceptionDialog(drone))
              }
              .width('100%')
              .padding(16)
              .backgroundColor('#FFFFFF')
              .borderRadius(12)
              .margin({ left: 16, right: 16, top: 12 })
            }
          })
        }
        .width('100%')
        .layoutWeight(1)
      }

      // 底部留白
      Blank()
        .height(24)

      // 异常上报对话框
      if (this.showExceptionDialog) {
        Stack() {
          // 背景遮罩
          Column()
            .width('100%')
            .height('100%')
            .backgroundColor('rgba(0, 0, 0, 0.5)')
            .onClick(() => this.cancelExceptionReport())

          // 对话框内容
          Column() {
            Text('异常上报')
              .fontSize(18)
              .fontWeight(FontWeight.Bold)
              .fontColor('#333333')
              .margin({ bottom: 20 })

            Text(`无人机: ${this.selectedDrone?.droneId} - ${this.selectedDrone?.droneModel}`)
              .fontSize(14)
              .fontColor('#666666')
              .margin({ bottom: 16 })

            Text('异常类型 *')
              .fontSize(14)
              .fontColor('#757575')
              .margin({ bottom: 8 })
              .width('100%')
            Select([
              { value: '交通异常' },
              { value: '设备故障' },
              { value: '天气异常' },
              { value: '其他异常' }
            ])
              .selected(0)
              .value(this.exceptionType)
              .font({ size: 16 })
              .selectedOptionFont({ size: 16 })
              .optionFont({ size: 16 })
              .onSelect((index: number) => {
                this.exceptionType = ['交通异常', '设备故障', '天气异常', '其他异常'][index];
              })
              .width('100%')
              .margin({ bottom: 16 })

            Text('异常详情 *')
              .fontSize(14)
              .fontColor('#333333')
              .margin({ bottom: 8 })

            TextInput({
              placeholder: '请详细描述异常情况',
              text: this.exceptionDetail
            })
              .fontSize(14)
              .padding({ left: 12, right: 12, top: 10, bottom: 10 })
              .backgroundColor('#FFFFFF')
              .border({ width: 1, color: '#E0E0E0' })
              .borderRadius(4)
              .height(100)
              .margin({ bottom: 16 })
              .onChange((value: string) => this.exceptionDetail = value)

            Text('备注')
              .fontSize(14)
              .fontColor('#333333')
              .margin({ bottom: 8 })

            TextInput({
              placeholder: '请输入备注信息（可选）',
              text: this.exceptionRemark
            })
              .fontSize(14)
              .padding({ left: 12, right: 12, top: 10, bottom: 10 })
              .backgroundColor('#FFFFFF')
              .border({ width: 1, color: '#E0E0E0' })
              .borderRadius(4)
              .height(80)
              .margin({ bottom: 24 })
              .onChange((value: string) => this.exceptionRemark = value)

            Row({ space: 12 }) {
              Button('取消')
                .fontSize(14)
                .fontColor('#666666')
                .backgroundColor('#F5F7FA')
                .padding({ left: 24, right: 24, top: 10, bottom: 10 })
                .borderRadius(8)
                .onClick(() => this.cancelExceptionReport())

              Button('提交')
                .fontSize(14)
                .fontColor('#FFFFFF')
                .backgroundColor('#FF5722')
                .padding({ left: 24, right: 24, top: 10, bottom: 10 })
                .borderRadius(8)
                .onClick(() => this.submitExceptionReport())
            }
          }
          .width('80%')
          .padding(24)
          .backgroundColor('#FFFFFF')
          .borderRadius(16)
          .onClick(() => {})
        }
        .position({ x: 0, y: 0 })
        .width('100%')
        .height('100%')
      }


    }
    .width('100%')
    .height('100%')
    .backgroundColor('#F5F7FA')
  }
}
