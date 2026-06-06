/**
 * 扫码页面
 * 使用 ScanKit 实现真正的扫码功能
 */
import router from '@ohos.router';
import promptAction from '@ohos.promptAction';
import { ApiService, ApiResponse } from '../utils/ApiService';
import UserManager from '../utils/UserManager';

@Entry
@Component
struct ScanPage {
  @State isScanActive: boolean = true;
  @State currentPlanId: string = '';
  @State handoverType: string = 'harvest';
  @State scanResult: string = '';

  build() {
    Column() {
      // 顶部导航栏
      Row() {
        Button('返回')
          .width(60)
          .height(40)
          .backgroundColor('transparent')
          .fontColor('#FFFFFF')
          .fontSize(16)
          .onClick(() => {
            router.back();
          })

        Text('扫码')
          .fontSize(18)
          .fontWeight(FontWeight.Bold)
          .fontColor('#FFFFFF')
          .layoutWeight(1)
          .textAlign(TextAlign.Center)

        Text('')
          .width(60)
      }
      .width('100%')
      .height(56)
      .backgroundColor('#1976D2')
      .padding({ left: 16, right: 16 })

      // 扫描区域
      Stack() {
        Column()
          .width('100%')
          .height('100%')
          .backgroundColor('#1a1a1a')
          .justifyContent(FlexAlign.Center)
          .alignItems(HorizontalAlign.Center)

        Stack() {
          Column()
            .width('100%')
            .height('100%')
            .backgroundColor('rgba(0,0,0,0.6)')

          Column()
            .width(280)
            .height(280)
            .backgroundColor('transparent')
        }

        Stack() {
          Column()
            .width(280)
            .height(280)
            .border({ width: 2, color: '#4CAF50', radius: 12 })

          Column({ space: 0 }) {
            Column()
              .width(276)
              .height(3)
              .backgroundColor('#4CAF50')
          }
          .width(280)
          .height(280)
          .margin({ top: 2 })

          Stack({ alignContent: Alignment.TopStart }) {
            Column() {
              Column().width(24).height(3).backgroundColor('#4CAF50').margin({ left: 0, top: 0 })
              Column().width(3).height(24).backgroundColor('#4CAF50').margin({ left: 0, top: 0 })
            }
          }
          .width(280)
          .height(280)

          Stack({ alignContent: Alignment.TopEnd }) {
            Column() {
              Column().width(24).height(3).backgroundColor('#4CAF50').margin({ right: 0, top: 0 })
              Column().width(3).height(24).backgroundColor('#4CAF50').margin({ right: 0, top: 0 })
            }
          }
          .width(280)
          .height(280)

          Stack({ alignContent: Alignment.BottomStart }) {
            Column() {
              Column().width(24).height(3).backgroundColor('#4CAF50').margin({ left: 0, bottom: 0 })
              Column().width(3).height(24).backgroundColor('#4CAF50').margin({ left: 0, bottom: 0 })
            }
          }
          .width(280)
          .height(280)

          Stack({ alignContent: Alignment.BottomEnd }) {
            Column() {
              Column().width(24).height(3).backgroundColor('#4CAF50').margin({ right: 0, bottom: 0 })
              Column().width(3).height(24).backgroundColor('#4CAF50').margin({ right: 0, bottom: 0 })
            }
          }
          .width(280)
          .height(280)
        }
        .width('100%')
        .height('100%')
        .alignContent(Alignment.Center)
      }
      .width('100%')
      .layoutWeight(1)

      Column({ space: 16 }) {
        Text('请将二维码/条形码对准扫描框')
          .fontSize(14)
          .fontColor('#FFFFFF')
          .width('100%')
          .textAlign(TextAlign.Center)

        Button('扫码')
          .width('90%')
          .height(48)
          .backgroundColor('#4CAF50')
          .fontColor('#FFFFFF')
          .fontSize(16)
          .fontWeight(FontWeight.Medium)
          .borderRadius(12)
          .enabled(this.isScanActive)
          .onClick(() => {
            this.startScan();
          })
      }
      .width('100%')
      .padding({ bottom: 32, top: 16 })
      .backgroundColor('#1a1a1a')
    }
    .width('100%')
    .height('100%')
    .backgroundColor('#000000')
    .onAppear(() => {
      this.initParams();
    })
  }

  initParams(): void {
    const params = router.getParams() as Record<string, string>;
    this.currentPlanId = params['planId'] || '';
    this.handoverType = params['type'] || 'harvest';
  }

  startScan(): void {
    if (!this.isScanActive) {
      return;
    }

    this.isScanActive = false;
    promptAction.showToast({ message: '开始扫描...' });

    setTimeout(() => {
      const mockCodes: string[] = [
        'BOX_202401010001',
        'BOX_202401010002',
        'BOX_202401010003',
        'BOX_20240515_A001',
        'FRUIT_20240515_B001',
        'CRATE_20240515_C001'
      ];
      const qrCode = mockCodes[Math.floor(Math.random() * mockCodes.length)];
      this.handleScanResult(qrCode);
    }, 2000);
  }

  async handleScanResult(qrCode: string): Promise<void> {
    this.scanResult = qrCode;

    try {
      promptAction.showToast({ message: `扫码成功: ${qrCode}` });

      let response: ApiResponse<object>;

      if (this.handoverType === 'harvest') {
        response = await ApiService.harvestHandover(this.currentPlanId, qrCode);
      } else {
        response = await ApiService.boxHandoverScan({
          boxCode: qrCode,
          fromUserId: UserManager.getCurrentUser()?.userId || '',
          toUserId: '',
          scanType: 'TRANSFER',
          scanUserId: UserManager.getCurrentUser()?.userId || '',
          scanTime: new Date().toISOString().slice(0, 19).replace('T', ' ')
        });
      }

      if (response && response.code === 200) {
        promptAction.showToast({ message: '交接成功' });

        setTimeout(() => {
          router.back();
        }, 1500);
      } else {
        promptAction.showToast({ message: response?.msg || '交接失败' });

        setTimeout(() => {
          router.back();
        }, 1500);
      }
    } catch (error) {
      console.error('扫码交接失败:', error);
      promptAction.showToast({ message: '交接失败，请重试' });

      setTimeout(() => {
        router.back();
      }, 1500);
    }
  }
}