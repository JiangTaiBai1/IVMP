package com.domain;

import java.math.BigDecimal;
import java.util.Date;
import com.common.BaseEntity;
import com.fasterxml.jackson.annotation.JsonFormat;

/**
 * 订单售后对象 xm_order_after_sale
 */
public class XmOrderAfterSale extends BaseEntity
{
    private static final long serialVersionUID = 1L;

    /** 售后ID */
    private String afterSaleId;

    /** 订单ID */
    private String orderId;

    /** 售后类型 */
    private String afterSaleType;

    /** 售后状态 */
    private String afterSaleStatus;

    /** 申请原因 */
    private String applyReason;

    /** 申请时间 */
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private Date applyTime;

    /** 处理时间 */
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private Date processTime;

    /** 退款金额 */
    private BigDecimal refundAmount;

    /** 处理人ID（XM 员工ID） */
    private String handlerUserId;

    public String getAfterSaleId()
    {
        return afterSaleId;
    }

    public void setAfterSaleId(String afterSaleId)
    {
        this.afterSaleId = afterSaleId;
    }

    public String getOrderId()
    {
        return orderId;
    }

    public void setOrderId(String orderId)
    {
        this.orderId = orderId;
    }

    public String getAfterSaleType()
    {
        return afterSaleType;
    }

    public void setAfterSaleType(String afterSaleType)
    {
        this.afterSaleType = afterSaleType;
    }

    public String getAfterSaleStatus()
    {
        return afterSaleStatus;
    }

    public void setAfterSaleStatus(String afterSaleStatus)
    {
        this.afterSaleStatus = afterSaleStatus;
    }

    public String getApplyReason()
    {
        return applyReason;
    }

    public void setApplyReason(String applyReason)
    {
        this.applyReason = applyReason;
    }

    public Date getApplyTime()
    {
        return applyTime;
    }

    public void setApplyTime(Date applyTime)
    {
        this.applyTime = applyTime;
    }

    public Date getProcessTime()
    {
        return processTime;
    }

    public void setProcessTime(Date processTime)
    {
        this.processTime = processTime;
    }

    public BigDecimal getRefundAmount()
    {
        return refundAmount;
    }

    public void setRefundAmount(BigDecimal refundAmount)
    {
        this.refundAmount = refundAmount;
    }

    public String getHandlerUserId()
    {
        return handlerUserId;
    }

    public void setHandlerUserId(String handlerUserId)
    {
        this.handlerUserId = handlerUserId;
    }
}
