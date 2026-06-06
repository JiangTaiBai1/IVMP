/**
 * 设置页面
 * 提供修改密码和退出登录功能
 */
import router from '@ohos.router';
import promptAction from '@ohos.promptAction';
import UserManager from '../utils/UserManager';
import { ApiService } from '../utils/ApiService';

@Entry
@Component
struct SettingsPage {
  @State showLogoutDialog: boolean = false;
  @State showChangePasswordDialog: boolean = false;
  @State oldPassword: string = '';
  @State newPassword: string = '';
  @State confirmPassword: string = '';
  @State passwordError: string = '';

  build() {
    Stack() {
      Column() {
        Row() {
          Button('返回')
            .fontSize(16)
            .fontColor('#333')
            .backgroundColor('transparent')
            .onClick(() => {
              router.back();
            })

          Text('设置')
            .fontSize(18)
            .fontWeight(FontWeight.Bold)
            .fontColor('#333')
            .layoutWeight(1)
            .textAlign(TextAlign.Center)

          Blank()
            .width(60)
        }
        .width('100%')
        .padding({ top: 20, bottom: 16, left: 16, right: 16 })
        .backgroundColor('#FFFFFF')

        Column({ space: 1 }) {
          Row() {
            Text('🔒')
              .fontSize(20)
              .margin({ right: 12 })

            Text('修改密码')
              .fontSize(16)
              .fontColor('#333')
              .layoutWeight(1)

            Text('›')
              .fontSize(20)
              .fontColor('#CCCCCC')
          }
          .width('100%')
          .padding({ left: 16, right: 16, top: 16, bottom: 16 })
          .backgroundColor('#FFFFFF')
          .onClick(() => {
            this.showChangePasswordDialog = true;
          })

          Row() {
            Text('📦')
              .fontSize(20)
              .margin({ right: 12 })

            Text('退出登录')
              .fontSize(16)
              .fontColor('#FF5252')
              .layoutWeight(1)

            Text('›')
              .fontSize(20)
              .fontColor('#CCCCCC')
          }
          .width('100%')
          .padding({ left: 16, right: 16, top: 16, bottom: 16 })
          .backgroundColor('#FFFFFF')
          .onClick(() => {
            this.showLogoutDialog = true;
          })
        }
        .width('100%')

        Blank()
          .layoutWeight(1)
      }
      .width('100%')
      .height('100%')
      .backgroundColor('#F5F7FA')

      // 退出登录确认对话框
      if (this.showLogoutDialog) {
        this.LogoutConfirmDialog()
      }

      // 修改密码对话框
      if (this.showChangePasswordDialog) {
        this.ChangePasswordDialog()
      }
    }
    .width('100%')
    .height('100%')
  }

  // 退出登录确认对话框
  @Builder
  LogoutConfirmDialog() {
    Column() {
      // 遮罩层
      Column()
        .width('100%')
        .height('100%')
        .backgroundColor('rgba(0,0,0,0.5)')
        .onClick(() => {
          this.showLogoutDialog = false;
        })

      // 对话框内容
      Column({ space: 16 }) {
        Text('确认退出')
          .fontSize(18)
          .fontWeight(FontWeight.Bold)
          .fontColor('#333')

        Text('确定要退出登录吗？')
          .fontSize(14)
          .fontColor('#666')

        // 按钮
        Row({ space: 16 }) {
          Button('取消')
            .width(100)
            .height(40)
            .backgroundColor('#999')
            .onClick(() => {
              this.showLogoutDialog = false;
            })

          Button('确认退出')
            .width(100)
            .height(40)
            .backgroundColor('#FF5252')
            .onClick(() => {
              this.showLogoutDialog = false;
              this.logout();
            })
        }
        .margin({ top: 16 })
      }
      .width('80%')
      .padding(24)
      .backgroundColor('#FFFFFF')
      .borderRadius(12)
      .position({ x: '10%', y: '40%' })
    }
    .width('100%')
    .height('100%')
    .position({ x: 0, y: 0 })
    .zIndex(200)
  }

