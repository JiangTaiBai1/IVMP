/**
 * 任务分配页面
 * 用于将任务分配给分果员或分果厂合作方
 * 支持选择分配类型和具体人员/工厂
 */
import { InfoRow } from '../components/InfoRow';

// 人员类型定义
interface Staff {
  id: string;       // 人员ID
  name: string;     // 人员名称
  selected: boolean; // 是否被选中
}

// 工厂类型定义
interface Factory {
  id: string;       // 工厂ID
  name: string;     // 工厂名称
  selected: boolean; // 是否被选中
}

@Entry
@Component
struct TaskAssign {
  @State taskId: string = '4';
  @State productName: string = '苹果';
  @State productType: string = '红富士';
  @State totalCount: number = 800;

  @State assignType: string = '分果员';
  @State assignTypes: string[] = ['分果员', '分果厂合作方'];

  @State staffList: Staff[] = [
    { id: '1', name: '李分果', selected: false },
    { id: '2', name: '王分果', selected: false },
    { id: '3', name: '张分果', selected: false }
  ];
  
  @State factoryList: Factory[] = [
    { id: '1', name: '江西分果厂A', selected: false },
    { id: '2', name: '新疆分果厂B', selected: false },
    { id: '3', name: '山东分果厂C', selected: false }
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
        Text('任务分配')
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
      }
      .width('100%')
      .padding(15)
      .backgroundColor('#FFFFFF')
      .margin({ top: 10 })

      // 分配类型选择
      Column() {
        Text('分配类型')
          .fontSize(16)
          .fontWeight(FontWeight.Bold)
          .width('100%')
          .margin({ bottom: 10 })

        Row() {
          ForEach(
            this.assignTypes,
            (type: string): void => {
              Text(type)
                .fontSize(14)
                .fontColor(this.assignType === type ? '#2196F3' : '#666')
                .padding({ left: 20, right: 20, top: 10, bottom: 10 })
                .backgroundColor(this.assignType === type ? '#E3F2FD' : '#F5F5F5')
                .borderRadius(20)
                .margin({ right: 10 })
                .onClick(() => {
                  this.assignType = type;
                })
            }
          )
        }
        .width('100%')
        .margin({ bottom: 20 })

        // 分配对象选择
        Text('分配对象')
          .fontSize(16)
          .fontWeight(FontWeight.Bold)
          .width('100%')
          .margin({ bottom: 10 })

        if (this.assignType === '分果员') {
          ForEach(
            this.staffList,
            (staff: Staff, index: number): void => {
              Row() {
                Checkbox()
                  .width(20)
                  .height(20)
                  .margin({ right: 10 })
                  .onChange((isChecked: boolean) => {
                    this.staffList[index].selected = isChecked;
                  })
                Text(staff.name)
                  .fontSize(14)
                  .fontColor('#333')
                  .flexGrow(1)
              }
              .width('100%')
              .padding({ top: 10, bottom: 10 })
              .border({ width: { bottom: 1 }, color: '#F0F0F0' })
            }
          )
        } else {
          ForEach(
            this.factoryList,
            (factory: Factory, index: number): void => {
              Row() {
                Checkbox()
                  .width(20)
                  .height(20)
                  .margin({ right: 10 })
                  .onChange((isChecked: boolean) => {
                    this.factoryList[index].selected = isChecked;
                  })
                Text(factory.name)
                  .fontSize(14)
                  .fontColor('#333')
                  .flexGrow(1)
              }
              .width('100%')
              .padding({ top: 10, bottom: 10 })
              .border({ width: { bottom: 1 }, color: '#F0F0F0' })
            }
          )
        }
      }
      .width('100%')
      .padding(15)
      .backgroundColor('#FFFFFF')
      .margin({ top: 10 })

      // 提交按钮
      Button('确认分配')
        .width('100%')
        .height(45)
        .backgroundColor('#2196F3')
        .margin({ top: 20, bottom: 20 })
        .onClick(() => {
          // 提交分配结果
          this.submitAssign();
        })
    }
    .width('100%')
    .height('100%')
    .backgroundColor('#F5F5F5')
  }

  submitAssign() {
    let selectedItems: (Staff | Factory)[] = [];
    
    if (this.assignType === '分果员') {
      selectedItems = this.staffList.filter(item => item.selected);
    } else {
      selectedItems = this.factoryList.filter(item => item.selected);
    }

    if (selectedItems.length === 0) {
      console.log('请选择分配对象');
      return;
    }

    // 提交分配结果
    console.log('提交分配结果:', {
      taskId: this.taskId,
      assignType: this.assignType,
      selectedItems: selectedItems
    });

    // 提交成功后返回上一页
    console.log('任务分配成功');
  }
}


