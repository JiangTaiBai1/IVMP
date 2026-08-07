package com.domain;

import com.common.BaseEntity;
import com.common.Excel;
import org.apache.commons.lang3.builder.ToStringBuilder;
import org.apache.commons.lang3.builder.ToStringStyle;
import java.math.BigDecimal;


/**
 * 水果库存对象 xm_fruit_inventory
 * 
 * @author HanderHuo
 * @date 2026-02-13
 */
public class XmFruitInventory extends BaseEntity
{
    private static final long serialVersionUID = 1L;

    /** 库存ID */
    private String inventoryId;

    /** 产品ID */
    private String productId;

    /** 产品名称 */
    private String productName;

    /** 水果类型 */
    private String fruitType;

    /** 水果等级 */
    @Excel(name = "水果等级")
    private String fruitGrade;

    /** 库存数量 */
    @Excel(name = "库存数量")
    private BigDecimal fruitQuantity;

    /** 单位 */
    private String unit;

    /** 批次号 */
    private String batchNo;

    /** 存储位置 */
    @Excel(name = "存储位置")
    private String storageLocation;

    /** 关联任务ID */
    private String taskId;

    /** 更新人ID */
    @Excel(name = "更新人ID")
    private String updateUserId;

    /** 来源分果任务ID */
    private String sourceTaskId;

    /** 安全库存 */
    @Excel(name = "安全库存")
    private BigDecimal safeStock;

    public void setInventoryId(String inventoryId) 
    {
        this.inventoryId = inventoryId;
    }

    public String getInventoryId() 
    {
        return inventoryId;
    }

    public String getProductId() { return productId; }
    public void setProductId(String productId) { this.productId = productId; }

    public String getProductName() { return productName; }
    public void setProductName(String productName) { this.productName = productName; }

    public String getFruitType() { return fruitType; }
    public void setFruitType(String fruitType) { this.fruitType = fruitType; }

    public void setFruitGrade(String fruitGrade) 
    {
        this.fruitGrade = fruitGrade;
    }

    public String getFruitGrade() 
    {
        return fruitGrade;
    }

public void setFruitQuantity(BigDecimal fruitQuantity)
    {
        this.fruitQuantity = fruitQuantity;
    }

    public BigDecimal getFruitQuantity()
    {
        return fruitQuantity;
    }

    public String getUnit() { return unit; }
    public void setUnit(String unit) { this.unit = unit; }

    public String getBatchNo() { return batchNo; }
    public void setBatchNo(String batchNo) { this.batchNo = batchNo; }

    public void setStorageLocation(String storageLocation) 
    {
        this.storageLocation = storageLocation;
    }

    public String getStorageLocation() 
    {
        return storageLocation;
    }

    public String getTaskId() { return taskId; }
    public void setTaskId(String taskId) { this.taskId = taskId; }

    public void setUpdateUserId(String updateUserId) 
    {
        this.updateUserId = updateUserId;
    }

    public String getUpdateUserId() 
    {
        return updateUserId;
    }

public BigDecimal getSafeStock()
    {
        return safeStock;
    }

    public void setSafeStock(BigDecimal safeStock)
    {
        this.safeStock = safeStock;
    }

    public String getSourceTaskId()
    {
        return sourceTaskId;
    }

    public void setSourceTaskId(String sourceTaskId)
    {
        this.sourceTaskId = sourceTaskId;
    }

    @Override
    public String toString() {
        return new ToStringBuilder(this,ToStringStyle.MULTI_LINE_STYLE)
            .append("inventoryId", getInventoryId())
            .append("productId", getProductId())
            .append("productName", getProductName())
            .append("fruitType", getFruitType())
            .append("fruitGrade", getFruitGrade())
            .append("fruitQuantity", getFruitQuantity())
            .append("unit", getUnit())
            .append("batchNo", getBatchNo())
            .append("storageLocation", getStorageLocation())
            .append("taskId", getTaskId())
            .append("safeStock", getSafeStock())
            .append("updateUserId", getUpdateUserId())
            .append("sourceTaskId", getSourceTaskId())
            .append("updateTime", getUpdateTime())
            .toString();
    }
}