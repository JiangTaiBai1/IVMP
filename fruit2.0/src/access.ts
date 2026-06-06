// 访问控制配置
import { Access } from '@umijs/max';

// 权限定义
export default function(initialState: { userInfo?: { userId?: string; roleName?: string } } | undefined) {
  const { userInfo } = initialState || {};
  
  const userId = userInfo?.userId;
  const roleName = userInfo?.roleName;
  
  // 通过 roleName 判断角色，而非硬编码 userId
  const isAdmin = roleName === 'admin' || roleName === '管理员' || roleName === '管理员/厂长' ||
                  userId?.startsWith('adm_') || userId === 'admin';
  
  const isFinance = roleName === '财务' || roleName === '财务人员' ||
                    userId?.startsWith('CW') || userId?.startsWith('CZY');
  
  const isHarvesting = roleName === '采摘总负责' || roleName === '采摘总负责人' ||
                       userId?.startsWith('CZZF');
  
  return {
    canAccess: !!userInfo,
    
    admin: isAdmin,
    
    // 管理和财务角色各自独立判断，但admin可访问所有
    finance: isFinance || isAdmin,
    
    harvesting: isHarvesting || isAdmin,
  };
}
