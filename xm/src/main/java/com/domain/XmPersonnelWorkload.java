package com.domain;

import java.util.Date;
import com.common.BaseEntity;
import com.common.Excel;
import com.fasterxml.jackson.annotation.JsonFormat;
import org.apache.commons.lang3.builder.ToStringBuilder;
import org.apache.commons.lang3.builder.ToStringStyle;

/**
 * 人员工作量统计对象 xm_personnel_workload
 */
public class XmPersonnelWorkload extends BaseEntity
{
    private static final long serialVersionUID = 1L;

    /** 工作量ID */
    private String workloadId;

    /** 统计日期 */
    @JsonFormat(pattern = "yyyy-MM-dd")
    @Excel(name = "统计日期", width = 30, dateFormat = "yyyy-MM-dd")
    private Date reportDate;

    /** 员工ID */
    @Excel(name = "员工ID")
    private String userId;

    /** 员工姓名 */
    @Excel(name = "员工姓名")
    private String userName;

    /** 岗位（采摘工/搬运工/无人机操作员/司机） */
    @Excel(name = "岗位")
    private String position;

    /** 工作量（采摘工：斤，搬运工：趟次，无人机操作员：小时，司机：趟次） */
    @Excel(name = "工作量")
    private Double workload;

    /** 工作时长（小时） */
    @Excel(name = "工作时长")
    private Double workHours;

    /** 工作区域 */
    @Excel(name = "工作区域")
    private String workArea;

    /** 备注 */
    @Excel(name = "备注")
    private String remark;

    public String getWorkloadId()
    {
        return workloadId;
    }

    public void setWorkloadId(String workloadId)
    {
        this.workloadId = workloadId;
    }

    public Date getReportDate()
    {
        return reportDate;
    }

    public void setReportDate(Date reportDate)
    {
        this.reportDate = reportDate;
    }

    public String getUserId()
    {
        return userId;
    }

    public void setUserId(String userId)
    {
        this.userId = userId;
    }

    public String getUserName()
    {
        return userName;
    }

    public void setUserName(String userName)
    {
        this.userName = userName;
    }

    public String getPosition()
    {
        return position;
    }

    public void setPosition(String position)
    {
        this.position = position;
    }

    public Double getWorkload()
    {
        return workload;
    }

    public void setWorkload(Double workload)
    {
        this.workload = workload;
    }

    public Double getWorkHours()
    {
        return workHours;
    }

    public void setWorkHours(Double workHours)
    {
        this.workHours = workHours;
    }

    public String getWorkArea()
    {
        return workArea;
    }

    public void setWorkArea(String workArea)
    {
        this.workArea = workArea;
    }

    public String getRemark()
    {
        return remark;
    }

    public void setRemark(String remark)
    {
        this.remark = remark;
    }

    @Override
    public String toString()
    {
        return new ToStringBuilder(this, ToStringStyle.MULTI_LINE_STYLE)
            .append("workloadId", getWorkloadId())
            .append("reportDate", getReportDate())
            .append("userId", getUserId())
            .append("userName", getUserName())
            .append("position", getPosition())
            .append("workload", getWorkload())
            .append("workHours", getWorkHours())
            .append("workArea", getWorkArea())
            .append("remark", getRemark())
            .append("createTime", getCreateTime())
            .append("updateTime", getUpdateTime())
            .toString();
    }
}