import {
  CalculatorOutlined,
  DashboardOutlined,
  FileTextOutlined,
  HistoryOutlined,
  LineChartOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  SafetyCertificateOutlined,
  SettingOutlined,
  UserOutlined,
} from '@ant-design/icons';
import { IconProps, Layout, Menu, theme } from 'antd';
import React, { useState } from 'react';

const { Sider } = Layout;

// 定义菜单类型
interface MenuItem {
  key: string;
  label: string;
  icon: React.ReactNode;
  children?: MenuItem[];
}

const CustomSidebar: React.FC<{
  collapsed?: boolean;
  onCollapse?: (collapsed: boolean) => void;
  selectedKey?: string;
  onSelect?: (key: string) => void;
}> = ({
  collapsed = false,
  onCollapse,
  selectedKey = 'planning',
  onSelect,
}) => {
  const { token } = theme.useToken();
  const [openKeys, setOpenKeys] = useState<string[]>(['plan-management']);

  // 菜单数据（匹配采摘规划系统功能）
  const menuItems: MenuItem[] = [
    {
      key: 'dashboard',
      label: '数据看板',
      icon: <DashboardOutlined />,
    },
    {
      key: 'plan-management',
      label: '规划管理',
      icon: <CalculatorOutlined />,
      children: [
        {
          key: 'planning',
          label: '智能规划',
          icon: <FileTextOutlined />,
        },
        {
          key: 'history',
          label: '历史复盘',
          icon: <HistoryOutlined />,
        },
        {
          key: 'analysis',
          label: '效能分析',
          icon: <LineChartOutlined />,
        },
      ],
    },
    {
      key: 'quality',
      label: '质检管理',
      icon: <SafetyCertificateOutlined />,
    },
    {
      key: 'system',
      label: '系统设置',
      icon: <SettingOutlined />,
      children: [
        {
          key: 'env-config',
          label: '环境因子配置',
          icon: <UserOutlined />,
        },
        {
          key: 'resource-config',
          label: '资源配额配置',
          icon: <UserOutlined />,
        },
      ],
    },
  ];

  // 处理菜单选择
  const handleMenuSelect = ({ key }: { key: string }) => {
    if (onSelect) {
      onSelect(key);
    }
  };

  // 处理子菜单展开
  const handleOpenChange = (keys: string[]) => {
    setOpenKeys([keys[keys.length - 1]]);
  };

  return (
    <Sider
      trigger={null}
      collapsible
      collapsed={collapsed}
      onCollapse={onCollapse}
      style={{
        height: '100vh',
        position: 'fixed',
        left: 0,
        top: 0,
        zIndex: 100,
        boxShadow: '0 2px 8px rgba(0, 0, 0, 0.09)',
        background: token.colorBgContainer,
      }}
      width={220}
      collapsedWidth={64}
    >
      {/* 侧边栏头部 */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '16px',
          borderBottom: `1px solid ${token.colorBorderAlt}`,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center' }}>
          {!collapsed && (
            <span
              style={{
                fontWeight: 600,
                fontSize: 16,
                color: token.colorTextHeading,
              }}
            >
              采摘智能系统
            </span>
          )}
        </div>
        {React.createElement(
          collapsed ? MenuUnfoldOutlined : MenuFoldOutlined,
          {
            className: 'trigger',
            onClick: () => onCollapse && onCollapse(!collapsed),
            style: { cursor: 'pointer', color: token.colorTextIcon },
          } as IconProps,
        )}
      </div>

      {/* 菜单主体 */}
      <Menu
        mode="inline"
        selectedKeys={[selectedKey]}
        openKeys={openKeys}
        onSelect={handleMenuSelect}
        onOpenChange={handleOpenChange}
        style={{ borderRight: 0, paddingTop: 16 }}
        theme="light"
      >
        {menuItems.map((item) =>
          item.children ? (
            <Menu.SubMenu
              key={item.key}
              title={item.label}
              icon={item.icon}
              style={{ marginBottom: 8 }}
            >
              {item.children.map((child) => (
                <Menu.Item key={child.key} icon={child.icon}>
                  {child.label}
                </Menu.Item>
              ))}
            </Menu.SubMenu>
          ) : (
            <Menu.Item
              key={item.key}
              icon={item.icon}
              style={{ marginBottom: 8 }}
            >
              {item.label}
            </Menu.Item>
          ),
        )}
      </Menu>
    </Sider>
  );
};

export default CustomSidebar;
