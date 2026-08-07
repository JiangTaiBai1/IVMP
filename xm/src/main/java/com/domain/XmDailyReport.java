package com.domain;

import java.util.Date;
import com.common.BaseEntity;
import com.common.Excel;
import com.fasterxml.jackson.annotation.JsonFormat;
import org.apache.commons.lang3.builder.ToStringBuilder;
import org.apache.commons.lang3.builder.ToStringStyle;

/**
 * 日报上报对象 xm_daily_report
 */
public class XmDailyReport extends BaseEntity {
    private static final long serialVersionUID = 1L;

    /** 日报ID */
    private String reportId;

    /** 关联采摘规划ID */
    @Excel(name = "关联采摘规划ID")
    private String planId;

    /** 上报日期 */
    @JsonFormat(pattern = "yyyy-MM-dd")
    @Excel(name = "上报日期", width = 30, dateFormat = "yyyy-MM-dd")
    private Date reportDate;

    /** 上报时间（区分中午/晚间时段） */
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    @Excel(name = "上报时间", width = 30, dateFormat = "yyyy-MM-dd HH:mm:ss")
    private Date reportTime;

    /** 采摘总负责人ID */
    @Excel(name = "采摘总负责人ID")
    private String reporterId;

    /** 采摘总负责人姓名 */
    @Excel(name = "采摘总负责人姓名")
    private String reporterName;

    /** 报告状态（0-草稿，1-已提交） */
    @Excel(name = "报告状态")
    private String reportStatus;

    /** 设备确认状态（0-未确认，1-已确认） */
    @Excel(name = "设备确认状态")
    private String equipmentConfirmStatus;

    /** 设备确认时间 */
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private Date equipmentConfirmTime;

    /** 整体进度（百分比：实际采摘总量/目标总量×100%，无目标数据时回退为总斤数） */
    @Excel(name = "整体进度")
    private Double overallProgress;

    /** 坏果量（用于计算坏果率） */
    @Excel(name = "坏果量")
    private Double badQuantity;

    /** 阶段总结 */
    @Excel(name = "阶段总结")
    private String stageSummary;

    /** 调用采摘工人数 */
    @Excel(name = "调用采摘工人数")
    private Integer harvesterCount;

    /** 调用搬运工人数 */
    @Excel(name = "调用搬运工人数")
    private Integer porterCount;

    /** 调用无人机操作员人数 */
    @Excel(name = "调用无人机操作员人数")
    private Integer droneOperatorCount;

    /** 调用司机人数 */
    @Excel(name = "调用司机人数")
    private Integer driverCount;

    /** 调用无人机数量 */
    @Excel(name = "调用无人机数量")
    private Integer droneCount;

    /** 调用车辆数量 */
    @Excel(name = "调用车辆数量")
    private Integer vehicleCount;

    /** 异常情况 */
    @Excel(name = "异常情况")
    private String exceptionSituation;

    /** 处理措施 */
    @Excel(name = "处理措施")
    private String handlingMeasures;

    /** 明日计划 */
    @Excel(name = "明日计划")
    private String tomorrowPlan;

    /** 备注 */
    @Excel(name = "备注")
    private String remark;

    /** 厂长ID */
    private String directorId;

    /** 厂长姓名 */
    private String directorName;

    /** 提交时间 */
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private Date submitTime;

    /** 审核时间 */
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private Date reviewTime;

    /** 审核结果 */
    private String reviewResult;

    /** 地块ID */
    private String plotId;

    /** 产量/工作量 */
    private Double totalQuantity;

    private String reportType;

    private String reportContent;

    private String workSummary;

    public String getReportId() {
        return reportId;
    }

    public void setReportId(String reportId) {
        this.reportId = reportId;
    }

    public String getPlanId() {
        return planId;
    }

    public void setPlanId(String planId) {
        this.planId = planId;
    }

    public Date getReportDate() {
        return reportDate;
    }

    public void setReportDate(Date reportDate) {
        this.reportDate = reportDate;
    }

    public Date getReportTime() {
        return reportTime;
    }

    public void setReportTime(Date reportTime) {
        this.reportTime = reportTime;
    }

    public String getReporterId() {
        return reporterId;
    }

    public void setReporterId(String reporterId) {
        this.reporterId = reporterId;
    }

    public String getReporterName() {
        return reporterName;
    }

    public void setReporterName(String reporterName) {
        this.reporterName = reporterName;
    }

    public String getReportStatus() {
        return reportStatus;
    }

    public void setReportStatus(String reportStatus) {
        this.reportStatus = reportStatus;
    }

    public String getEquipmentConfirmStatus() {
        return equipmentConfirmStatus;
    }

    public void setEquipmentConfirmStatus(String equipmentConfirmStatus) {
        this.equipmentConfirmStatus = equipmentConfirmStatus;
    }

    public Date getEquipmentConfirmTime() {
        return equipmentConfirmTime;
    }

    public void setEquipmentConfirmTime(Date equipmentConfirmTime) {
        this.equipmentConfirmTime = equipmentConfirmTime;
    }

    public Double getOverallProgress() {
        return overallProgress;
    }

    public void setOverallProgress(Double overallProgress) {
        this.overallProgress = overallProgress;
    }

