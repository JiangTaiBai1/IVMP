package com.domain;


import java.util.Date;
import com.common.BaseEntity;
import com.common.Excel;
import com.fasterxml.jackson.annotation.JsonFormat;
import org.apache.commons.lang3.builder.ToStringBuilder;
import org.apache.commons.lang3.builder.ToStringStyle;

/**
 * 分果任务对象 xm_fruit_sorting_task
 */
public class XmFruitSortingTask extends BaseEntity
{
    private static final long serialVersionUID = 1L;

    /** 任务ID（同 xm_task.task_id） */
    private String taskId;

    /** 任务名称（冗余，便于前端展示） */
    private String taskName;

    /** 水果品类 */
    @Excel(name = "水果品类")
    private String fruitType;

    /** 批次号 */
    @Excel(name = "批次号")
    private String batchNo;

    /** 分果状态 */
    @Excel(name = "分果状态")
    private String sortStatus;

    /** 分果负责人（XM 员工ID） */
    @Excel(name = "分果负责人")
    private String assignUserId;

    /** 开始时间 */
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private Date startTime;

    /** 结束时间 */
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private Date endTime;

    /** 预计完成时间 */
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private Date estimatedCompletionTime;
    
    /** 分果阶段：1-大小分类，2-品质分类 */
    private String sortPhase;
    
    /**
     * 任务生命周期状态：0-待分配，1-进行中，2-待确认，3-已完成，4-逾期。
     * 与 assignStatus 正交：sortStatus 管任务进度，assignStatus 管人员响应。
     */
    private String sortStatus;

    /**
     * 分配确认状态：0-待接单，1-已接单，2-已拒单。
     * 与 sortStatus 正交：assignStatus 管人员是否接受任务，sortStatus 管任务执行进度。
     */
    private String assignStatus;
    
    /** 拒单原因 */
    private String rejectReason;
    
    /** 任务开始时间 */
    private Date actualStartTime;
    
    /** 任务完成时间 */
    private Date actualEndTime;
    
    /** 异常描述 */
    private String exceptionDescription;
    
    /** 异常类型：0-设备异常，1-水果异常，2-其他 */
    private String exceptionType;
    
    /** 异常状态：0-正常，1-已上报，2-已处理 */
    private String exceptionStatus;
    
    /** 升级状态：0-未升级，1-已升级至厂长 */
    private String escalateStatus;
    
    /** 预估重量(kg) */
    private java.math.BigDecimal estimatedWeight;
    
    /** 已完成重量(kg) */
    private java.math.BigDecimal completedWeight;
    
    /** 坏果重量(kg) */
    private java.math.BigDecimal badWeight;
    
    /** 坏果率(%) */
    private java.math.BigDecimal badRate;
    
    public String getTaskId()
    {
        return taskId;
    }

    public void setTaskId(String taskId)
    {
        this.taskId = taskId;
    }

    public String getTaskName() { return taskName; }
    public void setTaskName(String taskName) { this.taskName = taskName; }

    public String getFruitType()
    {
        return fruitType;
    }

    public void setFruitType(String fruitType)
    {
        this.fruitType = fruitType;
    }

    public String getBatchNo()
    {
        return batchNo;
    }

    public void setBatchNo(String batchNo)
    {
        this.batchNo = batchNo;
    }

    public String getSortStatus()
    {
        return sortStatus;
    }

    public void setSortStatus(String sortStatus)
    {
        this.sortStatus = sortStatus;
    }

    public String getAssignUserId()
    {
        return assignUserId;
    }

    public void setAssignUserId(String assignUserId)
    {
        this.assignUserId = assignUserId;
    }

    public Date getStartTime()
    {
        return startTime;
    }

    public void setStartTime(Date startTime)
    {
        this.startTime = startTime;
    }

    public Date getEndTime()
    {
        return endTime;
    }

    public void setEndTime(Date endTime)
    {
        this.endTime = endTime;
    }

    public Date getEstimatedCompletionTime()
    {
        return estimatedCompletionTime;
    }

    public void setEstimatedCompletionTime(Date estimatedCompletionTime)
    {
        this.estimatedCompletionTime = estimatedCompletionTime;
    }
    
    public String getSortPhase() { return sortPhase; }
    public void setSortPhase(String sortPhase) { this.sortPhase = sortPhase; }
    public String getAssignStatus() { return assignStatus; }
    public void setAssignStatus(String assignStatus) { this.assignStatus = assignStatus; }
    public String getRejectReason() { return rejectReason; }
    public void setRejectReason(String rejectReason) { this.rejectReason = rejectReason; }
    public Date getActualStartTime() { return actualStartTime; }
    public void setActualStartTime(Date actualStartTime) { this.actualStartTime = actualStartTime; }
    public Date getActualEndTime() { return actualEndTime; }
    public void setActualEndTime(Date actualEndTime) { this.actualEndTime = actualEndTime; }
    public String getExceptionDescription() { return exceptionDescription; }
    public void setExceptionDescription(String exceptionDescription) { this.exceptionDescription = exceptionDescription; }
    public String getExceptionType() { return exceptionType; }
    public void setExceptionType(String exceptionType) { this.exceptionType = exceptionType; }
    public String getExceptionStatus() { return exceptionStatus; }
    public void setExceptionStatus(String exceptionStatus) { this.exceptionStatus = exceptionStatus; }
    public String getEscalateStatus() { return escalateStatus; }
    public void setEscalateStatus(String escalateStatus) { this.escalateStatus = escalateStatus; }
    
    public java.math.BigDecimal getEstimatedWeight() { return estimatedWeight; }
    public void setEstimatedWeight(java.math.BigDecimal estimatedWeight) { this.estimatedWeight = estimatedWeight; }
    
    public java.math.BigDecimal getCompletedWeight() { return completedWeight; }
    public void setCompletedWeight(java.math.BigDecimal completedWeight) { this.completedWeight = completedWeight; }
    
    public java.math.BigDecimal getBadWeight() { return badWeight; }
    public void setBadWeight(java.math.BigDecimal badWeight) { this.badWeight = badWeight; }
    
    public java.math.BigDecimal getBadRate() { return badRate; }
    public void setBadRate(java.math.BigDecimal badRate) { this.badRate = badRate; }
    
    @Override
    public String toString()
    {
        return new ToStringBuilder(this, ToStringStyle.MULTI_LINE_STYLE)
            .append("taskId", getTaskId())
            .append("fruitType", getFruitType())
            .append("batchNo", getBatchNo())
            .append("sortStatus", getSortStatus())
            .append("assignUserId", getAssignUserId())
            .append("startTime", getStartTime())
            .append("endTime", getEndTime())
            .append("estimatedCompletionTime", getEstimatedCompletionTime())
            .append("sortPhase", getSortPhase())
            .append("assignStatus", getAssignStatus())
            .append("rejectReason", getRejectReason())
            .append("actualStartTime", getActualStartTime())
            .append("actualEndTime", getActualEndTime())
            .append("exceptionDescription", getExceptionDescription())
            .append("exceptionType", getExceptionType())
            .append("exceptionStatus", getExceptionStatus())
            .append("escalateStatus", getEscalateStatus())
            .append("remark", getRemark())
            .append("createTime", getCreateTime())
            .append("updateTime", getUpdateTime())
            .toString();
    }
}