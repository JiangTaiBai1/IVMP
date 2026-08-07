package com.domain;

import java.util.Date;

import com.common.BaseEntity;
import com.common.Excel;
import com.fasterxml.jackson.annotation.JsonFormat;
import org.apache.commons.lang3.builder.ToStringBuilder;
import org.apache.commons.lang3.builder.ToStringStyle;
import java.math.BigDecimal;


/**
 * 耗材使用记录对象 xm_consumable_usage
 * 
 * @author HanderHuo
 * @date 2026-02-13
 */
public class XmConsumableUsage extends BaseEntity
{
    private static final long serialVersionUID = 1L;

    /**
    * 库存ID（用于按库存扣减；建议在 xm_consumable_usage 增加 inventory_id 字段落库）
     */
    private String inventoryId;

    /** 使用记录ID */
    private String usageId;

    /** 关联任务ID */
    @Excel(name = "关联任务ID")
    private String taskId;

    /** 耗材类型 */
    @Excel(name = "耗材类型")
    private String consumableType;

    /** 请求使用数量（用于记录本次申请用量） */
    @Excel(name = "请求使用数量")
    private BigDecimal requestQuantity;

    /** 使用数量 */
    @Excel(name = "使用数量")
    private BigDecimal consumableQuantity;

    /** 缺口数量（库存不足时 = requestQuantity - consumableQuantity） */
    @Excel(name = "缺口数量")
    private BigDecimal shortageQuantity;

    /** 上传人ID */
    @Excel(name = "上传人ID")
    private String uploadUserId;

    /** 上传时间 */
    @JsonFormat(pattern = "yyyy-MM-dd")
    @Excel(name = "上传时间", width = 30, dateFormat = "yyyy-MM-dd")
    private Date uploadTime;

    public void setUsageId(String usageId) 
    {
        this.usageId = usageId;
    }

    public void setInventoryId(String inventoryId)
    {
        this.inventoryId = inventoryId;
    }

    public String getInventoryId()
    {
        return inventoryId;
    }

    public String getUsageId() 
    {
        return usageId;
    }

    public void setTaskId(String taskId) 
    {
        this.taskId = taskId;
    }

    public String getTaskId() 
    {
        return taskId;
    }

    public void setConsumableType(String consumableType) 
    {
        this.consumableType = consumableType;
    }

    public String getConsumableType() 
    {
        return consumableType;
    }

    public void setRequestQuantity(BigDecimal requestQuantity)
    {
        this.requestQuantity = requestQuantity;
    }

    public BigDecimal getRequestQuantity()
    {
        return requestQuantity;
    }

    public void setConsumableQuantity(BigDecimal consumableQuantity) 
    {
        this.consumableQuantity = consumableQuantity;
    }

    public BigDecimal getConsumableQuantity() 
    {
        return consumableQuantity;
    }

    public void setShortageQuantity(BigDecimal shortageQuantity)
    {
        this.shortageQuantity = shortageQuantity;
    }

    public BigDecimal getShortageQuantity()
    {
        return shortageQuantity;
    }

    public void setUploadUserId(String uploadUserId) 
    {
        this.uploadUserId = uploadUserId;
    }

    public String getUploadUserId() 
    {
        return uploadUserId;
    }

    public void setUploadTime(Date uploadTime) 
    {
        this.uploadTime = uploadTime;
    }

    public Date getUploadTime() 
    {
        return uploadTime;
    }

    @Override
    public String toString() {
        return new ToStringBuilder(this,ToStringStyle.MULTI_LINE_STYLE)
            .append("inventoryId", getInventoryId())
            .append("usageId", getUsageId())
            .append("taskId", getTaskId())
            .append("consumableType", getConsumableType())
            .append("requestQuantity", getRequestQuantity())
            .append("consumableQuantity", getConsumableQuantity())
            .append("shortageQuantity", getShortageQuantity())
            .append("uploadUserId", getUploadUserId())
            .append("uploadTime", getUploadTime())
            .toString();
    }
}
