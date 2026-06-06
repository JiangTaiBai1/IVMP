package com.domain.vo;

import java.io.Serializable;
import java.math.BigDecimal;

/**
 * 工资构成项：某任务类型的计提明细。
 */
public class XmSalaryComponentVo implements Serializable
{
    private static final long serialVersionUID = 1L;

    private String taskType;

    private Long taskCount;

    private BigDecimal unitBonus;

    private BigDecimal amount;

    public String getTaskType()
    {
        return taskType;
    }

    public void setTaskType(String taskType)
    {
        this.taskType = taskType;
    }

    public Long getTaskCount()
    {
        return taskCount;
    }

    public void setTaskCount(Long taskCount)
    {
        this.taskCount = taskCount;
    }

    public BigDecimal getUnitBonus()
    {
        return unitBonus;
    }

    public void setUnitBonus(BigDecimal unitBonus)
    {
        this.unitBonus = unitBonus;
    }

    public BigDecimal getAmount()
    {
        return amount;
    }

    public void setAmount(BigDecimal amount)
    {
        this.amount = amount;
    }
}
