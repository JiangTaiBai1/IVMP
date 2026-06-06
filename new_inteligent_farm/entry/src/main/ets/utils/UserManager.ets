// 用户管理工具
import router from '@ohos.router';
import promptAction from '@ohos.promptAction';
import { preferences } from '@kit.ArkData';
import { hilog } from '@kit.PerformanceAnalysisKit';
import { ApiService } from './ApiService';

const DOMAIN = 0x0000;
const TAG = 'UserManager';

// 存储键名
interface StorageKeys {
  AUTH_TOKEN: string;
  CURRENT_USER: string;
}

const STORAGE_KEYS: StorageKeys = {
  AUTH_TOKEN: 'auth_token',
  CURRENT_USER: 'current_user'
};

// 使用本地存储实现
class TokenStorage {
  private static instance: TokenStorage;
  private preferences: preferences.Preferences | null = null;
  private storageKey: string = 'auth_token';
  private userKey: string = 'user_data';
  private loginTimeKey: string = 'login_time';
  private punchStateKey: string = 'punch_state';

  static getInstance(): TokenStorage {
    if (!TokenStorage.instance) {
      TokenStorage.instance = new TokenStorage();
    }
    return TokenStorage.instance;
  }

  async init(context: Context): Promise<void> {
    try {
      if (context) {
        this.preferences = await preferences.getPreferences(context, 'user_data');
        hilog.info(DOMAIN, TAG, 'TokenStorage初始化成功');
      } else {
        hilog.error(DOMAIN, TAG, 'TokenStorage初始化失败: 没有有效的context');
      }
    } catch (e) {
      hilog.error(DOMAIN, TAG, 'TokenStorage初始化失败: %{public}s', JSON.stringify(e));
    }
  }

  async setToken(token: string): Promise<void> {
    try {
      if (this.preferences) {
        await this.preferences.put(this.storageKey, token);
        // 存储登录时间
        const loginTime = new Date().getTime();
        await this.preferences.put(this.loginTimeKey, loginTime);
        await this.preferences.flush();
        hilog.info(DOMAIN, TAG, 'Token已保存到本地存储, 长度: %{public}d, 登录时间: %{public}d', token.length, loginTime);
      }
    } catch (e) {
      hilog.error(DOMAIN, TAG, '保存Token失败: %{public}s', JSON.stringify(e));
    }
  }

  async getToken(): Promise<string> {
    try {
      if (this.preferences) {
        const token = await this.preferences.get(this.storageKey, '');
        const tokenStr = String(token);
        hilog.info(DOMAIN, TAG, '从本地存储获取Token: %{public}s, 长度: %{public}d', tokenStr ? '存在' : '不存在', tokenStr.length);
        return tokenStr;
      }
      return '';
    } catch (e) {
      hilog.error(DOMAIN, TAG, '获取Token失败: %{public}s', JSON.stringify(e));
      return '';
    }
  }

  async getLoginTime(): Promise<number> {
    try {
      if (this.preferences) {
        const loginTime = await this.preferences.get(this.loginTimeKey, 0);
        const timeNum = Number(loginTime);
        hilog.info(DOMAIN, TAG, '从本地存储获取登录时间: %{public}d', timeNum);
        return timeNum;
      }
      return 0;
    } catch (e) {
      hilog.error(DOMAIN, TAG, '获取登录时间失败: %{public}s', JSON.stringify(e));
      return 0;
    }
  }

  async clearToken(): Promise<void> {
    try {
      if (this.preferences) {
        await this.preferences.delete(this.storageKey);
        await this.preferences.delete(this.userKey);
        await this.preferences.delete(this.loginTimeKey);
        await this.preferences.delete(this.punchStateKey);
        await this.preferences.flush();
        hilog.info(DOMAIN, TAG, 'Token、用户数据、登录时间和打卡状态已从本地存储清除');
      }
    } catch (e) {
      hilog.error(DOMAIN, TAG, '清除Token失败: %{public}s', JSON.stringify(e));
    }
  }

