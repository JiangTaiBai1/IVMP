package com.domain.vo;

import java.io.Serializable;
import java.math.BigDecimal;
import java.util.Date;

import com.fasterxml.jackson.annotation.JsonFormat;

/**
 * 日报明细（日报 + 班组 + 地块 + 上报人）。
 */
public class XmDailyReportVo implements Serializable
{
    private static final long serialVersionUID = 1L;

    private String reportId;

    private String planId;

    @JsonFormat(pattern = "yyyy-MM-dd")
    private Date reportDate;

    private String teamId;

    private String teamName;

    private String plotId;

    private String plotName;

    private BigDecimal totalQuantity;

    private BigDecimal badQuantity;

    private String reportUserId;

    private String reportUserName;

    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private Date reportTime;

    private String remark;

    public String getReportId()
    {
        return reportId;
    }

    public void setReportId(String reportId)
    {
        this.reportId = reportId;
    }

    public String getPlanId()
    {
        return planId;
    }

    public void setPlanId(String planId)
    {
        this.planId = planId;
    }

    public Date getReportDate()
    {
        return reportDate;
    }

    public void setReportDate(Date reportDate)
    {
        this.reportDate = reportDate;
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

    public BigDecimal getTotalQuantity()
    {
        return totalQuantity;
    }

    public void setTotalQuantity(BigDecimal totalQuantity)
    {
        this.totalQuantity = totalQuantity;
    }

    public BigDecimal getBadQuantity()
    {
        return badQuantity;
    }

    public void setBadQuantity(BigDecimal badQuantity)
    {
        this.badQuantity = badQuantity;
    }

    public String getReportUserId()
    {
        return reportUserId;
    }

    public void setReportUserId(String reportUserId)
    {
        this.reportUserId = reportUserId;
    }

    public String getReportUserName()
    {
        return reportUserName;
    }

    public void setReportUserName(String reportUserName)
    {
        this.reportUserName = reportUserName;
    }

    public Date getReportTime()
    {
        return reportTime;
    }

    public void setReportTime(Date reportTime)
    {
        this.reportTime = reportTime;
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
