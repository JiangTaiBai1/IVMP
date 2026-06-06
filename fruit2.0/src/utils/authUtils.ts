// 认证相关工具函数
import { history } from '@umijs/max';
import { message } from 'antd';
import { authApi } from '@/services/xm/authApi';

// 登出函数
export const logout = async () => {
  try {
    // 调用登出接口
    const result = await authApi.logout();
    
    // 清除本地存储
    localStorage.removeItem('userInfo');
    localStorage.removeItem('token');
    
    // 跳转到登录页
    history.push('/Login');
    message.success('登出成功');
  } catch (error) {
    console.error('登出失败:', error);
    // 即使接口调用失败，也强制清除本地存储并跳转到登录页
    localStorage.removeItem('userInfo');
    localStorage.removeItem('token');
    history.push('/Login');
    message.success('登出成功');
  }
};

// 获取当前用户信息
export const getCurrentUser = () => {
  const userInfoStr = localStorage.getItem('userInfo');
  return userInfoStr ? JSON.parse(userInfoStr) : null;
};

// 检查用户是否已登录
export const isLoggedIn = () => {
  return !!localStorage.getItem('token');
};