package com.domain;

import java.math.BigDecimal;
import java.util.Date;
import com.common.BaseEntity;
import com.common.Excel;
import com.fasterxml.jackson.annotation.JsonFormat;
import org.apache.commons.lang3.builder.ToStringBuilder;
import org.apache.commons.lang3.builder.ToStringStyle;

/**
 * 打包任务对象 xm_task_packing
 * 
 * @author HanderHuo
 * @date 2026-02-13
 */
public class XmTaskPacking extends BaseEntity
{
    private static final long serialVersionUID = 1L;

    /** 详情ID */
    private String detailId;

    /** 关联任务ID */
    @Excel(name = "关联任务ID")
    private String taskId;

    /** 打包规格 */
    @Excel(name = "打包规格")
    private String packingSpec;

    /** 打包数量 */
    @Excel(name = "打包数量")
    private Long packingQuantity;

    /** 耗材类型 */
    @Excel(name = "耗材类型")
    private String consumableType;

    /** 完成时间 */
    @JsonFormat(pattern = "yyyy-MM-dd")
    @Excel(name = "完成时间", width = 30, dateFormat = "yyyy-MM-dd")
    private Date completeTime;

    /** 记录人ID */
    @Excel(name = "记录人ID")
    private String recordUserId;

    public void setDetailId(String detailId) 
    {
        this.detailId = detailId;
    }

    public String getDetailId() 
    {
        return detailId;
    }

    public void setTaskId(String taskId) 
    {
        this.taskId = taskId;
    }

    public String getTaskId() 
    {
        return taskId;
    }

    public void setPackingSpec(String packingSpec) 
    {
        this.packingSpec = packingSpec;
    }

    public String getPackingSpec() 
    {
        return packingSpec;
    }

    public void setPackingQuantity(Long packingQuantity) 
    {
        this.packingQuantity = packingQuantity;
    }

    public Long getPackingQuantity() 
    {
        return packingQuantity;
    }

    public void setConsumableType(String consumableType) 
    {
        this.consumableType = consumableType;
    }

    public String getConsumableType() 
    {
        return consumableType;
    }

    public void setCompleteTime(Date completeTime) 
    {
        this.completeTime = completeTime;
    }

    public Date getCompleteTime() 
    {
        return completeTime;
    }

    public void setRecordUserId(String recordUserId) 
    {
        this.recordUserId = recordUserId;
    }

    public String getRecordUserId() 
    {
        return recordUserId;
    }

    private String packingStatus;
    private String orderId;
    private String customerName;
    private String productInfo;
    private Date deadlineTime;
    private String boxNo;
    private String packageNo;
    private String logisticsNo;
    private Long boxCount;
    private BigDecimal tapeCount;
    private Long foamNetCount;
    private Long labelCount;
    private String inventoryBatchId;
    private BigDecimal actualWeight;
    private Date acceptTime;
    private Date startPackingTime;
    private Date handoverTime;

    public String getPackingStatus() { return packingStatus; }
    public void setPackingStatus(String packingStatus) { this.packingStatus = packingStatus; }
    public String getOrderId() { return orderId; }
    public void setOrderId(String orderId) { this.orderId = orderId; }
    public String getCustomerName() { return customerName; }
    public void setCustomerName(String customerName) { this.customerName = customerName; }
    public String getProductInfo() { return productInfo; }
    public void setProductInfo(String productInfo) { this.productInfo = productInfo; }
    public Date getDeadlineTime() { return deadlineTime; }
    public void setDeadlineTime(Date deadlineTime) { this.deadlineTime = deadlineTime; }
    public String getBoxNo() { return boxNo; }
    public void setBoxNo(String boxNo) { this.boxNo = boxNo; }
    public String getPackageNo() { return packageNo; }
    public void setPackageNo(String packageNo) { this.packageNo = packageNo; }
    public String getLogisticsNo() { return logisticsNo; }
    public void setLogisticsNo(String logisticsNo) { this.logisticsNo = logisticsNo; }
    public Long getBoxCount() { return boxCount; }
    public void setBoxCount(Long boxCount) { this.boxCount = boxCount; }
    public BigDecimal getTapeCount() { return tapeCount; }
    public void setTapeCount(BigDecimal tapeCount) { this.tapeCount = tapeCount; }
    public Long getFoamNetCount() { return foamNetCount; }
    public void setFoamNetCount(Long foamNetCount) { this.foamNetCount = foamNetCount; }
    public Long getLabelCount() { return labelCount; }
    public void setLabelCount(Long labelCount) { this.labelCount = labelCount; }
    public String getInventoryBatchId() { return inventoryBatchId; }
    public void setInventoryBatchId(String inventoryBatchId) { this.inventoryBatchId = inventoryBatchId; }
    public BigDecimal getActualWeight() { return actualWeight; }
    public void setActualWeight(BigDecimal actualWeight) { this.actualWeight = actualWeight; }
    public Date getAcceptTime() { return acceptTime; }
    public void setAcceptTime(Date acceptTime) { this.acceptTime = acceptTime; }
    public Date getStartPackingTime() { return startPackingTime; }
    public void setStartPackingTime(Date startPackingTime) { this.startPackingTime = startPackingTime; }
    public Date getHandoverTime() { return handoverTime; }
    public void setHandoverTime(Date handoverTime) { this.handoverTime = handoverTime; }

    @Override
    public String toString() {
        return new ToStringBuilder(this,ToStringStyle.MULTI_LINE_STYLE)
            .append("detailId", getDetailId())
            .append("taskId", getTaskId())
            .append("packingSpec", getPackingSpec())
            .append("packingQuantity", getPackingQuantity())
            .append("consumableType", getConsumableType())
            .append("completeTime", getCompleteTime())
            .append("recordUserId", getRecordUserId())
            .toString();
    }
}