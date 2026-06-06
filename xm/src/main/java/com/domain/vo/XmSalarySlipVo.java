package com.domain.vo;

import java.io.Serializable;
import java.math.BigDecimal;
import java.util.List;

/**
 * 工资单视图：按“工号/姓名/岗位/工作统计/工资构成/应发/奖金/实发”输出。
 */
public class XmSalarySlipVo implements Serializable
{
    private static final long serialVersionUID = 1L;

    /** salary_record.salary_id */
    private String salaryId;

    private String userId;

    /** 工号：xm_sys_user.account */
    private String account;

    /** 姓名：xm_sys_user.user_name */
    private String userName;

    /** 岗位/角色 */
    private String roleId;

    private String roleName;

    /** 月份 YYYY-MM */
    private String salaryMonth;

    /** 工作统计：按任务类型统计 */
    private List<XmKeyValueCountVo> workStats;

    /** 工资构成：任务奖金明细 */
    private List<XmSalaryComponentVo> salaryComponents;

    /** 应发工资（=总薪资） */
    private BigDecimal totalSalary;

    /** 奖金（=任务奖金） */
    private BigDecimal taskBonus;

    /** 实发工资 */
    private BigDecimal actualSalary;

    private String salaryStatus;

    public String getSalaryId()
    {
        return salaryId;
    }

    public void setSalaryId(String salaryId)
    {
        this.salaryId = salaryId;
    }

    public String getUserId()
    {
        return userId;
    }

    public void setUserId(String userId)
    {
        this.userId = userId;
    }

    public String getAccount()
    {
        return account;
    }

    public void setAccount(String account)
    {
        this.account = account;
    }

    public String getUserName()
    {
        return userName;
    }

    public void setUserName(String userName)
    {
        this.userName = userName;
    }

    public String getRoleId()
    {
        return roleId;
    }

    public void setRoleId(String roleId)
    {
        this.roleId = roleId;
    }

    public String getRoleName()
    {
        return roleName;
    }

    public void setRoleName(String roleName)
    {
        this.roleName = roleName;
    }

    public String getSalaryMonth()
    {
        return salaryMonth;
    }

    public void setSalaryMonth(String salaryMonth)
    {
        this.salaryMonth = salaryMonth;
    }

    public List<XmKeyValueCountVo> getWorkStats()
    {
        return workStats;
    }

    public void setWorkStats(List<XmKeyValueCountVo> workStats)
    {
        this.workStats = workStats;
    }

    public List<XmSalaryComponentVo> getSalaryComponents()
    {
        return salaryComponents;
    }

    public void setSalaryComponents(List<XmSalaryComponentVo> salaryComponents)
    {
        this.salaryComponents = salaryComponents;
    }

    public BigDecimal getTotalSalary()
    {
        return totalSalary;
    }

    public void setTotalSalary(BigDecimal totalSalary)
    {
        this.totalSalary = totalSalary;
    }

    public BigDecimal getTaskBonus()
    {
        return taskBonus;
    }

    public void setTaskBonus(BigDecimal taskBonus)
    {
        this.taskBonus = taskBonus;
    }

    public BigDecimal getActualSalary()
    {
        return actualSalary;
    }

    public void setActualSalary(BigDecimal actualSalary)
    {
        this.actualSalary = actualSalary;
    }

    public String getSalaryStatus()
    {
        return salaryStatus;
    }

    public void setSalaryStatus(String salaryStatus)
    {
        this.salaryStatus = salaryStatus;
    }
}
