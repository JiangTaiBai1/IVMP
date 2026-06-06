package com.domain;

import java.math.BigDecimal;
import java.util.Date;
import com.common.BaseEntity;
import com.common.Excel;
import com.fasterxml.jackson.annotation.JsonFormat;
import org.apache.commons.lang3.builder.ToStringBuilder;
import org.apache.commons.lang3.builder.ToStringStyle;

/**
 * 薪资记录对象 xm_salary_record
 * 
 * @author HanderHuo
 * @date 2026-02-13
 */
public class XmSalaryRecord extends BaseEntity
{
    private static final long serialVersionUID = 1L;

    /** 薪资记录ID */
    private String salaryId;

    /** 关联用户ID */
    @Excel(name = "关联用户ID")
    private String userId;

    /** 薪资月份 */
    @Excel(name = "薪资月份")
    private String salaryMonth;

    /** 当月完成任务数量 */
    @Excel(name = "当月完成任务数量")
    private Integer taskCount;

    /** 基本工资 */
    @Excel(name = "基本工资")
    private BigDecimal baseSalary;

    /** 任务奖金 */
    @Excel(name = "任务奖金")
    private BigDecimal taskBonus;

    /** 总薪资 */
    @Excel(name = "总薪资")
    private BigDecimal totalSalary;

    /** 扣款金额 */
    @Excel(name = "扣款金额")
    private BigDecimal deductionAmount;

    /** 实发工资 */
    @Excel(name = "实发工资")
    private BigDecimal actualSalary;

    /** 工作统计（JSON） */
    private String workStatJson;

    /** 工资构成（JSON） */
    private String salaryCompJson;

    /** 薪资状态 */
    @Excel(name = "薪资状态")
    private String salaryStatus;

    /** 核对人ID */
    @Excel(name = "核对人ID")
    private String checkUserId;

    /** 核对时间 */
    @JsonFormat(pattern = "yyyy-MM-dd")
    @Excel(name = "核对时间", width = 30, dateFormat = "yyyy-MM-dd")
    private Date checkTime;

    /** 核对备注 */
    @Excel(name = "核对备注")
    private String checkRemark;

    /** 驳回原因 */
    @Excel(name = "驳回原因")
    private String rejectReason;

    /** 发放时间 */
    @JsonFormat(pattern = "yyyy-MM-dd")
    @Excel(name = "发放时间", width = 30, dateFormat = "yyyy-MM-dd")
    private Date payTime;

    /** 创建人ID（生成工资单的操作人） */
    private String createUserId;

    public String getCreateUserId() { return createUserId; }
    public void setCreateUserId(String createUserId) { this.createUserId = createUserId; }

    public void setSalaryId(String salaryId) 
    {
        this.salaryId = salaryId;
    }

    public String getSalaryId() 
    {
        return salaryId;
    }

    public void setUserId(String userId) 
    {
        this.userId = userId;
    }

    public String getUserId() 
    {
        return userId;
    }

    public void setSalaryMonth(String salaryMonth) 
    {
        this.salaryMonth = salaryMonth;
    }

    public String getSalaryMonth() 
    {
        return salaryMonth;
    }

    public void setTaskCount(Integer taskCount)
    {
        this.taskCount = taskCount;
    }

    public Integer getTaskCount()
    {
        return taskCount;
    }

    public void setBaseSalary(BigDecimal baseSalary) 
    {
        this.baseSalary = baseSalary;
    }

    public BigDecimal getBaseSalary() 
    {
        return baseSalary;
    }

    public void setTaskBonus(BigDecimal taskBonus) 
    {
        this.taskBonus = taskBonus;
    }

    public BigDecimal getTaskBonus() 
    {
        return taskBonus;
    }

    public void setTotalSalary(BigDecimal totalSalary) 
    {
        this.totalSalary = totalSalary;
    }

    public BigDecimal getTotalSalary() 
    {
        return totalSalary;
    }

    public void setDeductionAmount(BigDecimal deductionAmount)
    {
        this.deductionAmount = deductionAmount;
    }

    public BigDecimal getDeductionAmount()
    {
        return deductionAmount;
    }

    public void setActualSalary(BigDecimal actualSalary)
    {
        this.actualSalary = actualSalary;
    }

    public BigDecimal getActualSalary()
    {
        return actualSalary;
    }

    public void setWorkStatJson(String workStatJson)
    {
        this.workStatJson = workStatJson;
    }

    public String getWorkStatJson()
    {
        return workStatJson;
    }

    public void setSalaryCompJson(String salaryCompJson)
    {
        this.salaryCompJson = salaryCompJson;
    }

    public String getSalaryCompJson()
    {
        return salaryCompJson;
    }

    public void setSalaryStatus(String salaryStatus) 
    {
        this.salaryStatus = salaryStatus;
    }

    public String getSalaryStatus() 
    {
        return salaryStatus;
    }

    public void setCheckUserId(String checkUserId) 
    {
        this.checkUserId = checkUserId;
    }

    public String getCheckUserId() 
    {
        return checkUserId;
    }

    public void setCheckTime(Date checkTime) 
    {
        this.checkTime = checkTime;
    }

    public Date getCheckTime() 
    {
        return checkTime;
    }

    public void setCheckRemark(String checkRemark)
    {
        this.checkRemark = checkRemark;
    }

    public String getCheckRemark()
    {
        return checkRemark;
    }

    public void setRejectReason(String rejectReason)
    {
        this.rejectReason = rejectReason;
    }

    public String getRejectReason()
    {
        return rejectReason;
    }

    public void setPayTime(Date payTime) 
    {
        this.payTime = payTime;
    }

    public Date getPayTime() 
    {
        return payTime;
    }
    
    @Override
    public String toString() {
        return new ToStringBuilder(this,ToStringStyle.MULTI_LINE_STYLE)
            .append("salaryId", getSalaryId())
            .append("userId", getUserId())
            .append("salaryMonth", getSalaryMonth())
            .append("taskCount", getTaskCount())
            .append("baseSalary", getBaseSalary())
            .append("taskBonus", getTaskBonus())
            .append("totalSalary", getTotalSalary())
            .append("deductionAmount", getDeductionAmount())
            .append("actualSalary", getActualSalary())
            .append("salaryStatus", getSalaryStatus())
            .append("checkRemark", getCheckRemark())
            .append("rejectReason", getRejectReason())
            .append("checkUserId", getCheckUserId())
            .append("checkTime", getCheckTime())
            .append("payTime", getPayTime())
            .toString();
    }
}