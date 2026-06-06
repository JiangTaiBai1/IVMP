package com.domain;


import java.util.Date;
import com.common.BaseEntity;
import com.common.Excel;
import com.fasterxml.jackson.annotation.JsonFormat;
import org.apache.commons.lang3.builder.ToStringBuilder;
import org.apache.commons.lang3.builder.ToStringStyle;


/**
 * 合作方信息对象 xm_partner_info
 */
public class XmPartnerInfo extends BaseEntity
{
    private static final long serialVersionUID = 1L;

    /** 合作方唯一标识 */
    private String partnerId;

    /** 合作方编号 */
    @Excel(name = "合作方编号")
    private String partnerCode;

    /** 合作方名称 */
    @Excel(name = "合作方名称")
    private String partnerName;

    /** 合作方类型（分果厂/供应商/物流商） */
    @Excel(name = "合作方类型")
    private String partnerType;

    /** 联系人 */
    @Excel(name = "联系人")
    private String contactPerson;

    /** 联系电话 */
    @Excel(name = "联系电话")
    private String contactPhone;

    /** 地址 */
    @Excel(name = "地址")
    private String address;

    /** 营业执照号 */
    @Excel(name = "营业执照号")
    private String businessLicense;

    /** 税务登记号 */
    @Excel(name = "税务登记号")
    private String taxId;

    /** 开户银行 */
    @Excel(name = "开户银行")
    private String bankName;

    /** 银行账号 */
    @Excel(name = "银行账号")
    private String bankAccount;

    /** 合作开始日期 */
    @JsonFormat(pattern = "yyyy-MM-dd")
    @Excel(name = "合作开始日期", width = 30, dateFormat = "yyyy-MM-dd")
    private Date cooperationStart;

    /** 合作结束日期 */
    @JsonFormat(pattern = "yyyy-MM-dd")
    @Excel(name = "合作结束日期", width = 30, dateFormat = "yyyy-MM-dd")
    private Date cooperationEnd;

    /** 状态（1-合作中，0-已终止） */
    @Excel(name = "状态")
    private Integer status;

    /** 创建人（XM 员工ID） */
    @Excel(name = "创建人ID")
    private String createUserId;

    /** 审核状态（0-待审核，1-已通过，2-已拒绝） */
    @Excel(name = "审核状态")
    private String auditStatus;

    /** 审核人ID */
    @Excel(name = "审核人ID")
    private String auditUserId;

    /** 审核人姓名 */
    @Excel(name = "审核人姓名")
    private String auditUserName;

    /** 审核时间 */
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    @Excel(name = "审核时间", width = 30, dateFormat = "yyyy-MM-dd HH:mm:ss")
    private Date auditTime;

    /** 审核原因 */
    @Excel(name = "审核原因")
    private String auditReason;

    public String getPartnerId()
    {
        return partnerId;
    }

    public void setPartnerId(String partnerId)
    {
        this.partnerId = partnerId;
    }

    public String getPartnerCode()
    {
        return partnerCode;
    }

    public void setPartnerCode(String partnerCode)
    {
        this.partnerCode = partnerCode;
    }

    public String getPartnerName()
    {
        return partnerName;
    }

    public void setPartnerName(String partnerName)
    {
        this.partnerName = partnerName;
    }

    public String getPartnerType()
    {
        return partnerType;
    }

    public void setPartnerType(String partnerType)
    {
        this.partnerType = partnerType;
    }

    public String getContactPerson()
    {
        return contactPerson;
    }

    public void setContactPerson(String contactPerson)
    {
        this.contactPerson = contactPerson;
    }

    public String getContactPhone()
    {
        return contactPhone;
    }

    public void setContactPhone(String contactPhone)
    {
        this.contactPhone = contactPhone;
    }

    public String getAddress()
    {
        return address;
    }

    public void setAddress(String address)
    {
        this.address = address;
    }

    public String getBusinessLicense()
    {
        return businessLicense;
    }

    public void setBusinessLicense(String businessLicense)
    {
        this.businessLicense = businessLicense;
    }

    public String getTaxId()
    {
        return taxId;
    }

    public void setTaxId(String taxId)
    {
        this.taxId = taxId;
    }

    public String getBankName()
    {
        return bankName;
    }

    public void setBankName(String bankName)
    {
        this.bankName = bankName;
    }

    public String getBankAccount()
    {
        return bankAccount;
    }

    public void setBankAccount(String bankAccount)
    {
        this.bankAccount = bankAccount;
    }

    public Date getCooperationStart()
    {
        return cooperationStart;
    }

    public void setCooperationStart(Date cooperationStart)
    {
        this.cooperationStart = cooperationStart;
    }

    public Date getCooperationEnd()
    {
        return cooperationEnd;
    }

    public void setCooperationEnd(Date cooperationEnd)
    {
        this.cooperationEnd = cooperationEnd;
    }

    public Integer getStatus()
    {
        return status;
    }

    public void setStatus(Integer status)
    {
        this.status = status;
    }

    public String getCreateUserId()
    {
        return createUserId;
    }

    public void setCreateUserId(String createUserId)
    {
        this.createUserId = createUserId;
    }

    public String getAuditStatus()
    {
        return auditStatus;
    }

    public void setAuditStatus(String auditStatus)
    {
        this.auditStatus = auditStatus;
    }

    public String getAuditUserId()
    {
        return auditUserId;
    }

    public void setAuditUserId(String auditUserId)
    {
        this.auditUserId = auditUserId;
    }

    public String getAuditUserName()
    {
        return auditUserName;
    }

    public void setAuditUserName(String auditUserName)
    {
        this.auditUserName = auditUserName;
    }

    public Date getAuditTime()
    {
        return auditTime;
    }

    public void setAuditTime(Date auditTime)
    {
        this.auditTime = auditTime;
    }

    public String getAuditReason()
    {
        return auditReason;
    }

    public void setAuditReason(String auditReason)
    {
        this.auditReason = auditReason;
    }

    @Override
    public String toString()
    {
        return new ToStringBuilder(this, ToStringStyle.MULTI_LINE_STYLE)
                .append("partnerId", getPartnerId())
                .append("partnerCode", getPartnerCode())
                .append("partnerName", getPartnerName())
                .append("partnerType", getPartnerType())
                .append("contactPerson", getContactPerson())
                .append("contactPhone", getContactPhone())
                .append("address", getAddress())
                .append("businessLicense", getBusinessLicense())
                .append("taxId", getTaxId())
                .append("bankName", getBankName())
                .append("bankAccount", getBankAccount())
                .append("cooperationStart", getCooperationStart())
                .append("cooperationEnd", getCooperationEnd())
                .append("status", getStatus())
                .append("createUserId", getCreateUserId())
                .append("createTime", getCreateTime())
                .append("updateTime", getUpdateTime())
                .toString();
    }
}