package com.domain;

import java.math.BigDecimal;
import java.util.Date;
import com.common.BaseEntity;
import com.common.Excel;
import com.fasterxml.jackson.annotation.JsonFormat;
import org.apache.commons.lang3.builder.ToStringBuilder;
import org.apache.commons.lang3.builder.ToStringStyle;

/**
 * 合作方-任务分配关联对象 xm_partner_task_relation
 */
public class XmPartnerTaskRelation extends BaseEntity
{
    private static final long serialVersionUID = 1L;

    /** 自增主键 */
    private Long id;

    /** 合作方ID */
    @Excel(name = "合作方ID")
    private String partnerId;

    /** 任务ID */
    @Excel(name = "任务ID")
    private String taskId;

    /** 该任务分配给合作方的结算金额 */
    @Excel(name = "任务金额")
    private BigDecimal taskAmount;

    /** 分配人（XM 员工ID） */
    @Excel(name = "分配人ID")
    private String assignUserId;

    /** 分配时间 */
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    @Excel(name = "分配时间", width = 30, dateFormat = "yyyy-MM-dd HH:mm:ss")
    private Date assignTime;

    /** 备注 */
    @Excel(name = "备注")
    private String remark;
    
    /** 任务状态：0-待接收，1-已接收，2-进行中，3-已完成，4-已确认，5-已结算 */
    private String taskStatus;
    
    /** 接收时间 */
    private Date receiveTime;
    
    /** 完成时间 */
    private Date completeTime;
    
    /** 确认时间 */
    private Date confirmTime;
    
    /** 对账状态：0-待对账，1-已确认，2-有异议 */
    private String reconciliationStatus;
    
    /** 异议描述 */
    private String disputeDescription;
    
    /** 产能上报-粗分大果重量 */
    private BigDecimal capacityLargeWeight;
    
    /** 产能上报-粗分中果重量 */
    private BigDecimal capacityMediumWeight;
    
    /** 产能上报-粗分小果重量 */
    private BigDecimal capacitySmallWeight;
    
    /** 产能上报时间 */
    private Date capacityReportTime;
    
    /** 交接状态：0-待交接，1-已交接 */
    private String handoverStatus;
    
    /** 交接时间 */
    private Date handoverTime;
    
    public Long getId()
    {
        return id;
    }

    public void setId(Long id)
    {
        this.id = id;
    }

    public String getPartnerId()
    {
        return partnerId;
    }

    public void setPartnerId(String partnerId)
    {
        this.partnerId = partnerId;
    }

    public String getTaskId()
    {
        return taskId;
    }

    public void setTaskId(String taskId)
    {
        this.taskId = taskId;
    }

    public BigDecimal getTaskAmount()
    {
        return taskAmount;
    }

    public void setTaskAmount(BigDecimal taskAmount)
    {
        this.taskAmount = taskAmount;
    }

    public String getAssignUserId()
    {
        return assignUserId;
    }

    public void setAssignUserId(String assignUserId)
    {
        this.assignUserId = assignUserId;
    }

    public Date getAssignTime()
    {
        return assignTime;
    }

    public void setAssignTime(Date assignTime)
    {
        this.assignTime = assignTime;
    }

    public String getRemark()
    {
        return remark;
    }

    public void setRemark(String remark)
    {
        this.remark = remark;
    }
    
    public String getTaskStatus() { return taskStatus; }
    public void setTaskStatus(String taskStatus) { this.taskStatus = taskStatus; }
    public Date getReceiveTime() { return receiveTime; }
    public void setReceiveTime(Date receiveTime) { this.receiveTime = receiveTime; }
    public Date getCompleteTime() { return completeTime; }
    public void setCompleteTime(Date completeTime) { this.completeTime = completeTime; }
    public Date getConfirmTime() { return confirmTime; }
    public void setConfirmTime(Date confirmTime) { this.confirmTime = confirmTime; }
    public String getReconciliationStatus() { return reconciliationStatus; }
    public void setReconciliationStatus(String reconciliationStatus) { this.reconciliationStatus = reconciliationStatus; }
    public String getDisputeDescription() { return disputeDescription; }
    public void setDisputeDescription(String disputeDescription) { this.disputeDescription = disputeDescription; }
    public BigDecimal getCapacityLargeWeight() { return capacityLargeWeight; }
    public void setCapacityLargeWeight(BigDecimal capacityLargeWeight) { this.capacityLargeWeight = capacityLargeWeight; }
    public BigDecimal getCapacityMediumWeight() { return capacityMediumWeight; }
    public void setCapacityMediumWeight(BigDecimal capacityMediumWeight) { this.capacityMediumWeight = capacityMediumWeight; }
    public BigDecimal getCapacitySmallWeight() { return capacitySmallWeight; }
    public void setCapacitySmallWeight(BigDecimal capacitySmallWeight) { this.capacitySmallWeight = capacitySmallWeight; }
    public Date getCapacityReportTime() { return capacityReportTime; }
    public void setCapacityReportTime(Date capacityReportTime) { this.capacityReportTime = capacityReportTime; }
    public String getHandoverStatus() { return handoverStatus; }
    public void setHandoverStatus(String handoverStatus) { this.handoverStatus = handoverStatus; }
    public Date getHandoverTime() { return handoverTime; }
    public void setHandoverTime(Date handoverTime) { this.handoverTime = handoverTime; }
    
    @Override
    public String toString()
    {
        return new ToStringBuilder(this, ToStringStyle.MULTI_LINE_STYLE)
                .append("id", getId())
                .append("partnerId", getPartnerId())
                .append("taskId", getTaskId())
                .append("taskAmount", getTaskAmount())
                .append("assignUserId", getAssignUserId())
                .append("assignTime", getAssignTime())
                .append("taskStatus", getTaskStatus())
                .append("receiveTime", getReceiveTime())
                .append("completeTime", getCompleteTime())
                .append("confirmTime", getConfirmTime())
                .append("reconciliationStatus", getReconciliationStatus())
                .append("disputeDescription", getDisputeDescription())
                .append("capacityLargeWeight", getCapacityLargeWeight())
                .append("capacityMediumWeight", getCapacityMediumWeight())
                .append("capacitySmallWeight", getCapacitySmallWeight())
                .append("capacityReportTime", getCapacityReportTime())
                .append("handoverStatus", getHandoverStatus())
                .append("handoverTime", getHandoverTime())
                .append("remark", getRemark())
                .append("createTime", getCreateTime())
                .toString();
    }
}