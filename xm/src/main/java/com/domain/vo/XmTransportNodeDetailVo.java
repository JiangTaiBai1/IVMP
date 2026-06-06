package com.domain.vo;

import java.util.Date;

import com.fasterxml.jackson.annotation.JsonFormat;

public class XmTransportNodeDetailVo
{
    private String nodeId;
    private String transportTaskId;
    private String nodeType;

    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private Date nodeTime;

    private String location;
    private String operatorUserId;
    private String operatorUserName;
    private String remark;

    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private Date createTime;

    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private Date updateTime;

    public String getNodeId()
    {
        return nodeId;
    }

    public void setNodeId(String nodeId)
    {
        this.nodeId = nodeId;
    }

    public String getTransportTaskId()
    {
        return transportTaskId;
    }

    public void setTransportTaskId(String transportTaskId)
    {
        this.transportTaskId = transportTaskId;
    }

    public String getNodeType()
    {
        return nodeType;
    }

    public void setNodeType(String nodeType)
    {
        this.nodeType = nodeType;
    }

    public Date getNodeTime()
    {
        return nodeTime;
    }

    public void setNodeTime(Date nodeTime)
    {
        this.nodeTime = nodeTime;
    }

    public String getLocation()
    {
        return location;
    }

    public void setLocation(String location)
    {
        this.location = location;
    }

    public String getOperatorUserId()
    {
        return operatorUserId;
    }

    public void setOperatorUserId(String operatorUserId)
    {
        this.operatorUserId = operatorUserId;
    }

    public String getOperatorUserName()
    {
        return operatorUserName;
    }

    public void setOperatorUserName(String operatorUserName)
    {
        this.operatorUserName = operatorUserName;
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
