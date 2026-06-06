package com.domain;

import java.util.Date;
import com.common.BaseEntity;
import com.common.Excel;
import com.fasterxml.jackson.annotation.JsonFormat;
import org.apache.commons.lang3.builder.ToStringBuilder;
import org.apache.commons.lang3.builder.ToStringStyle;

/**
 * 异常上报对象 xm_exception_report
 */
public class XmExceptionReport extends BaseEntity {
    private static final long serialVersionUID = 1L;

    /** 异常ID */
    private String exceptionId;

    /** 任务分配ID */
    @Excel(name = "任务分配ID")
    private String allocationId;

    /** 员工ID */
    @Excel(name = "员工ID")
    private String userId;

    /** 员工姓名 */
    @Excel(name = "员工姓名")
    private String userName;

    /** 异常类型（1-坏果率超标，2-设备故障，3-人员短缺，4-其他） */
    @Excel(name = "异常类型")
    private String exceptionType;

    /** 异常描述 */
    @Excel(name = "异常描述")
    private String exceptionDescription;

    /** 上报时间 */
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    @Excel(name = "上报时间", width = 30, dateFormat = "yyyy-MM-dd HH:mm:ss")
    private Date reportTime;

    /** 处理状态（0-待处理，1-处理中，2-已处理，3-已忽略） */
    @Excel(name = "处理状态")
    private String handleStatus;

    /** 处理人ID */
    @Excel(name = "处理人ID")
    private String handlerId;

    /** 处理人姓名 */
    @Excel(name = "处理人姓名")
    private String handlerName;

    /** 处理时间 */
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    @Excel(name = "处理时间", width = 30, dateFormat = "yyyy-MM-dd HH:mm:ss")
    private Date handleTime;

    /** 处理结果 */
    @Excel(name = "处理结果")
    private String handleResult;

    /** 工作区域 */
    @Excel(name = "工作区域")
    private String workArea;

    /** 备注 */
    @Excel(name = "备注")
    private String remark;

    /** 照片URL（多个用逗号分隔） */
    private String photoUrls;

    /** 采摘工任务ID */
    private String taskId;

    /** 地块编号 */
    private String plotCode;

    /** 升级级别（0-未升级，1-已升级至总负责人，2-已升级至厂长） */
    private Integer escalateLevel;

    /** 升级时间 */
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private Date escalateTime;

    /** 升级原因 */
    private String escalateReason;

    public String getExceptionId() {
        return exceptionId;
    }

    public void setExceptionId(String exceptionId) {
        this.exceptionId = exceptionId;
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

    public String getExceptionType() {
        return exceptionType;
    }

    public void setExceptionType(String exceptionType) {
        this.exceptionType = exceptionType;
    }

    public String getExceptionDescription() {
        return exceptionDescription;
    }

    public void setExceptionDescription(String exceptionDescription) {
        this.exceptionDescription = exceptionDescription;
    }

    public Date getReportTime() {
        return reportTime;
    }

    public void setReportTime(Date reportTime) {
        this.reportTime = reportTime;
    }

    public String getHandleStatus() {
        return handleStatus;
    }

    public void setHandleStatus(String handleStatus) {
        this.handleStatus = handleStatus;
    }

    public String getHandlerId() {
        return handlerId;
    }

    public void setHandlerId(String handlerId) {
        this.handlerId = handlerId;
    }

    public String getHandlerName() {
        return handlerName;
    }

    public void setHandlerName(String handlerName) {
        this.handlerName = handlerName;
    }

    public Date getHandleTime() {
        return handleTime;
    }

    public void setHandleTime(Date handleTime) {
        this.handleTime = handleTime;
    }

    public String getHandleResult() {
        return handleResult;
    }

    public void setHandleResult(String handleResult) {
        this.handleResult = handleResult;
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

    public String getPhotoUrls() {
        return photoUrls;
    }

    public void setPhotoUrls(String photoUrls) {
        this.photoUrls = photoUrls;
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

    public Integer getEscalateLevel() {
        return escalateLevel;
    }

    public void setEscalateLevel(Integer escalateLevel) {
        this.escalateLevel = escalateLevel;
    }

    public Date getEscalateTime() {
        return escalateTime;
    }

    public void setEscalateTime(Date escalateTime) {
        this.escalateTime = escalateTime;
    }

    public String getEscalateReason() {
        return escalateReason;
    }

    public void setEscalateReason(String escalateReason) {
        this.escalateReason = escalateReason;
    }

    @Override
    public String toString() {
        return new ToStringBuilder(this, ToStringStyle.MULTI_LINE_STYLE)
                .append("exceptionId", getExceptionId())
                .append("allocationId", getAllocationId())
                .append("userId", getUserId())
                .append("userName", getUserName())
                .append("exceptionType", getExceptionType())
                .append("exceptionDescription", getExceptionDescription())
                .append("reportTime", getReportTime())
                .append("handleStatus", getHandleStatus())
                .append("handlerId", getHandlerId())
                .append("handlerName", getHandlerName())
                .append("handleTime", getHandleTime())
                .append("handleResult", getHandleResult())
                .append("workArea", getWorkArea())
                .append("remark", getRemark())
                .append("photoUrls", getPhotoUrls())
                .append("taskId", getTaskId())
                .append("plotCode", getPlotCode())
                .append("escalateLevel", getEscalateLevel())
                .append("escalateTime", getEscalateTime())
                .append("escalateReason", getEscalateReason())
                .append("createTime", getCreateTime())
                .append("updateTime", getUpdateTime())
                .toString();
    }
}