  async setUser(user: User): Promise<void> {
    try {
      if (this.preferences) {
        await this.preferences.put(this.userKey, JSON.stringify(user));
        await this.preferences.flush();
        hilog.info(DOMAIN, TAG, '用户数据已保存到本地存储');
      }
    } catch (e) {
      hilog.error(DOMAIN, TAG, '保存用户数据失败: %{public}s', JSON.stringify(e));
    }
  }

  async getUser(): Promise<User | null> {
    try {
      if (this.preferences) {
        const userStr = await this.preferences.get(this.userKey, '');
        if (userStr) {
          const user = JSON.parse(String(userStr)) as User;
          hilog.info(DOMAIN, TAG, '从本地存储获取用户数据成功');
          return user;
        }
      }
      return null;
    } catch (e) {
      hilog.error(DOMAIN, TAG, '获取用户数据失败: %{public}s', JSON.stringify(e));
      return null;
    }
  }

  // 同步获取token（用于兼容现有代码）
  getTokenSync(): string {
    // 这里返回空字符串，实际使用时应该先调用init和getToken
    return '';
  }

  async savePunchState(punchState: string): Promise<void> {
    try {
      if (this.preferences) {
        await this.preferences.put(this.punchStateKey, punchState);
        await this.preferences.flush();
        hilog.info(DOMAIN, TAG, '打卡状态已保存到本地存储');
      }
    } catch (e) {
      hilog.error(DOMAIN, TAG, '保存打卡状态失败: %{public}s', JSON.stringify(e));
    }
  }

  async getPunchState(): Promise<string> {
    try {
      if (this.preferences) {
        const state = await this.preferences.get(this.punchStateKey, '');
        const stateStr = String(state);
        return stateStr;
      }
      return '';
    } catch (e) {
      hilog.error(DOMAIN, TAG, '获取打卡状态失败: %{public}s', JSON.stringify(e));
      return '';
    }
  }
}

// 角色类型
export enum Role {
  SORTER = '分果员',
  PARTNER = '分果厂合作方',
  PICKER = '采摘工',
  DRONE = '无人机操作员',
  PACKER = '打包工',
  DRIVER = '司机',
  MOVER = '搬运工'
}

// 用户类型定义
export interface User {
  username: string;
  realName?: string;
  password?: string;
  role: Role;
  userId?: string;
  token?: string;
}

// 用户数据接口（用于API登录后）
export interface UserData {
  username: string;
  realName?: string;
  userId: string;
  token: string;
  role?: string;
  roleName?: string;
}

// 打卡状态接口
interface PunchState {
  isPunchedIn: boolean;
  punchTime: string;
  date: string;
}

class UserManager {
  private currentUser: User | null = null;
  private authToken: string = '';
  private punchState: PunchState | null = null;

  // 验证用户登录（通过API验证）
  async validateUser(username: string, password: string): Promise<User | null> {
    try {
      // 调用API进行登录验证
      const response = await ApiService.login(username, password);
      if (response.code === 200 && response.userId && response.token) {
        const userData: UserData = {
          username: username,
          realName: response.realName || response.userName || username,
          userId: response.userId,
          token: response.token,
          role: response.role
        };
        this.setCurrentUser(userData);
        return this.currentUser;
      }
      return null;
    } catch (error) {
      console.error('登录验证失败:', error);
      return null;
    }
  }

