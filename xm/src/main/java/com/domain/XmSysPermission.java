package com.domain;

import com.common.BaseEntity;
import com.common.Excel;
import org.apache.commons.lang3.builder.ToStringBuilder;
import org.apache.commons.lang3.builder.ToStringStyle;

/**
 * 系统权限对象 xm_sys_permission
 * 
 * @author HanderHuo
 * @date 2026-02-13
 */
public class XmSysPermission extends BaseEntity
{
    private static final long serialVersionUID = 1L;

    /** 权限唯一标识 */
    private String permissionId;

    /** 权限名称 */
    @Excel(name = "权限名称")
    private String permissionName;

    /** 权限描述 */
    @Excel(name = "权限描述")
    private String permissionContent;

    public void setPermissionId(String permissionId) 
    {
        this.permissionId = permissionId;
    }

    public String getPermissionId() 
    {
        return permissionId;
    }

    public void setPermissionName(String permissionName) 
    {
        this.permissionName = permissionName;
    }

    public String getPermissionName() 
    {
        return permissionName;
    }

    public void setPermissionContent(String permissionContent) 
    {
        this.permissionContent = permissionContent;
    }

    public String getPermissionContent() 
    {
        return permissionContent;
    }

    @Override
    public String toString() {
        return new ToStringBuilder(this,ToStringStyle.MULTI_LINE_STYLE)
            .append("permissionId", getPermissionId())
            .append("permissionName", getPermissionName())
            .append("permissionContent", getPermissionContent())
            .append("createTime", getCreateTime())
            .append("updateTime", getUpdateTime())
            .toString();
    }
}
