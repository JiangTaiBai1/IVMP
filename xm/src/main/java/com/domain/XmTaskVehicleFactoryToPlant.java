package com.domain;

import java.math.BigDecimal;
import java.util.Date;
import com.common.BaseEntity;
import com.common.Excel;
import com.fasterxml.jackson.annotation.JsonFormat;
import org.apache.commons.lang3.builder.ToStringBuilder;
import org.apache.commons.lang3.builder.ToStringStyle;

/**
 * 车辆运输（厂→厂）对象 xm_task_vehicle_factory_to_plant
 * 
 * @author HanderHuo
 * @date 2026-02-13
 */
public class XmTaskVehicleFactoryToPlant extends BaseEntity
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

    /** 运输路线 */
    @Excel(name = "运输路线")
    private String transportRoute;

    /** 车牌号 */
    @Excel(name = "车牌号")
    private String carLicense;

    /** 司机ID */
    @Excel(name = "司机ID")
    private String driverId;

    /**
     * 创建时的薪资标准快照（元/趟）。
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

    public void setTransportRoute(String transportRoute) 
    {
        this.transportRoute = transportRoute;
    }

    public String getTransportRoute() 
    {
        return transportRoute;
    }

    public void setCarLicense(String carLicense) 
    {
        this.carLicense = carLicense;
    }

    public String getCarLicense() 
    {
        return carLicense;
    }

    public void setDriverId(String driverId) 
    {
        this.driverId = driverId;
    }

    public String getDriverId() 
    {
        return driverId;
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
            .append("transportRoute", getTransportRoute())
            .append("carLicense", getCarLicense())
            .append("driverId", getDriverId())
            .append("salaryStandard", getSalaryStandard())
            .append("laborFee", getLaborFee())
            .append("taskStatus", getTaskStatus())
            .append("reportUserId", getReportUserId())
            .append("reportTime", getReportTime())
            .append("remark", getRemark())
            .toString();
    }
}
