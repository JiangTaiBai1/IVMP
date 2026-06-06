import React, { useEffect, useState } from 'react';
import { Modal, Button } from 'antd';
import ComprehensiveDashboard from '@/components/Dashboard/ComprehensiveDashboard';

export default function Dashboard() {
  const [errorInfo, setErrorInfo] = useState<{ title: string, message: string, time: string } | null>(null);

  useEffect(() => {
    try {
      const errorInfoStr = localStorage.getItem('loginErrorInfo');
      if (errorInfoStr) {
        try {
          const info = JSON.parse(errorInfoStr);
          setErrorInfo(info);
        } catch {
          // JSON 解析失败，忽略
        } finally {
          localStorage.removeItem('loginErrorInfo');
        }
      }
    } catch {
      // localStorage 不可用（如隐私模式），静默忽略
    }
  }, []);

  useEffect(() => {
    // 如果有错误信息，显示 Modal 弹窗
    if (errorInfo) {
      Modal.warning({
        title: errorInfo.title,
        width: 700,
        maskClosable: false,
        content: (
          <div>
            <p>系统未能记录登录日志，但您已成功登录。</p>
            <p style={{ color: '#ff4d4f', marginTop: 8 }}>错误时间：{errorInfo.time}</p>
            <div style={{
              background: '#fff1f0',
              padding: 12,
              borderRadius: 4,
              marginTop: 12,
              maxHeight: 300,
              overflow: 'auto'
            }}>
              <pre style={{
                color: '#ff4d4f',
                fontSize: 12,
                whiteSpace: 'pre-wrap',
                wordBreak: 'break-all',
                margin: 0
              }}>
                {errorInfo.message}
              </pre>
            </div>
          </div>
        ),
        okText: '知道了',
        onOk: () => {
          setErrorInfo(null);
        }
      });
    }
  }, [errorInfo]);

  return (
    <div style={{ width: '100%', height: 'calc(100vh - 64px)', overflow: 'hidden' }}>
      <ComprehensiveDashboard />
    </div>
  );
}
