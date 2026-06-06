package com.domain.vo;

import java.io.Serializable;
import java.util.Date;

import com.fasterxml.jackson.annotation.JsonFormat;

/**
 * 分果任务详情（分果任务 + 任务主表 + 负责人姓名）。
 */
public class XmFruitSortingTaskDetailVo implements Serializable
{
    private static final long serialVersionUID = 1L;

    private String taskId;

    private String taskName;

    private String taskStatus;

    private String fruitType;

    private String batchNo;

    private String sortStatus;

    private String assignUserId;

    private String assignUserName;

    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private Date startTime;

    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private Date endTime;

    public String getTaskId()
    {
        return taskId;
    }

    public void setTaskId(String taskId)
    {
        this.taskId = taskId;
    }

    public String getTaskName()
    {
        return taskName;
    }

    public void setTaskName(String taskName)
    {
        this.taskName = taskName;
    }

    public String getTaskStatus()
    {
        return taskStatus;
    }

    public void setTaskStatus(String taskStatus)
    {
        this.taskStatus = taskStatus;
    }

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

    public String getAssignUserName()
    {
        return assignUserName;
    }

    public void setAssignUserName(String assignUserName)
    {
        this.assignUserName = assignUserName;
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
}
