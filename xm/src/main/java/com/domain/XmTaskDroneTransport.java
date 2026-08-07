package com.domain;

import java.math.BigDecimal;
import java.util.Date;
import com.common.BaseEntity;
import com.common.Excel;
import com.fasterxml.jackson.annotation.JsonFormat;
import org.apache.commons.lang3.builder.ToStringBuilder;
import org.apache.commons.lang3.builder.ToStringStyle;

/**
 * 无人机运输任务对象 xm_task_drone_transport
 * 
 * @author HanderHuo
 * @date 2026-02-13
 */
public class XmTaskDroneTransport extends BaseEntity
{
    private static final long serialVersionUID = 1L;

    /** 任务ID（同主表） */
    private String taskId;

    /** 关联规划ID */
    @Excel(name = "关联规划ID")
    private String planId;

    /** 开始时间 */
    @JsonFormat(pattern = "yyyy-MM-dd")
    @Excel(name = "开始时间", width = 30, dateFormat = "yyyy-MM-dd")
    private Date startTime;

    /** 结束时间 */
    @JsonFormat(pattern = "yyyy-MM-dd")
    @Excel(name = "结束时间", width = 30, dateFormat = "yyyy-MM-dd")
    private Date endTime;

    /** 起降地址 */
    @Excel(name = "起降地址")
    private String takeoffLandAddr;

    /** 飞行路线 */
    @Excel(name = "飞行路线")
    private String flightRoute;

    /** 无人机ID */
    @Excel(name = "无人机ID")
    private String droneId;

    /** 操作员ID */
    @Excel(name = "操作员ID")
    private String operatorId;

    /**
     * 创建时的薪资标准快照（元/次或元/趟）。
     * 记录任务创建时适用的计费标准，用于历史追溯。
     * 实时薪资计算请查 xm_salary_config 表。
     */
    @Excel(name = "薪资标准")
    private BigDecimal salaryStandard;

    /** 劳务费 */
    @Excel(name = "劳务费")
    private BigDecimal laborFee;

    /** 任务状态 */
    @Excel(name = "任务状态")
    private String taskStatus;

    /** 上报人ID */
    @Excel(name = "上报人ID")
    private String reportUserId;

    /** 上报时间 */
    @JsonFormat(pattern = "yyyy-MM-dd")
    @Excel(name = "上报时间", width = 30, dateFormat = "yyyy-MM-dd")
    private Date reportTime;
    
    /** 任务来源：0-系统分配 */
    private String taskSource;
    
    /** 任务类型：0-运输任务，1-巡检任务 */
    private String taskType;
    
    /** 任务分配状态：0-待接单，1-已接单，2-已拒单 */
    private String assignStatus;
    
    /** 拒单原因 */
    private String rejectReason;
    
    /** 起飞前检查状态：0-未检查，1-已检查 */
    private String preflightStatus;
    
    /** 飞行日志 */
    private String flightLog;
    
    /** 异常描述 */
    private String exceptionDescription;
    
    /** 异常类型：0-设备异常，1-环境异常 */
    private String exceptionType;
    
    /** 任务完成时间 */
    private Date completeTime;
    
    /** 载重要求（kg） */
    private Integer loadRequirement;
    
    /** 起飞时间窗口开始 */
    private String takeoffWindowStart;
    
    /** 起飞时间窗口结束 */
    private String takeoffWindowEnd;
    
    /** 预计飞行时长（分钟） */
    private Integer estimatedDuration;
    
    /** 实际飞行时长（分钟） */
    private Integer actualDuration;
    
    /** 飞行距离（km） */
    private BigDecimal flightDistance;
    
    /** 起点坐标 */
    private String startPoint;
    
    /** 终点坐标 */
    private String endPoint;
    
    /** 检查清单JSON */
    private String checklistJson;
    
    /** 设备推荐备注 */
    private String deviceRecommendation;
    
    /** 检查时间 */
    private Date checkTime;
    
    /** 检查操作员ID */
    private String checkOperatorId;
    
    /** 实际起飞时间 */
    private Date actualTakeoffTime;
    
    /** 实际降落时间 */
    private Date actualLandingTime;
    
    /** 到达集货点时间 */
    private Date arrivalCollectionTime;
    
    /** 起飞运输时间 */
    private Date departureTransportTime;
    
    /** 到达分果厂时间 */
    private Date arrivalFactoryTime;
    
    /** 飞行轨迹JSON */
    private String flightTrajectoryJson;
    
