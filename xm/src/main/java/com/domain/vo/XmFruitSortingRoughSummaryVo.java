package com.domain.vo;

import java.io.Serializable;
import java.math.BigDecimal;

/**
 * 分果（粗分）汇总：按 taskId 聚合各等级重量，并计算坏果率。
 */
public class XmFruitSortingRoughSummaryVo implements Serializable
{
    private static final long serialVersionUID = 1L;

    private String taskId;

    private BigDecimal bigWeight;

    private BigDecimal mediumWeight;

    private BigDecimal smallWeight;

    private BigDecimal badWeight;

    private BigDecimal totalWeight;

    /** 坏果率 = bad / total；total 为 0 时返回 0 */
    private BigDecimal badRate;

    public String getTaskId()
    {
        return taskId;
    }

    public void setTaskId(String taskId)
    {
        this.taskId = taskId;
    }

    public BigDecimal getBigWeight()
    {
        return bigWeight;
    }

    public void setBigWeight(BigDecimal bigWeight)
    {
        this.bigWeight = bigWeight;
    }

    public BigDecimal getMediumWeight()
    {
        return mediumWeight;
    }

    public void setMediumWeight(BigDecimal mediumWeight)
    {
        this.mediumWeight = mediumWeight;
    }

    public BigDecimal getSmallWeight()
    {
        return smallWeight;
    }

    public void setSmallWeight(BigDecimal smallWeight)
    {
        this.smallWeight = smallWeight;
    }

    public BigDecimal getBadWeight()
    {
        return badWeight;
    }

    public void setBadWeight(BigDecimal badWeight)
    {
        this.badWeight = badWeight;
    }

    public BigDecimal getTotalWeight()
    {
        return totalWeight;
    }

    public void setTotalWeight(BigDecimal totalWeight)
    {
        this.totalWeight = totalWeight;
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
