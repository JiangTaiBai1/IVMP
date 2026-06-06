package com.domain;

import com.common.BaseEntity;
import com.common.Excel;
import org.apache.commons.lang3.builder.ToStringBuilder;
import org.apache.commons.lang3.builder.ToStringStyle;

/**
 * 系统角色对象 xm_sys_role
 * 
 * @author HanderHuo
 * @date 2026-02-13
 */
public class XmSysRole extends BaseEntity
{
    private static final long serialVersionUID = 1L;

    /** 角色唯一标识 */
    private String roleId;

    /** 角色名称 */
    @Excel(name = "角色名称")
    private String roleName;

    /** 角色介绍 */
    @Excel(name = "角色介绍")
    private String roleIntro;

    public void setRoleId(String roleId) 
    {
        this.roleId = roleId;
    }

    public String getRoleId() 
    {
        return roleId;
    }

    public void setRoleName(String roleName) 
    {
        this.roleName = roleName;
    }

    public String getRoleName() 
    {
        return roleName;
    }

    public void setRoleIntro(String roleIntro) 
    {
        this.roleIntro = roleIntro;
    }

    public String getRoleIntro() 
    {
        return roleIntro;
    }

    @Override
    public String toString() {
        return new ToStringBuilder(this,ToStringStyle.MULTI_LINE_STYLE)
            .append("roleId", getRoleId())
            .append("roleName", getRoleName())
            .append("roleIntro", getRoleIntro())
            .append("createTime", getCreateTime())
            .append("updateTime", getUpdateTime())
            .toString();
    }
}