    /** 电量记录JSON */
    private String batteryLogJson;
    
    /** 信号强度记录JSON */
    private String signalLogJson;
    
    /** 任务完成状态：0-进行中，1-已完成，2-已取消 */
    private String finishStatus;
    
    /** 实际载重（kg） */
    private Integer actualLoad;
    
    /** 电量消耗从（%） */
    private Integer batteryConsumeFrom;
    
    /** 电量消耗至（%） */
    private Integer batteryConsumeTo;
    
    /** 完成确认项JSON */
    private String completionChecklistJson;
    
    /** 异常处理措施：0-已紧急返航，1-已迫降，2-已失控 */
    private String exceptionMeasure;
    
    /** 异常发生位置 */
    private String exceptionLocation;
    
    /** 异常照片URL */
    private String exceptionPhotoUrl;
    
    /** 异常处理状态：0-待处理，1-处理中，2-已解决 */
    private String exceptionStatus;
    
    /** 异常处理人ID */
    private String exceptionHandlerId;
    
    /** 异常处理时间 */
    private Date exceptionHandleTime;
    
    /** 异常处理备注 */
    private String exceptionHandleRemark;
    
    public void setTaskId(String taskId) 
    {
        this.taskId = taskId;
    }

    public String getTaskId() 
    {
        return taskId;
    }

    public void setPlanId(String planId) 
    {
        this.planId = planId;
    }

    public String getPlanId() 
    {
        return planId;
    }

    public void setStartTime(Date startTime) 
    {
        this.startTime = startTime;
    }

    public Date getStartTime() 
    {
        return startTime;
    }

    public void setEndTime(Date endTime) 
    {
        this.endTime = endTime;
    }

    public Date getEndTime() 
    {
        return endTime;
    }

    public void setTakeoffLandAddr(String takeoffLandAddr) 
    {
        this.takeoffLandAddr = takeoffLandAddr;
    }

    public String getTakeoffLandAddr() 
    {
        return takeoffLandAddr;
    }

    public void setFlightRoute(String flightRoute) 
    {
        this.flightRoute = flightRoute;
    }

    public String getFlightRoute() 
    {
        return flightRoute;
    }

    public void setDroneId(String droneId) 
    {
        this.droneId = droneId;
    }

    public String getDroneId() 
    {
        return droneId;
    }

    public void setOperatorId(String operatorId) 
    {
        this.operatorId = operatorId;
    }

    public String getOperatorId() 
    {
        return operatorId;
    }

    public void setSalaryStandard(BigDecimal salaryStandard) 
    {
        this.salaryStandard = salaryStandard;
    }

    public BigDecimal getSalaryStandard() 
    {
        return salaryStandard;
    }

    public void setLaborFee(BigDecimal laborFee) 
    {
        this.laborFee = laborFee;
    }

    public BigDecimal getLaborFee() 
    {
        return laborFee;
    }

    public void setTaskStatus(String taskStatus) 
    {
        this.taskStatus = taskStatus;
    }

    public String getTaskStatus() 
    {
        return taskStatus;
    }

    public void setReportUserId(String reportUserId) 
    {
        this.reportUserId = reportUserId;
    }

    public String getReportUserId() 
    {
        return reportUserId;
    }

    public void setReportTime(Date reportTime) 
    {
        this.reportTime = reportTime;
    }

    public Date getReportTime() 
    {
        return reportTime;
    }
    
