package com.domain;

import com.common.BaseEntity;
import com.common.Excel;
import org.apache.commons.lang3.builder.ToStringBuilder;
import org.apache.commons.lang3.builder.ToStringStyle;

/**
 * 角色-权限关联对象 xm_sys_role_permission
 * 
 * @author HanderHuo
 * @date 2026-02-13
 */
public class XmSysRolePermission extends BaseEntity
{
    private static final long serialVersionUID = 1L;

    /** 自增主键 */
    private Long id;

    /** 关联角色ID */
    @Excel(name = "关联角色ID")
    private String roleId;

    /** 关联权限ID */
    @Excel(name = "关联权限ID")
    private String permissionId;

    public void setId(Long id) 
    {
        this.id = id;
    }

    public Long getId() 
    {
        return id;
    }

    public void setRoleId(String roleId) 
    {
        this.roleId = roleId;
    }

    public String getRoleId() 
    {
        return roleId;
    }

    public void setPermissionId(String permissionId) 
    {
        this.permissionId = permissionId;
    }

    public String getPermissionId() 
    {
        return permissionId;
    }

    @Override
    public String toString() {
        return new ToStringBuilder(this,ToStringStyle.MULTI_LINE_STYLE)
            .append("id", getId())
            .append("roleId", getRoleId())
            .append("permissionId", getPermissionId())
            .append("createTime", getCreateTime())
            .toString();
    }
}
