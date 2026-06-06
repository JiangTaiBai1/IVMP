package com.domain.vo;

import java.io.Serializable;
import java.util.Date;

import com.fasterxml.jackson.annotation.JsonFormat;

/**
 * 规划排班明细（排班 + 班组 + 地块 + 班组长/成员统计）。
 */
public class XmPlanScheduleDetailVo implements Serializable
{
    private static final long serialVersionUID = 1L;

    private String scheduleId;

    private String planId;

    private String taskId;

    private String teamId;

    private String teamName;

    private String leaderUserId;

    private String leaderUserName;

    private Long memberCount;

    private String plotId;

    private String plotName;

    @JsonFormat(pattern = "yyyy-MM-dd")
    private Date scheduleDate;

    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private Date startTime;

    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private Date endTime;

    private String routeNo;

    public String getScheduleId()
    {
        return scheduleId;
    }

    public void setScheduleId(String scheduleId)
    {
        this.scheduleId = scheduleId;
    }

    public String getPlanId()
    {
        return planId;
    }

    public void setPlanId(String planId)
    {
        this.planId = planId;
    }

    public String getTaskId()
    {
        return taskId;
    }

    public void setTaskId(String taskId)
    {
        this.taskId = taskId;
    }

    public String getTeamId()
    {
        return teamId;
    }

    public void setTeamId(String teamId)
    {
        this.teamId = teamId;
    }

    public String getTeamName()
    {
        return teamName;
    }

    public void setTeamName(String teamName)
    {
        this.teamName = teamName;
    }

    public String getLeaderUserId()
    {
        return leaderUserId;
    }

    public void setLeaderUserId(String leaderUserId)
    {
        this.leaderUserId = leaderUserId;
    }

    public String getLeaderUserName()
    {
        return leaderUserName;
    }

    public void setLeaderUserName(String leaderUserName)
    {
        this.leaderUserName = leaderUserName;
    }

    public Long getMemberCount()
    {
        return memberCount;
    }

    public void setMemberCount(Long memberCount)
    {
        this.memberCount = memberCount;
    }

    public String getPlotId()
    {
        return plotId;
    }

    public void setPlotId(String plotId)
    {
        this.plotId = plotId;
    }

    public String getPlotName()
    {
        return plotName;
    }

    public void setPlotName(String plotName)
    {
        this.plotName = plotName;
    }

    public Date getScheduleDate()
    {
        return scheduleDate;
    }

    public void setScheduleDate(Date scheduleDate)
    {
        this.scheduleDate = scheduleDate;
    }

    public Date getStartTime()
    {
        return startTime;
    }

    public void setStartTime(Date startTime)
    {
        this.startTime = startTime;
    }

    public Date getEndTime()
    {
        return endTime;
    }

    public void setEndTime(Date endTime)
    {
        this.endTime = endTime;
    }

    public String getRouteNo()
    {
        return routeNo;
    }

    public void setRouteNo(String routeNo)
    {
        this.routeNo = routeNo;
    }
}
