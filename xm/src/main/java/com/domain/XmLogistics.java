package com.domain;


import java.util.Date;
import com.common.BaseEntity;
import com.common.Excel;
import com.fasterxml.jackson.annotation.JsonFormat;
import org.apache.commons.lang3.builder.ToStringBuilder;
import org.apache.commons.lang3.builder.ToStringStyle;


/**
 * 物流对象 xm_logistics
 * 
 * @author HanderHuo
 * @date 2026-02-13
 */
public class XmLogistics extends BaseEntity
{
    private static final long serialVersionUID = 1L;

    /** 物流ID */
    private String logisticsId;

    /** 关联订单ID */
    @Excel(name = "关联订单ID")
    private String orderId;

    /** 物流公司 */
    @Excel(name = "物流公司")
    private String logisticsCompany;

    /** 物流状态 */
    @Excel(name = "物流状态")
    private String logisticsStatus;

    /** 发货时间 */
    @JsonFormat(pattern = "yyyy-MM-dd")
    @Excel(name = "发货时间", width = 30, dateFormat = "yyyy-MM-dd")
    private Date shipTime;

    /** 揽收时间 */
    @JsonFormat(pattern = "yyyy-MM-dd")
    @Excel(name = "揽收时间", width = 30, dateFormat = "yyyy-MM-dd")
    private Date collectTime;

    /** 签收时间 */
    @JsonFormat(pattern = "yyyy-MM-dd")
    @Excel(name = "签收时间", width = 30, dateFormat = "yyyy-MM-dd")
    private Date signTime;

    public void setLogisticsId(String logisticsId) 
    {
        this.logisticsId = logisticsId;
    }

    public String getLogisticsId() 
    {
        return logisticsId;
    }

    public void setOrderId(String orderId) 
    {
        this.orderId = orderId;
    }

    public String getOrderId() 
    {
        return orderId;
    }

    public void setLogisticsCompany(String logisticsCompany) 
    {
        this.logisticsCompany = logisticsCompany;
    }

    public String getLogisticsCompany() 
    {
        return logisticsCompany;
    }

    public void setLogisticsStatus(String logisticsStatus) 
    {
        this.logisticsStatus = logisticsStatus;
    }

    public String getLogisticsStatus() 
    {
        return logisticsStatus;
    }

    public void setShipTime(Date shipTime) 
    {
        this.shipTime = shipTime;
    }

    public Date getShipTime() 
    {
        return shipTime;
    }

    public void setCollectTime(Date collectTime) 
    {
        this.collectTime = collectTime;
    }

    public Date getCollectTime() 
    {
        return collectTime;
    }

    public void setSignTime(Date signTime) 
    {
        this.signTime = signTime;
    }

    public Date getSignTime() 
    {
        return signTime;
    }

    @Override
    public String toString() {
        return new ToStringBuilder(this,ToStringStyle.MULTI_LINE_STYLE)
            .append("logisticsId", getLogisticsId())
            .append("orderId", getOrderId())
            .append("logisticsCompany", getLogisticsCompany())
            .append("logisticsStatus", getLogisticsStatus())
            .append("shipTime", getShipTime())
            .append("collectTime", getCollectTime())
            .append("signTime", getSignTime())
            .toString();
    }
}
