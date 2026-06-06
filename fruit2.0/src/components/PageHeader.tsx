// src/components/PageHeader.tsx
import React from 'react';
import { Typography, Breadcrumb, Button, Space } from 'antd';
import { ArrowLeftOutlined } from '@ant-design/icons';

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  onBack?: () => void;
  extra?: React.ReactNode;
}

const PageHeader: React.FC<PageHeaderProps> = ({
  title,
  subtitle,
  onBack,
  extra,
}) => {
  return (
    <div style={{ marginBottom: 24 }}>
      <Breadcrumb>
        <Breadcrumb.Item>首页</Breadcrumb.Item>
        <Breadcrumb.Item>{title}</Breadcrumb.Item>
      </Breadcrumb>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 16 }}>
        <div>
          <Typography.Title level={4} style={{ margin: 0 }}>{title}</Typography.Title>
          {subtitle && (
            <Typography.Paragraph type="secondary">{subtitle}</Typography.Paragraph>
          )}
        </div>
        <Space>
          {extra}
          {onBack && (
            <Button icon={<ArrowLeftOutlined />} onClick={onBack}>
              返回
            </Button>
          )}
        </Space>
      </div>
    </div>
  );
};

export default PageHeader;