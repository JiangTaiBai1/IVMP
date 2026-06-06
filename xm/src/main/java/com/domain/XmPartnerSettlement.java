package com.domain;

import java.math.BigDecimal;
import java.util.Date;
import com.common.BaseEntity;
import com.common.Excel;
import com.fasterxml.jackson.annotation.JsonFormat;
import org.apache.commons.lang3.builder.ToStringBuilder;
import org.apache.commons.lang3.builder.ToStringStyle;


/**
 * 合作方对账结算对象 xm_partner_settlement
 */
public class XmPartnerSettlement extends BaseEntity
{
    private static final long serialVersionUID = 1L;

    /** 结算单ID */
    private String settlementId;

    /** 合作方ID */
    @Excel(name = "合作方ID")
    private String partnerId;

    /** 结算单号 */
    @Excel(name = "结算单号")
    private String settlementNo;

    /** 结算月份（YYYY-MM） */
    @Excel(name = "结算月份")
    private String settlementMonth;

    /** 任务总金额 */
    @Excel(name = "任务总金额")
    private BigDecimal totalTaskAmount;

    /** 扣款金额 */
    @Excel(name = "扣款金额")
    private BigDecimal deductionAmount;

    /** 结算金额 */
    @Excel(name = "结算金额")
    private BigDecimal settlementAmount;

    /** 结算状态 */
    @Excel(name = "结算状态")
    private String settlementStatus;

    /** 发票号 */
    @Excel(name = "发票号")
    private String invoiceNo;

    /** 申请人ID */
    @Excel(name = "申请人ID")
    private String applyUserId;

    /** 申请时间 */
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    @Excel(name = "申请时间", width = 30, dateFormat = "yyyy-MM-dd HH:mm:ss")
    private Date applyTime;

    /** 核对人ID */
    @Excel(name = "核对人ID")
    private String checkUserId;

    /** 核对时间 */
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    @Excel(name = "核对时间", width = 30, dateFormat = "yyyy-MM-dd HH:mm:ss")
    private Date checkTime;

    /** 付款时间 */
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    @Excel(name = "付款时间", width = 30, dateFormat = "yyyy-MM-dd HH:mm:ss")
    private Date payTime;

    public String getSettlementId()
    {
        return settlementId;
    }

    public void setSettlementId(String settlementId)
    {
        this.settlementId = settlementId;
    }

    public String getPartnerId()
    {
        return partnerId;
    }

    public void setPartnerId(String partnerId)
    {
        this.partnerId = partnerId;
    }

    public String getSettlementNo()
    {
        return settlementNo;
    }

    public void setSettlementNo(String settlementNo)
    {
        this.settlementNo = settlementNo;
    }

    public String getSettlementMonth()
    {
        return settlementMonth;
    }

    public void setSettlementMonth(String settlementMonth)
    {
        this.settlementMonth = settlementMonth;
    }

    public BigDecimal getTotalTaskAmount()
    {
        return totalTaskAmount;
    }

    public void setTotalTaskAmount(BigDecimal totalTaskAmount)
    {
        this.totalTaskAmount = totalTaskAmount;
    }

    public BigDecimal getDeductionAmount()
    {
        return deductionAmount;
    }

    public void setDeductionAmount(BigDecimal deductionAmount)
    {
        this.deductionAmount = deductionAmount;
    }

    public BigDecimal getSettlementAmount()
    {
        return settlementAmount;
    }

    public void setSettlementAmount(BigDecimal settlementAmount)
    {
        this.settlementAmount = settlementAmount;
    }

    public String getSettlementStatus()
    {
        return settlementStatus;
    }

    public void setSettlementStatus(String settlementStatus)
    {
        this.settlementStatus = settlementStatus;
    }

    public String getInvoiceNo()
    {
        return invoiceNo;
    }

    public void setInvoiceNo(String invoiceNo)
    {
        this.invoiceNo = invoiceNo;
    }

    public String getApplyUserId()
    {
        return applyUserId;
    }

    public void setApplyUserId(String applyUserId)
    {
        this.applyUserId = applyUserId;
    }

    public Date getApplyTime()
    {
        return applyTime;
    }

    public void setApplyTime(Date applyTime)
    {
        this.applyTime = applyTime;
    }

    public String getCheckUserId()
    {
        return checkUserId;
    }

    public void setCheckUserId(String checkUserId)
    {
        this.checkUserId = checkUserId;
    }

    public Date getCheckTime()
    {
        return checkTime;
    }

    public void setCheckTime(Date checkTime)
    {
        this.checkTime = checkTime;
    }

    public Date getPayTime()
    {
        return payTime;
    }

    public void setPayTime(Date payTime)
    {
        this.payTime = payTime;
    }

    @Override
    public String toString()
    {
        return new ToStringBuilder(this, ToStringStyle.MULTI_LINE_STYLE)
                .append("settlementId", getSettlementId())
                .append("partnerId", getPartnerId())
                .append("settlementNo", getSettlementNo())
                .append("settlementMonth", getSettlementMonth())
                .append("totalTaskAmount", getTotalTaskAmount())
                .append("deductionAmount", getDeductionAmount())
                .append("settlementAmount", getSettlementAmount())
                .append("settlementStatus", getSettlementStatus())
                .append("invoiceNo", getInvoiceNo())
                .append("applyUserId", getApplyUserId())
                .append("applyTime", getApplyTime())
                .append("checkUserId", getCheckUserId())
                .append("checkTime", getCheckTime())
                .append("payTime", getPayTime())
                .append("createTime", getCreateTime())
                .append("updateTime", getUpdateTime())
                .toString();
    }
}
