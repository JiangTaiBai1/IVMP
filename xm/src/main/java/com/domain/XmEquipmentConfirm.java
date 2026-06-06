package com.domain;

import java.util.Date;
import com.common.BaseEntity;
import com.common.Excel;
import com.fasterxml.jackson.annotation.JsonFormat;
import org.apache.commons.lang3.builder.ToStringBuilder;
import org.apache.commons.lang3.builder.ToStringStyle;

/**
 * 设备状态确认对象 xm_equipment_confirm
 */
public class XmEquipmentConfirm extends BaseEntity
{
    private static final long serialVersionUID = 1L;

    /** 确认ID */
    private String confirmId;

    /** 确认日期 */
    @JsonFormat(pattern = "yyyy-MM-dd")
    @Excel(name = "确认日期", width = 30, dateFormat = "yyyy-MM-dd")
    private Date reportDate;

    /** 设备类型（无人机/车辆） */
    @Excel(name = "设备类型")
    private String equipmentType;

    /** 设备ID */
    @Excel(name = "设备ID")
    private String equipmentId;

    /** 设备名称 */
    @Excel(name = "设备名称")
    private String equipmentName;

    /** 设备状态（可用/维修中/故障） */
    @Excel(name = "设备状态")
    private String equipmentStatus;

    /** 确认人ID */
    @Excel(name = "确认人ID")
    private String confirmPersonId;

    /** 确认人姓名 */
    @Excel(name = "确认人姓名")
    private String confirmPersonName;

    /** 确认时间 */
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    @Excel(name = "确认时间", width = 30, dateFormat = "yyyy-MM-dd HH:mm:ss")
    private Date confirmTime;

    /** 备注 */
    @Excel(name = "备注")
    private String remark;

    public String getConfirmId()
    {
        return confirmId;
    }

    public void setConfirmId(String confirmId)
    {
        this.confirmId = confirmId;
    }

    public Date getReportDate()
    {
        return reportDate;
    }

    public void setReportDate(Date reportDate)
    {
        this.reportDate = reportDate;
    }

    public String getEquipmentType()
    {
        return equipmentType;
    }

    public void setEquipmentType(String equipmentType)
    {
        this.equipmentType = equipmentType;
    }

    public String getEquipmentId()
    {
        return equipmentId;
    }

    public void setEquipmentId(String equipmentId)
    {
        this.equipmentId = equipmentId;
    }

    public String getEquipmentName()
    {
        return equipmentName;
    }

    public void setEquipmentName(String equipmentName)
    {
        this.equipmentName = equipmentName;
    }

    public String getEquipmentStatus()
    {
        return equipmentStatus;
    }

    public void setEquipmentStatus(String equipmentStatus)
    {
        this.equipmentStatus = equipmentStatus;
    }

    public String getConfirmPersonId()
    {
        return confirmPersonId;
    }

    public void setConfirmPersonId(String confirmPersonId)
    {
        this.confirmPersonId = confirmPersonId;
    }

    public String getConfirmPersonName()
    {
        return confirmPersonName;
    }

    public void setConfirmPersonName(String confirmPersonName)
    {
        this.confirmPersonName = confirmPersonName;
    }

    public Date getConfirmTime()
    {
        return confirmTime;
    }

    public void setConfirmTime(Date confirmTime)
    {
        this.confirmTime = confirmTime;
    }

    public String getRemark()
    {
        return remark;
    }

    public void setRemark(String remark)
    {
        this.remark = remark;
    }

    @Override
    public String toString()
    {
        return new ToStringBuilder(this, ToStringStyle.MULTI_LINE_STYLE)
            .append("confirmId", getConfirmId())
            .append("reportDate", getReportDate())
            .append("equipmentType", getEquipmentType())
            .append("equipmentId", getEquipmentId())
            .append("equipmentName", getEquipmentName())
            .append("equipmentStatus", getEquipmentStatus())
            .append("confirmPersonId", getConfirmPersonId())
            .append("confirmPersonName", getConfirmPersonName())
            .append("confirmTime", getConfirmTime())
            .append("remark", getRemark())
            .append("createTime", getCreateTime())
            .append("updateTime", getUpdateTime())
            .toString();
    }
}