package com.domain.vo;

import java.io.Serializable;
import java.math.BigDecimal;
import java.util.Date;

import com.fasterxml.jackson.annotation.JsonFormat;

/**
 * 任务进度记录明细（进度记录 + 任务 + 员工）。
 */
public class XmTaskProgressRecordVo implements Serializable
{
    private static final long serialVersionUID = 1L;

    private String recordId;

    private String planId;

    private String taskId;

    private String taskType;

    private String userId;

    private String userName;

    private BigDecimal progressQuantity;

    private String progressStatus;

    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private Date recordTime;

    private String remark;

    public String getRecordId()
    {
        return recordId;
    }

    public void setRecordId(String recordId)
    {
        this.recordId = recordId;
    }

    public String getPlanId()
    {
        return planId;
    }

    public void setPlanId(String planId)
    {
        this.planId = planId;
    }

    public String getTaskId()
    {
        return taskId;
    }

    public void setTaskId(String taskId)
    {
        this.taskId = taskId;
    }

    public String getTaskType()
    {
        return taskType;
    }

    public void setTaskType(String taskType)
    {
        this.taskType = taskType;
    }

    public String getUserId()
    {
        return userId;
    }

    public void setUserId(String userId)
    {
        this.userId = userId;
    }

    public String getUserName()
    {
        return userName;
    }

    public void setUserName(String userName)
    {
        this.userName = userName;
    }

    public BigDecimal getProgressQuantity()
    {
        return progressQuantity;
    }

    public void setProgressQuantity(BigDecimal progressQuantity)
    {
        this.progressQuantity = progressQuantity;
    }

    public String getProgressStatus()
    {
        return progressStatus;
    }

    public void setProgressStatus(String progressStatus)
    {
        this.progressStatus = progressStatus;
    }

    public Date getRecordTime()
    {
        return recordTime;
    }

    public void setRecordTime(Date recordTime)
    {
        this.recordTime = recordTime;
    }

    public String getRemark()
    {
        return remark;
    }

    public void setRemark(String remark)
    {
        this.remark = remark;
    }
}
