/**
 * 登录页面
 * 系统登录入口，支持多角色登录（分果员、司机、无人机操作员、搬运工、打包工、合作方、采摘工）
 * 根据用户角色自动跳转到对应角色的首页
 */
import router from '@ohos.router';
import promptAction from '@ohos.promptAction';
import { hilog } from '@kit.PerformanceAnalysisKit';
import UserManager, { Role, User, UserData } from '../utils/UserManager';
import { ApiService, LoginResponse, UserDetailResponse } from '../utils/ApiService';

const LOGIN_DOMAIN = 0x0001;
const LOGIN_TAG = 'Login';

@Entry
@Component
struct Login {
  @State username: string = '';
  @State password: string = '';
  @State errorMessage: string = '';
  @State isLoading: boolean = false;

  // 处理登录
  async handleLogin(): Promise<void> {
    console.info('开始登录流程，用户名:', this.username);
    
    if (!this.username || !this.password) {
      this.errorMessage = '请输入用户名和密码';
      console.warn('登录验证失败: 用户名或密码为空');
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';

    try {
      console.info('调用登录API...');
      // 调用后端登录API
      const loginResponse = await ApiService.login(this.username, this.password);
      console.info('登录API返回:', JSON.stringify(loginResponse));

      if (loginResponse.code === 200) {
        // 登录成功，获取用户详情以获取准确的角色信息
        // 从data字段或根级别获取数据
        const loginData = loginResponse.data || {};
        let userRole = loginData.role || loginResponse.role || '';
        let userRealName = loginData.realName || loginData.nickName || loginData.userName ||
                          loginResponse.realName || loginResponse.nickName || loginResponse.userName || this.username;
        const loginUserId = loginData.userId || loginResponse.userId || '';
        const loginToken = loginData.token || loginResponse.token || '';

        try {
          console.info('获取用户详情，userId:', loginUserId);
          const userDetail: UserDetailResponse = await ApiService.getUserDetail(loginUserId, loginToken);
          console.info('用户详情返回:', JSON.stringify(userDetail));

          if (userDetail.code === 200 && userDetail.data) {
            // 使用用户详情中的角色信息
            userRole = userDetail.data.role || loginResponse.role || '';
            userRealName = userDetail.data.realName || userDetail.data.nickName || userDetail.data.userName || userRealName;
            console.info('从用户详情获取角色:', userRole, '真实姓名:', userRealName);
          }
        } catch (detailError) {
          console.warn('获取用户详情失败，使用登录响应中的角色:', detailError);
        }

        // 如果后端没有返回角色，根据用户名前缀判断角色
        if (!userRole) {
          userRole = this.getRoleByUsernamePrefix(this.username);
          console.info('根据用户名前缀判断角色:', this.username, '->', userRole);
        }

        // 使用前面已经提取的数据
        const token = loginToken || loginResponse.accessToken || loginResponse.authToken || loginResponse.bearerToken || '';
        const userId = loginUserId;
        const realName = userRealName;
        const role = userRole;

        hilog.info(LOGIN_DOMAIN, LOGIN_TAG, '登录成功，用户名: %{public}s, token: %{public}s', this.username, token ? ('存在,长度' + token.length) : '空');

        // 显示登录成功信息
        promptAction.showToast({ message: '登录成功', duration: 3000 });

        const userData: UserData = {
          username: this.username,
          realName: realName,
          userId: userId,
          token: token,
          role: role
        };
        await UserManager.setCurrentUser(userData);

        // 根据后端返回的角色跳转到不同页面
        this.handleRoleNavigationByString(userRole);
      } else {
        console.error('登录失败，服务器返回:', loginResponse.msg);
        this.errorMessage = loginResponse.msg || '登录失败';
      }
    } catch (error) {
      // 详细的异常日志记录
      console.error('登录过程发生异常:', JSON.stringify(error));
      console.error('异常类型:', typeof error);
      
      if (error instanceof Error) {
        console.error('异常消息:', error.message);
        console.error('异常堆栈:', error.stack);
        this.errorMessage = `登录失败: ${error.message}`;
      } else if (typeof error === 'string') {
        console.error('异常字符串:', error);
        this.errorMessage = `登录失败: ${error}`;
      } else {
        console.error('未知异常类型:', error);
        this.errorMessage = '登录失败，请检查网络连接或用户名密码';
      }
    } finally {
      console.info('登录流程结束');
      this.isLoading = false;
    }
  }

  // 根据用户名前缀获取角色
  getRoleByUsernamePrefix(username: string): string {
    // 用户名前缀与角色映射
    const prefixRoleMap: Record<string, string> = {
      'sj_': '司机',
      'fgc_': '分果厂合作方',
      'fgy_': '分果员',
      'dbg_': '打包工',
      'czy_': '采摘工',
      'cw_': '无人机操作员',
      'wrjczy_': '无人机操作员',
      'byg_': '搬运工'
    };

    // 获取用户名前缀（下划线之前的部分）
    const prefix = username.split('_')[0];
    if (prefix) {
      const lowerPrefix = prefix.toLowerCase();
      const role = prefixRoleMap[lowerPrefix + '_'];
      if (role) {
        console.info('用户名前缀匹配:', lowerPrefix + '_', '->', role);
        return role;
      }
    }

    // 如果没有匹配到前缀，返回空字符串
    console.warn('未匹配到用户名前缀:', username);
    return '';
  }

  // 根据后端返回的角色字符串导航
  handleRoleNavigationByString(role: string | undefined | null): void {
    // 检查role是否为空
    if (!role) {
      console.warn('角色为空，默认使用分果员');
      this.handleRoleNavigation(Role.SORTER);
      return;
    }

    // 将后端角色映射到前端角色 - 支持多种角色名称格式
    const roleMap: Record<string, Role> = {
      // 中文角色名
      '分果员': Role.SORTER,
      '分果厂合作方': Role.PARTNER,
      '采摘工': Role.PICKER,
      '无人机操作员': Role.DRONE,
      '打包工': Role.PACKER,
      '司机': Role.DRIVER,
      '搬运工': Role.MOVER,
      // 英文角色名（小写）
      'sorter': Role.SORTER,
      'partner': Role.PARTNER,
      'picker': Role.PICKER,
      'drone': Role.DRONE,
      'packer': Role.PACKER,
      'driver': Role.DRIVER,
      'mover': Role.MOVER,
      // 英文角色名（大写）
      'SORTER': Role.SORTER,
      'PARTNER': Role.PARTNER,
      'PICKER': Role.PICKER,
      'DRONE': Role.DRONE,
      'PACKER': Role.PACKER,
      'DRIVER': Role.DRIVER,
      'MOVER': Role.MOVER,
      // 角色ID（数字）
      '1': Role.SORTER,
      '2': Role.PARTNER,
      '3': Role.PICKER,
      '4': Role.DRONE,
      '5': Role.PACKER,
      '6': Role.DRIVER,
      '7': Role.MOVER,
    };

    // 尝试直接匹配
    let mappedRole = roleMap[role];

    // 如果没有直接匹配，尝试忽略大小写匹配
    if (!mappedRole) {
      const lowerRole = role.toLowerCase();
      mappedRole = roleMap[lowerRole];
    }

    // 如果还是没有匹配，检查是否包含角色关键词
    if (!mappedRole) {
      const lowerRole = role.toLowerCase();
      if (lowerRole.includes('packer') || lowerRole.includes('打包')) {
        mappedRole = Role.PACKER;
      } else if (lowerRole.includes('sorter') || lowerRole.includes('分果')) {
        mappedRole = Role.SORTER;
      } else if (lowerRole.includes('partner') || lowerRole.includes('合作方')) {
        mappedRole = Role.PARTNER;
      } else if (lowerRole.includes('picker') || lowerRole.includes('采摘')) {
        mappedRole = Role.PICKER;
      } else if (lowerRole.includes('drone') || lowerRole.includes('无人机')) {
        mappedRole = Role.DRONE;
      } else if (lowerRole.includes('driver') || lowerRole.includes('司机')) {
        mappedRole = Role.DRIVER;
      } else if (lowerRole.includes('mover') || lowerRole.includes('搬运')) {
        mappedRole = Role.MOVER;
      }
    }

    // 如果还是没有匹配，默认使用分果员
    if (!mappedRole) {
      mappedRole = Role.SORTER;
      console.warn('未识别的角色:', role, '默认使用分果员');
    }

    console.info('角色映射:', role, '->', mappedRole);
    this.handleRoleNavigation(mappedRole);
  }

  // 根据角色导航到不同页面
  handleRoleNavigation(role: Role): void {
    // 可以根据角色设置不同的首页
    switch (role) {
      case Role.SORTER:
        // 分果员首页
        router.replaceUrl({
          url: 'pages/IndexSorter',
          params: { role: Role.SORTER }
        });
        break;
      case Role.PARTNER:
        // 分果厂合作方首页
        router.replaceUrl({
          url: 'pages/IndexPartner',
          params: { role: Role.PARTNER }
        });
        break;
      case Role.PICKER:
        // 采摘工首页
        router.replaceUrl({
          url: 'pages/IndexPicker',
          params: { role: Role.PICKER }
        });
        break;
      case Role.DRONE:
        // 无人机操作员首页
        router.replaceUrl({
          url: 'pages/IndexDrone',
          params: { role: Role.DRONE }
        });
        break;
      case Role.PACKER:
        // 打包工首页
        router.replaceUrl({
          url: 'pages/IndexPacker',
          params: { role: Role.PACKER }
        });
        break;
      case Role.DRIVER:
        // 司机首页
        router.replaceUrl({
          url: 'pages/IndexDriver',
          params: { role: Role.DRIVER }
        });
        break;
      case Role.MOVER:
        // 搬运工首页
        router.replaceUrl({
          url: 'pages/IndexMover',
          params: { role: Role.MOVER }
        });
        break;
    }
  }

  build() {
    Column() {
      // 顶部标题
      Column() {
        Image('/common/icon_weather.png')
          .width(48)
          .height(48)
          .fillColor('#2196F3')
          .margin({ bottom: 16 })
        Text('果蔬产销一体化系统')
          .fontSize(28)
          .fontWeight(FontWeight.Bold)
          .fontColor('#2C3E50')
          .margin({ bottom: 8 })
        Text('请登录您的账号')
          .fontSize(16)
          .fontColor('#7F8C8D')
      }
      .width('100%')
      .padding({ top: 60, bottom: 40 })
      .justifyContent(FlexAlign.Center)

      // 登录卡片
      Column() {
        // 用户名输入
        Column() {
          Row() {
            Text('用户名')
              .fontSize(14)
              .fontWeight(FontWeight.Medium)
              .fontColor('#34495E')
              .margin({ bottom: 8 })
          }
          .width('100%')
          .justifyContent(FlexAlign.Start)
          
          TextInput({
            placeholder: '请输入用户名',
            text: this.username
          })
            .width('100%')
            .height(56)
            .fontSize(16)
            .padding({ left: 24, right: 24 })
            .backgroundColor('#F8F9FA')
            .borderRadius(16)
            .border({ width: 2, color: '#E9ECEF' })
            .onFocus(() => {
              // 可以添加焦点效果
            })
            .onBlur(() => {
              // 可以添加失焦效果
            })
            .onChange((value: string) => {
              this.username = value;
            })
        }
        .width('100%')
        .margin({ bottom: 20 })

        // 密码输入
        Column() {
          Row() {
            Text('密码')
              .fontSize(14)
              .fontWeight(FontWeight.Medium)
              .fontColor('#34495E')
              .margin({ bottom: 8 })
          }
          .width('100%')
          .justifyContent(FlexAlign.Start)
          
          TextInput({
            placeholder: '请输入密码',
            text: this.password
          })
            .type(InputType.Password)
            .width('100%')
            .height(56)
            .fontSize(16)
            .padding({ left: 24, right: 24 })
            .backgroundColor('#F8F9FA')
            .borderRadius(16)
            .border({ width: 2, color: '#E9ECEF' })
            .onChange((value: string) => {
              this.password = value;
            })
        }
        .width('100%')
        .margin({ bottom: 20 })

        // 错误信息
        if (this.errorMessage) {
          Text(this.errorMessage)
            .fontSize(14)
            .fontColor('#E74C3C')
            .width('100%')
            .margin({ bottom: 24 })
        }

        // 登录按钮
        Button(this.isLoading ? '登录中...' : '登录')
          .width('100%')
          .height(56)
          .fontSize(18)
          .fontWeight(FontWeight.Medium)
          .fontColor('#FFFFFF')
          .backgroundColor('#3498DB')
          .borderRadius(16)
          .onClick(() => this.handleLogin())
          .enabled(!this.isLoading)
          .shadow({
            radius: 8,
            color: 'rgba(52, 152, 219, 0.4)',
            offsetX: 0,
            offsetY: 4
          })
      }
      .width('85%')
      .padding(32)
      .backgroundColor('#FFFFFF')
      .borderRadius(20)
      .shadow({
        radius: 16,
        color: 'rgba(0, 0, 0, 0.08)',
        offsetX: 0,
        offsetY: 8
      })

      // 底部
      Column() {
        Text('© 2026 果蔬产销一体化系统')
          .fontSize(12)
          .fontColor('#95A5A6')
          .margin({ top: 40 })
        Text('智能农业 · 高效管理')
          .fontSize(12)
          .fontColor('#95A5A6')
          .margin({ top: 4 })
      }
    }
    .width('100%')
    .height('100%')
    .backgroundColor('#F8FAFC')
    .padding({ left: 24, right: 24 })
  }
}
