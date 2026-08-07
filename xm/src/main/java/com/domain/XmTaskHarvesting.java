package com.domain;

import java.math.BigDecimal;
import java.util.Date;
import com.common.BaseEntity;
import com.common.Excel;
import com.fasterxml.jackson.annotation.JsonFormat;
import org.apache.commons.lang3.builder.ToStringBuilder;
import org.apache.commons.lang3.builder.ToStringStyle;

/**
 * 采摘任务对象 xm_task_harvesting
 * 
 * @author HanderHuo
 * @date 2026-02-13
 */
public class XmTaskHarvesting extends BaseEntity
{
    private static final long serialVersionUID = 1L;

    /** 任务ID（同主表） */
    private String taskId;

    /** 关联规划ID */
    @Excel(name = "关联规划ID")
    private String planId;

    /** 开始时间 */
    @JsonFormat(pattern = "yyyy-MM-dd")
    @Excel(name = "开始时间", width = 30, dateFormat = "yyyy-MM-dd")
    private Date startTime;

    /** 结束时间 */
    @JsonFormat(pattern = "yyyy-MM-dd")
    @Excel(name = "结束时间", width = 30, dateFormat = "yyyy-MM-dd")
    private Date endTime;

    /** 采摘区域 */
    @Excel(name = "采摘区域")
    private String harvestArea;

    /** 采摘路线 */
    @Excel(name = "采摘路线")
    private String harvestRoute;

    /** 无人机ID */
    @Excel(name = "无人机ID")
    private String droneId;

    /** 操作员ID */
    @Excel(name = "操作员ID")
    private String operatorId;

    /**
     * 创建时的薪资标准快照（元/斤或元/件，取决于薪资配置）。
     * 记录任务创建时适用的计费标准，用于历史追溯。
     * 实时薪资计算请查 xm_salary_config 表。
     */
    @Excel(name = "薪资标准")
    private BigDecimal salaryStandard;

    /** 劳务费 */
    @Excel(name = "劳务费")
    private BigDecimal laborFee;

    /** 任务状态 */
    @Excel(name = "任务状态")
    private String taskStatus;

    /** 上报人ID */
    @Excel(name = "上报人ID")
    private String reportUserId;

    /** 上报时间 */
    @JsonFormat(pattern = "yyyy-MM-dd")
    @Excel(name = "上报时间", width = 30, dateFormat = "yyyy-MM-dd")
    private Date reportTime;

    public void setTaskId(String taskId) 
    {
        this.taskId = taskId;
    }

    public String getTaskId() 
    {
        return taskId;
    }

    public void setPlanId(String planId) 
    {
        this.planId = planId;
    }

    public String getPlanId() 
    {
        return planId;
    }

    public void setStartTime(Date startTime) 
    {
        this.startTime = startTime;
    }

    public Date getStartTime() 
    {
        return startTime;
    }

    public void setEndTime(Date endTime) 
    {
        this.endTime = endTime;
    }

    public Date getEndTime() 
    {
        return endTime;
    }

    public void setHarvestArea(String harvestArea) 
    {
        this.harvestArea = harvestArea;
    }

    public String getHarvestArea() 
    {
        return harvestArea;
    }

    public void setHarvestRoute(String harvestRoute) 
    {
        this.harvestRoute = harvestRoute;
    }

    public String getHarvestRoute() 
    {
        return harvestRoute;
    }

    public void setDroneId(String droneId) 
    {
        this.droneId = droneId;
    }

    public String getDroneId() 
    {
        return droneId;
    }

    public void setOperatorId(String operatorId) 
    {
        this.operatorId = operatorId;
    }

    public String getOperatorId() 
    {
        return operatorId;
    }

    public void setSalaryStandard(BigDecimal salaryStandard) 
    {
        this.salaryStandard = salaryStandard;
    }

    public BigDecimal getSalaryStandard() 
    {
        return salaryStandard;
    }

    public void setLaborFee(BigDecimal laborFee) 
    {
        this.laborFee = laborFee;
    }

    public BigDecimal getLaborFee() 
    {
        return laborFee;
    }

    public void setTaskStatus(String taskStatus) 
    {
        this.taskStatus = taskStatus;
    }

    public String getTaskStatus() 
    {
        return taskStatus;
    }

    public void setReportUserId(String reportUserId) 
    {
        this.reportUserId = reportUserId;
    }

    public String getReportUserId() 
    {
        return reportUserId;
    }

    public void setReportTime(Date reportTime) 
    {
        this.reportTime = reportTime;
    }

    public Date getReportTime() 
    {
        return reportTime;
    }

    @Override
    public String toString() {
        return new ToStringBuilder(this,ToStringStyle.MULTI_LINE_STYLE)
            .append("taskId", getTaskId())
            .append("planId", getPlanId())
            .append("startTime", getStartTime())
            .append("endTime", getEndTime())
            .append("harvestArea", getHarvestArea())
            .append("harvestRoute", getHarvestRoute())
            .append("droneId", getDroneId())
            .append("operatorId", getOperatorId())
            .append("salaryStandard", getSalaryStandard())
            .append("laborFee", getLaborFee())
            .append("taskStatus", getTaskStatus())
            .append("reportUserId", getReportUserId())
            .append("reportTime", getReportTime())
            .append("remark", getRemark())
            .toString();
    }
}
