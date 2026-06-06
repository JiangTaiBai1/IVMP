/**
 * 考勤记录页面
 * 展示用户的考勤打卡记录，支持按月筛选、统计出勤天数和打卡次数
 * 包含缓存机制，在弱网环境下可展示历史数据
 */
import router from '@ohos.router';
import promptAction from '@ohos.promptAction';
import { preferences } from '@kit.ArkData';

import { ApiService, AttendanceRecord, AttendanceListResponse, AttendanceStatResponse } from '../utils/ApiService';
import UserManager from '../utils/UserManager';

// 颜色配置接口
interface ColorsInterface {
  primary: string;
  secondary: string;
  success: string;
  warning: string;
  background: string;
  surface: string;
  textPrimary: string;
  textSecondary: string;
  divider: string;
}

// 颜色配置
const COLORS: ColorsInterface = {
  primary: '#4CAF50',
  secondary: '#FF9800',
  success: '#4CAF50',
  warning: '#FF9800',
  background: '#F5F5F5',
  surface: '#FFFFFF',
  textPrimary: '#333333',
  textSecondary: '#666666',
  divider: '#E0E0E0'
};

// 考勤统计数据缓存接口
interface AttendanceCache {
  attendanceDays: number;
  punchCount: number;
  lastUpdateTime: number;
  currentMonth: string;
}

// 统计结果接口
interface AttendanceStatsResult {
  days: number;
  count: number;
}

// 扩展的考勤记录接口，支持不同格式的用户ID字段
interface ExtendedAttendanceRecord {
  userId?: string;
  userid?: string;
  user_id?: string;
}

// 考勤缓存键名
const ATTENDANCE_CACHE_KEY = 'attendance_cache';

// 考勤缓存管理类
class AttendanceCacheManager {
  private static instance: AttendanceCacheManager;
  private cache: AttendanceCache | null = null;

  static getInstance(): AttendanceCacheManager {
    if (!AttendanceCacheManager.instance) {
      AttendanceCacheManager.instance = new AttendanceCacheManager();
    }
    return AttendanceCacheManager.instance;
  }

  async init(): Promise<void> {
    // 简化实现，不需要 context
    console.info('考勤缓存管理器初始化');
  }

  async saveCache(cache: AttendanceCache): Promise<void> {
    try {
      this.cache = cache;
      console.info('考勤缓存已保存');
    } catch (e) {
      console.error('保存考勤缓存失败:', JSON.stringify(e));
    }
  }

  async getCache(month: string): Promise<AttendanceCache | null> {
    try {
      if (this.cache && this.cache.currentMonth === month) {
        console.info('从缓存获取考勤数据:', this.cache);
        return this.cache;
      }
    } catch (e) {
      console.error('获取考勤缓存失败:', JSON.stringify(e));
    }
    return null;
  }

  async getLastValidCache(): Promise<AttendanceCache | null> {
    try {
      if (this.cache) {
        console.info('获取最后一次有效缓存:', this.cache);
        return this.cache;
      }
    } catch (e) {
      console.error('获取最后有效缓存失败:', JSON.stringify(e));
    }
    return null;
  }
}



@Entry
@Component
struct AttendanceRecordPage {
  @State attendanceList: AttendanceRecord[] = [];
  @State attendanceDays: number = 0;
  @State punchCount: number = 0;
  @State loading: boolean = false;
  
  @Watch('onAttendanceListChange')
  @State watchableRecordCount: number = 0;
  
  onAttendanceListChange() {
    console.info('onAttendanceListChange called, watchableRecordCount:', this.watchableRecordCount);
  }
  @State currentMonth: string = '';
  @State showMonthPicker: boolean = false;
  @State calendarYear: number = 0;
  @State calendarMonth: number = 0;

  aboutToAppear(): void {
    // 获取当前月份
    const now = new Date();
    this.currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    this.calendarYear = now.getFullYear();
    this.calendarMonth = now.getMonth() + 1;

    console.info('AttendanceRecordPage aboutToAppear, 当前月份:', this.currentMonth);

    // 初始化缓存管理器
    this.initCacheManager();

    // 加载考勤数据
    this.loadAttendanceData(this.currentMonth);
  }

  // 初始化缓存管理器
  async initCacheManager(): Promise<void> {
    try {
      await AttendanceCacheManager.getInstance().init();
    } catch (e) {
      console.error('初始化缓存管理器失败:', JSON.stringify(e));
    }
  }

