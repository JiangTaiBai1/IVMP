package com.domain;

import java.util.Date;
import com.common.BaseEntity;
import com.common.Excel;
import com.fasterxml.jackson.annotation.JsonFormat;
import org.apache.commons.lang3.builder.ToStringBuilder;
import org.apache.commons.lang3.builder.ToStringStyle;

/**
 * 采摘工任务对象 xm_harvester_task
 */
public class XmHarvesterTask extends BaseEntity
{
    private static final long serialVersionUID = 1L;

    /** 任务ID */
    private String taskId;

    /** 分配ID */
    @Excel(name = "分配ID")
    private String allocationId;

    /** 采摘工ID */
    @Excel(name = "采摘工ID")
    private String harvesterId;

    /** 采摘工姓名 */
    @Excel(name = "采摘工姓名")
    private String harvesterName;

    /** 地块编号 */
    @Excel(name = "地块编号")
    private String plotCode;

    /** 工作区域 */
    @Excel(name = "工作区域")
    private String workArea;

    /** 任务状态（0-待开始，1-进行中，2-已完成，3-异常） */
    @Excel(name = "任务状态")
    private String taskStatus;

    /** 目标重量（斤） */
    @Excel(name = "目标重量")
    private Double targetWeight;

    /** 已采摘重量（斤） */
    @Excel(name = "已采摘重量")
    private Double harvestedWeight;

    /** 坏果重量（斤） */
    @Excel(name = "坏果重量")
    private Double badFruitWeight;

    /** 坏果率（%） */
    @Excel(name = "坏果率")
    private Double badFruitRate;

    /** 开始时间 */
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    @Excel(name = "开始时间", width = 30, dateFormat = "yyyy-MM-dd HH:mm:ss")
    private Date startTime;

    /** 完成时间 */
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    @Excel(name = "完成时间", width = 30, dateFormat = "yyyy-MM-dd HH:mm:ss")
    private Date endTime;

    /** 备注 */
    @Excel(name = "备注")
    private String remark;
    
    /** 采摘照片URL（多个用逗号分隔） */
    private String photoUrls;
    
    public String getTaskId()
    {
        return taskId;
    }

    public void setTaskId(String taskId)
    {
        this.taskId = taskId;
    }

    public String getAllocationId()
    {
        return allocationId;
    }

    public void setAllocationId(String allocationId)
    {
        this.allocationId = allocationId;
    }

    public String getHarvesterId()
    {
        return harvesterId;
    }

    public void setHarvesterId(String harvesterId)
    {
        this.harvesterId = harvesterId;
    }

    public String getHarvesterName()
    {
        return harvesterName;
    }

    public void setHarvesterName(String harvesterName)
    {
        this.harvesterName = harvesterName;
    }

    public String getPlotCode()
    {
        return plotCode;
    }

    public void setPlotCode(String plotCode)
    {
        this.plotCode = plotCode;
    }

    public String getWorkArea()
    {
        return workArea;
    }

    public void setWorkArea(String workArea)
    {
        this.workArea = workArea;
    }

    public String getTaskStatus()
    {
        return taskStatus;
    }

    public void setTaskStatus(String taskStatus)
    {
        this.taskStatus = taskStatus;
    }

    public Double getTargetWeight()
    {
        return targetWeight;
    }

    public void setTargetWeight(Double targetWeight)
    {
        this.targetWeight = targetWeight;
    }

    public Double getHarvestedWeight()
    {
        return harvestedWeight;
    }

    public void setHarvestedWeight(Double harvestedWeight)
    {
        this.harvestedWeight = harvestedWeight;
    }

    public Double getBadFruitWeight()
    {
        return badFruitWeight;
    }

    public void setBadFruitWeight(Double badFruitWeight)
    {
        this.badFruitWeight = badFruitWeight;
    }

    public Double getBadFruitRate()
    {
        return badFruitRate;
    }

    public void setBadFruitRate(Double badFruitRate)
    {
        this.badFruitRate = badFruitRate;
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

    public String getRemark()
    {
        return remark;
    }

    public void setRemark(String remark)
    {
        this.remark = remark;
    }
    
    public String getPhotoUrls()
    {
        return photoUrls;
    }
    
    public void setPhotoUrls(String photoUrls)
    {
        this.photoUrls = photoUrls;
    }
    
    @Override
    public String toString()
    {
        return new ToStringBuilder(this, ToStringStyle.MULTI_LINE_STYLE)
            .append("taskId", getTaskId())
            .append("allocationId", getAllocationId())
            .append("harvesterId", getHarvesterId())
            .append("harvesterName", getHarvesterName())
            .append("plotCode", getPlotCode())
            .append("workArea", getWorkArea())
            .append("taskStatus", getTaskStatus())
            .append("targetWeight", getTargetWeight())
            .append("harvestedWeight", getHarvestedWeight())
            .append("badFruitWeight", getBadFruitWeight())
            .append("badFruitRate", getBadFruitRate())
            .append("startTime", getStartTime())
            .append("endTime", getEndTime())
            .append("remark", getRemark())
            .append("photoUrls", getPhotoUrls())
            .append("createTime", getCreateTime())
            .append("updateTime", getUpdateTime())
            .toString();
    }
}