    public String getTaskSource() { return taskSource; }
    public void setTaskSource(String taskSource) { this.taskSource = taskSource; }
    public String getTaskType() { return taskType; }
    public void setTaskType(String taskType) { this.taskType = taskType; }
    public String getAssignStatus() { return assignStatus; }
    public void setAssignStatus(String assignStatus) { this.assignStatus = assignStatus; }
    public String getRejectReason() { return rejectReason; }
    public void setRejectReason(String rejectReason) { this.rejectReason = rejectReason; }
    public String getPreflightStatus() { return preflightStatus; }
    public void setPreflightStatus(String preflightStatus) { this.preflightStatus = preflightStatus; }
    public String getFlightLog() { return flightLog; }
    public void setFlightLog(String flightLog) { this.flightLog = flightLog; }
    public String getExceptionDescription() { return exceptionDescription; }
    public void setExceptionDescription(String exceptionDescription) { this.exceptionDescription = exceptionDescription; }
    public String getExceptionType() { return exceptionType; }
    public void setExceptionType(String exceptionType) { this.exceptionType = exceptionType; }
    public Date getCompleteTime() { return completeTime; }
    public void setCompleteTime(Date completeTime) { this.completeTime = completeTime; }
    public Integer getLoadRequirement() { return loadRequirement; }
    public void setLoadRequirement(Integer loadRequirement) { this.loadRequirement = loadRequirement; }
    public String getTakeoffWindowStart() { return takeoffWindowStart; }
    public void setTakeoffWindowStart(String takeoffWindowStart) { this.takeoffWindowStart = takeoffWindowStart; }
    public String getTakeoffWindowEnd() { return takeoffWindowEnd; }
    public void setTakeoffWindowEnd(String takeoffWindowEnd) { this.takeoffWindowEnd = takeoffWindowEnd; }
    public Integer getEstimatedDuration() { return estimatedDuration; }
    public void setEstimatedDuration(Integer estimatedDuration) { this.estimatedDuration = estimatedDuration; }
    public Integer getActualDuration() { return actualDuration; }
    public void setActualDuration(Integer actualDuration) { this.actualDuration = actualDuration; }
    public BigDecimal getFlightDistance() { return flightDistance; }
    public void setFlightDistance(BigDecimal flightDistance) { this.flightDistance = flightDistance; }
    public String getStartPoint() { return startPoint; }
    public void setStartPoint(String startPoint) { this.startPoint = startPoint; }
    public String getEndPoint() { return endPoint; }
    public void setEndPoint(String endPoint) { this.endPoint = endPoint; }
    public String getChecklistJson() { return checklistJson; }
    public void setChecklistJson(String checklistJson) { this.checklistJson = checklistJson; }
    public String getDeviceRecommendation() { return deviceRecommendation; }
    public void setDeviceRecommendation(String deviceRecommendation) { this.deviceRecommendation = deviceRecommendation; }
    public Date getCheckTime() { return checkTime; }
    public void setCheckTime(Date checkTime) { this.checkTime = checkTime; }
    public String getCheckOperatorId() { return checkOperatorId; }
    public void setCheckOperatorId(String checkOperatorId) { this.checkOperatorId = checkOperatorId; }
    public Date getActualTakeoffTime() { return actualTakeoffTime; }
    public void setActualTakeoffTime(Date actualTakeoffTime) { this.actualTakeoffTime = actualTakeoffTime; }
    public Date getActualLandingTime() { return actualLandingTime; }
    public void setActualLandingTime(Date actualLandingTime) { this.actualLandingTime = actualLandingTime; }
    public Date getArrivalCollectionTime() { return arrivalCollectionTime; }
    public void setArrivalCollectionTime(Date arrivalCollectionTime) { this.arrivalCollectionTime = arrivalCollectionTime; }
    public Date getDepartureTransportTime() { return departureTransportTime; }
    public void setDepartureTransportTime(Date departureTransportTime) { this.departureTransportTime = departureTransportTime; }
    public Date getArrivalFactoryTime() { return arrivalFactoryTime; }
    public void setArrivalFactoryTime(Date arrivalFactoryTime) { this.arrivalFactoryTime = arrivalFactoryTime; }
    public String getFlightTrajectoryJson() { return flightTrajectoryJson; }
    public void setFlightTrajectoryJson(String flightTrajectoryJson) { this.flightTrajectoryJson = flightTrajectoryJson; }
    public String getBatteryLogJson() { return batteryLogJson; }
    public void setBatteryLogJson(String batteryLogJson) { this.batteryLogJson = batteryLogJson; }
    public String getSignalLogJson() { return signalLogJson; }
    public void setSignalLogJson(String signalLogJson) { this.signalLogJson = signalLogJson; }
    public String getFinishStatus() { return finishStatus; }
    public void setFinishStatus(String finishStatus) { this.finishStatus = finishStatus; }
    public Integer getActualLoad() { return actualLoad; }
    public void setActualLoad(Integer actualLoad) { this.actualLoad = actualLoad; }
    public Integer getBatteryConsumeFrom() { return batteryConsumeFrom; }
    public void setBatteryConsumeFrom(Integer batteryConsumeFrom) { this.batteryConsumeFrom = batteryConsumeFrom; }
    public Integer getBatteryConsumeTo() { return batteryConsumeTo; }
    public void setBatteryConsumeTo(Integer batteryConsumeTo) { this.batteryConsumeTo = batteryConsumeTo; }
    public String getCompletionChecklistJson() { return completionChecklistJson; }
    public void setCompletionChecklistJson(String completionChecklistJson) { this.completionChecklistJson = completionChecklistJson; }
    public String getExceptionMeasure() { return exceptionMeasure; }
    public void setExceptionMeasure(String exceptionMeasure) { this.exceptionMeasure = exceptionMeasure; }
    public String getExceptionLocation() { return exceptionLocation; }
    public void setExceptionLocation(String exceptionLocation) { this.exceptionLocation = exceptionLocation; }
    public String getExceptionPhotoUrl() { return exceptionPhotoUrl; }
    public void setExceptionPhotoUrl(String exceptionPhotoUrl) { this.exceptionPhotoUrl = exceptionPhotoUrl; }
    public String getExceptionStatus() { return exceptionStatus; }
    public void setExceptionStatus(String exceptionStatus) { this.exceptionStatus = exceptionStatus; }
    public String getExceptionHandlerId() { return exceptionHandlerId; }
    public void setExceptionHandlerId(String exceptionHandlerId) { this.exceptionHandlerId = exceptionHandlerId; }
    public Date getExceptionHandleTime() { return exceptionHandleTime; }
    public void setExceptionHandleTime(Date exceptionHandleTime) { this.exceptionHandleTime = exceptionHandleTime; }
    public String getExceptionHandleRemark() { return exceptionHandleRemark; }
    public void setExceptionHandleRemark(String exceptionHandleRemark) { this.exceptionHandleRemark = exceptionHandleRemark; }
    