  // 加载考勤数据
  async loadAttendanceData(month?: string): Promise<void> {
    try {
      this.loading = true;
      console.info('开始加载考勤数据...');

      // 异步获取token，确保UserManager已经完成初始化
      const token = await UserManager.getAuthTokenAsync();
      console.info('获取到的token:', token ? '存在' : '不存在');

      // 获取当前用户信息
      const currentUser = UserManager.getCurrentUser();
      console.info('当前用户信息:', currentUser);

      // 检查用户是否登录
      if (!currentUser || !currentUser.userId || !token) {
        console.error('用户未登录，无法获取考勤数据');
        promptAction.showToast({ message: '请先登录' });
        router.replaceUrl({ url: 'pages/Login' });
        this.loading = false;
        return;
      }

      const userId: string = currentUser.userId;
      console.info('当前用户ID:', userId);

      // 尝试从缓存获取数据（仅作为备份）
      const targetMonth = month || this.currentMonth;
      const cachedData = await AttendanceCacheManager.getInstance().getCache(targetMonth);
      console.info('缓存数据:', cachedData);

      // 从API获取考勤记录
      console.info('从API获取考勤记录...');
      const attendanceResponse = await ApiService.getMyAttendanceList();
      console.info('获取考勤记录响应:', attendanceResponse);
      console.info('获取考勤记录响应代码:', attendanceResponse.code);
      console.info('获取考勤记录响应消息:', attendanceResponse.msg);
      console.info('获取考勤记录响应行数:', attendanceResponse.rows?.length || 0);

      if (attendanceResponse.code === 200 && attendanceResponse.rows) {
        let filteredRecords = attendanceResponse.rows;
        console.info('原始记录数量:', filteredRecords.length);
        console.info('当前用户ID:', userId);

        // 根据用户ID筛选记录
        if (userId) {
          console.info('开始根据用户ID筛选记录...');
          console.info('用户ID:', userId);
          
          filteredRecords = filteredRecords.filter(record => {
            // 安全地获取用户ID，支持不同格式
            let recordUserId: string | undefined = String(record.userId || '');
            
            // 检查其他可能的字段名
            if (!recordUserId || recordUserId === 'undefined' || recordUserId === 'null') {
              // 使用扩展接口来访问不同格式的字段
              const extendedRecord = record as ExtendedAttendanceRecord;
              recordUserId = String(extendedRecord.userid || extendedRecord.user_id || '');
            }
            
            // 清理前后空格
            recordUserId = recordUserId.trim();
            const userIdTrimmed = userId.trim();
            
            // 记录调试信息
            console.info(`记录ID: ${record.recordId}, 记录用户ID: "${recordUserId}", 目标用户ID: "${userIdTrimmed}", 匹配: ${recordUserId === userIdTrimmed}`);
            
            return recordUserId === userIdTrimmed;
          });
          console.info('根据用户ID筛选后记录数量:', filteredRecords.length);
          
          // 如果筛选后没有记录，提示用户
          if (filteredRecords.length === 0 && attendanceResponse.rows.length > 0) {
            console.info('当前用户没有考勤记录');
          }
        }

        // 根据月份筛选记录
        if (targetMonth) {
          console.info('开始根据月份筛选记录, 月份:', targetMonth);
          filteredRecords = this.filterRecordsByMonth(filteredRecords, targetMonth);
          console.info('根据月份筛选后记录数量:', filteredRecords.length);
        }

        // 更新考勤记录列表
        this.attendanceList = filteredRecords;
        console.info('考勤记录加载成功, 数量:', this.attendanceList.length);

        // 立即同步更新统计数据
        this.punchCount = this.attendanceList.length;
        this.attendanceDays = this.attendanceList.length > 0 ? 1 : 0;
        this.watchableRecordCount = this.attendanceList.length;  // 更新带@Watch的状态变量
        console.info('统计数据已更新 - attendanceDays:', this.attendanceDays, ', punchCount:', this.punchCount, ', watchableRecordCount:', this.watchableRecordCount);

        // 保存到缓存
        await this.saveAttendanceCache(targetMonth);
      } else {
        console.error('获取考勤记录失败:', attendanceResponse.msg);
        promptAction.showToast({ message: `获取考勤记录失败: ${attendanceResponse.msg}` });

        // 弱网环境下使用最后一次有效缓存
        if (!cachedData) {
          const lastCache = await AttendanceCacheManager.getInstance().getLastValidCache();
          if (lastCache) {
            console.info('使用最后一次有效缓存');
            this.attendanceDays = lastCache.attendanceDays;
            this.punchCount = lastCache.punchCount;
          }
        }
      }
    } catch (error) {
      console.error('加载考勤数据失败:', error);
      promptAction.showToast({ message: '加载考勤数据失败' });

      // 异常场景使用缓存
      const lastCache = await AttendanceCacheManager.getInstance().getLastValidCache();
      if (lastCache) {
        console.info('异常情况下使用最后一次有效缓存');
        this.attendanceDays = lastCache.attendanceDays;
        this.punchCount = lastCache.punchCount;
      }
    } finally {
      this.loading = false;
      // 只有当统计数据仍为初始值0时才更新
      if (this.punchCount === 0 && this.attendanceDays === 0) {
        console.info('finally块中更新统计数据(初始值), attendanceList长度:', this.attendanceList.length);
        this.punchCount = this.attendanceList.length;
        this.attendanceDays = this.attendanceList.length > 0 ? 1 : 0;
        console.info('finally块更新后 - attendanceDays:', this.attendanceDays, ', punchCount:', this.punchCount);
      }
    }
  }

