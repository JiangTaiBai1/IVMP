/**
 * 质检录入页面
 * 用于录入质检数据，支持按质量等级录入数量
 * 支持正常质检录入和次果录入两种模式
 */
import { InfoRow } from '../components/InfoRow';
import router from '@ohos.router';
// import DatabaseManager, { QualityInputData } from '../database/DatabaseManager';

// 质量等级录入类型定义
interface QualityLevelInput {
  level: string;      // 等级名称
  count: number;      // 实际数量
  inputCount: string; // 输入的数量字符串
}

// 质量等级解析类型
interface ParsedQualityLevel {
  level: string;      // 等级名称
  count: number;      // 数量
  inputCount?: number; // 输入数量（可选）
}

@Entry
@Component
struct QualityInput {
  @State taskId: string = '';
  @State productName: string = '';
  @State productType: string = '';
  @State totalCount: number = 0;
  @State completedCount: number = 0;
  @State inputType: string = '';

  @State qualityLevels: QualityLevelInput[] = [];

  async aboutToAppear() {
    // 获取路由参数
    const params = router.getParams();
    if (params) {
      const taskId = Reflect.get(params, 'taskId') as string;
      const type = Reflect.get(params, 'type') as string;
      if (taskId) {
        this.taskId = taskId;
        this.inputType = type || '';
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

    // 如果是次果录入，只显示次果等级
    if (this.inputType === '次果') {
      this.qualityLevels = this.qualityLevels.filter((level: QualityLevelInput): boolean => level.level === '次果');
    }
  }

  // 获取默认质量等级
  getDefaultQualityLevels(): QualityLevelInput[] {
    return [
      { level: '一级', count: 0, inputCount: '0' },
      { level: '二级', count: 0, inputCount: '0' },
      { level: '三级', count: 0, inputCount: '0' },
      { level: '次果', count: 0, inputCount: '0' }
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
        Blank()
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
      }
      .width('100%')
      .padding(15)
      .backgroundColor('#FFFFFF')
      .margin({ top: 10 })

      // 等级录入表格
      Column() {
        Text('等级录入')
          .fontSize(16)
          .fontWeight(FontWeight.Bold)
          .width('100%')
          .margin({ bottom: 15 })

        ForEach(
          this.qualityLevels,
          (level: QualityLevelInput, index: number): void => {
            Row() {
              Text(level.level)
                .fontSize(14)
                .fontColor('#333')
                .width('30%')
              TextInput({
                text: level.inputCount
              })
              .width('60%')
              .height(40)
              .border({ width: 1, color: '#E0E0E0' })
              .borderRadius(4)
              .padding({ left: 10 })
              .onChange((value: string) => {
                this.qualityLevels[index].inputCount = value;
                this.updateCompletedCount();
              })
            }
            .width('100%')
            .margin({ bottom: 10 })
          }
        )

        // 统计信息
        Row() {
          Text('录入总数:')
            .fontSize(14)
            .fontColor('#333')
            .flexGrow(1)
          Text(this.completedCount.toString() + 'kg')
            .fontSize(14)
            .fontWeight(FontWeight.Bold)
            .fontColor('#2196F3')
        }
        .width('100%')
        .margin({ top: 20 })

        Row() {
          Text('剩余数量:')
            .fontSize(14)
            .fontColor('#333')
            .flexGrow(1)
          Text((this.totalCount - this.completedCount).toString() + 'kg')
            .fontSize(14)
            .fontWeight(FontWeight.Bold)
            .fontColor('#FF9800')
        }
        .width('100%')
        .margin({ top: 10 })
      }
      .width('100%')
      .padding(15)
      .backgroundColor('#FFFFFF')
      .margin({ top: 10 })

      // 操作按钮
      Button('保存录入')
        .width('100%')
        .height(45)
        .backgroundColor('#2196F3')
        .margin({ top: 20, bottom: 20 })
        .onClick(() => {
          // 保存录入数据
          this.saveQualityInput();
        })
    }
    .width('100%')
    .height('100%')
    .backgroundColor('#F5F5F5')
  }

  updateCompletedCount() {
    let total = 0;
    for (let level of this.qualityLevels) {
      total += parseInt(level.inputCount) || 0;
    }
    this.completedCount = total;
  }

  async saveQualityInput() {
    // 准备质量等级数据
    interface QualityLevelData {
      level: string;
      count: number;
    }
    const qualityLevelsData: QualityLevelData[] = this.qualityLevels.map((level): QualityLevelData => ({
      level: level.level,
      count: parseInt(level.inputCount) || 0
    }));

    // 暂时禁用数据库操作
    console.log('保存录入数据成功:', this.qualityLevels);
    console.log('保存成功');

    // 返回上一页
    router.back();
  }
}


