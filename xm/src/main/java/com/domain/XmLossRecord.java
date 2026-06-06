package com.domain;

import java.math.BigDecimal;
import java.util.Date;
import com.common.BaseEntity;
import com.common.Excel;
import com.fasterxml.jackson.annotation.JsonFormat;
import org.apache.commons.lang3.builder.ToStringBuilder;
import org.apache.commons.lang3.builder.ToStringStyle;


/**
 * 损耗记录对象 xm_loss_record
 * 
 * @author HanderHuo
 * @date 2026-02-13
 */
public class XmLossRecord extends BaseEntity
{
    private static final long serialVersionUID = 1L;

    /** 损耗记录ID */
    private String lossId;

    /** 关联任务ID */
    @Excel(name = "关联任务ID")
    private String taskId;

    /** 损耗类型 */
    @Excel(name = "损耗类型")
    private String lossType;

    /** 损耗数量 */
    @Excel(name = "损耗数量")
    private BigDecimal lossQuantity;

    /** 损耗原因 */
    @Excel(name = "损耗原因")
    private String lossReason;

    /** 记录人ID */
    @Excel(name = "记录人ID")
    private String recordUserId;

    /** 记录时间 */
    @JsonFormat(pattern = "yyyy-MM-dd")
    @Excel(name = "记录时间", width = 30, dateFormat = "yyyy-MM-dd")
    private Date recordTime;

    /** 审核状态（0-待审核，1-通过，2-拒绝） */
    @Excel(name = "审核状态")
    private String auditStatus;

    /** 审核人ID */
    @Excel(name = "审核人ID")
    private String auditUserId;

    /** 审核人名称 */
    @Excel(name = "审核人名称")
    private String auditUserName;

    /** 审核时间 */
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    @Excel(name = "审核时间", width = 30, dateFormat = "yyyy-MM-dd HH:mm:ss")
    private Date auditTime;

    /** 审核理由 */
    @Excel(name = "审核理由")
    private String auditReason;

    /** 创建时间 */
    private Date createTime;

    /** 更新时间 */
    private Date updateTime;

    public void setLossId(String lossId) 
    {
        this.lossId = lossId;
    }

    public String getLossId() 
    {
        return lossId;
    }

    public void setTaskId(String taskId) 
    {
        this.taskId = taskId;
    }

    public String getTaskId() 
    {
        return taskId;
    }

    public void setLossType(String lossType) 
    {
        this.lossType = lossType;
    }

    public String getLossType() 
    {
        return lossType;
    }

    public void setLossQuantity(BigDecimal lossQuantity) 
    {
        this.lossQuantity = lossQuantity;
    }

    public BigDecimal getLossQuantity() 
    {
        return lossQuantity;
    }

    public void setLossReason(String lossReason) 
    {
        this.lossReason = lossReason;
    }

    public String getLossReason() 
    {
        return lossReason;
    }

    public void setRecordUserId(String recordUserId) 
    {
        this.recordUserId = recordUserId;
    }

    public String getRecordUserId() 
    {
        return recordUserId;
    }

    public void setRecordTime(Date recordTime) 
    {
        this.recordTime = recordTime;
    }

    public Date getRecordTime() 
    {
        return recordTime;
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

    public Date getCreateTime() { return createTime; }
    public void setCreateTime(Date createTime) { this.createTime = createTime; }

    public Date getUpdateTime() { return updateTime; }
    public void setUpdateTime(Date updateTime) { this.updateTime = updateTime; }

    @Override
    public String toString() {
        return new ToStringBuilder(this,ToStringStyle.MULTI_LINE_STYLE)
            .append("lossId", getLossId())
            .append("taskId", getTaskId())
            .append("lossType", getLossType())
            .append("lossQuantity", getLossQuantity())
            .append("lossReason", getLossReason())
            .append("recordUserId", getRecordUserId())
            .append("recordTime", getRecordTime())
            .append("auditStatus", getAuditStatus())
            .append("auditUserId", getAuditUserId())
            .append("auditUserName", getAuditUserName())
            .append("auditTime", getAuditTime())
            .append("auditReason", getAuditReason())
            .append("createTime", getCreateTime())
            .append("updateTime", getUpdateTime())
            .toString();
    }
}