package com.domain;

import java.util.Date;
import com.common.BaseEntity;
import com.common.Excel;
import com.fasterxml.jackson.annotation.JsonFormat;
import org.apache.commons.lang3.builder.ToStringBuilder;
import org.apache.commons.lang3.builder.ToStringStyle;

/**
 * 任务分配对象 xm_task_allocation
 */
public class XmTaskAllocation extends BaseEntity
{
    private static final long serialVersionUID = 1L;

    /** 分配ID */
    private String allocationId;

    /** 任务规划ID */
    @Excel(name = "任务规划ID")
    private String planId;
    
    /** 分配区域 */
    @Excel(name = "分配区域")
    private String allocationArea;

    /** 采摘工数量 */
    @Excel(name = "采摘工数量")
    private Integer harvesterCount;

    /** 搬运工数量 */
    @Excel(name = "搬运工数量")
    private Integer porterCount;

    /** 无人机操作员数量 */
    @Excel(name = "无人机操作员数量")
    private Integer droneOperatorCount;

    /** 司机数量 */
    @Excel(name = "司机数量")
    private Integer driverCount;

    /** 无人机数量 */
    @Excel(name = "无人机数量")
    private Integer droneCount;

    /** 车辆数量 */
    @Excel(name = "车辆数量")
    private Integer vehicleCount;

    /** 预计完成时间 */
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    @Excel(name = "预计完成时间", width = 30, dateFormat = "yyyy-MM-dd HH:mm:ss")
    private Date estimatedCompleteTime;

    /** 分配状态（0-待分配，1-已分配，2-进行中，3-已完成） */
    @Excel(name = "分配状态")
    private String allocationStatus;

    /** 备注 */
    @Excel(name = "备注")
    private String remark;
    
    /** 地块编号 */
    private String plotCode;
    
    /** 采摘量 */
    private Long harvestQuantity;
    
    /** 开始时间 */
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private Date startTime;
    
    /** 结束时间 */
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private Date endTime;
    
    /** 采摘工名单 */
    private String harvesterList;
    
    /** 搬运工名单 */
    private String porterList;
    
    /** 无人机操作员名单 */
    private String droneOperatorList;
    
    /** 司机名单 */
    private String driverList;
    
    /** 无人机编号 */
    private String droneCodes;
    
    /** 车辆编号 */
    private String vehicleCodes;
    
    /** 实际进度（斤） */
    private Double actualProgress;
    
    /** 完成率（%） */
    private Double completionRate;
    
    /** 坏果率（%） */
    private Double badFruitRate;
    
    /** 设备状态 */
    private String equipmentStatus;
    
    public String getAllocationId()
    {
        return allocationId;
    }

    public void setAllocationId(String allocationId)
    {
        this.allocationId = allocationId;
    }

    public String getPlanId()
    {
        return planId;
    }

    public void setPlanId(String planId)
    {
        this.planId = planId;
    }
    
    public String getAllocationArea()
    {
        return allocationArea;
    }

    public void setAllocationArea(String allocationArea)
    {
        this.allocationArea = allocationArea;
    }

    public Integer getHarvesterCount()
    {
        return harvesterCount;
    }

    public void setHarvesterCount(Integer harvesterCount)
    {
        this.harvesterCount = harvesterCount;
    }

    public Integer getPorterCount()
    {
        return porterCount;
    }

    public void setPorterCount(Integer porterCount)
    {
        this.porterCount = porterCount;
    }

    public Integer getDroneOperatorCount()
    {
        return droneOperatorCount;
    }

    public void setDroneOperatorCount(Integer droneOperatorCount)
    {
        this.droneOperatorCount = droneOperatorCount;
    }

    public Integer getDriverCount()
    {
        return driverCount;
    }

    public void setDriverCount(Integer driverCount)
    {
        this.driverCount = driverCount;
    }

    public Integer getDroneCount()
    {
        return droneCount;
    }

    public void setDroneCount(Integer droneCount)
    {
        this.droneCount = droneCount;
    }

    public Integer getVehicleCount()
    {
        return vehicleCount;
    }

    public void setVehicleCount(Integer vehicleCount)
    {
        this.vehicleCount = vehicleCount;
    }

