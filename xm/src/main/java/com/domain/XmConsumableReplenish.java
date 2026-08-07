package com.domain;
import java.util.Date;

import com.common.BaseEntity;
import com.common.Excel;
import com.fasterxml.jackson.annotation.JsonFormat;
import org.apache.commons.lang3.builder.ToStringBuilder;
import org.apache.commons.lang3.builder.ToStringStyle;
import java.math.BigDecimal;

/**
 * 耗材补货申请对象 xm_consumable_replenish
 * 
 * @author HanderHuo
 * @date 2026-02-13
 */
public class XmConsumableReplenish extends BaseEntity
{
    private static final long serialVersionUID = 1L;

    /** 申请单ID */
    private String applyId;

    /** 申请人ID */
    @Excel(name = "申请人ID")
    private String applicantId;

    /** 耗材类型 */
    @Excel(name = "耗材类型")
    private String consumableType;

    /** 申请数量 */
    @Excel(name = "申请数量")
    private BigDecimal applyQuantity;

    /** 申请时间 */
    @JsonFormat(pattern = "yyyy-MM-dd")
    @Excel(name = "申请时间", width = 30, dateFormat = "yyyy-MM-dd")
    private Date applyTime;

    /** 状态 */
    @Excel(name = "状态")
    private String status;

    /** 处理人ID */
    @Excel(name = "处理人ID")
    private String handlerId;

    /** 处理时间 */
    @JsonFormat(pattern = "yyyy-MM-dd")
    @Excel(name = "处理时间", width = 30, dateFormat = "yyyy-MM-dd")
    private Date handleTime;

    /** 补货原因 */
    @Excel(name = "补货原因")
    private String applyReason;

    public void setApplyId(String applyId) 
    {
        this.applyId = applyId;
    }

    public String getApplyId() 
    {
        return applyId;
    }

    public void setApplicantId(String applicantId) 
    {
        this.applicantId = applicantId;
    }

    public String getApplicantId() 
    {
        return applicantId;
    }

    public void setConsumableType(String consumableType) 
    {
        this.consumableType = consumableType;
    }

    public String getConsumableType() 
    {
        return consumableType;
    }

public void setApplyQuantity(BigDecimal applyQuantity)
    {
        this.applyQuantity = applyQuantity;
    }

    public BigDecimal getApplyQuantity()
    {
        return applyQuantity;
    }

    public void setApplyTime(Date applyTime) 
    {
        this.applyTime = applyTime;
    }

    public Date getApplyTime() 
    {
        return applyTime;
    }

    public void setStatus(String status) 
    {
        this.status = status;
    }

    public String getStatus() 
    {
        return status;
    }

    public void setHandlerId(String handlerId) 
    {
        this.handlerId = handlerId;
    }

    public String getHandlerId() 
    {
        return handlerId;
    }

    public void setHandleTime(Date handleTime) 
    {
        this.handleTime = handleTime;
    }

    public Date getHandleTime() 
    {
        return handleTime;
    }

    public String getApplyReason() 
    {
        return applyReason;
    }

    public void setApplyReason(String applyReason) 
    {
        this.applyReason = applyReason;
    }

    @Override
    public String toString() {
        return new ToStringBuilder(this,ToStringStyle.MULTI_LINE_STYLE)
            .append("applyId", getApplyId())
            .append("applicantId", getApplicantId())
            .append("consumableType", getConsumableType())
            .append("applyQuantity", getApplyQuantity())
            .append("applyTime", getApplyTime())
            .append("status", getStatus())
            .append("handlerId", getHandlerId())
            .append("handleTime", getHandleTime())
            .append("applyReason", getApplyReason())
            .toString();
    }
}