  // 设置当前用户（用于API登录后）
  async setCurrentUser(userData: UserData): Promise<void> {
    // 将后端角色字符串映射到前端Role枚举
    const roleMap: Record<string, Role> = {
      'sorter': Role.SORTER,
      'partner': Role.PARTNER,
      'picker': Role.PICKER,
      'drone': Role.DRONE,
      'packer': Role.PACKER,
      'driver': Role.DRIVER,
      'mover': Role.MOVER,
      '分果员': Role.SORTER,
      '分果厂合作方': Role.PARTNER,
      '采摘工': Role.PICKER,
      '无人机操作员': Role.DRONE,
      '打包工': Role.PACKER,
      '司机': Role.DRIVER,
      '搬运工': Role.MOVER
    };

    // 使用roleName或role来映射角色
    const roleKey = (userData.roleName || userData.role || '') as string;
    const role = roleMap[roleKey] || Role.SORTER;

    this.currentUser = {
      username: userData.username,
      realName: userData.realName || userData.username,
      userId: userData.userId,
      role: role,
      token: userData.token
    };

    this.authToken = userData.token;
    
    // 保存到持久化存储
    await TokenStorage.getInstance().setToken(userData.token);
    await TokenStorage.getInstance().setUser(this.currentUser);

    hilog.info(DOMAIN, TAG, '用户登录成功: %{public}s, 真实姓名: %{public}s, 角色: %{public}s', this.currentUser.username, this.currentUser.realName, role);
    hilog.info(DOMAIN, TAG, 'Token已保存: %{public}s, Token长度: %{public}d', userData.token ? '存在' : '空', userData.token?.length || 0);
  }

  // 获取认证token（同步）
  getAuthToken(): string {
    // 优先从内存获取
    if (this.authToken) {
      hilog.info(DOMAIN, TAG, '获取token: 内存中存在, 长度: %{public}d', this.authToken.length);
      return this.authToken;
    }
    // 尝试从存储获取（异步初始化可能还未完成）
    TokenStorage.getInstance().getToken().then((storedToken) => {
      if (storedToken) {
        this.authToken = storedToken;
        hilog.info(DOMAIN, TAG, '获取token: 从存储恢复, 长度: %{public}d', storedToken.length);
      }
    });
    hilog.info(DOMAIN, TAG, '获取token: 暂时返回空，正在从存储恢复');
    return '';
  }
  
  // 检查登录是否过期（72小时）
  async checkLoginExpiry(): Promise<boolean> {
    try {
      const loginTime = await TokenStorage.getInstance().getLoginTime();
      if (loginTime === 0) {
        hilog.info(DOMAIN, TAG, '登录时间不存在，需要重新登录');
        return true; // 登录时间不存在，视为过期
      }
      
      const currentTime = new Date().getTime();
      const timeDiff = currentTime - loginTime;
      const hoursDiff = timeDiff / (1000 * 60 * 60);
      
      hilog.info(DOMAIN, TAG, '登录时间: %{public}d, 当前时间: %{public}d, 时间差: %{public}d小时', loginTime, currentTime, hoursDiff);
      
      if (hoursDiff > 72) {
        hilog.info(DOMAIN, TAG, '登录已过期，超过72小时');
        return true; // 超过72小时，已过期
      }
      
      hilog.info(DOMAIN, TAG, '登录未过期，剩余时间: %{public}d小时', 72 - hoursDiff);
      return false; // 未过期
    } catch (error) {
      hilog.error(DOMAIN, TAG, '检查登录过期失败: %{public}s', JSON.stringify(error));
      return true; // 出错时视为过期
    }
  }

  // 获取认证token（异步）
  async getAuthTokenAsync(): Promise<string> {
    // 检查登录是否过期
    const isExpired = await this.checkLoginExpiry();
    if (isExpired) {
      hilog.info(DOMAIN, TAG, '登录已过期，需要重新登录');
      // 清除过期的token和用户数据
      await this.logout();
      return '';
    }
    
    // 优先从内存获取
    if (this.authToken) {
      hilog.info(DOMAIN, TAG, '获取token: 内存中存在, 长度: %{public}d', this.authToken.length);
      return this.authToken;
    }
    
    // 从持久化存储获取
    const storedToken = await TokenStorage.getInstance().getToken();
    if (storedToken) {
      this.authToken = storedToken;
      hilog.info(DOMAIN, TAG, '获取token: 从存储恢复, 长度: %{public}d', storedToken.length);
      return storedToken;
    }
    
    hilog.info(DOMAIN, TAG, '获取token: 不存在');
    return '';
  }

