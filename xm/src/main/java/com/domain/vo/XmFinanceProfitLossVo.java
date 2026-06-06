package com.domain.vo;

import com.common.Excel;

import java.io.Serializable;
import java.math.BigDecimal;


/**
 * 月度盈亏汇总 VO
 */
public class XmFinanceProfitLossVo implements Serializable
{
    private static final long serialVersionUID = 1L;

    /** 月份（YYYY-MM） */
    @Excel(name = "月份")
    private String month;

    /** 收入 */
    @Excel(name = "收入")
    private BigDecimal income;

    /** 支出 */
    @Excel(name = "支出")
    private BigDecimal expense;

    /** 盈亏（收入-支出） */
    @Excel(name = "盈亏")
    private BigDecimal profit;

    public String getMonth()
    {
        return month;
    }

    public void setMonth(String month)
    {
        this.month = month;
    }

    public BigDecimal getIncome()
    {
        return income;
    }

    public void setIncome(BigDecimal income)
    {
        this.income = income;
    }

    public BigDecimal getExpense()
    {
        return expense;
    }

    public void setExpense(BigDecimal expense)
    {
        this.expense = expense;
    }

    public BigDecimal getProfit()
    {
        return profit;
    }

    public void setProfit(BigDecimal profit)
    {
        this.profit = profit;
    }
}
