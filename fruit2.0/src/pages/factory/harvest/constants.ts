// Constants for assignment module

// Storage key for plans
export const PLAN_STORAGE_KEY = 'pick_plans_v2';

// Fixed managers list
export const FIXED_MANAGERS = [
    { name: '张三', color: '#1890ff' },
    { name: '李四', color: '#52c41a' },
    { name: '王五', color: '#faad14' },
    { name: '赵六', color: '#f5222d' },
    { name: '管理员', color: '#722ed1' },
];

// Status configuration
export const STATUS_CONFIG = {
    '待执行': { color: '#3b82f6', key: 'todo' },
    '执行中': { color: '#f59e0b', key: 'doing' },
    '已归档': { color: '#10b981', key: 'done' },
};

// Priority configuration
export const PRIORITY_CONFIG = {
    '高': { color: 'red' },
    '中': { color: 'blue' },
    '低': { color: 'green' },
};

// Page size for pagination
export const PAGE_SIZE = 5;