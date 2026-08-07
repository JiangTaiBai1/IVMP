package com.domain;

import com.common.BaseEntity;
import com.common.Excel;
import org.apache.commons.lang3.builder.ToStringBuilder;
import org.apache.commons.lang3.builder.ToStringStyle;
import java.math.BigDecimal;


/**
 * 耗材库存对象 xm_consumable_inventory
 * 
 * @author HanderHuo
 * @date 2026-02-13
 */
public class XmConsumableInventory extends BaseEntity
{
    private static final long serialVersionUID = 1L;

    /** 库存ID */
    private String inventoryId;

    /** 耗材类型 */
    @Excel(name = "耗材类型")
    private String consumableType;

    /** 耗材规格 */
    @Excel(name = "耗材规格")
    private String consumableSpec;

    /** 库存数量 */
    @Excel(name = "库存数量")
    private BigDecimal consumableQuantity;

    /** 存储位置 */
    @Excel(name = "存储位置")
    private String storageLocation;

    /** 更新人ID */
    @Excel(name = "更新人ID")
    private String updateUserId;

    public void setInventoryId(String inventoryId) 
    {
        this.inventoryId = inventoryId;
    }

    public String getInventoryId() 
    {
        return inventoryId;
    }

    public void setConsumableType(String consumableType) 
    {
        this.consumableType = consumableType;
    }

    public String getConsumableType() 
    {
        return consumableType;
    }

    public void setConsumableSpec(String consumableSpec) 
    {
        this.consumableSpec = consumableSpec;
    }

    public String getConsumableSpec() 
    {
        return consumableSpec;
    }

public void setConsumableQuantity(BigDecimal consumableQuantity)
    {
        this.consumableQuantity = consumableQuantity;
    }

    public BigDecimal getConsumableQuantity()
    {
        return consumableQuantity;
    }

    public void setStorageLocation(String storageLocation) 
    {
        this.storageLocation = storageLocation;
    }

    public String getStorageLocation() 
    {
        return storageLocation;
    }

    public void setUpdateUserId(String updateUserId) 
    {
        this.updateUserId = updateUserId;
    }

    public String getUpdateUserId() 
    {
        return updateUserId;
    }

    @Override
    public String toString() {
        return new ToStringBuilder(this,ToStringStyle.MULTI_LINE_STYLE)
            .append("inventoryId", getInventoryId())
            .append("consumableType", getConsumableType())
            .append("consumableSpec", getConsumableSpec())
            .append("consumableQuantity", getConsumableQuantity())
            .append("storageLocation", getStorageLocation())
            .append("updateUserId", getUpdateUserId())
            .append("updateTime", getUpdateTime())
            .toString();
    }
}