  // 获取当前用户
  getCurrentUser(): User | null {
    return this.currentUser;
  }

  // 初始化存储（在应用启动时调用）
  async initStorage(context: Context): Promise<void> {
    await TokenStorage.getInstance().init(context);
    
    // 检查登录是否过期
    const isExpired = await this.checkLoginExpiry();
    if (isExpired) {
      hilog.info(DOMAIN, TAG, '登录已过期，清除过期数据');
      // 清除过期的token和用户数据
      await TokenStorage.getInstance().clearToken();
      this.currentUser = null;
      this.authToken = '';
      return;
    }
    
    // 初始化时尝试从本地存储恢复token
    const storedToken = await TokenStorage.getInstance().getToken();
    if (storedToken) {
      this.authToken = storedToken;
      hilog.info(DOMAIN, TAG, '从本地存储恢复Token成功, 长度: %{public}d', storedToken.length);
    }
    
    // 初始化时尝试从本地存储恢复用户数据
    const storedUser: User | null = await TokenStorage.getInstance().getUser();
    if (storedUser) {
      this.currentUser = storedUser;
      hilog.info(DOMAIN, TAG, '从本地存储恢复用户数据成功: %{public}s', storedUser.username);
    }
    
    // 初始化时尝试从本地存储恢复打卡状态
    const storedPunchState = await TokenStorage.getInstance().getPunchState();
    if (storedPunchState) {
      try {
        this.punchState = JSON.parse(storedPunchState) as PunchState;
        hilog.info(DOMAIN, TAG, '从本地存储恢复打卡状态成功');
      } catch (e) {
        hilog.error(DOMAIN, TAG, '解析打卡状态失败: %{public}s', JSON.stringify(e));
      }
    }
  }

  // 修改密码
  async changePassword(oldPassword: string, newPassword: string): Promise<boolean> {
    if (!this.currentUser || !this.currentUser.userId) {
      return false;
    }

    try {
      // 生产模式：调用API修改密码
      const response = await ApiService.changePassword(this.currentUser.userId, oldPassword, newPassword);

      if (response.code === 200) {
        return true;
      } else {
        return false;
      }
    } catch (error) {
      console.error('修改密码异常:', error);
      return false;
    }
  }

  // 获取打卡状态
  getPunchState(): PunchState | null {
    if (this.punchState) {
      return this.punchState;
    }
    return null;
  }

  // 异步获取打卡状态（从本地存储恢复）
  async getPunchStateAsync(): Promise<PunchState | null> {
    if (this.punchState) {
      return this.punchState;
    }
    try {
      const stateStr = await TokenStorage.getInstance().getPunchState();
      if (stateStr) {
        this.punchState = JSON.parse(stateStr) as PunchState;
        hilog.info(DOMAIN, TAG, '从本地存储恢复打卡状态成功');
        return this.punchState;
      }
    } catch (e) {
      hilog.error(DOMAIN, TAG, '从本地存储恢复打卡状态失败: %{public}s', JSON.stringify(e));
    }
    return null;
  }

  // 设置打卡状态（同步更新内存 + 异步持久化）
  setPunchState(state: PunchState): void {
    this.punchState = state;
    console.info('打卡状态已更新:', JSON.stringify(state));
    TokenStorage.getInstance().savePunchState(JSON.stringify(state));
  }

  // 清除打卡状态（用于退出登录时）
  clearPunchState(): void {
    this.punchState = null;
    TokenStorage.getInstance().savePunchState('');
  }

  // 退出登录
  async logout(): Promise<void> {
    this.currentUser = null;
    this.authToken = '';
    this.punchState = null;
    await TokenStorage.getInstance().clearToken();
    console.info('用户退出登录，已清除数据');
    // 显示退出成功提示
    promptAction.showToast({ message: '退出登录成功' });
    router.replaceUrl({
      url: 'pages/Login'
    });
  }
}

// 导出单例实例
export default new UserManager();