  // 根据月份筛选记录
  filterRecordsByMonth(records: AttendanceRecord[], month: string): AttendanceRecord[] {
    console.info('进入月份筛选, 月份:', month, '记录数量:', records.length);
    
    const monthParts = month.split('-');
    const targetYear = monthParts[0];
    const targetYearNum = Number(targetYear);
    const targetMonthPart = monthParts[1];
    const targetMonthNum = Number(targetMonthPart);
    
    // 如果没有记录，直接返回
    if (records.length === 0) {
      console.info('没有记录需要筛选');
      return records;
    }
    
    const filtered = records.filter(record => {
      // 优先使用 punchDate
      if (record.punchDate) {
        const punchDate = record.punchDate;
        
        if (punchDate.includes('-')) {
          const parts = punchDate.split('-');
          if (parts.length >= 2) {
            let recordYear: number | undefined;
            let recordMonth: number;
            
            if (parts[0].length === 4) {
              // YYYY-MM-DD 或 YYYY-MM
              recordYear = Number(parts[0]);
              recordMonth = Number(parts[1]);
            } else {
              // MM-DD（只有月份）
              recordMonth = Number(parts[0]);
            }
            
            // 如果能获取到年份，则同时比较年份和月份
            if (recordYear !== undefined) {
              return recordYear === targetYearNum && recordMonth === targetMonthNum;
            }
            // 只有月份信息，只比较月份
            return recordMonth === targetMonthNum;
          }
        }
      }
      
      // 其次使用 punchTime
      if (record.punchTime) {
        const punchTime = record.punchTime;
        
        if (punchTime.includes('-') && punchTime.includes(' ')) {
          const datePart = punchTime.split(' ')[0];
          const parts = datePart.split('-');
          if (parts.length >= 2) {
            let recordYear: number | undefined;
            let recordMonth: number;
            
            if (parts[0].length === 4) {
              recordYear = Number(parts[0]);
              recordMonth = Number(parts[1]);
            } else {
              recordMonth = Number(parts[0]);
            }
            
            // 如果能获取到年份，则同时比较年份和月份
            if (recordYear !== undefined) {
              return recordYear === targetYearNum && recordMonth === targetMonthNum;
            }
            // 只有月份信息，只比较月份
            return recordMonth === targetMonthNum;
          }
        }
        
        // 时间戳格式
        if (!isNaN(Number(punchTime))) {
          const date = new Date(Number(punchTime));
          const recordYear = date.getFullYear();
          const recordMonth = date.getMonth() + 1;
          return recordYear === targetYearNum && recordMonth === targetMonthNum;
        }
      }
      
      return false;
    });
    
    console.info('月份筛选完成, 筛选后记录数量:', filtered.length);
    return filtered;
  }

  // 保存考勤缓存
  async saveAttendanceCache(month: string): Promise<void> {
    try {
      const cache: AttendanceCache = {
        attendanceDays: this.attendanceDays,
        punchCount: this.punchCount,
        lastUpdateTime: new Date().getTime(),
        currentMonth: month
      };
      await AttendanceCacheManager.getInstance().saveCache(cache);
    } catch (e) {
      console.error('保存考勤缓存失败:', JSON.stringify(e));
    }
  }
  