    public Double getBadQuantity() {
        return badQuantity;
    }

    public void setBadQuantity(Double badQuantity) {
        this.badQuantity = badQuantity;
    }

    public String getStageSummary() {
        return stageSummary;
    }

    public void setStageSummary(String stageSummary) {
        this.stageSummary = stageSummary;
    }

    public Integer getHarvesterCount() {
        return harvesterCount;
    }

    public void setHarvesterCount(Integer harvesterCount) {
        this.harvesterCount = harvesterCount;
    }

    public Integer getPorterCount() {
        return porterCount;
    }

    public void setPorterCount(Integer porterCount) {
        this.porterCount = porterCount;
    }

    public Integer getDroneOperatorCount() {
        return droneOperatorCount;
    }

    public void setDroneOperatorCount(Integer droneOperatorCount) {
        this.droneOperatorCount = droneOperatorCount;
    }

    public Integer getDriverCount() {
        return driverCount;
    }

    public void setDriverCount(Integer driverCount) {
        this.driverCount = driverCount;
    }

    public Integer getDroneCount() {
        return droneCount;
    }

    public void setDroneCount(Integer droneCount) {
        this.droneCount = droneCount;
    }

    public Integer getVehicleCount() {
        return vehicleCount;
    }

    public void setVehicleCount(Integer vehicleCount) {
        this.vehicleCount = vehicleCount;
    }

    public String getExceptionSituation() {
        return exceptionSituation;
    }

    public void setExceptionSituation(String exceptionSituation) {
        this.exceptionSituation = exceptionSituation;
    }

    public String getHandlingMeasures() {
        return handlingMeasures;
    }

    public void setHandlingMeasures(String handlingMeasures) {
        this.handlingMeasures = handlingMeasures;
    }

    public String getTomorrowPlan() {
        return tomorrowPlan;
    }

    public void setTomorrowPlan(String tomorrowPlan) {
        this.tomorrowPlan = tomorrowPlan;
    }

    public String getRemark() {
        return remark;
    }

    public void setRemark(String remark) {
        this.remark = remark;
    }

    public String getDirectorId() {
        return directorId;
    }

    public void setDirectorId(String directorId) {
        this.directorId = directorId;
    }

    public String getDirectorName() {
        return directorName;
    }

    public void setDirectorName(String directorName) {
        this.directorName = directorName;
    }

    public Date getSubmitTime() {
        return submitTime;
    }

    public void setSubmitTime(Date submitTime) {
        this.submitTime = submitTime;
    }

    public Date getReviewTime() {
        return reviewTime;
    }

    public void setReviewTime(Date reviewTime) {
        this.reviewTime = reviewTime;
    }

    public String getReviewResult() {
        return reviewResult;
    }

    public void setReviewResult(String reviewResult) {
        this.reviewResult = reviewResult;
    }

    public String getPlotId() {
        return plotId;
    }

    public void setPlotId(String plotId) {
        this.plotId = plotId;
    }

    public Double getTotalQuantity() {
        return totalQuantity;
    }

    public void setTotalQuantity(Double totalQuantity) {
        this.totalQuantity = totalQuantity;
    }

    public String getReportType() {
        return reportType;
    }

    public void setReportType(String reportType) {
        this.reportType = reportType;
    }

    public String getReportContent() {
        return reportContent;
    }

    public void setReportContent(String reportContent) {
        this.reportContent = reportContent;
    }

    public String getWorkSummary() {
        return workSummary;
    }

    public void setWorkSummary(String workSummary) {
        this.workSummary = workSummary;
    }

    @Override
    public String toString()
    {
        return new ToStringBuilder(this, ToStringStyle.MULTI_LINE_STYLE)
            .append("reportId", getReportId())
            .append("planId", getPlanId())
            .append("reportDate", getReportDate())
            .append("reportTime", getReportTime())
            .append("reporterId", getReporterId())
            .append("reporterName", getReporterName())
            .append("reportType", getReportType())
            .append("reportContent", getReportContent())
            .append("workSummary", getWorkSummary())
            .append("equipmentConfirmStatus", getEquipmentConfirmStatus())
            .append("equipmentConfirmTime", getEquipmentConfirmTime())
            .append("overallProgress", getOverallProgress())
            .append("badQuantity", getBadQuantity())
            .append("stageSummary", getStageSummary())
            .append("harvesterCount", getHarvesterCount())
            .append("porterCount", getPorterCount())
            .append("droneOperatorCount", getDroneOperatorCount())
            .append("driverCount", getDriverCount())
            .append("droneCount", getDroneCount())
            .append("vehicleCount", getVehicleCount())
            .append("exceptionSituation", getExceptionSituation())
            .append("handlingMeasures", getHandlingMeasures())
            .append("tomorrowPlan", getTomorrowPlan())
            .append("remark", getRemark())
            .append("directorId", getDirectorId())
            .append("directorName", getDirectorName())
            .append("submitTime", getSubmitTime())
            .append("reviewTime", getReviewTime())
            .append("reviewResult", getReviewResult())
            .append("plotId", getPlotId())
            .append("totalQuantity", getTotalQuantity())
            .append("createTime", getCreateTime())
            .append("updateTime", getUpdateTime())
            .toString();
    }
}