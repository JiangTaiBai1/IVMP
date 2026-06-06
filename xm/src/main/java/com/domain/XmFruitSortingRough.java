package com.domain;

import java.math.BigDecimal;
import java.util.Date;
import com.common.BaseEntity;
import com.common.Excel;
import com.fasterxml.jackson.annotation.JsonFormat;
import org.apache.commons.lang3.builder.ToStringBuilder;
import org.apache.commons.lang3.builder.ToStringStyle;

/**
 * 水果分拣（粗分）对象 xm_fruit_sorting_rough
 * 
 * @author HanderHuo
 * @date 2026-02-13
 */
public class XmFruitSortingRough extends BaseEntity
{
    private static final long serialVersionUID = 1L;

    /** 粗分记录ID */
    private String roughId;

    /** 关联任务ID */
    @Excel(name = "关联任务ID")
    private String taskId;

    /** 大果重量 */
    @Excel(name = "大果重量")
    private BigDecimal bigWeight;

    /** 中果重量 */
    @Excel(name = "中果重量")
    private BigDecimal mediumWeight;

    /** 小果重量 */
    @Excel(name = "小果重量")
    private BigDecimal smallWeight;

    /** 坏果重量 */
    @Excel(name = "坏果重量")
    private BigDecimal badWeight;

    /** 记录人ID */
    @Excel(name = "记录人ID")
    private String recordUserId;

    /** 记录时间 */
    @JsonFormat(pattern = "yyyy-MM-dd")
    @Excel(name = "记录时间", width = 30, dateFormat = "yyyy-MM-dd")
    private Date recordTime;

    public void setRoughId(String roughId) 
    {
        this.roughId = roughId;
    }

    public String getRoughId() 
    {
        return roughId;
    }

    public void setTaskId(String taskId) 
    {
        this.taskId = taskId;
    }

    public String getTaskId() 
    {
        return taskId;
    }

    public void setBigWeight(BigDecimal bigWeight) 
    {
        this.bigWeight = bigWeight;
    }

    public BigDecimal getBigWeight() 
    {
        return bigWeight;
    }

    public void setMediumWeight(BigDecimal mediumWeight) 
    {
        this.mediumWeight = mediumWeight;
    }

    public BigDecimal getMediumWeight() 
    {
        return mediumWeight;
    }

    public void setSmallWeight(BigDecimal smallWeight) 
    {
        this.smallWeight = smallWeight;
    }

    public BigDecimal getSmallWeight() 
    {
        return smallWeight;
    }

    public void setBadWeight(BigDecimal badWeight) 
    {
        this.badWeight = badWeight;
    }

    public BigDecimal getBadWeight() 
    {
        return badWeight;
    }

    public void setRecordUserId(String recordUserId) 
    {
        this.recordUserId = recordUserId;
    }

    public String getRecordUserId() 
    {
        return recordUserId;
    }

    public void setRecordTime(Date recordTime) 
    {
        this.recordTime = recordTime;
    }

    public Date getRecordTime() 
    {
        return recordTime;
    }

    @Override
    public String toString() {
        return new ToStringBuilder(this,ToStringStyle.MULTI_LINE_STYLE)
            .append("roughId", getRoughId())
            .append("taskId", getTaskId())
            .append("bigWeight", getBigWeight())
            .append("mediumWeight", getMediumWeight())
            .append("smallWeight", getSmallWeight())
            .append("badWeight", getBadWeight())
            .append("recordUserId", getRecordUserId())
            .append("recordTime", getRecordTime())
            .append("remark", getRemark())
            .toString();
    }
}