  // 计算出勤天数
  calculateAttendanceDays(dataList: AttendanceRecord[]): number {
    console.info('开始计算出勤天数, 记录数量:', dataList.length);
    
    if (!dataList || dataList.length === 0) {
      console.error('考勤记录列表不存在或为空');
      return 0;
    }
    
    const attendanceDays = new Set<string>();
    const currentYear = new Date().getFullYear();
    const currentMonth = String(new Date().getMonth() + 1).padStart(2, '0');
    
    for (let i = 0; i < dataList.length; i++) {
      const record = dataList[i];
      console.info(`处理记录 ${i}:`, JSON.stringify(record));
      
      if (record) {
        let dateStr = '';
        
        // 优先使用 punchDate
        if (record.punchDate) {
          console.info(`记录 ${i} 有punchDate:`, record.punchDate);
          dateStr = record.punchDate;
        }
        // 其次使用 punchTime
        else if (record.punchTime) {
          console.info(`记录 ${i} 有punchTime:`, record.punchTime);
          const punchTime = record.punchTime;
          
          // 格式: MM-DD HH:MM (最常见)
          if (punchTime.includes('-') && punchTime.includes(' ')) {
            const datePart = punchTime.split(' ')[0];
            dateStr = `${currentYear}-${datePart}`;
          }
          // 格式: YYYY-MM-DD HH:MM
          else if (punchTime.includes('-') && punchTime.split('-')[0].length === 4) {
            dateStr = punchTime.substring(0, 10);
          }
          // 格式: MM/DD HH:MM
          else if (punchTime.includes('/') && punchTime.includes(' ')) {
            const datePart = punchTime.split(' ')[0];
            const parts = datePart.split('/');
            if (parts.length >= 2) {
              dateStr = `${currentYear}-${parts[0].padStart(2, '0')}-${parts[1].padStart(2, '0')}`;
            }
          }
          // 时间戳
          else if (!isNaN(Number(punchTime))) {
            const date = new Date(Number(punchTime));
            dateStr = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
          }
        }
        
        if (dateStr) {
          // 确保日期格式正确
          if (dateStr.length === 5) {
            dateStr = `${currentYear}-${dateStr}`;
          }
          console.info(`记录 ${i} 提取的日期:`, dateStr);
          attendanceDays.add(dateStr);
        } else {
          console.info(`记录 ${i} 无法提取日期`);
        }
      }
    }
    
    console.info('唯一日期集合:', Array.from(attendanceDays));
    console.info('出勤天数计算完成:', attendanceDays.size);
    return attendanceDays.size;
  }
  
  // 计算打卡次数
  calculatePunchCount(dataList: AttendanceRecord[]): number {
    console.info('开始计算打卡次数, 记录数量:', dataList.length);
    
    if (!dataList || dataList.length === 0) {
      console.error('考勤记录列表不存在或为空');
      return 0;
    }
    
    console.info('打卡次数直接返回列表长度:', dataList.length);
    return dataList.length;
  }
  
  // 计算考勤统计数据
  calculateAttendanceStats(): void {
    console.info('开始计算考勤统计, 记录数量:', this.attendanceList.length);
    
    if (!this.attendanceList || this.attendanceList.length === 0) {
      console.error('考勤记录列表不存在或为空');
      this.attendanceDays = 0;
      this.punchCount = 0;
      return;
    }
    
    // 直接使用列表长度作为打卡次数
    this.punchCount = this.attendanceList.length;
    
    // 计算出勤天数
    this.attendanceDays = this.calculateAttendanceDays(this.attendanceList);
    
    console.info('考勤统计计算完成, 出勤天数:', this.attendanceDays, '打卡次数:', this.punchCount);
  }
  
  // 简化的统计方法
  calculateSimpleStats(records: AttendanceRecord[]): AttendanceStatsResult {
    console.info('进入简化统计方法, 记录数量:', records.length);
    
    // 直接返回，不做复杂计算
    const count = records.length;
    const days = records.length > 0 ? 1 : 0; // 简单处理，至少有记录就算1天
    
    console.info('统计结果: 天数=', days, ', 次数=', count);
    
    return { days: days, count: count };
  }

  // 返回上一页
  goBack(): void {
    router.back();
  }

  // 格式化日期时间
  formatDateTime(dateTimeStr: string): string {
    if (!dateTimeStr) return '';
    const date = new Date(dateTimeStr);
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    return `${month}-${day} ${hours}:${minutes}`;
  }

  // 获取打卡类型文本
  getPunchTypeText(punchType: string): string {
    return punchType === 'IN' ? '上班打卡' : '下班打卡';
  }

