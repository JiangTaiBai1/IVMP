package com.domain;

import com.common.BaseEntity;
import com.common.Excel;
import com.fasterxml.jackson.annotation.JsonFormat;
import org.apache.commons.lang3.builder.ToStringBuilder;
import org.apache.commons.lang3.builder.ToStringStyle;
import java.util.Date;


/**
 * 无人机设备对象 xm_drone_device
 * 
 * @author HanderHuo
 * @date 2026-02-13
 */
public class XmDroneDevice extends BaseEntity
{
    private static final long serialVersionUID = 1L;

    /** 设备ID */
    private String droneId;

    /** 设备型号 */
    @Excel(name = "设备型号")
    private String droneModel;

    /** 设备状态（空闲/作业/维修/报废） */
    @Excel(name = "设备状态", readConverterExp = "空=闲/作业/维修/报废")
    private String status;

    /** 维护记录 */
    @Excel(name = "维护记录")
    private String maintenanceLog;

    /** 责任人ID（关联系统用户表） */
    @Excel(name = "责任人ID", readConverterExp = "关=联系统用户表")
    private String operatorId;

    /** 安全库存 */
    @Excel(name = "安全库存")
    private Integer safeStock;

    /** 当前库存 */
    @Excel(name = "当前库存")
    private Integer currentStock;

    /** 存储位置 */
    @Excel(name = "存储位置")
    private String location;

    /** 最后出库时间 */
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    @Excel(name = "最后出库时间", width = 30, dateFormat = "yyyy-MM-dd HH:mm:ss")
    private Date lastOutTime;

    /** 最后入库时间 */
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    @Excel(name = "最后入库时间", width = 30, dateFormat = "yyyy-MM-dd HH:mm:ss")
    private Date lastInTime;
    
    /** 电量（0-100%） */
    private Integer batteryLevel;
    
    /** 载重能力（kg） */
    private Integer loadCapacity;
    
    /** 预计飞行时长（分钟） */
    private Integer estimatedDuration;
    
    /** 当前位置 */
    private String currentLocation;
    
    /** 维保状态：0-正常，1-需维保，2-维保中 */
    private String maintenanceStatus;
    
    /** 下次维保日期 */
    private Date nextMaintenanceDate;
    
    public void setDroneId(String droneId) 
    {
        this.droneId = droneId;
    }

    public String getDroneId() 
    {
        return droneId;
    }

    public void setDroneModel(String droneModel) 
    {
        this.droneModel = droneModel;
    }

    public String getDroneModel() 
    {
        return droneModel;
    }

    public void setStatus(String status) 
    {
        this.status = status;
    }

    public String getStatus() 
    {
        return status;
    }

    public void setMaintenanceLog(String maintenanceLog) 
    {
        this.maintenanceLog = maintenanceLog;
    }

    public String getMaintenanceLog() 
    {
        return maintenanceLog;
    }

    public void setOperatorId(String operatorId) 
    {
        this.operatorId = operatorId;
    }

    public String getOperatorId() 
    {
        return operatorId;
    }

    public Integer getSafeStock() 
    {
        return safeStock;
    }

    public void setSafeStock(Integer safeStock) 
    {
        this.safeStock = safeStock;
    }

    public Integer getCurrentStock() 
    {
        return currentStock;
    }

    public void setCurrentStock(Integer currentStock) 
    {
        this.currentStock = currentStock;
    }

    public String getLocation() 
    {
        return location;
    }

    public void setLocation(String location) 
    {
        this.location = location;
    }

    public Date getLastOutTime() 
    {
        return lastOutTime;
    }

    public void setLastOutTime(Date lastOutTime) 
    {
        this.lastOutTime = lastOutTime;
    }

    public Date getLastInTime() 
    {
        return lastInTime;
    }

    public void setLastInTime(Date lastInTime) 
    {
        this.lastInTime = lastInTime;
    }
    
    public Integer getBatteryLevel() { return batteryLevel; }
    public void setBatteryLevel(Integer batteryLevel) { this.batteryLevel = batteryLevel; }
    public Integer getLoadCapacity() { return loadCapacity; }
    public void setLoadCapacity(Integer loadCapacity) { this.loadCapacity = loadCapacity; }
    public Integer getEstimatedDuration() { return estimatedDuration; }
    public void setEstimatedDuration(Integer estimatedDuration) { this.estimatedDuration = estimatedDuration; }
    public String getCurrentLocation() { return currentLocation; }
    public void setCurrentLocation(String currentLocation) { this.currentLocation = currentLocation; }
    public String getMaintenanceStatus() { return maintenanceStatus; }
    public void setMaintenanceStatus(String maintenanceStatus) { this.maintenanceStatus = maintenanceStatus; }
    public Date getNextMaintenanceDate() { return nextMaintenanceDate; }
    public void setNextMaintenanceDate(Date nextMaintenanceDate) { this.nextMaintenanceDate = nextMaintenanceDate; }
    
    @Override
    public String toString() {
        return new ToStringBuilder(this,ToStringStyle.MULTI_LINE_STYLE)
            .append("droneId", getDroneId())
            .append("droneModel", getDroneModel())
            .append("status", getStatus())
            .append("batteryLevel", getBatteryLevel())
            .append("loadCapacity", getLoadCapacity())
            .append("estimatedDuration", getEstimatedDuration())
            .append("currentLocation", getCurrentLocation())
            .append("maintenanceStatus", getMaintenanceStatus())
            .append("nextMaintenanceDate", getNextMaintenanceDate())
            .append("maintenanceLog", getMaintenanceLog())
            .append("operatorId", getOperatorId())
            .append("safeStock", getSafeStock())
            .append("currentStock", getCurrentStock())
            .append("location", getLocation())
            .append("lastOutTime", getLastOutTime())
            .append("lastInTime", getLastInTime())
            .append("updateTime", getUpdateTime())
            .toString();
    }
}