    public Date getEstimatedCompleteTime()
    {
        return estimatedCompleteTime;
    }

    public void setEstimatedCompleteTime(Date estimatedCompleteTime)
    {
        this.estimatedCompleteTime = estimatedCompleteTime;
    }

    public String getAllocationStatus()
    {
        return allocationStatus;
    }

    public void setAllocationStatus(String allocationStatus)
    {
        this.allocationStatus = allocationStatus;
    }

    public String getRemark()
    {
        return remark;
    }

    public void setRemark(String remark)
    {
        this.remark = remark;
    }
    
    public String getPlotCode() { return plotCode; }
    public void setPlotCode(String plotCode) { this.plotCode = plotCode; }
    
    public Long getHarvestQuantity() { return harvestQuantity; }
    public void setHarvestQuantity(Long harvestQuantity) { this.harvestQuantity = harvestQuantity; }
    
    public Date getStartTime() { return startTime; }
    public void setStartTime(Date startTime) { this.startTime = startTime; }
    
    public Date getEndTime() { return endTime; }
    public void setEndTime(Date endTime) { this.endTime = endTime; }
    
    public String getHarvesterList() { return harvesterList; }
    public void setHarvesterList(String harvesterList) { this.harvesterList = harvesterList; }
    
    public String getPorterList() { return porterList; }
    public void setPorterList(String porterList) { this.porterList = porterList; }
    
    public String getDroneOperatorList() { return droneOperatorList; }
    public void setDroneOperatorList(String droneOperatorList) { this.droneOperatorList = droneOperatorList; }
    
    public String getDriverList() { return driverList; }
    public void setDriverList(String driverList) { this.driverList = driverList; }
    
    public String getDroneCodes() { return droneCodes; }
    public void setDroneCodes(String droneCodes) { this.droneCodes = droneCodes; }
    
    public String getVehicleCodes() { return vehicleCodes; }
    public void setVehicleCodes(String vehicleCodes) { this.vehicleCodes = vehicleCodes; }
    
    public Double getActualProgress() { return actualProgress; }
    public void setActualProgress(Double actualProgress) { this.actualProgress = actualProgress; }
    
    public Double getCompletionRate() { return completionRate; }
    public void setCompletionRate(Double completionRate) { this.completionRate = completionRate; }
    
    public Double getBadFruitRate() { return badFruitRate; }
    public void setBadFruitRate(Double badFruitRate) { this.badFruitRate = badFruitRate; }
    
    public String getEquipmentStatus() { return equipmentStatus; }
    public void setEquipmentStatus(String equipmentStatus) { this.equipmentStatus = equipmentStatus; }
    
    @Override
    public String toString()
    {
        return new ToStringBuilder(this, ToStringStyle.MULTI_LINE_STYLE)
            .append("allocationId", getAllocationId())
            .append("planId", getPlanId())
            .append("allocationArea", getAllocationArea())
            .append("plotCode", getPlotCode())
            .append("harvestQuantity", getHarvestQuantity())
            .append("harvesterCount", getHarvesterCount())
            .append("porterCount", getPorterCount())
            .append("droneOperatorCount", getDroneOperatorCount())
            .append("driverCount", getDriverCount())
            .append("droneCount", getDroneCount())
            .append("vehicleCount", getVehicleCount())
            .append("startTime", getStartTime())
            .append("endTime", getEndTime())
            .append("estimatedCompleteTime", getEstimatedCompleteTime())
            .append("harvesterList", getHarvesterList())
            .append("porterList", getPorterList())
            .append("droneOperatorList", getDroneOperatorList())
            .append("driverList", getDriverList())
            .append("droneCodes", getDroneCodes())
            .append("vehicleCodes", getVehicleCodes())
            .append("actualProgress", getActualProgress())
            .append("completionRate", getCompletionRate())
            .append("badFruitRate", getBadFruitRate())
            .append("equipmentStatus", getEquipmentStatus())
            .append("allocationStatus", getAllocationStatus())
            .append("remark", getRemark())
            .append("createTime", getCreateTime())
            .append("updateTime", getUpdateTime())
            .toString();
    }
}