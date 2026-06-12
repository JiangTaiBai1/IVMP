// src/services/xm/userApi.ts
import service from "@/utils/request";
import { createCrudApi } from "./crudFactory";

const userCrud = createCrudApi({ prefix: "/user", exportConfig: { responseType: 'blob' } });
const roleCrud = createCrudApi({ prefix: "/role", exportConfig: { responseType: 'blob' } });
const permissionCrud = createCrudApi({ prefix: "/permission" });
const rolePermissionCrud = createCrudApi({ prefix: "/role_permission" });

// 员工/角色/权限接口封装（严格按后端文档）
export const userApi = {
  // ===== 员工管理 =====
  getUserList: userCrud.getList,
  getUserListDetail: (params: any) => service.get("/user/listDetail", { params }),
  getUserListMyDetail: (params: any) => service.get("/user/listMyDetail", { params }),
  getHarvestingUserList: (params?: any) => service.get("/user/list", { params }),
  getUserDetail: userCrud.getDetail,
  getUserDetailWithRole: (userId: string) => service.get(`/user/detail/${userId}`),
  addUser: userCrud.add,
  updateUser: userCrud.update,
  deleteUser: userCrud.remove,
  exportUser: userCrud.export,

  // ===== 角色管理 =====
  getRoleList: roleCrud.getList,
  getRoleDetail: roleCrud.getDetail,
  addRole: roleCrud.add,
  updateRole: roleCrud.update,
  deleteRole: roleCrud.remove,
  exportRole: roleCrud.export,

  // ===== 权限管理 =====
  getPermissionList: permissionCrud.getList,
  getPermissionDetail: permissionCrud.getDetail,
  addPermission: permissionCrud.add,
  updatePermission: permissionCrud.update,
  deletePermission: permissionCrud.remove,
  exportPermission: permissionCrud.export,

  // ===== 角色-权限关系 =====
  getRolePermissionList: rolePermissionCrud.getList,
  getRolePermissionDetail: rolePermissionCrud.getDetail,
  addRolePermission: rolePermissionCrud.add,
  updateRolePermission: rolePermissionCrud.update,
  deleteRolePermission: rolePermissionCrud.remove,
  exportRolePermission: rolePermissionCrud.export,
};

export default userApi;
