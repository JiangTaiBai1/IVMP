package com.domain;


import java.util.Date;
import com.common.BaseEntity;
import com.fasterxml.jackson.annotation.JsonFormat;



/**
 * 物流节点对象 xm_logistics_node
 */
public class XmLogisticsNode extends BaseEntity
{
    private static final long serialVersionUID = 1L;

    /** 节点ID */
    private String nodeId;

    /** 订单ID */
    private String orderId;

    /** 运单号（可选） */
    private String logisticsId;

    /** 节点时间 */
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private Date nodeTime;

    /** 节点状态 */
    private String nodeStatus;

    /** 节点描述 */
    private String nodeDesc;

    /** 地点 */
    private String location;

    public String getNodeId()
    {
        return nodeId;
    }

    public void setNodeId(String nodeId)
    {
        this.nodeId = nodeId;
    }

    public String getOrderId()
    {
        return orderId;
    }

    public void setOrderId(String orderId)
    {
        this.orderId = orderId;
    }

    public String getLogisticsId()
    {
        return logisticsId;
    }

    public void setLogisticsId(String logisticsId)
    {
        this.logisticsId = logisticsId;
    }

    public Date getNodeTime()
    {
        return nodeTime;
    }

    public void setNodeTime(Date nodeTime)
    {
        this.nodeTime = nodeTime;
    }

    public String getNodeStatus()
    {
        return nodeStatus;
    }

    public void setNodeStatus(String nodeStatus)
    {
        this.nodeStatus = nodeStatus;
    }

    public String getNodeDesc()
    {
        return nodeDesc;
    }

    public void setNodeDesc(String nodeDesc)
    {
        this.nodeDesc = nodeDesc;
    }

    public String getLocation()
    {
        return location;
    }

    public void setLocation(String location)
    {
        this.location = location;
    }
}
