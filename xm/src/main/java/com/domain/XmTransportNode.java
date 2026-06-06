package com.domain;

import java.util.Date;
import com.common.BaseEntity;
import com.common.Excel;
import com.fasterxml.jackson.annotation.JsonFormat;

/**
 * 运输节点（时间轴）对象 xm_transport_node
 */
public class XmTransportNode extends BaseEntity
{
    private static final long serialVersionUID = 1L;

    /** 节点ID */
    private String nodeId;

    /** 运输任务ID */
    @Excel(name = "运输任务ID")
    private String transportTaskId;

    /** 节点类型 */
    private String nodeType;

    /** 节点时间 */
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private Date nodeTime;

    /** 地点 */
    private String location;

    /** 操作人 */
    private String operatorUserId;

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
}
