package com.domain;

import com.common.BaseEntity;
import com.common.Excel;
import org.apache.commons.lang3.builder.ToStringBuilder;
import org.apache.commons.lang3.builder.ToStringStyle;


/**
 * 订单收货信息对象 xm_order_receive
 * 
 * @author HanderHuo
 * @date 2026-02-13
 */
public class XmOrderReceive extends BaseEntity
{
    private static final long serialVersionUID = 1L;

    /** 收货信息ID */
    private Long receiveId;

    /** 关联订单ID */
    @Excel(name = "关联订单ID")
    private String orderId;

    /** 收件人姓名 */
    @Excel(name = "收件人姓名")
    private String receiverName;

    /** 收件人电话 */
    @Excel(name = "收件人电话")
    private String receiverPhone;

    /** 收件人地址 */
    @Excel(name = "收件人地址")
    private String receiverAddress;

    /** 寄件人姓名 */
    @Excel(name = "寄件人姓名")
    private String senderName;

    /** 寄件人电话 */
    @Excel(name = "寄件人电话")
    private String senderPhone;

    /** 寄件人地址 */
    @Excel(name = "寄件人地址")
    private String senderAddress;

    public void setReceiveId(Long receiveId) 
    {
        this.receiveId = receiveId;
    }

    public Long getReceiveId() 
    {
        return receiveId;
    }

    public void setOrderId(String orderId) 
    {
        this.orderId = orderId;
    }

    public String getOrderId() 
    {
        return orderId;
    }

    public void setReceiverName(String receiverName) 
    {
        this.receiverName = receiverName;
    }

    public String getReceiverName() 
    {
        return receiverName;
    }

    public void setReceiverPhone(String receiverPhone) 
    {
        this.receiverPhone = receiverPhone;
    }

    public String getReceiverPhone() 
    {
        return receiverPhone;
    }

    public void setReceiverAddress(String receiverAddress) 
    {
        this.receiverAddress = receiverAddress;
    }

    public String getReceiverAddress() 
    {
        return receiverAddress;
    }

    public void setSenderName(String senderName) 
    {
        this.senderName = senderName;
    }

    public String getSenderName() 
    {
        return senderName;
    }

    public void setSenderPhone(String senderPhone) 
    {
        this.senderPhone = senderPhone;
    }

    public String getSenderPhone() 
    {
        return senderPhone;
    }

    public void setSenderAddress(String senderAddress) 
    {
        this.senderAddress = senderAddress;
    }

    public String getSenderAddress() 
    {
        return senderAddress;
    }

    @Override
    public String toString() {
        return new ToStringBuilder(this,ToStringStyle.MULTI_LINE_STYLE)
            .append("receiveId", getReceiveId())
            .append("orderId", getOrderId())
            .append("receiverName", getReceiverName())
            .append("receiverPhone", getReceiverPhone())
            .append("receiverAddress", getReceiverAddress())
            .append("senderName", getSenderName())
            .append("senderPhone", getSenderPhone())
            .append("senderAddress", getSenderAddress())
            .toString();
    }
}
