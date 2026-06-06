package com.domain.vo;

import com.domain.XmTaskHarvesting;
import com.domain.XmTaskPlan;

import java.io.Serializable;
import java.math.BigDecimal;
import java.util.Date;
import java.util.List;


/**
 * 采摘规划进度汇总（规划 + 采摘任务列表 + 统计信息）。
 */
public class XmTaskPlanProgressVo implements Serializable
{
    private static final long serialVersionUID = 1L;

    private XmTaskPlan plan;

    private List<XmTaskHarvesting> harvestingTasks;

    private Long taskCount;

    private Long reportedCount;

    private Long completedCount;

    private BigDecimal totalLaborFee;

    private Date earliestStartTime;

    private Date latestEndTime;

    public XmTaskPlan getPlan()
    {
        return plan;
    }

    public void setPlan(XmTaskPlan plan)
    {
        this.plan = plan;
    }

    public List<XmTaskHarvesting> getHarvestingTasks()
    {
        return harvestingTasks;
    }

    public void setHarvestingTasks(List<XmTaskHarvesting> harvestingTasks)
    {
        this.harvestingTasks = harvestingTasks;
    }

    public Long getTaskCount()
    {
        return taskCount;
    }

    public void setTaskCount(Long taskCount)
    {
        this.taskCount = taskCount;
    }

    public Long getReportedCount()
    {
        return reportedCount;
    }

    public void setReportedCount(Long reportedCount)
    {
        this.reportedCount = reportedCount;
    }

    public Long getCompletedCount()
    {
        return completedCount;
    }

    public void setCompletedCount(Long completedCount)
    {
        this.completedCount = completedCount;
    }

    public BigDecimal getTotalLaborFee()
    {
        return totalLaborFee;
    }

    public void setTotalLaborFee(BigDecimal totalLaborFee)
    {
        this.totalLaborFee = totalLaborFee;
    }

    public Date getEarliestStartTime()
    {
        return earliestStartTime;
    }

    public void setEarliestStartTime(Date earliestStartTime)
    {
        this.earliestStartTime = earliestStartTime;
    }

    public Date getLatestEndTime()
    {
        return latestEndTime;
    }

    public void setLatestEndTime(Date latestEndTime)
    {
        this.latestEndTime = latestEndTime;
    }
}
