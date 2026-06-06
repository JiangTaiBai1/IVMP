// 消息推送服务
import notificationManager from '@ohos.notificationManager';
import { pushService } from '@kit.PushKit';
import hilog from '@ohos.hilog';
import { ApiService } from './ApiService';
import UserManager, { Role } from './UserManager';

const DOMAIN = 0x0000;
const TAG = 'MessageService';

// 定义任务接口
interface Task {
  id: string;
  name: string;
  status: string;
}

// 定义推送数据接口
interface PushData {
  title: string;
  content: string;
  data?: Record<string, string>;
}

// 定义推送通知数据接口
interface PushNotificationData {
  title?: string;
  content?: string;
  data?: Record<string, string>;
  type?: string;
  timestamp?: number;
  priority?: number;
}

// 定义通知内容接口
interface NotificationContent {
  contentType: number;
  normal: NotificationNormalContent;
}

// 定义通知普通内容接口
interface NotificationNormalContent {
  title: string;
  text: string;
}

// 定义通知请求接口
interface NotificationRequest {
  id: number;
  content: NotificationContent;
  deliveryTime: number;
}

class MessageService {
  private static instance: MessageService;
  private isInitialized: boolean = false;
  private taskTimers: Map<string, number> = new Map();

  static getInstance(): MessageService {
    if (!MessageService.instance) {
      MessageService.instance = new MessageService();
    }
    return MessageService.instance;
  }

  // 初始化消息推送服务
  async initialize(): Promise<void> {
    if (this.isInitialized) {
      hilog.info(DOMAIN, TAG, 'MessageService already initialized');
      return;
    }

    try {
      // 初始化Notification Kit
      await this.initNotificationKit();
      // 初始化Push Kit
      await this.initPushKit();

      this.isInitialized = true;
      hilog.info(DOMAIN, TAG, 'MessageService initialized successfully');
    } catch (error) {
      hilog.error(DOMAIN, TAG, 'Failed to initialize MessageService: %{public}s', JSON.stringify(error));
    }
  }

  // 初始化Notification Kit
  private async initNotificationKit(): Promise<void> {
    try {
      // 通知权限会在应用启动时由系统自动请求
      hilog.info(DOMAIN, TAG, 'Notification Kit initialized');
    } catch (error) {
      hilog.error(DOMAIN, TAG, 'Failed to initialize Notification Kit: %{public}s', JSON.stringify(error));
    }
  }

  // 初始化Push Kit
  private async initPushKit(): Promise<void> {
    try {
      // 模拟Push Kit初始化
      // 实际项目中应根据Push Kit文档使用正确的API
      hilog.info(DOMAIN, TAG, 'Push Kit initialized');
      
      // 模拟获取token
      const token = 'mock_token_' + Date.now();
      hilog.info(DOMAIN, TAG, 'Push Kit token: %{public}s', token);
      
      // 模拟消息监听
      // 实际项目中应根据Push Kit文档使用正确的监听方式
      hilog.info(DOMAIN, TAG, 'Push Kit message listener registered');
      
      hilog.info(DOMAIN, TAG, 'Push Kit initialized successfully');
    } catch (error) {
      hilog.error(DOMAIN, TAG, 'Failed to initialize Push Kit: %{public}s', JSON.stringify(error));
    }
  }

  // 处理推送通知
  private handlePushNotification(data: PushData): void {
    // 处理收到的推送通知
    hilog.info(DOMAIN, TAG, 'Handling push notification: %{public}s', JSON.stringify(data));
  }

  // 发送本地通知
  async sendLocalNotification(title: string, content: string): Promise<void> {
    try {
      const notificationRequest: NotificationRequest = {
        id: Date.now(),
        content: {
          contentType: 1, // NOTIFICATION_CONTENT_BASIC_TEXT
          normal: {
            title: title,
            text: content
          }
        },
        deliveryTime: new Date().getTime()
      };

      await notificationManager.publish(notificationRequest);
      hilog.info(DOMAIN, TAG, 'Local notification sent: %{public}s', content);
    } catch (error) {
      hilog.error(DOMAIN, TAG, 'Failed to send local notification: %{public}s', JSON.stringify(error));
    }
  }

  // 启动定时任务推送
  startTaskReminders(): void {
    // 清除现有的定时器
    this.clearTaskTimers();

    // 设置8点推送未接收的任务
    this.scheduleTaskReminder(8, 0, this.checkUnreceivedTasks.bind(this));
    
    // 设置11点推送未完成的任务
    this.scheduleTaskReminder(11, 0, this.checkUnfinishedTasks.bind(this));
    
    // 设置14点推送未接收的任务
    this.scheduleTaskReminder(14, 0, this.checkUnreceivedTasks.bind(this));
    
    // 设置17点推送未完成的任务
    this.scheduleTaskReminder(17, 0, this.checkUnfinishedTasks.bind(this));

    hilog.info(DOMAIN, TAG, 'Task reminders scheduled');
  }

