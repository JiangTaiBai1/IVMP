package com.domain.vo;

import java.io.Serializable;
import java.math.BigDecimal;

/**
 * 任务奖金规则：某岗位在某 taskType 下的按次计提标准。
 */
public class XmSalaryTaskBonusRuleVo implements Serializable
{
    private static final long serialVersionUID = 1L;

    private String roleId;

    private String taskType;

    private BigDecimal unitBonus;

    public String getRoleId()
    {
        return roleId;
    }

    public void setRoleId(String roleId)
    {
        this.roleId = roleId;
    }

    public String getTaskType()
    {
        return taskType;
    }

    public void setTaskType(String taskType)
    {
        this.taskType = taskType;
    }

    public BigDecimal getUnitBonus()
    {
        return unitBonus;
    }

    public void setUnitBonus(BigDecimal unitBonus)
    {
        this.unitBonus = unitBonus;
    }
}
