import promptAction from '@ohos.promptAction';
import { ApiService, AttendancePunchRequest } from '../utils/ApiService';
import UserManager from '../utils/UserManager';
import geoLocationManager from '@ohos.geoLocationManager';
import { hilog } from '@kit.PerformanceAnalysisKit';

const DOMAIN = 0x0000;
const TAG = 'AttendanceCard';

// 位置信息接口
interface LocationInfo {
  latitude: number;
  longitude: number;
  address: string;
}

// 位置请求接口
interface LocationRequest {
  priority: number;
  timeout: number;
}

// 位置接口
interface Location {
  latitude: number;
  longitude: number;
  accuracy: number;
  altitude: number;
  speed: number;
  direction: number;
  timeStamp: number;
}

// 打卡卡片组件
@Component
export struct AttendanceCard {
  @State isPunchedIn: boolean = false;
  @State todayPunchTime: string = '';
  @State punchLoading: boolean = false;
  @State locationLoading: boolean = false;

  aboutToAppear(): void {
    hilog.info(DOMAIN, TAG, 'AttendanceCard aboutToAppear 被调用');
    this.loadPunchState();
  }

  // 获取格式化日期（YYYY-MM-DD）
  getFormattedDate(): string {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  // 加载打卡状态
  async loadPunchState(): Promise<void> {
    try {
      const punchState = await UserManager.getPunchStateAsync();
      const today = this.getFormattedDate();
      
      hilog.info(DOMAIN, TAG, '=== 加载打卡状态 ===');
      hilog.info(DOMAIN, TAG, 'punchState: %{public}s', punchState ? JSON.stringify(punchState) : 'null');
      hilog.info(DOMAIN, TAG, 'today: %{public}s', today);
      
      if (punchState) {
        hilog.info(DOMAIN, TAG, 'punchState.date: %{public}s', punchState.date);
        hilog.info(DOMAIN, TAG, '日期匹配: %{public}s', punchState.date === today);
      }
      
      if (punchState && punchState.date === today) {
        this.isPunchedIn = punchState.isPunchedIn;
        this.todayPunchTime = punchState.punchTime || '';
        hilog.info(DOMAIN, TAG, '加载成功 - isPunchedIn: %{public}s, todayPunchTime: %{public}s', this.isPunchedIn, this.todayPunchTime);
      } else {
        this.isPunchedIn = false;
        this.todayPunchTime = '';
        hilog.info(DOMAIN, TAG, '日期不匹配或无缓存，重置状态');
      }
      hilog.info(DOMAIN, TAG, '最终状态 - isPunchedIn: %{public}s', this.isPunchedIn);
    } catch (error) {
      hilog.error(DOMAIN, TAG, '加载打卡状态失败: %{public}s', JSON.stringify(error));
    }
  }

  // 保存打卡状态
  savePunchState(isPunched: boolean, punchTime: string): void {
    const today = this.getFormattedDate();
    UserManager.setPunchState({
      isPunchedIn: isPunched,
      punchTime: punchTime,
      date: today
    });
    hilog.info(DOMAIN, TAG, '打卡状态已保存 - isPunched: %{public}s, punchTime: %{public}s, date: %{public}s', isPunched, punchTime, today);
  }

  // 暂时注释掉时间限制，以便调试
  isInWorkPunchInWindow(now: Date): boolean {
    // const totalMinutes = now.getHours() * 60 + now.getMinutes();
    // const morningStart = 8 * 60;
    // const morningEnd = 9 * 60;
    // const afternoonStart = 13 * 60 + 30;
    // const afternoonEnd = 14 * 60;
    // const inMorningWindow = totalMinutes >= morningStart && totalMinutes <= morningEnd;
    // const inAfternoonWindow = totalMinutes >= afternoonStart && totalMinutes <= afternoonEnd;
    // return inMorningWindow || inAfternoonWindow;
    return true; // 始终返回true，允许在任何时间打卡
  }

  // 暂时注释掉时间限制，以便调试
  isInWorkPunchOutWindow(now: Date): boolean {
    // const hour = now.getHours();
    // const minute = now.getMinutes();
    // const noonWindow = hour === 12;
    // const eveningWindow = hour > 17 || (hour === 17 && minute >= 30);
    // return noonWindow || eveningWindow;
    return true; // 始终返回true，允许在任何时间打卡
  }

  // 获取当前位置信息
  async getCurrentLocation(): Promise<LocationInfo> {
    const defaultLocation: LocationInfo = {
      latitude: 31.0433,
      longitude: 109.5517,
      address: '重庆市奉节县'
    };

    return new Promise((resolve) => {
      try {
        const locationRequest: LocationRequest = {
          priority: 1,
          timeout: 10000
        };
        
        geoLocationManager.getCurrentLocation(locationRequest, (err: Error, location: Location) => {
          if (err) {
            console.error('获取位置失败:', err);
            resolve(defaultLocation);
            return;
          }
          
          if (location && location.latitude !== undefined && location.longitude !== undefined) {
            console.info('获取位置成功:', JSON.stringify(location));
            resolve({
              latitude: location.latitude,
              longitude: location.longitude,
              address: `纬度: ${location.latitude.toFixed(4)}, 经度: ${location.longitude.toFixed(4)}`
            });
          } else {
            console.error('获取位置失败: 位置信息为空');
            resolve(defaultLocation);
          }
        });
      } catch (error) {
        console.error('获取位置信息失败:', error);
        resolve(defaultLocation);
      }
    });
  }

  // 上班打卡
  async handlePunchIn(): Promise<void> {
    if (this.isPunchedIn) {
      promptAction.showToast({ message: '您已经上班打卡了' });
      return;
    }

    const now = new Date();
    if (!this.isInWorkPunchInWindow(now)) {
      promptAction.showToast({ message: '上班打卡时间仅支持 08:00-09:00 或 13:30-14:00' });
      return;
    }

    const token = UserManager.getAuthToken();
    if (!token) {
      promptAction.showToast({ message: '获取用户账户异常，请重新登录' });
      return;
    }

    this.punchLoading = true;
    this.locationLoading = true;
    try {
      // 获取当前位置信息
      const location = await this.getCurrentLocation();
      
      const currentDate = new Date();
      const punchData: AttendancePunchRequest = {
        punchType: 'IN',
        latitude: location.latitude,
        longitude: location.longitude,
        address: location.address,
        deviceInfo: 'HarmonyOS; Mobile',
        source: 'MOBILE'
      };

      const response = await ApiService.attendancePunch(punchData, token);
      if (response.code === 200) {
        this.isPunchedIn = true;
        this.todayPunchTime = currentDate.toLocaleTimeString('zh-CN', {
          hour: '2-digit',
          minute: '2-digit'
        });
        this.savePunchState(true, this.todayPunchTime);
        
        // 验证状态是否被正确保存
        const savedState = UserManager.getPunchState();
        hilog.info(DOMAIN, TAG, '=== 打卡成功后验证 ===');
        hilog.info(DOMAIN, TAG, '保存后的状态: %{public}s', savedState ? JSON.stringify(savedState) : 'null');
        hilog.info(DOMAIN, TAG, 'isPunchedIn: %{public}s', this.isPunchedIn);
        
        promptAction.showToast({ message: '上班打卡成功！' });
      } else {
        promptAction.showToast({ message: response.msg || '打卡失败' });
      }
    } catch (error) {
      console.error('上班打卡失败:', error);
      promptAction.showToast({ message: '打卡失败，请重试' });
    } finally {
      this.punchLoading = false;
      this.locationLoading = false;
    }
  }

  // 下班打卡
  async handlePunchOut(): Promise<void> {
    if (!this.isPunchedIn) {
      promptAction.showToast({ message: '请先进行上班打卡，再进行下班打卡' });
      return;
    }

    const now = new Date();
    if (!this.isInWorkPunchOutWindow(now)) {
      promptAction.showToast({ message: '下班打卡时间仅支持 12:00-12:59 或 17:30 之后' });
      return;
    }

    const token = UserManager.getAuthToken();
    if (!token) {
      promptAction.showToast({ message: '获取用户账户异常，请重新登录' });
      return;
    }

    this.punchLoading = true;
    this.locationLoading = true;
    try {
      // 获取当前位置信息
      const location = await this.getCurrentLocation();
      
      const punchData: AttendancePunchRequest = {
        punchType: 'OUT',
        latitude: location.latitude,
        longitude: location.longitude,
        address: location.address,
        deviceInfo: 'HarmonyOS; Mobile',
        source: 'MOBILE'
      };

      const response = await ApiService.attendancePunch(punchData, token);
      if (response.code === 200) {
        this.isPunchedIn = false;
        this.todayPunchTime = '';
        this.savePunchState(false, '');
        promptAction.showToast({ message: '下班打卡成功！' });
      } else {
        promptAction.showToast({ message: response.msg || '打卡失败' });
      }
    } catch (error) {
      console.error('下班打卡失败:', error);
      promptAction.showToast({ message: '打卡失败，请重试' });
    } finally {
      this.punchLoading = false;
      this.locationLoading = false;
    }
  }

  build() {
    Column({ space: 12 }) {
      // 标题和状态
      Row() {
        Text('考勤打卡')
          .fontSize(18)
          .fontWeight(FontWeight.Bold)
          .fontColor('#333')
          .layoutWeight(1)

        if (this.isPunchedIn) {
          Row({ space: 4 }) {
            Circle()
              .width(8)
              .height(8)
              .fill('#4CAF50')
            Text('已上班')
              .fontSize(14)
              .fontColor('#4CAF50')
          }
        } else {
          Row({ space: 4 }) {
            Circle()
              .width(8)
              .height(8)
              .fill('#FF9800')
            Text('未打卡')
              .fontSize(14)
              .fontColor('#FF9800')
          }
        }
      }
      .width('100%')
      .padding({ left: 16, right: 16, top: 16 })

      // 打卡按钮区域
      Row({ space: 16 }) {
        // 上班打卡按钮
        Column({ space: 8 }) {
          Button(this.isPunchedIn ? '已上班' : '上班打卡')
            .width(120)
            .height(120)
            .backgroundColor(this.isPunchedIn ? '#E0E0E0' : '#2196F3')
            .fontColor(this.isPunchedIn ? '#999' : '#FFFFFF')
            .fontSize(16)
            .fontWeight(FontWeight.Bold)
            .borderRadius(60)
            .enabled(!this.isPunchedIn && !this.punchLoading)
            .onClick(() => this.handlePunchIn())

          if (this.isPunchedIn && this.todayPunchTime) {
            Text(this.todayPunchTime)
              .fontSize(12)
              .fontColor('#666')
          } else {
            Text('点击打卡')
              .fontSize(12)
              .fontColor('#999')
          }
        }
        .layoutWeight(1)
        .alignItems(HorizontalAlign.Center)

        // 下班打卡按钮
        Column({ space: 8 }) {
          Button(this.isPunchedIn ? '下班打卡' : '未上班')
            .width(120)
            .height(120)
            .backgroundColor(this.isPunchedIn ? '#4CAF50' : '#E0E0E0')
            .fontColor(this.isPunchedIn ? '#FFFFFF' : '#999')
            .fontSize(16)
            .fontWeight(FontWeight.Bold)
            .borderRadius(60)
            .enabled(this.isPunchedIn && !this.punchLoading)
            .onClick(() => this.handlePunchOut())

          Text(this.isPunchedIn ? '点击下班' : '请先上班')
            .fontSize(12)
            .fontColor(this.isPunchedIn ? '#4CAF50' : '#999')
        }
        .layoutWeight(1)
        .alignItems(HorizontalAlign.Center)
      }
      .width('100%')
      .padding({ left: 16, right: 16, bottom: 16 })

      // 加载提示
      if (this.locationLoading) {
        Text('获取位置中...')
          .fontSize(14)
          .fontColor('#2196F3')
          .width('100%')
          .textAlign(TextAlign.Center)
          .padding({ bottom: 16 })
      } else if (this.punchLoading) {
        Text('打卡中...')
          .fontSize(14)
          .fontColor('#2196F3')
          .width('100%')
          .textAlign(TextAlign.Center)
          .padding({ bottom: 16 })
      }
    }
    .width('100%')
    .backgroundColor('#FFFFFF')
    .borderRadius(12)
    .margin({ left: 16, right: 16, top: 16 })
  }
}
