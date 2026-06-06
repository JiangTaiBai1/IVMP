package com.domain.vo;


import com.domain.XmSysUser;

/**
 * 系统用户扩展视图对象（用户-角色-权限联合查询）
 *
 * 用于用户管理多表查询返回与筛选条件承载。
 */
public class XmSysUserVo extends XmSysUser
{
    private static final long serialVersionUID = 1L;

    /**
     * 负责人ID：用于“负责人只查看自己负责的员工”场景。
     *
     * 归属关系通过任务链路表达：xm_task.principal_id（负责人） + xm_user_task_relation（员工-任务关联）。
     */
    private String principalId;

    /** 是否排除负责人本人（配合 principalId 使用） */
    private Boolean excludeSelf;

    /** 角色名称 */
    private String roleName;

    /** 角色介绍 */
    private String roleIntro;

    /** 逗号分隔的权限ID列表（聚合字段） */
    private String permissionIds;

    /** 逗号分隔的权限名称列表（聚合字段） */
    private String permissionNames;

    /** 关键字：模糊匹配 用户名/账号/手机号/角色名 */
    private String keyword;

    /** 筛选：包含某个权限ID（存在性筛选，不影响聚合展示） */
    private String permissionId;

    public String getPrincipalId()
    {
        return principalId;
    }

    public void setPrincipalId(String principalId)
    {
        this.principalId = principalId;
    }

    public Boolean getExcludeSelf()
    {
        return excludeSelf;
    }

    public void setExcludeSelf(Boolean excludeSelf)
    {
        this.excludeSelf = excludeSelf;
    }

    public String getRoleName()
    {
        return roleName;
    }

    public void setRoleName(String roleName)
    {
        this.roleName = roleName;
    }

    public String getRoleIntro()
    {
        return roleIntro;
    }

    public void setRoleIntro(String roleIntro)
    {
        this.roleIntro = roleIntro;
    }

    public String getPermissionIds()
    {
        return permissionIds;
    }

    public void setPermissionIds(String permissionIds)
    {
        this.permissionIds = permissionIds;
    }

    public String getPermissionNames()
    {
        return permissionNames;
    }

    public void setPermissionNames(String permissionNames)
    {
        this.permissionNames = permissionNames;
    }

    public String getKeyword()
    {
        return keyword;
    }

    public void setKeyword(String keyword)
    {
        this.keyword = keyword;
    }

    public String getPermissionId()
    {
        return permissionId;
    }

    public void setPermissionId(String permissionId)
    {
        this.permissionId = permissionId;
    }
}
