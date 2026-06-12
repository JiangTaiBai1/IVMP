// 角色配置 — passwords are verified server-side only; never ship them to the client.
export interface RoleConfig {
  account: string;
  roleId: number;
  roleName: string;
  redirectPath: string;
}

export const ROLE_CONFIGS: RoleConfig[] = [
  {
    account: 'admin',
    roleId: 1,
    roleName: '管理员/厂长',
    redirectPath: '/dashboard',
  },
  {
    account: 'harvest',
    roleId: 3,
    roleName: '采摘总负责人',
    redirectPath: '/harvesting-manager',
  },
  {
    account: 'finance',
    roleId: 2,
    roleName: '财务人员',
    redirectPath: '/finance',
  },
];

// 根据账号获取角色配置（密码验证由后端完成）
export const getRoleByCredentials = (account: string, _password: string): RoleConfig | null => {
  return ROLE_CONFIGS.find(
    config => config.account === account
  ) || null;
};

export const getRoleByAccount = (account: string): RoleConfig | null => {
  return ROLE_CONFIGS.find(config => config.account === account) || null;
};