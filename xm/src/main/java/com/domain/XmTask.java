package com.domain;

import com.common.BaseEntity;
import com.common.Excel;
import org.apache.commons.lang3.builder.ToStringBuilder;
import org.apache.commons.lang3.builder.ToStringStyle;

import java.math.BigDecimal;
import java.util.Date;

/**
 * 任务主对象 xm_task
 * 
 * @author HanderHuo
 * @date 2026-02-13
 */
public class XmTask extends BaseEntity
{
    private static final long serialVersionUID = 1L;

    /** 任务唯一标识 */
    private String taskId;

    /** 任务名称 */
    @Excel(name = "任务名称")
    private String taskName;

    /** 任务类型 */
    @Excel(name = "任务类型")
    private String taskType;

    /** 任务量 */
    @Excel(name = "任务量")
    private Long taskQuantity;

    /** 关联详情ID */
    @Excel(name = "关联详情ID")
    private String taskDetailId;

    /** 任务状态 */
    @Excel(name = "任务状态")
    private String taskStatus;

    /** 负责人ID */
    @Excel(name = "负责人ID")
    private String principalId;

    /** 关联规划ID */
    @Excel(name = "关联规划ID")
    private String planId;

    /** 分配用户ID */
    private String assignUserId;

    /** 分配时间 */
    private Date assignTime;

    /** 开始时间 */
    private Date startTime;

    /** 结束时间 */
    private Date endTime;

    /** 起点位置 */
    private String startLocation;

    /** 终点位置 */
    private String endLocation;

    /** 实际重量 */
    private BigDecimal actualWeight;

    /** 交接人员ID */
    private String handoverUserId;

    /** 备注 */
    private String remark;

    public void setAssignUserId(String assignUserId) {
        this.assignUserId = assignUserId;
    }

    public String getAssignUserId() {
        return assignUserId;
    }

    public void setAssignTime(Date assignTime) {
        this.assignTime = assignTime;
    }

    public Date getAssignTime() {
        return assignTime;
    }

    public void setStartTime(Date startTime) {
        this.startTime = startTime;
    }

    public Date getStartTime() {
        return startTime;
    }

    public void setEndTime(Date endTime) {
        this.endTime = endTime;
    }

    public Date getEndTime() {
        return endTime;
    }

    public void setStartLocation(String startLocation) {
        this.startLocation = startLocation;
    }

    public String getStartLocation() {
        return startLocation;
    }

    public void setEndLocation(String endLocation) {
        this.endLocation = endLocation;
    }

    public String getEndLocation() {
        return endLocation;
    }

    public void setActualWeight(BigDecimal actualWeight) {
        this.actualWeight = actualWeight;
    }

    public BigDecimal getActualWeight() {
        return actualWeight;
    }

    public void setHandoverUserId(String handoverUserId) {
        this.handoverUserId = handoverUserId;
    }

    public String getHandoverUserId() {
        return handoverUserId;
    }

    public void setRemark(String remark) {
        this.remark = remark;
    }

    public String getRemark() {
        return remark;
    }

    public void setTaskId(String taskId)
    {
        this.taskId = taskId;
    }

    public String getTaskId() 
    {
        return taskId;
    }

    public void setTaskName(String taskName) 
    {
        this.taskName = taskName;
    }

    public String getTaskName() 
    {
        return taskName;
    }

    public void setTaskType(String taskType) 
    {
        this.taskType = taskType;
    }

    public String getTaskType() 
    {
        return taskType;
    }

    public void setTaskQuantity(Long taskQuantity) 
    {
        this.taskQuantity = taskQuantity;
    }

    public Long getTaskQuantity() 
    {
        return taskQuantity;
    }

    public void setTaskDetailId(String taskDetailId) 
    {
        this.taskDetailId = taskDetailId;
    }

    public String getTaskDetailId() 
    {
        return taskDetailId;
    }

    public void setTaskStatus(String taskStatus) 
    {
        this.taskStatus = taskStatus;
    }

    public String getTaskStatus() 
    {
        return taskStatus;
    }

    public void setPrincipalId(String principalId) 
    {
        this.principalId = principalId;
    }

    public String getPrincipalId() 
    {
        return principalId;
    }

    public void setPlanId(String planId) 
    {
        this.planId = planId;
    }

    public String getPlanId() 
    {
        return planId;
    }

    @Override
    public String toString() {
        return new ToStringBuilder(this,ToStringStyle.MULTI_LINE_STYLE)
            .append("taskId", getTaskId())
            .append("taskName", getTaskName())
            .append("taskType", getTaskType())
            .append("taskQuantity", getTaskQuantity())
            .append("taskDetailId", getTaskDetailId())
            .append("taskStatus", getTaskStatus())
            .append("principalId", getPrincipalId())
            .append("planId", getPlanId())
            .append("createTime", getCreateTime())
            .append("updateTime", getUpdateTime())
            .toString();
    }
}