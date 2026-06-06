// 信息行组件
@Component
export struct InfoRow {
  private label: string = '';
  private value: string = '';

  build() {
    Row() {
      Text(this.label)
        .fontSize(14)
        .fontColor('#666')
        .flexGrow(1)
      Text(this.value)
        .fontSize(14)
        .fontColor('#333')
    }
    .width('100%')
    .padding({ top: 8, bottom: 8 })
    .border({ width: { bottom: 1 }, color: '#F0F0F0' })
  }
}