  // 清除定时任务
  clearTaskTimers(): void {
    this.taskTimers.forEach((timerId) => {
      clearTimeout(timerId);
    });
    this.taskTimers.clear();
    hilog.info(DOMAIN, TAG, 'Task timers cleared');
  }

  // 调度任务提醒
  private scheduleTaskReminder(hour: number, minute: number, callback: () => void): void {
    const now = new Date();
    const targetTime = new Date();
    targetTime.setHours(hour, minute, 0, 0);

    // 如果目标时间已过，设置为明天的同一时间
    if (targetTime.getTime() <= now.getTime()) {
      targetTime.setDate(targetTime.getDate() + 1);
    }

    const delay = targetTime.getTime() - now.getTime();

    const timerId = setTimeout(() => {
      callback();
      // 每天重复执行
      this.scheduleTaskReminder(hour, minute, callback);
    }, delay);

    this.taskTimers.set(`${hour}:${minute}`, timerId);
    hilog.info(DOMAIN, TAG, 'Scheduled task reminder at %{public}d:%{public}d, delay: %{public}dms', hour, minute, delay);
  }

  // 检查未接收的任务（根据角色过滤）
  private async checkUnreceivedTasks(): Promise<void> {
    try {
      const currentUser = UserManager.getCurrentUser();
      if (!currentUser || !currentUser.userId || !currentUser.role) {
        hilog.info(DOMAIN, TAG, 'User not logged in or role not defined, skipping unreceived tasks check');
        return;
      }

      // 根据不同角色获取未接收任务
      let unreceivedTasks: Task[] = [];
      switch (currentUser.role) {
        case Role.SORTER:
          unreceivedTasks = await ApiService.getUnreceivedSortingTasks(currentUser.userId);
          break;
        case Role.DRONE:
          unreceivedTasks = await ApiService.getUnreceivedDroneTasks(currentUser.userId);
          break;
        case Role.DRIVER:
          unreceivedTasks = await ApiService.getUnreceivedTransportTasks(currentUser.userId);
          break;
        case Role.PICKER:
          unreceivedTasks = await ApiService.getUnreceivedHarvestTasks(currentUser.userId);
          break;
        default:
          hilog.warn(DOMAIN, TAG, 'Unsupported user role: %{public}s', currentUser.role);
          return;
      }
      
      if (unreceivedTasks && unreceivedTasks.length > 0) {
        const taskCount = unreceivedTasks.length;
        const message = taskCount === 1 ? 
          '您有一条任务可以接收' : 
          `您有${taskCount}条任务可以接收`;
        
        await this.sendLocalNotification('任务提醒', message);
        hilog.info(DOMAIN, TAG, 'Sent unreceived tasks notification: %{public}s', message);
      }
    } catch (error) {
      hilog.error(DOMAIN, TAG, 'Failed to check unreceived tasks: %{public}s', JSON.stringify(error));
    }
  }

  // 检查未完成的任务（根据角色过滤）
  private async checkUnfinishedTasks(): Promise<void> {
    try {
      const currentUser = UserManager.getCurrentUser();
      if (!currentUser || !currentUser.userId || !currentUser.role) {
        hilog.info(DOMAIN, TAG, 'User not logged in or role not defined, skipping unfinished tasks check');
        return;
      }

      // 获取当前用户进行中的任务
      const unfinishedTasks: Task[] = await ApiService.getInProgressTasks(
        currentUser.userId, 
        currentUser.role
      );
      
      if (unfinishedTasks && unfinishedTasks.length > 0) {
        const taskCount = unfinishedTasks.length;
        const message = taskCount === 1 ? 
          '您还有一个任务未完成' : 
          `您还有${taskCount}个任务未完成`;
        
        await this.sendLocalNotification('任务提醒', message);
        hilog.info(DOMAIN, TAG, 'Sent unfinished tasks notification: %{public}s', message);
      }
    } catch (error) {
      hilog.error(DOMAIN, TAG, 'Failed to check unfinished tasks: %{public}s', JSON.stringify(error));
    }
  }

  // 停止消息推送服务
  stop(): void {
    this.clearTaskTimers();
    this.isInitialized = false;
    hilog.info(DOMAIN, TAG, 'MessageService stopped');
  }
}

export default MessageService.getInstance();
