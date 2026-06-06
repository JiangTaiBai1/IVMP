package com.domain.vo;

import java.io.Serializable;
import java.math.BigDecimal;
import java.util.Date;

import com.fasterxml.jackson.annotation.JsonFormat;

/**
 * 分果结果明细（结果 + 等级名称 + 上报人姓名）。
 */
public class XmFruitSortingResultDetailVo implements Serializable
{
    private static final long serialVersionUID = 1L;

    private String resultId;

    private String taskId;

    private String gradeId;

    private String gradeName;

    private BigDecimal quantity;

    private BigDecimal weight;

    private BigDecimal badWeight;

    private String recordUserId;

    private String recordUserName;

    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private Date recordTime;

    private String remark;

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

    public String getGradeId()
    {
        return gradeId;
    }

    public void setGradeId(String gradeId)
    {
        this.gradeId = gradeId;
    }

    public String getGradeName()
    {
        return gradeName;
    }

    public void setGradeName(String gradeName)
    {
        this.gradeName = gradeName;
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

    public String getRecordUserName()
    {
        return recordUserName;
    }

    public void setRecordUserName(String recordUserName)
    {
        this.recordUserName = recordUserName;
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
