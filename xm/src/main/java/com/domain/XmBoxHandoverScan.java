package com.domain;

import java.util.Date;

import com.common.BaseEntity;
import com.common.Excel;
import com.fasterxml.jackson.annotation.JsonFormat;


/**
 * 箱码扫码交接记录对象 xm_box_handover_scan
 */
public class XmBoxHandoverScan extends BaseEntity
{
    private static final long serialVersionUID = 1L;

    /** 扫码记录ID */
    private String scanId;

    /** 箱ID */
    private String boxId;

    /** 箱码 */
    @Excel(name = "箱码")
    private String boxCode;

    /** 关联打包任务ID */
    private String taskId;

    /** 关联运输任务ID */
    private String transportTaskId;

    /** 扫码类型 */
    private String scanType;

    /** 交出人 */
    private String fromUserId;

    /** 接收人 */
    private String toUserId;

    /** 扫码人 */
    private String scanUserId;

    /** 扫码时间 */
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private Date scanTime;

    /** 地点 */
    private String location;

    /** 乐观锁版本号 */
    private Integer version;

    public String getScanId()
    {
        return scanId;
    }

    public void setScanId(String scanId)
    {
        this.scanId = scanId;
    }

    public String getBoxId()
    {
        return boxId;
    }

    public void setBoxId(String boxId)
    {
        this.boxId = boxId;
    }

    public String getBoxCode()
    {
        return boxCode;
    }

    public void setBoxCode(String boxCode)
    {
        this.boxCode = boxCode;
    }

    public String getTaskId()
    {
        return taskId;
    }

    public void setTaskId(String taskId)
    {
        this.taskId = taskId;
    }

    public String getTransportTaskId()
    {
        return transportTaskId;
    }

    public void setTransportTaskId(String transportTaskId)
    {
        this.transportTaskId = transportTaskId;
    }

    public String getScanType()
    {
        return scanType;
    }

    public void setScanType(String scanType)
    {
        this.scanType = scanType;
    }

    public String getFromUserId()
    {
        return fromUserId;
    }

    public void setFromUserId(String fromUserId)
    {
        this.fromUserId = fromUserId;
    }

    public String getToUserId()
    {
        return toUserId;
    }

    public void setToUserId(String toUserId)
    {
        this.toUserId = toUserId;
    }

    public String getScanUserId()
    {
        return scanUserId;
    }

    public void setScanUserId(String scanUserId)
    {
        this.scanUserId = scanUserId;
    }

    public Date getScanTime()
    {
        return scanTime;
    }

    public void setScanTime(Date scanTime)
    {
        this.scanTime = scanTime;
    }

    public String getLocation()
    {
        return location;
    }

    public void setLocation(String location)
    {
        this.location = location;
    }

    public Integer getVersion()
    {
        return version;
    }

    public void setVersion(Integer version)
    {
        this.version = version;
    }
}
