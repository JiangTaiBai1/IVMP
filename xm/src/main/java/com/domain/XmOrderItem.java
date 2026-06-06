package com.domain;


import com.common.BaseEntity;
import com.common.Excel;
import org.apache.commons.lang3.builder.ToStringBuilder;
import org.apache.commons.lang3.builder.ToStringStyle;

import java.math.BigDecimal;


/**
 * 订单明细对象 xm_order_item
 * 
 * @author HanderHuo
 * @date 2026-02-13
 */
public class XmOrderItem extends BaseEntity
{
    private static final long serialVersionUID = 1L;

    /** 明细ID */
    private Long itemId;

    /** 关联订单ID */
    @Excel(name = "关联订单ID")
    private String orderId;

    /** 水果等级 */
    @Excel(name = "水果等级")
    private String fruitGrade;

    /** 购买数量 */
    @Excel(name = "购买数量")
    private Long fruitQuantity;

    /** 单价 */
    @Excel(name = "单价")
    private BigDecimal unitPrice;

    /** 明细金额 */
    @Excel(name = "明细金额")
    private BigDecimal itemAmount;

    /** 关联商品ID */
    @Excel(name = "关联商品ID")
    private String productId;

    /** 包装净重(kg) */
    @Excel(name = "包装净重(kg)")
    private BigDecimal packWeight;

    public void setItemId(Long itemId) 
    {
        this.itemId = itemId;
    }

    public Long getItemId() 
    {
        return itemId;
    }

    public void setOrderId(String orderId) 
    {
        this.orderId = orderId;
    }

    public String getOrderId() 
    {
        return orderId;
    }

    public void setFruitGrade(String fruitGrade) 
    {
        this.fruitGrade = fruitGrade;
    }

    public String getFruitGrade() 
    {
        return fruitGrade;
    }

    public void setFruitQuantity(Long fruitQuantity) 
    {
        this.fruitQuantity = fruitQuantity;
    }

    public Long getFruitQuantity() 
    {
        return fruitQuantity;
    }

    public void setUnitPrice(BigDecimal unitPrice) 
    {
        this.unitPrice = unitPrice;
    }

    public BigDecimal getUnitPrice() 
    {
        return unitPrice;
    }

    public void setItemAmount(BigDecimal itemAmount) 
    {
        this.itemAmount = itemAmount;
    }

    public BigDecimal getItemAmount() 
    {
        return itemAmount;
    }

    public void setProductId(String productId) 
    {
        this.productId = productId;
    }

    public String getProductId() 
    {
        return productId;
    }

    public void setPackWeight(BigDecimal packWeight) 
    {
        this.packWeight = packWeight;
    }

    public BigDecimal getPackWeight() 
    {
        return packWeight;
    }

    @Override
    public String toString() {
        return new ToStringBuilder(this,ToStringStyle.MULTI_LINE_STYLE)
            .append("itemId", getItemId())
            .append("orderId", getOrderId())
            .append("fruitGrade", getFruitGrade())
            .append("fruitQuantity", getFruitQuantity())
            .append("unitPrice", getUnitPrice())
            .append("itemAmount", getItemAmount())
            .append("productId", getProductId())
            .append("packWeight", getPackWeight())
            .toString();
    }
}
