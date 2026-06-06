package com.domain.vo;

import java.math.BigDecimal;
import java.util.Date;

import com.fasterxml.jackson.annotation.JsonFormat;

public class XmPackingBoxDetailVo
{
    private String boxId;
    private String taskId;
    private String boxCode;
    private String packingSpec;
    private BigDecimal quantity;
    private BigDecimal netWeight;
    private BigDecimal grossWeight;
    private String currentHolderUserId;
    private String currentHolderUserName;
    private String boxStatus;

    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private Date packTime;

    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private Date createTime;

    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private Date updateTime;

    private String remark;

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

    public String getCurrentHolderUserName()
    {
        return currentHolderUserName;
    }

    public void setCurrentHolderUserName(String currentHolderUserName)
    {
        this.currentHolderUserName = currentHolderUserName;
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

    public Date getCreateTime()
    {
        return createTime;
    }

    public void setCreateTime(Date createTime)
    {
        this.createTime = createTime;
    }

    public Date getUpdateTime()
    {
        return updateTime;
    }

    public void setUpdateTime(Date updateTime)
    {
        this.updateTime = updateTime;
    }

    public String getRemark()
    {
        return remark;
    }

    public void setRemark(String remark)
    {
        this.remark = remark;
    }
}
