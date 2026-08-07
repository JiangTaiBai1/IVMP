package com.domain.vo;

/**
 * 耗材使用上报（按库存扣减）返回结果
 */
public class XmConsumableUsageReportResultVo
{
    /** 库存ID */
    private String inventoryId;

    /** 使用记录ID */
    private String usageId;

    /** 本次请求使用数量 */
    private java.math.BigDecimal requestQuantity;

    /** 本次实际扣减数量 */
    private java.math.BigDecimal deductedQuantity;

    /** 本次缺口数量 */
    private java.math.BigDecimal shortageQuantity;

    /** 扣减前库存 */
    private java.math.BigDecimal beforeQuantity;

    /** 扣减后库存 */
    private java.math.BigDecimal afterQuantity;

    /** 是否生成补货申请 */
    private Boolean replenishCreated;

    /** 补货申请ID（若生成） */
    private String replenishApplyId;

    public String getInventoryId()
    {
        return inventoryId;
    }

    public void setInventoryId(String inventoryId)
    {
        this.inventoryId = inventoryId;
    }

    public String getUsageId()
    {
        return usageId;
    }

    public void setUsageId(String usageId)
    {
        this.usageId = usageId;
    }

    public Long getRequestQuantity()
    {
        return requestQuantity;
    }

    public void setRequestQuantity(Long requestQuantity)
    {
        this.requestQuantity = requestQuantity;
    }

    public Long getDeductedQuantity()
    {
        return deductedQuantity;
    }

    public void setDeductedQuantity(Long deductedQuantity)
    {
        this.deductedQuantity = deductedQuantity;
    }

    public Long getShortageQuantity()
    {
        return shortageQuantity;
    }

    public void setShortageQuantity(Long shortageQuantity)
    {
        this.shortageQuantity = shortageQuantity;
    }

    public Long getBeforeQuantity()
    {
        return beforeQuantity;
    }

    public void setBeforeQuantity(Long beforeQuantity)
    {
        this.beforeQuantity = beforeQuantity;
    }

    public Long getAfterQuantity()
    {
        return afterQuantity;
    }

    public void setAfterQuantity(Long afterQuantity)
    {
        this.afterQuantity = afterQuantity;
    }

    public Boolean getReplenishCreated()
    {
        return replenishCreated;
    }

    public void setReplenishCreated(Boolean replenishCreated)
    {
        this.replenishCreated = replenishCreated;
    }

    public String getReplenishApplyId()
    {
        return replenishApplyId;
    }

    public void setReplenishApplyId(String replenishApplyId)
    {
        this.replenishApplyId = replenishApplyId;
    }
}
