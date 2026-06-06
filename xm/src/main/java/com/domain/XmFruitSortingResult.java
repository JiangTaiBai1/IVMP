package com.domain;

import java.math.BigDecimal;
import java.util.Date;
import com.common.BaseEntity;
import com.common.Excel;
import com.fasterxml.jackson.annotation.JsonFormat;
import org.apache.commons.lang3.builder.ToStringBuilder;
import org.apache.commons.lang3.builder.ToStringStyle;


/**
 * 分果结果对象 xm_fruit_sorting_result
 */
public class XmFruitSortingResult extends BaseEntity
{
    private static final long serialVersionUID = 1L;

    /** 结果ID */
    private String resultId;

    /** 任务ID */
    @Excel(name = "任务ID")
    private String taskId;

    /** 水果类型 */
    private String fruitType;

    /** 批次号 */
    private String batchNo;

    /** 等级 */
    @Excel(name = "等级")
    private String grade;

    /** 等级ID */
    @Excel(name = "等级ID")
    private String gradeId;

    /** 数量（可选） */
    private BigDecimal quantity;

    /** 重量 */
    private BigDecimal weight;

    /** 坏果/损耗重量 */
    private BigDecimal badWeight;

    /** 上报人（XM 员工ID） */
    private String recordUserId;

    /** 上报时间 */
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private Date recordTime;
    
    /** 分果阶段：1-粗分(机器)，2-细分(人工) */
    private String sortPhase;
    
    /** 大小分类：大果，中果，小果 */
    private String sizeCategory;
    
    public String getResultId()
    {
        return resultId;
    }

    public void setResultId(String resultId)
    {
        this.resultId = resultId;
    }

    public String getTaskId()
    {
        return taskId;
    }

    public void setTaskId(String taskId)
    {
        this.taskId = taskId;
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

    public String getGrade()
    {
        return grade;
    }

    public void setGrade(String grade)
    {
        this.grade = grade;
    }

    public String getGradeId()
    {
        return gradeId;
    }

    public void setGradeId(String gradeId)
    {
        this.gradeId = gradeId;
    }

    public BigDecimal getQuantity()
    {
        return quantity;
    }

    public void setQuantity(BigDecimal quantity)
    {
        this.quantity = quantity;
    }

    public BigDecimal getWeight()
    {
        return weight;
    }

    public void setWeight(BigDecimal weight)
    {
        this.weight = weight;
    }

    public BigDecimal getBadWeight()
    {
        return badWeight;
    }

    public void setBadWeight(BigDecimal badWeight)
    {
        this.badWeight = badWeight;
    }

    public String getRecordUserId()
    {
        return recordUserId;
    }

    public void setRecordUserId(String recordUserId)
    {
        this.recordUserId = recordUserId;
    }

    public Date getRecordTime()
    {
        return recordTime;
    }

    public void setRecordTime(Date recordTime)
    {
        this.recordTime = recordTime;
    }
    
    public String getSortPhase() { return sortPhase; }
    public void setSortPhase(String sortPhase) { this.sortPhase = sortPhase; }
    public String getSizeCategory() { return sizeCategory; }
    public void setSizeCategory(String sizeCategory) { this.sizeCategory = sizeCategory; }
    
    @Override
    public String toString()
    {
        return new ToStringBuilder(this, ToStringStyle.MULTI_LINE_STYLE)
            .append("resultId", getResultId())
            .append("taskId", getTaskId())
            .append("gradeId", getGradeId())
            .append("quantity", getQuantity())
            .append("weight", getWeight())
            .append("badWeight", getBadWeight())
            .append("recordUserId", getRecordUserId())
            .append("recordTime", getRecordTime())
            .append("sortPhase", getSortPhase())
            .append("sizeCategory", getSizeCategory())
            .append("remark", getRemark())
            .append("createTime", getCreateTime())
            .append("updateTime", getUpdateTime())
            .toString();
    }
}