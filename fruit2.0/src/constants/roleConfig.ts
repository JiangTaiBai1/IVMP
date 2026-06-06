// 角色配置
export interface RoleConfig {
  account: string;
  password: string;
  roleId: number;
  roleName: string;
  redirectPath: string;
}

export const ROLE_CONFIGS: RoleConfig[] = [
  {
    account: 'admin',
    password: 'admin123',
    roleId: 1,
    roleName: '管理员/厂长',
    redirectPath: '/dashboard',
  },
  {
    account: 'harvest',
    password: 'harvest123',
    roleId: 3,
    roleName: '采摘总负责人',
    redirectPath: '/harvesting-manager',
  },
  {
    account: 'finance',
    password: 'finance123',
    roleId: 2,
    roleName: '财务人员',
    redirectPath: '/finance',
  },
];

// 根据账号和密码获取角色配置（密码已在后端验证，此处仅根据账号匹配）
export const getRoleByCredentials = (account: string, password: string): RoleConfig | null => {
  return ROLE_CONFIGS.find(
    config => config.account === account
  ) || null;
};

// 根据账号获取角色配置（用于密码验证）
export const getRoleByAccount = (account: string): RoleConfig | null => {
  return ROLE_CONFIGS.find(config => config.account === account) || null;
};