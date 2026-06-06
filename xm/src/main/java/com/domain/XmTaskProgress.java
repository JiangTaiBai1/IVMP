package com.domain;

import java.util.Date;
import com.common.BaseEntity;
import com.common.Excel;
import com.fasterxml.jackson.annotation.JsonFormat;
import org.apache.commons.lang3.builder.ToStringBuilder;
import org.apache.commons.lang3.builder.ToStringStyle;

/**
 * 任务进度上报对象 xm_task_progress
 */
public class XmTaskProgress extends BaseEntity {
    private static final long serialVersionUID = 1L;

    /** 进度ID */
    private String progressId;

    /** 任务分配ID */
    @Excel(name = "任务分配ID")
    private String allocationId;

    /** 员工ID */
    @Excel(name = "员工ID")
    private String userId;

    /** 员工姓名 */
    @Excel(name = "员工姓名")
    private String userName;

    /** 上报时间 */
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    @Excel(name = "上报时间", width = 30, dateFormat = "yyyy-MM-dd HH:mm:ss")
    private Date reportTime;

    /** 阶段进度（斤） */
    @Excel(name = "阶段进度")
    private Double stageProgress;

    /** 累计进度（斤） */
    @Excel(name = "累计进度")
    private Double totalProgress;

    /** 完成率（%） */
    @Excel(name = "完成率")
    private Double completionRate;

    /** 工作区域 */
    @Excel(name = "工作区域")
    private String workArea;

    /** 备注 */
    @Excel(name = "备注")
    private String remark;

    /** 坏果率（%） */
    @Excel(name = "坏果率")
    private Double badFruitRate;

    /** 坏果数量 */
    @Excel(name = "坏果数量")
    private Integer badFruitCount;

    /** 照片URL */
    private String photoUrl;

    /** 任务ID */
    @Excel(name = "任务ID")
    private String taskId;

    /** 地块编号 */
    @Excel(name = "地块编号")
    private String plotCode;

    /** 任务状态 */
    @Excel(name = "任务状态")
    private String taskStatus;

    /** 大小分类（大果/中果/小果） */
    @Excel(name = "大小分类")
    private String sizeCategory;

    /** 品质等级（特级/一级/二级/次果） */
    @Excel(name = "品质等级")
    private String qualityGrade;

    /** 坏果原因（虫害/机械伤/其他） */
    @Excel(name = "坏果原因")
    private String badFruitCause;

    public String getProgressId() {
        return progressId;
    }

    public void setProgressId(String progressId) {
        this.progressId = progressId;
    }

    public String getAllocationId() {
        return allocationId;
    }

    public void setAllocationId(String allocationId) {
        this.allocationId = allocationId;
    }

    public String getUserId() {
        return userId;
    }

    public void setUserId(String userId) {
        this.userId = userId;
    }

    public String getUserName() {
        return userName;
    }

    public void setUserName(String userName) {
        this.userName = userName;
    }

    public Date getReportTime() {
        return reportTime;
    }

    public void setReportTime(Date reportTime) {
        this.reportTime = reportTime;
    }

    public Double getStageProgress() {
        return stageProgress;
    }

    public void setStageProgress(Double stageProgress) {
        this.stageProgress = stageProgress;
    }

    public Double getTotalProgress() {
        return totalProgress;
    }

    public void setTotalProgress(Double totalProgress) {
        this.totalProgress = totalProgress;
    }

    public Double getCompletionRate() {
        return completionRate;
    }

    public void setCompletionRate(Double completionRate) {
        this.completionRate = completionRate;
    }

    public String getWorkArea() {
        return workArea;
    }

    public void setWorkArea(String workArea) {
        this.workArea = workArea;
    }

    public String getRemark() {
        return remark;
    }

    public void setRemark(String remark) {
        this.remark = remark;
    }

    public Double getBadFruitRate() {
        return badFruitRate;
    }

    public void setBadFruitRate(Double badFruitRate) {
        this.badFruitRate = badFruitRate;
    }

    public Integer getBadFruitCount() {
        return badFruitCount;
    }

    public void setBadFruitCount(Integer badFruitCount) {
        this.badFruitCount = badFruitCount;
    }

    public String getPhotoUrl() {
        return photoUrl;
    }

    public void setPhotoUrl(String photoUrl) {
        this.photoUrl = photoUrl;
    }

    public String getTaskId() {
        return taskId;
    }

    public void setTaskId(String taskId) {
        this.taskId = taskId;
    }

    public String getPlotCode() {
        return plotCode;
    }

    public void setPlotCode(String plotCode) {
        this.plotCode = plotCode;
    }

    public String getTaskStatus() {
        return taskStatus;
    }

    public void setTaskStatus(String taskStatus) {
        this.taskStatus = taskStatus;
    }

    public String getSizeCategory() {
        return sizeCategory;
    }

    public void setSizeCategory(String sizeCategory) {
        this.sizeCategory = sizeCategory;
    }

    public String getQualityGrade() {
        return qualityGrade;
    }

    public void setQualityGrade(String qualityGrade) {
        this.qualityGrade = qualityGrade;
    }

    public String getBadFruitCause() {
        return badFruitCause;
    }

    public void setBadFruitCause(String badFruitCause) {
        this.badFruitCause = badFruitCause;
    }

    @Override
    public String toString() {
        return new ToStringBuilder(this, ToStringStyle.MULTI_LINE_STYLE)
                .append("progressId", getProgressId())
                .append("allocationId", getAllocationId())
                .append("userId", getUserId())
                .append("userName", getUserName())
                .append("reportTime", getReportTime())
                .append("stageProgress", getStageProgress())
                .append("totalProgress", getTotalProgress())
                .append("completionRate", getCompletionRate())
                .append("workArea", getWorkArea())
                .append("remark", getRemark())
                .append("badFruitRate", getBadFruitRate())
                .append("badFruitCount", getBadFruitCount())
                .append("photoUrl", getPhotoUrl())
                .append("taskId", getTaskId())
                .append("plotCode", getPlotCode())
                .append("taskStatus", getTaskStatus())
                .append("sizeCategory", getSizeCategory())
                .append("qualityGrade", getQualityGrade())
                .append("badFruitCause", getBadFruitCause())
                .append("createTime", getCreateTime())
                .append("updateTime", getUpdateTime())
                .toString();
    }
}