  // 修改密码
  async changePassword(): Promise<void> {
    // 重置错误信息
    this.passwordError = '';

    // 验证输入
    if (!this.oldPassword) {
      this.passwordError = '请输入原密码';
      return;
    }

    if (!this.newPassword) {
      this.passwordError = '请输入新密码';
      return;
    }

    if (this.newPassword.length < 6) {
      this.passwordError = '新密码长度至少6位';
      return;
    }

    if (this.newPassword !== this.confirmPassword) {
      this.passwordError = '两次输入的密码不一致';
      return;
    }

    try {
      // 获取当前用户信息
      const currentUser = UserManager.getCurrentUser();
      if (!currentUser || !currentUser.userId) {
        this.passwordError = '用户未登录';
        return;
      }

      // 调用ApiService修改密码（使用正确的接口）
      const response = await ApiService.changePassword(currentUser.userId, this.oldPassword, this.newPassword);

      if (response.code === 200) {
        promptAction.showToast({ message: '密码修改成功' });
        this.showChangePasswordDialog = false;
        // 重置输入
        this.oldPassword = '';
        this.newPassword = '';
        this.confirmPassword = '';
      } else {
        this.passwordError = response.msg || '修改密码失败';
      }
    } catch (error) {
      console.error('修改密码失败:', error);
      this.passwordError = '修改密码失败，请稍后重试';
    }
  }

  // 修改密码对话框
  @Builder
  ChangePasswordDialog() {
    Column() {
      // 遮罩层
      Column()
        .width('100%')
        .height('100%')
        .backgroundColor('rgba(0,0,0,0.5)')
        .onClick(() => {
          this.showChangePasswordDialog = false;
        })

      // 对话框内容
      Column({ space: 16 }) {
        Text('修改密码')
          .fontSize(18)
          .fontWeight(FontWeight.Bold)
          .fontColor('#333')

        // 原密码输入
        Column() {
          Text('原密码')
            .fontSize(14)
            .fontColor('#666')
            .margin({ bottom: 8 })
          TextInput({
            placeholder: '请输入原密码',
            text: this.oldPassword
          })
            .width('100%')
            .height(48)
            .padding({ left: 12, right: 12 })
            .backgroundColor('#F5F5F5')
            .borderRadius(8)
            .onChange((value: string) => {
              this.oldPassword = value;
            })
        }

        // 新密码输入
        Column() {
          Text('新密码')
            .fontSize(14)
            .fontColor('#666')
            .margin({ bottom: 8 })
          TextInput({
            placeholder: '请输入新密码',
            text: this.newPassword
          })
            .width('100%')
            .height(48)
            .padding({ left: 12, right: 12 })
            .backgroundColor('#F5F5F5')
            .borderRadius(8)
            .onChange((value: string) => {
              this.newPassword = value;
            })
        }

        // 确认密码输入
        Column() {
          Text('确认密码')
            .fontSize(14)
            .fontColor('#666')
            .margin({ bottom: 8 })
          TextInput({
            placeholder: '请再次输入新密码',
            text: this.confirmPassword
          })
            .width('100%')
            .height(48)
            .padding({ left: 12, right: 12 })
            .backgroundColor('#F5F5F5')
            .borderRadius(8)
            .onChange((value: string) => {
              this.confirmPassword = value;
            })
        }

        // 错误信息
        if (this.passwordError) {
          Text(this.passwordError)
            .fontSize(12)
            .fontColor('#FF5252')
            .width('100%')
            .textAlign(TextAlign.Start)
        }

        // 按钮
        Row({ space: 16 }) {
          Button('取消')
            .width(100)
            .height(40)
            .backgroundColor('#999')
            .onClick(() => {
              this.showChangePasswordDialog = false;
              // 重置输入
              this.oldPassword = '';
              this.newPassword = '';
              this.confirmPassword = '';
              this.passwordError = '';
            })

          Button('确认修改')
            .width(100)
            .height(40)
            .backgroundColor('#4CAF50')
            .onClick(async () => {
              await this.changePassword();
            })
        }
        .margin({ top: 8 })
      }
      .width('80%')
      .padding(24)
      .backgroundColor('#FFFFFF')
      .borderRadius(12)
      .position({ x: '10%', y: '30%' })
    }
    .width('100%')
    .height('100%')
    .position({ x: 0, y: 0 })
    .zIndex(200)
  }

  logout(): void {
    UserManager.logout();
  }
}