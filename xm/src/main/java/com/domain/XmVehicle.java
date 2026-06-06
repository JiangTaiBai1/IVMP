package com.domain;

import java.math.BigDecimal;
import java.util.Date;
import com.common.BaseEntity;
import com.common.Excel;
import com.fasterxml.jackson.annotation.JsonFormat;
import org.apache.commons.lang3.builder.ToStringBuilder;
import org.apache.commons.lang3.builder.ToStringStyle;

/**
 * 车辆信息对象 xm_vehicle
 *
 * @author HanderHuo
 * @date 2026-05-28
 */
public class XmVehicle extends BaseEntity
{
    private static final long serialVersionUID = 1L;

    /** 车辆ID */
    private String vehicleId;

    /** 车牌号 */
    @Excel(name = "车牌号")
    private String plateNumber;

    /** 车辆类型 */
    @Excel(name = "车辆类型")
    private String vehicleType;

    /** 品牌型号 */
    @Excel(name = "品牌型号")
    private String model;

    /** 载重(kg) */
    @Excel(name = "载重(kg)")
    private BigDecimal loadCapacity;

    /** 状态（空闲/作业/维修/报废） */
    @Excel(name = "状态")
    private String status;

    /** 所有权（自有/租赁） */
    @Excel(name = "所有权")
    private String ownerType;

    /** 常用司机ID */
    @Excel(name = "常用司机ID")
    private String driverId;

    /** 购买日期 */
    @JsonFormat(pattern = "yyyy-MM-dd")
    @Excel(name = "购买日期", width = 30, dateFormat = "yyyy-MM-dd")
    private Date purchaseDate;

    /** 上次保养日期 */
    @JsonFormat(pattern = "yyyy-MM-dd")
    @Excel(name = "上次保养日期", width = 30, dateFormat = "yyyy-MM-dd")
    private Date maintenanceDate;

    /** 下次保养日期 */
    @JsonFormat(pattern = "yyyy-MM-dd")
    @Excel(name = "下次保养日期", width = 30, dateFormat = "yyyy-MM-dd")
    private Date nextMaintenanceDate;

    /** 备注 */
    @Excel(name = "备注")
    private String remark;

    /** 搜索关键字（非数据库字段） */
    private String keyword;

    public String getKeyword() { return keyword; }
    public void setKeyword(String keyword) { this.keyword = keyword; }

    public void setVehicleId(String vehicleId)
    {
        this.vehicleId = vehicleId;
    }

    public String getVehicleId()
    {
        return vehicleId;
    }

    public void setPlateNumber(String plateNumber)
    {
        this.plateNumber = plateNumber;
    }

    public String getPlateNumber()
    {
        return plateNumber;
    }

    public void setVehicleType(String vehicleType)
    {
        this.vehicleType = vehicleType;
    }

    public String getVehicleType()
    {
        return vehicleType;
    }

    public void setModel(String model)
    {
        this.model = model;
    }

    public String getModel()
    {
        return model;
    }

    public void setLoadCapacity(BigDecimal loadCapacity)
    {
        this.loadCapacity = loadCapacity;
    }

    public BigDecimal getLoadCapacity()
    {
        return loadCapacity;
    }

    public void setStatus(String status)
    {
        this.status = status;
    }

    public String getStatus()
    {
        return status;
    }

    public void setOwnerType(String ownerType)
    {
        this.ownerType = ownerType;
    }

    public String getOwnerType()
    {
        return ownerType;
    }

    public void setDriverId(String driverId)
    {
        this.driverId = driverId;
    }

    public String getDriverId()
    {
        return driverId;
    }

    public void setPurchaseDate(Date purchaseDate)
    {
        this.purchaseDate = purchaseDate;
    }

    public Date getPurchaseDate()
    {
        return purchaseDate;
    }

    public void setMaintenanceDate(Date maintenanceDate)
    {
        this.maintenanceDate = maintenanceDate;
    }

    public Date getMaintenanceDate()
    {
        return maintenanceDate;
    }

    public void setNextMaintenanceDate(Date nextMaintenanceDate)
    {
        this.nextMaintenanceDate = nextMaintenanceDate;
    }

    public Date getNextMaintenanceDate()
    {
        return nextMaintenanceDate;
    }

    public void setRemark(String remark)
    {
        this.remark = remark;
    }

    public String getRemark()
    {
        return remark;
    }

    @Override
    public String toString() {
        return new ToStringBuilder(this, ToStringStyle.MULTI_LINE_STYLE)
            .append("vehicleId", getVehicleId())
            .append("plateNumber", getPlateNumber())
            .append("vehicleType", getVehicleType())
            .append("model", getModel())
            .append("loadCapacity", getLoadCapacity())
            .append("status", getStatus())
            .append("ownerType", getOwnerType())
            .append("driverId", getDriverId())
            .append("purchaseDate", getPurchaseDate())
            .append("maintenanceDate", getMaintenanceDate())
            .append("nextMaintenanceDate", getNextMaintenanceDate())
            .append("remark", getRemark())
            .append("createTime", getCreateTime())
            .append("updateTime", getUpdateTime())
            .toString();
    }
}
