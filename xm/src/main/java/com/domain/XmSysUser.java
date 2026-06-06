package com.domain;

import com.common.BaseEntity;
import com.common.Excel;
import org.apache.commons.lang3.builder.ToStringBuilder;
import org.apache.commons.lang3.builder.ToStringStyle;

/**
 * 系统用户对象 xm_sys_user
 * 
 * @author HanderHuo
 * @date 2026-02-13
 */
public class XmSysUser extends BaseEntity
{
    private static final long serialVersionUID = 1L;

    /** 用户/员工唯一标识 */
    private String userId;

    /** 真实姓名 */
    @Excel(name = "真实姓名")
    private String userName;

    /** 关联角色ID */
    @Excel(name = "关联角色ID")
    private String roleId;

    /** 登录账号 */
    @Excel(name = "登录账号")
    private String account;

    /** 密码（SHA256加密） */
    @Excel(name = "密码", readConverterExp = "S=HA256加密")
    private String password;

    /** 手机号 */
    @Excel(name = "手机号")
    private String phone;

    /** 账号状态（1-正常，0-禁用） */
    @Excel(name = "账号状态", readConverterExp = "1=-正常，0-禁用")
    private Integer userStatus;

    public void setUserId(String userId) 
    {
        this.userId = userId;
    }

    public String getUserId() 
    {
        return userId;
    }

    public void setUserName(String userName) 
    {
        this.userName = userName;
    }

    public String getUserName() 
    {
        return userName;
    }

    public void setRoleId(String roleId) 
    {
        this.roleId = roleId;
    }

    public String getRoleId() 
    {
        return roleId;
    }

    public void setAccount(String account) 
    {
        this.account = account;
    }

    public String getAccount() 
    {
        return account;
    }

    public void setPassword(String password) 
    {
        this.password = password;
    }

    public String getPassword() 
    {
        return password;
    }

    public void setPhone(String phone) 
    {
        this.phone = phone;
    }

    public String getPhone() 
    {
        return phone;
    }

    public void setUserStatus(Integer userStatus) 
    {
        this.userStatus = userStatus;
    }

    public Integer getUserStatus() 
    {
        return userStatus;
    }

    @Override
    public String toString() {
        return new ToStringBuilder(this,ToStringStyle.MULTI_LINE_STYLE)
            .append("userId", getUserId())
            .append("userName", getUserName())
            .append("roleId", getRoleId())
            .append("account", getAccount())
            .append("password", getPassword())
            .append("phone", getPhone())
            .append("userStatus", getUserStatus())
            .append("createTime", getCreateTime())
            .append("updateTime", getUpdateTime())
            .toString();
    }
}
