package com.domain;

import java.math.BigDecimal;
import java.util.Date;

import com.common.BaseEntity;
import com.common.Excel;
import com.fasterxml.jackson.annotation.JsonFormat;
import org.apache.commons.lang3.builder.ToStringBuilder;
import org.apache.commons.lang3.builder.ToStringStyle;

/**
 * 财务收支台账对象 xm_finance_ledger_entry
 */
public class XmFinanceLedgerEntry extends BaseEntity
{
    private static final long serialVersionUID = 1L;

    /** 台账ID */
    private String entryId;

    /** 类型（INCOME=收入；EXPENSE=支出） */
    @Excel(name = "类型")
    private String entryType;

    /** 分类 */
    @Excel(name = "分类")
    private String category;

    /** 金额 */
    @Excel(name = "金额")
    private BigDecimal amount;

    /** 发生日期 */
    @JsonFormat(pattern = "yyyy-MM-dd")
    @Excel(name = "发生日期", width = 30, dateFormat = "yyyy-MM-dd")
    private Date bizDate;

    /** 关联任务ID */
    @Excel(name = "关联任务ID")
    private String relatedTaskId;

    /** 备注 */
    @Excel(name = "备注")
    private String remark;

    /** 创建人（XM 员工ID） */
    @Excel(name = "创建人ID")
    private String createUserId;

    public String getEntryId()
    {
        return entryId;
    }

    public void setEntryId(String entryId)
    {
        this.entryId = entryId;
    }

    public String getEntryType()
    {
        return entryType;
    }

    public void setEntryType(String entryType)
    {
        this.entryType = entryType;
    }

    public String getCategory()
    {
        return category;
    }

    public void setCategory(String category)
    {
        this.category = category;
    }

    public BigDecimal getAmount()
    {
        return amount;
    }

    public void setAmount(BigDecimal amount)
    {
        this.amount = amount;
    }

    public Date getBizDate()
    {
        return bizDate;
    }

    public void setBizDate(Date bizDate)
    {
        this.bizDate = bizDate;
    }

    public String getRelatedTaskId()
    {
        return relatedTaskId;
    }

    public void setRelatedTaskId(String relatedTaskId)
    {
        this.relatedTaskId = relatedTaskId;
    }

    public String getRemark()
    {
        return remark;
    }

    public void setRemark(String remark)
    {
        this.remark = remark;
    }

    public String getCreateUserId()
    {
        return createUserId;
    }

    public void setCreateUserId(String createUserId)
    {
        this.createUserId = createUserId;
    }

    @Override
    public String toString()
    {
        return new ToStringBuilder(this, ToStringStyle.MULTI_LINE_STYLE)
                .append("entryId", getEntryId())
                .append("entryType", getEntryType())
                .append("category", getCategory())
                .append("amount", getAmount())
                .append("bizDate", getBizDate())
                .append("relatedTaskId", getRelatedTaskId())
                .append("remark", getRemark())
                .append("createUserId", getCreateUserId())
                .toString();
    }
}
