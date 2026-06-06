package com.domain.vo;

import java.io.Serializable;
import java.math.BigDecimal;

/**
 * 订单产销趋势 VO
 */
public class XmOrderTrendVo implements Serializable {
    private static final long serialVersionUID = 1L;

    /** 时间维度（如 2026-03-01 或 2026-03） */
    private String timeLabel;

    /** 订单数量 */
    private Long orderCount;

    /** 订单总金额 */
    private BigDecimal orderAmount;

    // Getter & Setter
    public String getTimeLabel() {
        return timeLabel;
    }

    public void setTimeLabel(String timeLabel) {
        this.timeLabel = timeLabel;
    }

    public Long getOrderCount() {
        return orderCount;
    }

    public void setOrderCount(Long orderCount) {
        this.orderCount = orderCount;
    }

    public BigDecimal getOrderAmount() {
        return orderAmount;
    }

    public void setOrderAmount(BigDecimal orderAmount) {
        this.orderAmount = orderAmount;
    }
}