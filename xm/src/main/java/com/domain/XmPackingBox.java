package com.domain;

import java.math.BigDecimal;
import java.util.Date;
import com.common.BaseEntity;
import com.common.Excel;
import com.fasterxml.jackson.annotation.JsonFormat;

/**
 * 打包箱单（箱码清单）对象 xm_packing_box
 */
public class XmPackingBox extends BaseEntity
{
    private static final long serialVersionUID = 1L;

    /** 箱ID */
    private String boxId;

    /** 关联任务ID（通常为打包任务） */
    @Excel(name = "关联任务ID")
    private String taskId;

    /** 箱码/箱号 */
    @Excel(name = "箱码")
    private String boxCode;

    /** 打包规格 */
    @Excel(name = "打包规格")
    private String packingSpec;

    /** 装箱数量 */
    @Excel(name = "装箱数量")
    private BigDecimal quantity;

    /** 净重 */
    @Excel(name = "净重")
    private BigDecimal netWeight;

    /** 毛重 */
    @Excel(name = "毛重")
    private BigDecimal grossWeight;

    /** 当前持有人（XM 员工ID） */
    private String currentHolderUserId;

    /** 箱状态 */
    private String boxStatus;

    /** 打包时间 */
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private Date packTime;

    public String getBoxId()
    {
        return boxId;
    }

    public void setBoxId(String boxId)
    {
        this.boxId = boxId;
    }

    public String getTaskId()
    {
        return taskId;
    }

    public void setTaskId(String taskId)
    {
        this.taskId = taskId;
    }

    public String getBoxCode()
    {
        return boxCode;
    }

    public void setBoxCode(String boxCode)
    {
        this.boxCode = boxCode;
    }

    public String getPackingSpec()
    {
        return packingSpec;
    }

    public void setPackingSpec(String packingSpec)
    {
        this.packingSpec = packingSpec;
    }

    public BigDecimal getQuantity()
    {
        return quantity;
    }

    public void setQuantity(BigDecimal quantity)
    {
        this.quantity = quantity;
    }

    public BigDecimal getNetWeight()
    {
        return netWeight;
    }

    public void setNetWeight(BigDecimal netWeight)
    {
        this.netWeight = netWeight;
    }

    public BigDecimal getGrossWeight()
    {
        return grossWeight;
    }

    public void setGrossWeight(BigDecimal grossWeight)
    {
        this.grossWeight = grossWeight;
    }

    public String getCurrentHolderUserId()
    {
        return currentHolderUserId;
    }

    public void setCurrentHolderUserId(String currentHolderUserId)
    {
        this.currentHolderUserId = currentHolderUserId;
    }

    public String getBoxStatus()
    {
        return boxStatus;
    }

    public void setBoxStatus(String boxStatus)
    {
        this.boxStatus = boxStatus;
    }

    public Date getPackTime()
    {
        return packTime;
    }

    public void setPackTime(Date packTime)
    {
        this.packTime = packTime;
    }
}
