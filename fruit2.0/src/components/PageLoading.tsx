import React from 'react';
import { Spin } from 'antd';

/**
 * 页面加载组件
 * 用于路由懒加载时的加载状态
 */
const PageLoading: React.FC = () => {
  return (
    <div
      style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #f5f7fa 0%, #e8eef5 100%)',
      }}
    >
      <Spin size="large" tip="加载中..." />
    </div>
  );
};

export default PageLoading;
