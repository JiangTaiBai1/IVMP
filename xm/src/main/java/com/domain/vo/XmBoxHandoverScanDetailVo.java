package com.domain.vo;

import java.util.Date;

import com.fasterxml.jackson.annotation.JsonFormat;

public class XmBoxHandoverScanDetailVo
{
    private String scanId;
    private String boxId;
    private String boxCode;
    private String taskId;
    private String transportTaskId;
    private String scanType;

    private String fromUserId;
    private String fromUserName;
    private String toUserId;
    private String toUserName;
    private String scanUserId;
    private String scanUserName;

    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private Date scanTime;

    private String location;
    private String remark;

    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private Date createTime;

    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private Date updateTime;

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

    public String getFromUserName()
    {
        return fromUserName;
    }

    public void setFromUserName(String fromUserName)
    {
        this.fromUserName = fromUserName;
    }

    public String getToUserId()
    {
        return toUserId;
    }

    public void setToUserId(String toUserId)
    {
        this.toUserId = toUserId;
    }

    public String getToUserName()
    {
        return toUserName;
    }

    public void setToUserName(String toUserName)
    {
        this.toUserName = toUserName;
    }

    public String getScanUserId()
    {
        return scanUserId;
    }

    public void setScanUserId(String scanUserId)
    {
        this.scanUserId = scanUserId;
    }

    public String getScanUserName()
    {
        return scanUserName;
    }

    public void setScanUserName(String scanUserName)
    {
        this.scanUserName = scanUserName;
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

    public String getRemark()
    {
        return remark;
    }

    public void setRemark(String remark)
    {
        this.remark = remark;
    }

    public Date getCreateTime()
    {
        return createTime;
    }

    public void setCreateTime(Date createTime)
    {
        this.createTime = createTime;
    }

    public Date getUpdateTime()
    {
        return updateTime;
    }

    public void setUpdateTime(Date updateTime)
    {
        this.updateTime = updateTime;
    }
}