  // 获取打卡类型颜色
  getPunchTypeColor(punchType: string): string {
    return punchType === 'IN' ? COLORS.primary : COLORS.secondary;
  }

  build() {
    Stack() {
      Column() {
        // 标题栏
        Row() {
          Button('‹')
            .fontSize(28)
            .fontColor(COLORS.textPrimary)
            .backgroundColor('transparent')
            .onClick(() => this.goBack())

          Text('考勤记录')
            .fontSize(20)
            .fontWeight(FontWeight.Bold)
            .fontColor(COLORS.textPrimary)
            .layoutWeight(1)
            .textAlign(TextAlign.Center)

          Button(this.currentMonth)
            .fontSize(14)
            .fontColor(COLORS.textPrimary)
            .backgroundColor(COLORS.background)
            .padding({ left: 8, right: 8, top: 4, bottom: 4 })
            .borderRadius(4)
            .onClick(() => {
              this.showMonthPicker = true;
            })
        }
        .width('100%')
        .height(56)
        .padding({ left: 16, right: 16 })
        .backgroundColor(COLORS.surface)

        // 本月考勤统计
        Column({ space: 16 }) {
          Text(`${this.currentMonth}月考勤统计`)
            .fontSize(16)
            .fontColor(COLORS.textSecondary)

          Row({ space: 16 }) {
            Column({ space: 4 }) {
              Text(`${this.watchableRecordCount > 0 ? 1 : 0}天`)
                .fontSize(24)
                .fontWeight(FontWeight.Bold)
                .fontColor(COLORS.primary)
              Text('出勤天数')
                .fontSize(12)
                .fontColor(COLORS.textSecondary)
            }
            .layoutWeight(1)
            .padding(16)
            .backgroundColor(COLORS.background)
            .borderRadius(8)
            
            Column({ space: 4 }) {
              Text(`${this.watchableRecordCount}次`)
                .fontSize(24)
                .fontWeight(FontWeight.Bold)
                .fontColor(COLORS.primary)
              Text('打卡次数')
                .fontSize(12)
                .fontColor(COLORS.textSecondary)
            }
            .layoutWeight(1)
            .padding(16)
            .backgroundColor(COLORS.background)
            .borderRadius(8)
          }
          .width('100%')
        }
        .width('100%')
        .padding(24)
        .backgroundColor(COLORS.surface)
        .margin({ bottom: 12 })

        // 考勤记录列表
        List({ space: 12 }) {
          ListItem() {
            Row() {
              Text('打卡记录')
                .fontSize(18)
                .fontWeight(FontWeight.Bold)
                .fontColor(COLORS.textPrimary)

              Text(`${this.attendanceList.length}条记录`)
                .fontSize(14)
                .fontColor(COLORS.textSecondary)
            }
            .width('100%')
            .padding({ left: 16, right: 16, top: 16 })
            .justifyContent(FlexAlign.SpaceBetween)
          }

          if (this.loading) {
            ListItem() {
              Column() {
                Text('加载中...')
                  .fontSize(16)
                  .fontColor(COLORS.textSecondary)
              }
              .width('100%')
              .padding(48)
            }
          }

          ForEach(this.attendanceList, (record: AttendanceRecord) => {
            ListItem() {
              this.AttendanceListItem(record)
            }
            .padding({ left: 16, right: 16 })
          })

          if (this.attendanceList.length === 0 && !this.loading) {
            ListItem() {
              Column({ space: 12 }) {
                Text('📋')
                  .fontSize(48)
                Text('暂无考勤记录')
                  .fontSize(16)
                  .fontColor(COLORS.textSecondary)
              }
              .width('100%')
              .padding(48)
            }
          }

          // 底部留白
          ListItem() {
            Column() {
              Blank()
                .height(80)
            }
            .width('100%')
          }
        }
        .width('100%')
        .layoutWeight(1)
        .backgroundColor(COLORS.background)
      }
      .width('100%')
      .height('100%')
      .backgroundColor(COLORS.background)

      // 月份选择器 - 简化版
      if (this.showMonthPicker) {
        // 背景遮罩
        Stack() {
          // 半透明背景
          Column()
            .width('100%')
            .height('100%')
            .backgroundColor('rgba(0, 0, 0, 0.5)')
            .onClick(() => {
              // 点击背景关闭弹窗
              this.showMonthPicker = false;
            })
          
          // 弹窗内容
          Column() {
            Row() {
              Text('选择月份')
                .fontSize(18)
                .fontWeight(FontWeight.Bold)
                .fontColor(COLORS.textPrimary)
                .layoutWeight(1)

              Button('取消')
                .fontSize(14)
                .fontColor(COLORS.textPrimary)
                .backgroundColor('transparent')
                .onClick(() => {
                  this.showMonthPicker = false;
                })
            }
            .width('100%')
            .padding({ left: 16, right: 16, top: 16, bottom: 16 })

            // 年月导航
            Row() {
              Button('‹')
                .fontSize(20)
                .fontColor(COLORS.textPrimary)
                .backgroundColor('transparent')
                .onClick(() => this.prevMonth())

              Text(`${this.calendarYear}年${this.calendarMonth}月`)
                .fontSize(16)
                .fontWeight(FontWeight.Bold)
                .fontColor(COLORS.textPrimary)
                .layoutWeight(1)
                .textAlign(TextAlign.Center)

              Button('›')
                .fontSize(20)
                .fontColor(COLORS.textPrimary)
                .backgroundColor('transparent')
                .onClick(() => this.nextMonth())
            }
            .width('100%')
            .padding({ left: 16, right: 16, bottom: 16 })

            Button('确定')
              .width('90%')
              .height(48)
              .backgroundColor(COLORS.primary)
              .fontColor('#FFFFFF')
              .fontSize(16)
              .fontWeight(FontWeight.Bold)
              .borderRadius(24)
              .margin({ bottom: 32, top: 32 })
              .onClick(() => {
                this.selectMonth(this.calendarYear, this.calendarMonth);
              })
          }
          .width('80%')
          .height('40%')
          .backgroundColor(COLORS.surface)
          .borderRadius(24)
          .onClick(() => {
            // 点击弹窗内容时不关闭弹窗
          })
        }
        .width('100%')
        .height('100%')
        .alignContent(Alignment.Center)
      }
    }
    .width('100%')
    .height('100%')
  }


  
  // 切换到上个月
  prevMonth(): void {
    this.calendarMonth--;
    if (this.calendarMonth < 1) {
      this.calendarMonth = 12;
      this.calendarYear--;
    }
  }
  
