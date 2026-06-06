/**
 * 异常上报页面
 * 用于上报各类异常情况，包括品质异常、数量异常、设备故障等
 * 支持选择异常类型、填写异常描述、上传图片等功能
 */
import { InfoRow } from '../components/InfoRow';
import router from '@ohos.router';
// import DatabaseManager, { ExceptionRecord } from '../database/DatabaseManager';

// 异常记录类型定义
interface ExceptionRecord {
  id: string;            // 异常记录ID
  taskId: string;        // 关联任务ID
  type: string;          // 异常类型
  description: string;   // 异常描述
  images: string;        // 图片列表（JSON格式）
  createTime: string;    // 创建时间
}

@Entry
@Component
struct ExceptionReport {
  @State taskId: string = '';
  @State productName: string = '';
  @State productType: string = '';

  @State selectedType: string = '';
  @State exceptionTypes: string[] = ['品质异常', '数量异常', '设备故障', '其他异常'];
  @State description: string = '';
  @State images: string[] = [];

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
        Text('异常上报')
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
      }
      .width('100%')
      .padding(15)
      .backgroundColor('#FFFFFF')
      .margin({ top: 10 })

      // 异常类型选择
      Column() {
        Text('异常类型')
          .fontSize(16)
          .fontWeight(FontWeight.Bold)
          .width('100%')
          .margin({ bottom: 10 })

        Row() {
          ForEach(
            this.exceptionTypes,
            (type: string): void => {
              Text(type)
                .fontSize(14)
                .fontColor(this.selectedType === type ? '#2196F3' : '#666')
                .padding({ left: 15, right: 15, top: 8, bottom: 8 })
                .backgroundColor(this.selectedType === type ? '#E3F2FD' : '#F5F5F5')
                .borderRadius(20)
                .margin({ right: 10 })
                .onClick(() => {
                  this.selectedType = type;
                })
            }
          )
        }
        .width('100%')
        .margin({ bottom: 20 })

        // 异常描述
        Text('异常描述')
          .fontSize(16)
          .fontWeight(FontWeight.Bold)
          .width('100%')
          .margin({ bottom: 10 })

        TextArea({
          text: this.description
        })
        .width('100%')
        .height(120)
        .border({ width: 1, color: '#E0E0E0' })
        .borderRadius(4)
        .padding({ left: 10, top: 10 })
        .onChange((value: string) => {
          this.description = value;
        })

        // 图片上传
        Text('上传图片')
          .fontSize(16)
          .fontWeight(FontWeight.Bold)
          .width('100%')
          .margin({ top: 20, bottom: 10 })

        Row() {
          // 上传按钮
          Column() {
            Text('+')
              .fontSize(30)
              .fontColor('#999')
            Text('添加图片')
              .fontSize(12)
              .fontColor('#999')
              .margin({ top: 5 })
          }
          .width(80)
          .height(80)
          .border({ width: 1, color: '#E0E0E0', style: BorderStyle.Dashed })
          .borderRadius(4)
          .justifyContent(FlexAlign.Center)
          .onClick(() => {
            // 触发图片选择
            console.log('选择图片');
          })

          // 已上传的图片
          ForEach(
            this.images,
            (image: string): void => {
              Image(image)
              .width(80)
              .height(80)
              .margin({ left: 10 })
              .borderRadius(4)
            }
          )
        }
        .width('100%')
        .margin({ top: 10 })
      }
      .width('100%')
      .padding(15)
      .backgroundColor('#FFFFFF')
      .margin({ top: 10 })

      // 提交按钮
      Button('提交异常')
        .width('100%')
        .height(45)
        .backgroundColor('#FF9800')
        .margin({ top: 20, bottom: 20 })
        .onClick(() => {
          // 提交异常
          this.submitException();
        })
    }
    .width('100%')
    .height('100%')
    .backgroundColor('#F5F5F5')
  }

  async submitException() {
    if (!this.selectedType) {
      console.log('请选择异常类型');
      return;
    }

    if (!this.description) {
      console.log('请填写异常描述');
      return;
    }

    // 准备异常数据
    const exceptionData: ExceptionRecord = {
      id: `EXCEPTION${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      taskId: this.taskId,
      type: this.selectedType,
      description: this.description,
      images: JSON.stringify(this.images),
      createTime: new Date().toISOString()
    };

    // 暂时禁用数据库操作
    // 提交异常数据
    console.log('提交异常:', exceptionData);

    // 提交成功后返回上一页
    console.log('异常上报成功');
    router.back();
  }
}


