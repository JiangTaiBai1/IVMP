package com.domain.vo;

import com.domain.XmTaskHarvesting;
import com.domain.XmTaskPlan;

import java.io.Serializable;
import java.util.List;


/**
 * 采摘规划 Full 聚合：规划 + 采摘任务 + 排班/班组/地块 + 进度记录 + 日报。
 */
public class XmTaskPlanFullVo implements Serializable
{
    private static final long serialVersionUID = 1L;

    private XmTaskPlan plan;

    private List<XmTaskHarvesting> harvestingTasks;

    private List<XmPlanScheduleDetailVo> schedules;

    private List<XmTaskProgressRecordVo> progressRecords;

    private List<XmDailyReportVo> dailyReports;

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

    public List<XmPlanScheduleDetailVo> getSchedules()
    {
        return schedules;
    }

    public void setSchedules(List<XmPlanScheduleDetailVo> schedules)
    {
        this.schedules = schedules;
    }

    public List<XmTaskProgressRecordVo> getProgressRecords()
    {
        return progressRecords;
    }

    public void setProgressRecords(List<XmTaskProgressRecordVo> progressRecords)
    {
        this.progressRecords = progressRecords;
    }

    public List<XmDailyReportVo> getDailyReports()
    {
        return dailyReports;
    }

    public void setDailyReports(List<XmDailyReportVo> dailyReports)
    {
        this.dailyReports = dailyReports;
    }
}