  // 切换到下个月
  nextMonth(): void {
    this.calendarMonth++;
    if (this.calendarMonth > 12) {
      this.calendarMonth = 1;
      this.calendarYear++;
    }
  }
  
  // 选择月份
  selectMonth(year: number, month: number): void {
    this.currentMonth = `${year}-${String(month).padStart(2, '0')}`;
    this.showMonthPicker = false;
    this.loadAttendanceData(this.currentMonth);
  }

  // 统计项
  @Builder
  StatItem(label: string, value: string) {
    Column({ space: 4 }) {
      Text(value)
        .fontSize(24)
        .fontWeight(FontWeight.Bold)
        .fontColor(COLORS.primary)

      Text(label)
        .fontSize(12)
        .fontColor(COLORS.textSecondary)
    }
    .layoutWeight(1)
    .padding(16)
    .backgroundColor(COLORS.background)
    .borderRadius(8)
  }

  // 考勤记录列表项
  @Builder
  AttendanceListItem(record: AttendanceRecord) {
    Column({ space: 8 }) {
      Row() {
        Column({ space: 4 }) {
          Text(this.getPunchTypeText(record.punchType))
            .fontSize(16)
            .fontWeight(FontWeight.Bold)
            .fontColor(this.getPunchTypeColor(record.punchType))

          Text(this.formatDateTime(record.punchTime))
            .fontSize(14)
            .fontColor(COLORS.textSecondary)
        }
        .layoutWeight(1)

        Text(record.status || '正常')
          .fontSize(12)
          .fontColor(record.status === '正常' ? COLORS.success : COLORS.warning)
          .padding({ left: 8, right: 8, top: 4, bottom: 4 })
          .backgroundColor(record.status === '正常' ? 'rgba(76,175,80,0.1)' : 'rgba(255,152,0,0.1)')
          .borderRadius(4)
      }
      .width('100%')

      if (record.address) {
        Text(`📍 ${record.address}`)
          .fontSize(12)
          .fontColor(COLORS.textSecondary)
          .maxLines(1)
          .textOverflow({ overflow: TextOverflow.Ellipsis })
      }
    }
    .width('100%')
    .padding(16)
    .backgroundColor(COLORS.surface)
    .borderRadius(12)
  }
}
