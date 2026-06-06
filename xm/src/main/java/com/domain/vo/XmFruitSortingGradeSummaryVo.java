package com.domain.vo;

import java.io.Serializable;
import java.math.BigDecimal;

/**
 * 分果结果按等级汇总。
 */
public class XmFruitSortingGradeSummaryVo implements Serializable
{
    private static final long serialVersionUID = 1L;

    private String gradeId;

    private String gradeName;

    private BigDecimal quantity;

    private BigDecimal weight;

    private BigDecimal badWeight;

    private BigDecimal badRate;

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

    public BigDecimal getBadRate()
    {
        return badRate;
    }

    public void setBadRate(BigDecimal badRate)
    {
        this.badRate = badRate;
    }
}
