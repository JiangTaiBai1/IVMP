import { AbilityConstant, ConfigurationConstant, UIAbility, Want } from '@kit.AbilityKit';
import { hilog } from '@kit.PerformanceAnalysisKit';
import { window } from '@kit.ArkUI';
// import DatabaseManager from '../database/DatabaseManager';
import NewDatabaseManager from '../database/NewDatabase';
import UserManager, { Role } from '../utils/UserManager';
import MessageService from '../utils/MessageService';

const DOMAIN = 0x0000;

export default class EntryAbility extends UIAbility {
  onCreate(want: Want, launchParam: AbilityConstant.LaunchParam): void {
    this.context.getApplicationContext().setColorMode(ConfigurationConstant.ColorMode.COLOR_MODE_NOT_SET);
    hilog.info(DOMAIN, 'testTag', '%{public}s', 'Ability onCreate');
    // 初始化用户存储
    this.initUserStorage();
    // 初始化消息推送服务
    this.initMessageService();
  }
  
  // 初始化消息推送服务
  private async initMessageService(): Promise<void> {
    try {
      await MessageService.initialize();
      hilog.info(DOMAIN, 'testTag', '%{public}s', 'MessageService initialized successfully');
    } catch (err) {
      hilog.error(DOMAIN, 'testTag', 'Failed to initialize MessageService: %{public}s', JSON.stringify(err));
    }
  }
  
  // 初始化用户存储
  private async initUserStorage(): Promise<void> {
    try {
      await UserManager.initStorage(this.context);
      hilog.info(DOMAIN, 'testTag', '%{public}s', 'User storage initialized successfully');
    } catch (err) {
      hilog.error(DOMAIN, 'testTag', 'Failed to initialize user storage: %{public}s', JSON.stringify(err));
    }
  }

  onDestroy(): void {
    hilog.info(DOMAIN, 'testTag', '%{public}s', 'Ability onDestroy');
    // 关闭数据库
    NewDatabaseManager.close();
  }

  onWindowStageCreate(windowStage: window.WindowStage): void {
    // Main window is created, set main page for this ability
    hilog.info(DOMAIN, 'testTag', '%{public}s', 'Ability onWindowStageCreate');

    // 初始化数据库
    this.initDatabase().then(async () => {
      // 检查用户是否已登录且未过期
      const currentUser = UserManager.getCurrentUser();
      const token = await UserManager.getAuthTokenAsync();
      
      hilog.info(DOMAIN, 'testTag', 'Current user: %{public}s, Token: %{public}s', 
        currentUser ? currentUser.username : 'null', 
        token ? 'exists' : 'null');
      
      if (currentUser && token) {
        // 用户已登录且未过期，根据角色跳转到相应的主页面
        let pagePath = 'pages/Index'; // 默认页面
        
        switch (currentUser.role) {
          case Role.SORTER:
            pagePath = 'pages/Index';
            break;
          case Role.DRIVER:
            pagePath = 'pages/IndexDriver';
            break;
          case Role.DRONE:
            pagePath = 'pages/IndexDrone';
            break;
          case Role.PICKER:
            pagePath = 'pages/IndexPicker';
            break;
          case Role.MOVER:
            pagePath = 'pages/IndexMover';
            break;
          case Role.PACKER:
            pagePath = 'pages/IndexPacker';
            break;
          // 其他角色的页面路径
          default:
            pagePath = 'pages/Index';
        }
        
        hilog.info(DOMAIN, 'testTag', 'Loading page: %{public}s', pagePath);
        windowStage.loadContent(pagePath, (err: Error) => {
          if (err) {
            hilog.error(DOMAIN, 'testTag', 'Failed to load the content. Cause: %{public}s', JSON.stringify(err));
            // 加载失败时跳转到登录页面
            windowStage.loadContent('pages/Login');
            return;
          }
          hilog.info(DOMAIN, 'testTag', 'Succeeded in loading the content.');
          // 启动任务提醒
          MessageService.startTaskReminders();
          hilog.info(DOMAIN, 'testTag', 'Task reminders started');
        });
      } else {
        // 用户未登录或登录已过期，加载登录页面
        hilog.info(DOMAIN, 'testTag', 'User not logged in or session expired, loading login page');
        windowStage.loadContent('pages/Login', (err: Error) => {
          if (err) {
            hilog.error(DOMAIN, 'testTag', 'Failed to load the content. Cause: %{public}s', JSON.stringify(err));
            return;
          }
          hilog.info(DOMAIN, 'testTag', 'Succeeded in loading the content.');
        });
      }
    }).catch((err: Error) => {
      hilog.error(DOMAIN, 'testTag', 'Failed to initialize database: %{public}s', JSON.stringify(err));
      // 即使数据库初始化失败，也加载登录页面
      windowStage.loadContent('pages/Login', (err: Error) => {
        if (err) {
          hilog.error(DOMAIN, 'testTag', 'Failed to load the content. Cause: %{public}s', JSON.stringify(err));
          return;
        }
        hilog.info(DOMAIN, 'testTag', 'Succeeded in loading the content.');
      });
    });
  }

  onWindowStageDestroy(): void {
    // Main window is destroyed, release UI related resources
    hilog.info(DOMAIN, 'testTag', '%{public}s', 'Ability onWindowStageDestroy');
  }

  onForeground(): void {
    // Ability has brought to foreground
    hilog.info(DOMAIN, 'testTag', '%{public}s', 'Ability onForeground');
  }

  onBackground(): void {
    // Ability has back to background
    hilog.info(DOMAIN, 'testTag', '%{public}s', 'Ability onBackground');
  }
  
  // 初始化数据库
  private async initDatabase(): Promise<void> {
    try {
      await NewDatabaseManager.init(this.context);
      hilog.info(DOMAIN, 'testTag', '%{public}s', 'Database initialized successfully');
    } catch (err) {
      hilog.error(DOMAIN, 'testTag', 'Failed to initialize database: %{public}s', JSON.stringify(err));
    }
  }
}
