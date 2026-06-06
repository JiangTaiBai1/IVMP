import React, { useState } from 'react';
import { Form, Input, Button } from 'antd';
import { message } from 'antd';
import { history } from '@umijs/max';
import { authApi } from '@/services/xm/authApi';
import { logApi } from '@/services/xm/logApi';
// 如果存在 index.module.less 文件，使用它；否则降级为普通 CSS 模块写法
// @ts-ignore
import styles from '../login/index.less';
import { UserOutlined, LockOutlined } from '@ant-design/icons';
import { getRoleByCredentials } from '@/constants/roleConfig';
import Captcha from '@/components/Captcha';

interface LoginFormValues {
  account: string;
  password: string;
  captcha: string;
}

const Login: React.FC = () => {
  const [isCaptchaValid, setIsCaptchaValid] = useState<boolean>(false);

  // 获取IP地址
  const getIPAddress = async () => {
    try {
      const response = await fetch('https://api.ipify.org?format=json');
      const data = await response.json();
      return data.ip;
    } catch (error) {
      console.error('获取IP地址失败:', error);
      return '未知IP';
    }
  };

  const handleSubmit = async (values: LoginFormValues) => {
    const ipAddress = await getIPAddress();
    try {
      // 验证验证码
      if (!isCaptchaValid) {
        message.error('请输入正确的验证码');
        return;
      }

      // 先清除旧的 token，确保使用新的登录
      localStorage.removeItem("token");
      localStorage.removeItem("userInfo");

      // 构建登录参数
      const loginParams: any = {
        account: values.account,
        password: values.password
      };

      // 调用登录接口
      const result = await authApi.login(loginParams);

      if (result) {

        // 从 result.data 中获取用户信息（根据后端返回结构）
        const userData = result.data || result;

        console.log('登录成功，后端返回完整数据:', result);
        console.log('userData:', userData);
        console.log('所有字段:', Object.keys(userData));

        // 查找可能的token字段
        const possibleTokenFields = ['token', 'accessToken', 'access_token', 'authorization', 'Authorization', 'jwt', 'JWT'];
        possibleTokenFields.forEach(field => {
          if (userData[field]) {
            console.log(`找到字段 ${field}:`, userData[field], '长度:', String(userData[field]).length);
          }
        });

        // 尝试获取token - 优先使用较长的token（JWT通常较长）
        let token = userData.token;
        if (!token || String(token).length < 20) {
          // 如果token太短，尝试其他字段
          for (const field of possibleTokenFields) {
            if (userData[field] && String(userData[field]).length > 20) {
              token = userData[field];
              console.log(`使用字段 ${field} 作为token:`, token);
              break;
            }
          }
        }

        if (!token || String(token).length < 20) {
          message.error('后端未返回有效的认证token，请联系后端开发人员');
          console.error('无法找到有效的token，所有字段:', userData);

          // 记录登录失败日志
          try {
            await logApi.addOperationLog({
              userId: values.account,
              operationType: 'LOGIN',
              moduleName: '系统登录',
              operationContent: `用户 ${values.account} 登录失败：后端未返回有效的认证token`,
              requestParams: JSON.stringify(loginParams),
              ipAddress: ipAddress,
              operationStatus: 'FAILED',
              errorMsg: '后端未返回有效的认证token',
              remark: '登录失败'
            });
          } catch (error) {
            console.error('记录登录失败日志失败:', error);
          }
          return;
        }

        // 根据账号密码获取角色配置
        const roleConfig = getRoleByCredentials(values.account, values.password);

        // 获取用户状态
        const userStatus = userData.userStatus;
        
        // 检查用户是否被禁用（0 表示禁用，1 表示启用）
        if (userStatus === 0 || userStatus === '0' || userStatus === 'disabled' || userStatus === '禁用') {
          message.error('您的账号已被禁用，请联系管理员');
          
          // 记录登录失败日志
          try {
            await logApi.addOperationLog({
              userId: values.account,
              operationType: 'LOGIN',
              moduleName: '系统登录',
              operationContent: `用户 ${values.account} 登录失败：账号已被禁用`,
              requestParams: JSON.stringify(loginParams),
              ipAddress: ipAddress,
              operationStatus: 'FAILED',
              errorMsg: '账号已被禁用',
              remark: '登录失败'
            });
          } catch (error) {
            console.error('记录登录失败日志失败:', error);
          }
          return;
        }

        // 存储用户信息到 localStorage
        // 后端返回的是驼峰命名，需要转换
        const userInfo = {
          userId: userData.userId,
          userName: userData.userName,
          account: userData.account,
          roleId: roleConfig?.roleId || userData.roleId,
          roleName: roleConfig?.roleName || userData.roleName,
          phone: userData.phone,
          userStatus: userStatus,
          token: token,
        };
        localStorage.setItem('userInfo', JSON.stringify(userInfo));

        // 存储token到localStorage
        localStorage.setItem('token', token);
        console.log('token已存储到localStorage，长度:', String(token).length);
        console.log('用户角色:', roleConfig?.roleName, '跳转路径:', roleConfig?.redirectPath);

        // 记录登录成功日志
        let logError = null;
        try {
          await logApi.addOperationLog({
            userId: userInfo.userId,
            operationType: 'LOGIN',
            moduleName: '系统登录',
            operationContent: `用户 ${userInfo.userName}（账号：${values.account}）登录成功`,
            requestParams: JSON.stringify(loginParams),
            ipAddress: ipAddress,
            operationStatus: 'SUCCESS',
            remark: '登录成功'
          });
        } catch (error: any) {
          console.error('记录登录成功日志失败:', error);
          logError = error;
          // 不在这里显示错误，等会儿统一处理
        }

        // 根据角色跳转到对应页面
        let redirectPath = roleConfig?.redirectPath;
        if (!redirectPath) {
          const roleName = String(userInfo.roleName || '').toLowerCase().trim();
          const userId = String(userInfo.userId || '');
          
          console.log('用户ID:', userId, '角色名称:', userInfo.roleName);
          
          if (roleName.includes('财务') || userId.startsWith('CW')) {
            redirectPath = '/finance/records';
          } else if (roleName.includes('采摘') || roleName.includes('总负责') || userId.startsWith('CZZF')) {
            redirectPath = '/harvesting-manager/resource-dispatch-tasks';
          } else if (roleName.includes('admin') || roleName.includes('管理员') || roleName.includes('厂长') || userId.startsWith('adm_')) {
            redirectPath = '/dashboard';
          } else {
            redirectPath = '/dashboard';
          }
        }
        message.success(`登录成功！欢迎回来，${roleConfig?.roleName || userInfo.userName}！`);
        console.log('跳转路径:', redirectPath);

        // 如果有日志错误，显示 Modal 弹窗让用户复制错误信息
        if (logError) {
          const errorMessage = logError.message || logError.msg || '未知错误';
          const { Modal } = await import('antd');
          
          // 显示 Modal 弹窗，并等待用户点击确定
          await new Promise((resolve) => {
            Modal.warning({
              title: '登录日志记录失败 (点击确定关闭)',
              width: 800,
              maskClosable: false,
              content: React.createElement('div', null,
                React.createElement('p', { style: { fontSize: '14px', marginBottom: '12px' } }, '系统未能记录登录日志,但您已成功登录.'),
                React.createElement('div', {
                  style: {
                    background: '#f5f5f5',
                    padding: '12px',
                    borderRadius: '4px',
                    marginTop: '12px',
                    maxHeight: '300px',
                    overflow: 'auto'
                  }
                },
                  React.createElement('p', { style: { fontWeight: 'bold', marginBottom: '8px' } }, '完整错误信息:'),
                  React.createElement('pre', {
                    style: {
                      color: '#ff4d4f',
                      fontSize: '12px',
                      whiteSpace: 'pre-wrap',
                      wordBreak: 'break-all',
                      margin: 0
                    }
                  }, errorMessage)
                )
              ),
              okText: '确定',
              onOk: () => {
                resolve(true);
              }
            });
          });
          
          // 用户点击确定后才跳转
          window.location.href = redirectPath;
          return; // 阻止后续代码执行
        }
        
        // 没有错误，延迟跳转
        setTimeout(() => {
          window.location.href = redirectPath;
        }, 1000);
      } else {
        message.error('登录失败');

        // 记录登录失败日志
        try {
          await logApi.addOperationLog({
            userId: values.account,
            operationType: 'LOGIN',
            moduleName: '系统登录',
            operationContent: `用户 ${values.account} 登录失败：后端返回失败`,
            requestParams: JSON.stringify(loginParams),
            ipAddress: ipAddress,
            operationStatus: 'FAILED',
            errorMsg: '后端返回失败',
            remark: '登录失败'
          });
        } catch (error) {
          console.error('记录登录失败日志失败:', error);
        }
      }
    } catch (error: any) {
      message.error(error.message || '登录失败，请稍后重试');

      // 记录登录失败日志
      try {
        await logApi.addOperationLog({
          userId: values.account,
          operationType: 'LOGIN',
          moduleName: '系统登录',
          operationContent: `用户 ${values.account} 登录失败`,
          requestParams: JSON.stringify({ account: values.account, password: '******' }),
          ipAddress: ipAddress,
          operationStatus: 'FAILED',
          errorMsg: error.message || '未知错误',
          remark: '登录失败'
        });
      } catch (error) {
        console.error('记录登录失败日志失败:', error);
      }
    }
  };

  return (
    <div className={styles.loginContainer}>
      <div className={styles.loginBox}>
        <div className={styles.loginHeader}>
          <div className={styles.logo}>
            <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ width: '60%', height: '60%' }}>
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39z" fill="white" />
            </svg>
          </div>
          <h1>果蔬产销一体化系统</h1>
          <p>智慧农业 · 高效管理</p>
        </div>

        <Form
          onFinish={handleSubmit}
          className={styles.form}
        >
          <Form.Item
            name="account"
            rules={[
              {
                required: true,
                message: '请输入账号',
              },
            ]}
            className={styles.formItem}
          >
            <Input
              size="large"
              prefix={<UserOutlined style={{ fontSize: '18px', color: '#94a3b8' }} />}
              placeholder="请输入账号"
            />
          </Form.Item>
          <Form.Item
            name="password"
            rules={[
              {
                required: true,
                message: '请输入密码',
              },
            ]}
            className={styles.formItem}
          >
            <Input.Password
              size="large"
              prefix={<LockOutlined style={{ fontSize: '18px', color: '#94a3b8' }} />}
              placeholder="请输入密码"
            />
          </Form.Item>
          <div className={styles.formItem}>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500' }}>验证码</label>
            <Captcha
              onChange={(value, isValid) => { }}
              onVerify={(isValid) => setIsCaptchaValid(isValid)}
            />
          </div>
          <Form.Item className={styles.formItem}>
            <Button
              type="primary"
              htmlType="submit"
              size="large"
              style={{
                width: '100%',
                height: '50px',
                borderRadius: '12px',
                fontSize: '16px',
                fontWeight: '600',
              }}
              className={styles.submitButton}
            >
              登录
            </Button>
          </Form.Item>
        </Form>
      </div>
    </div>
  );
};

export default Login;