    @Override
    public String toString() {
        return new ToStringBuilder(this,ToStringStyle.MULTI_LINE_STYLE)
            .append("taskId", getTaskId())
            .append("planId", getPlanId())
            .append("startTime", getStartTime())
            .append("endTime", getEndTime())
            .append("takeoffLandAddr", getTakeoffLandAddr())
            .append("flightRoute", getFlightRoute())
            .append("droneId", getDroneId())
            .append("operatorId", getOperatorId())
            .append("salaryStandard", getSalaryStandard())
            .append("laborFee", getLaborFee())
            .append("taskStatus", getTaskStatus())
            .append("reportUserId", getReportUserId())
            .append("reportTime", getReportTime())
            .append("taskSource", getTaskSource())
            .append("taskType", getTaskType())
            .append("assignStatus", getAssignStatus())
            .append("rejectReason", getRejectReason())
            .append("preflightStatus", getPreflightStatus())
            .append("flightLog", getFlightLog())
            .append("exceptionDescription", getExceptionDescription())
            .append("exceptionType", getExceptionType())
            .append("completeTime", getCompleteTime())
            .append("loadRequirement", getLoadRequirement())
            .append("takeoffWindowStart", getTakeoffWindowStart())
            .append("takeoffWindowEnd", getTakeoffWindowEnd())
            .append("estimatedDuration", getEstimatedDuration())
            .append("actualDuration", getActualDuration())
            .append("flightDistance", getFlightDistance())
            .append("startPoint", getStartPoint())
            .append("endPoint", getEndPoint())
            .append("checklistJson", getChecklistJson())
            .append("deviceRecommendation", getDeviceRecommendation())
            .append("checkTime", getCheckTime())
            .append("checkOperatorId", getCheckOperatorId())
            .append("actualTakeoffTime", getActualTakeoffTime())
            .append("actualLandingTime", getActualLandingTime())
            .append("arrivalCollectionTime", getArrivalCollectionTime())
            .append("departureTransportTime", getDepartureTransportTime())
            .append("arrivalFactoryTime", getArrivalFactoryTime())
            .append("flightTrajectoryJson", getFlightTrajectoryJson())
            .append("batteryLogJson", getBatteryLogJson())
            .append("signalLogJson", getSignalLogJson())
            .append("finishStatus", getFinishStatus())
            .append("actualLoad", getActualLoad())
            .append("batteryConsumeFrom", getBatteryConsumeFrom())
            .append("batteryConsumeTo", getBatteryConsumeTo())
            .append("completionChecklistJson", getCompletionChecklistJson())
            .append("exceptionMeasure", getExceptionMeasure())
            .append("exceptionLocation", getExceptionLocation())
            .append("exceptionPhotoUrl", getExceptionPhotoUrl())
            .append("exceptionStatus", getExceptionStatus())
            .append("exceptionHandlerId", getExceptionHandlerId())
            .append("exceptionHandleTime", getExceptionHandleTime())
            .append("exceptionHandleRemark", getExceptionHandleRemark())
            .append("remark", getRemark())
            .toString();
    }
}