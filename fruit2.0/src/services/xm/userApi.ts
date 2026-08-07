// src/services/xm/userApi.ts
import service from "@/utils/request";

// 员工/角色/权限接口封装（严格按后端文档）
export const userApi = {
  // ===== 员工管理 =====
  // 分页查询员工列表
  getUserList: (params: any) => service.get("/user/list", { params }),
  // 获取员工列表（增强：用户-角色-权限聚合 + keyword 模糊查询）
  getUserListDetail: (params: any) => service.get("/user/listDetail", { params }),
  // 获取负责人范围员工列表
  getUserListMyDetail: (params: any) => service.get("/user/listMyDetail", { params }),
  // 获取采摘负责人列表（使用标准用户列表接口，根据角色筛选）
  getHarvestingUserList: (params?: any) => service.get("/user/list", { params }),
  // 获取员工详情
  getUserDetail: (userId: string) => service.get(`/user/${userId}`),
  // 获取员工详情（增强：详情聚合角色与权限）
  getUserDetailWithRole: (userId: string) => service.get(`/user/detail/${userId}`),
  // 新增员工
  addUser: (data: any) => service.post("/user", data),
  // 修改员工
  updateUser: (data: any) => service.put("/user", data),
  // 删除员工（支持批量，传逗号分隔的ID）
  deleteUser: (userIds: string | string[]) =>
    service.delete(
      `/user/${Array.isArray(userIds) ? userIds.join(",") : userIds}`,
    ),
  // 导出员工
  exportUser: (data: any) => service.post("/user/export", data, { responseType: 'blob' }),

  // ===== 角色管理 =====
  // 分页查询角色列表
  getRoleList: (params: any) => service.get("/role/list", { params }),
  // 获取角色详情
  getRoleDetail: (roleId: string) => service.get(`/role/${roleId}`),
  // 新增角色
  addRole: (data: any) => service.post("/role", data),
  // 修改角色
  updateRole: (data: any) => service.put("/role", data),
  // 删除角色（支持批量，传逗号分隔的ID）
  deleteRole: (roleIds: string | string[]) =>
    service.delete(
      `/role/${Array.isArray(roleIds) ? roleIds.join(",") : roleIds}`,
    ),
  // 导出角色
  exportRole: (data: any) => service.post("/role/export", data, { responseType: 'blob' }),

  // ===== 权限管理 =====
  // 分页查询权限列表
  getPermissionList: (params: any) => service.get("/permission/list", { params }),
  // 获取权限详情
  getPermissionDetail: (permissionId: string) => service.get(`/permission/${permissionId}`),
  // 新增权限
  addPermission: (data: any) => service.post("/permission", data),
  // 修改权限
  updatePermission: (data: any) => service.put("/permission", data),
  // 删除权限（支持批量，传逗号分隔的ID）
  deletePermission: (permissionIds: string | string[]) =>
    service.delete(
      `/permission/${Array.isArray(permissionIds) ? permissionIds.join(",") : permissionIds}`,
    ),
  // 导出权限
  exportPermission: (data: any) => service.post("/permission/export", data),

  // ===== 角色-权限关系 =====
  // 分页查询角色-权限关系列表
  getRolePermissionList: (params: any) => service.get("/role_permission/list", { params }),
  // 获取角色-权限关系详情
  getRolePermissionDetail: (id: string) => service.get(`/role_permission/${id}`),
  // 新增角色-权限关系
  addRolePermission: (data: any) => service.post("/role_permission", data),
  // 修改角色-权限关系
  updateRolePermission: (data: any) => service.put("/role_permission", data),
  // 删除角色-权限关系（支持批量，传逗号分隔的ID）
  deleteRolePermission: (ids: string | string[]) =>
    service.delete(
      `/role_permission/${Array.isArray(ids) ? ids.join(",") : ids}`,
    ),
  // 导出角色-权限关系
  exportRolePermission: (data: any) => service.post("/role_permission/export", data),

  // ===== 密码管理 =====
  // 重置用户密码（管理员操作，后端生成随机密码并返回）
  resetPassword: (userId: string) => service.put(`/user/${userId}/reset-password`),
};

export default userApi;
