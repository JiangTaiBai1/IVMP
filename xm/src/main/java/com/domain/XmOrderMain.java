package com.domain;

import java.math.BigDecimal;
import java.util.Date;
import com.common.BaseEntity;
import com.common.Excel;
import com.fasterxml.jackson.annotation.JsonFormat;
import org.apache.commons.lang3.builder.ToStringBuilder;
import org.apache.commons.lang3.builder.ToStringStyle;


/**
 * 订单主对象 xm_order_main
 * 
 * @author HanderHuo
 * @date 2026-02-13
 */
public class XmOrderMain extends BaseEntity
{
    private static final long serialVersionUID = 1L;

    /** 订单ID */
    private String orderId;

    /** 下单时间 */
    @JsonFormat(pattern = "yyyy-MM-dd")
    @Excel(name = "下单时间", width = 30, dateFormat = "yyyy-MM-dd")
    private Date orderTime;

    /** 支付状态 */
    @Excel(name = "支付状态")
    private String payStatus;

    /** 支付方式 */
    @Excel(name = "支付方式")
    private String payMethod;

    /** 订单状态 */
    @Excel(name = "订单状态")
    private String orderStatus;

    /** 总金额 */
    @Excel(name = "总金额")
    private BigDecimal totalAmount;

    /** 订单渠道 */
    @Excel(name = "订单渠道")
    private String channel;

    /** 创建人ID */
    @Excel(name = "创建人ID")
    private String createUserId;

    /** 客户名称 */
    @Excel(name = "客户名称")
    private String customerName;

    public void setOrderId(String orderId) 
    {
        this.orderId = orderId;
    }

    public String getOrderId() 
    {
        return orderId;
    }

    public void setOrderTime(Date orderTime) 
    {
        this.orderTime = orderTime;
    }

    public Date getOrderTime() 
    {
        return orderTime;
    }

    public void setPayStatus(String payStatus) 
    {
        this.payStatus = payStatus;
    }

    public String getPayStatus() 
    {
        return payStatus;
    }

    public void setPayMethod(String payMethod) 
    {
        this.payMethod = payMethod;
    }

    public String getPayMethod() 
    {
        return payMethod;
    }

    public void setOrderStatus(String orderStatus) 
    {
        this.orderStatus = orderStatus;
    }

    public String getOrderStatus() 
    {
        return orderStatus;
    }

    public void setTotalAmount(BigDecimal totalAmount) 
    {
        this.totalAmount = totalAmount;
    }

    public BigDecimal getTotalAmount() 
    {
        return totalAmount;
    }

    public void setChannel(String channel) 
    {
        this.channel = channel;
    }

    public String getChannel() 
    {
        return channel;
    }

    public void setCreateUserId(String createUserId) 
    {
        this.createUserId = createUserId;
    }

    public String getCreateUserId() 
    {
        return createUserId;
    }

    public String getCustomerName() 
    {
        return customerName;
    }

    public void setCustomerName(String customerName) 
    {
        this.customerName = customerName;
    }

    @Override
    public String toString() {
        return new ToStringBuilder(this,ToStringStyle.MULTI_LINE_STYLE)
            .append("orderId", getOrderId())
            .append("orderTime", getOrderTime())
            .append("payStatus", getPayStatus())
            .append("payMethod", getPayMethod())
            .append("orderStatus", getOrderStatus())
            .append("totalAmount", getTotalAmount())
            .append("channel", getChannel())
            .append("createUserId", getCreateUserId())
            .append("customerName", getCustomerName())
            .toString();
    }
}
