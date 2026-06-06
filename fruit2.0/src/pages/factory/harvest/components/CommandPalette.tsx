import React, { useState, useEffect, useMemo } from 'react';
import { Modal, Input, List, Tag, Typography, Badge } from 'antd';
import {
  SearchOutlined,
  FileTextOutlined,
  FilterOutlined,
  ExportOutlined,
  EyeOutlined,
  ReloadOutlined,
  FullscreenOutlined,
  QuestionCircleOutlined,
} from '@ant-design/icons';

const { Text, Title } = Typography;

interface Command {
  id: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  shortcut?: string;
  action: () => void;
  category: string;
}

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  plans: any[];
  onSearch: (query: string) => void;
  onFilter: (status: string) => void;
  onExport: () => void;
  onRefresh: () => void;
  onViewChange: (view: string) => void;
}

const CommandPalette: React.FC<CommandPaletteProps> = ({
  isOpen,
  onClose,
  plans,
  onSearch,
  onFilter,
  onExport,
  onRefresh,
  onViewChange,
}) => {
  const [searchQuery, setSearchQuery] = useState('');

  const commands: Command[] = useMemo(() => {
    const baseCommands: Command[] = [
      {
        id: 'search',
        title: '搜索规划',
        description: '按名称、负责人或区域搜索',
        icon: <SearchOutlined />,
        shortcut: 'Ctrl+K',
        action: () => {
          onSearch(searchQuery);
          onClose();
        },
        category: '搜索',
      },
      {
        id: 'filter-todo',
        title: '筛选：待执行',
        description: '只显示待执行的规划',
        icon: <FilterOutlined />,
        shortcut: 'Ctrl+1',
        action: () => {
          onFilter('待处理');
          onClose();
        },
        category: '筛选',
      },
      {
        id: 'filter-doing',
        title: '筛选：执行中',
        description: '只显示执行中的规划',
        icon: <FilterOutlined />,
        shortcut: 'Ctrl+2',
        action: () => {
          onFilter('执行中');
          onClose();
        },
        category: '筛选',
      },
      {
        id: 'filter-done',
        title: '筛选：已归档',
        description: '只显示已归档的规划',
        icon: <FilterOutlined />,
        shortcut: 'Ctrl+3',
        action: () => {
          onFilter('已归档');
          onClose();
        },
        category: '筛选',
      },
      {
        id: 'view-all',
        title: '视图：列表模式',
        description: '切换到列表视图',
        icon: <EyeOutlined />,
        action: () => {
          onViewChange('all');
          onClose();
        },
        category: '视图',
      },
      {
        id: 'view-detail',
        title: '视图：详情模式',
        description: '切换到详情视图',
        icon: <EyeOutlined />,
        action: () => {
          onViewChange('detail');
          onClose();
        },
        category: '视图',
      },
      {
        id: 'export',
        title: '导出数据',
        description: '导出当前筛选的规划数据',
        icon: <ExportOutlined />,
        shortcut: 'Ctrl+E',
        action: () => {
          onExport();
          onClose();
        },
        category: '操作',
      },
      {
        id: 'refresh',
        title: '刷新数据',
        description: '重新加载规划数据',
        icon: <ReloadOutlined />,
        shortcut: 'Ctrl+R',
        action: () => {
          onRefresh();
          onClose();
        },
        category: '操作',
      },
      {
        id: 'fullscreen',
        title: '全屏模式',
        description: '切换全屏显示',
        icon: <FullscreenOutlined />,
        shortcut: 'F11',
        action: () => {
          if (!document.fullscreenElement) {
            document.documentElement.requestFullscreen();
          } else {
            document.exitFullscreen();
          }
          onClose();
        },
        category: '操作',
      },
    ];

    // Add plan-specific commands
    const planCommands = plans.slice(0, 5).map((plan) => ({
      id: `plan-${plan.id}`,
      title: `打开：${plan.name || '未命名规划'}`,
      description: `负责人: ${plan.manager || '未分配'} | 状态: ${plan.status}`,
      icon: <FileTextOutlined />,
      action: () => {
        onViewChange(`detail-${plan.id}`);
        onClose();
      },
      category: '规划',
    }));

    return [...baseCommands, ...planCommands];
  }, [plans, searchQuery, onSearch, onFilter, onExport, onRefresh, onViewChange, onClose]);

  const filteredCommands = useMemo(() => {
    if (!searchQuery) return commands;
    const query = searchQuery.toLowerCase();
    return commands.filter(
      (cmd) =>
        cmd.title.toLowerCase().includes(query) ||
        cmd.description.toLowerCase().includes(query) ||
        cmd.category.toLowerCase().includes(query)
    );
  }, [commands, searchQuery]);

  const groupedCommands = useMemo(() => {
    const groups: Record<string, Command[]> = {};
    filteredCommands.forEach((cmd) => {
      if (!groups[cmd.category]) {
        groups[cmd.category] = [];
      }
      groups[cmd.category].push(cmd);
    });
    return groups;
  }, [filteredCommands]);

  // Keyboard shortcut handler
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        if (!isOpen) {
          // Open palette
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  return (
    <Modal
      open={isOpen}
      onCancel={onClose}
      footer={null}
      width={600}
      closable={false}
      className="command-palette"
      styles={{
        body: { padding: 0 },
      }}
    >
      <div style={{ padding: '16px 16px 0' }}>
        <Input
          prefix={<SearchOutlined />}
          placeholder="输入命令或搜索..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          autoFocus
          size="large"
          style={{ marginBottom: 16 }}
        />
      </div>

      <div style={{ maxHeight: 400, overflow: 'auto', padding: '0 16px 16px' }}>
        {Object.entries(groupedCommands).map(([category, cmds]) => (
          <div key={category} style={{ marginBottom: 16 }}>
            <Text type="secondary" style={{ fontSize: 12, fontWeight: 600 }}>
              {category}
            </Text>
            <List
              dataSource={cmds}
              renderItem={(cmd) => (
                <List.Item
                  onClick={cmd.action}
                  style={{
                    cursor: 'pointer',
                    padding: '12px',
                    borderRadius: 8,
                    transition: 'all 0.2s ease',
                  }}
                  className="command-item"
                >
                  <List.Item.Meta
                    avatar={
                      <div style={{ fontSize: 18, color: '#1890ff' }}>{cmd.icon}</div>
                    }
                    title={
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <Text>{cmd.title}</Text>
                        {cmd.shortcut && (
                          <Tag size="small" style={{ fontSize: 11 }}>
                            {cmd.shortcut}
                          </Tag>
                        )}
                      </div>
                    }
                    description={cmd.description}
                  />
                </List.Item>
              )}
            />
          </div>
        ))}

        {filteredCommands.length === 0 && (
          <div style={{ textAlign: 'center', padding: 40 }}>
            <QuestionCircleOutlined style={{ fontSize: 48, color: '#d9d9d9' }} />
            <Text type="secondary" style={{ display: 'block', marginTop: 16 }}>
              没有找到匹配的命令
            </Text>
          </div>
        )}
      </div>

      <div
        style={{
          padding: '12px 16px',
          borderTop: '1px solid #f0f0f0',
          display: 'flex',
          justifyContent: 'space-between',
          fontSize: 12,
          color: '#999',
        }}
      >
        <span>↑↓ 选择</span>
        <span>↵ 确认</span>
        <span>Esc 关闭</span>
      </div>
    </Modal>
  );
};

export default CommandPalette;