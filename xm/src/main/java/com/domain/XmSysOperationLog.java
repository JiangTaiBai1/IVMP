package com.domain;

import java.math.BigDecimal;
import java.util.Date;
import com.common.BaseEntity;
import com.common.Excel;
import com.fasterxml.jackson.annotation.JsonFormat;
import org.apache.commons.lang3.builder.ToStringBuilder;
import org.apache.commons.lang3.builder.ToStringStyle;
/**
 * 系统操作日志对象 xm_sys_operation_log
 * 
 * @author HanderHuo
 * @date 2026-02-13
 */
public class XmSysOperationLog extends BaseEntity
{
    private static final long serialVersionUID = 1L;

    /** 日志唯一标识 */
    private String logId;

    /** 操作人ID */
    @Excel(name = "操作人ID")
    private String userId;

    /** 操作类型 */
    @Excel(name = "操作类型")
    private String operationType;

    /** 操作模块 */
    @Excel(name = "操作模块")
    private String moduleName;

    /** 操作内容 */
    @Excel(name = "操作内容")
    private String operationContent;

    /** 请求参数 */
    @Excel(name = "请求参数")
    private String requestParams;

    /** 操作IP */
    @Excel(name = "操作IP")
    private String ipAddress;

    /** 操作状态 */
    @Excel(name = "操作状态")
    private String operationStatus;

    /** 错误信息 */
    @Excel(name = "错误信息")
    private String errorMsg;

    /** 操作时间 */
    @JsonFormat(pattern = "yyyy-MM-dd")
    @Excel(name = "操作时间", width = 30, dateFormat = "yyyy-MM-dd")
    private Date operationTime;

    public void setLogId(String logId) 
    {
        this.logId = logId;
    }

    public String getLogId() 
    {
        return logId;
    }

    public void setUserId(String userId) 
    {
        this.userId = userId;
    }

    public String getUserId() 
    {
        return userId;
    }

    public void setOperationType(String operationType) 
    {
        this.operationType = operationType;
    }

    public String getOperationType() 
    {
        return operationType;
    }

    public void setModuleName(String moduleName) 
    {
        this.moduleName = moduleName;
    }

    public String getModuleName() 
    {
        return moduleName;
    }

    public void setOperationContent(String operationContent) 
    {
        this.operationContent = operationContent;
    }

    public String getOperationContent() 
    {
        return operationContent;
    }

    public void setRequestParams(String requestParams) 
    {
        this.requestParams = requestParams;
    }

    public String getRequestParams() 
    {
        return requestParams;
    }

    public void setIpAddress(String ipAddress) 
    {
        this.ipAddress = ipAddress;
    }

    public String getIpAddress() 
    {
        return ipAddress;
    }

    public void setOperationStatus(String operationStatus) 
    {
        this.operationStatus = operationStatus;
    }

    public String getOperationStatus() 
    {
        return operationStatus;
    }

    public void setErrorMsg(String errorMsg) 
    {
        this.errorMsg = errorMsg;
    }

    public String getErrorMsg() 
    {
        return errorMsg;
    }

    public void setOperationTime(Date operationTime) 
    {
        this.operationTime = operationTime;
    }

    public Date getOperationTime() 
    {
        return operationTime;
    }

    @Override
    public String toString() {
        return new ToStringBuilder(this,ToStringStyle.MULTI_LINE_STYLE)
            .append("logId", getLogId())
            .append("userId", getUserId())
            .append("operationType", getOperationType())
            .append("moduleName", getModuleName())
            .append("operationContent", getOperationContent())
            .append("requestParams", getRequestParams())
            .append("ipAddress", getIpAddress())
            .append("operationStatus", getOperationStatus())
            .append("errorMsg", getErrorMsg())
            .append("operationTime", getOperationTime())
            .append("remark", getRemark())
            .toString();
    }
}
