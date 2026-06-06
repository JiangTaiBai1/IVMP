package com.domain;

import java.util.Date;
import com.common.BaseEntity;
import com.common.Excel;
import com.fasterxml.jackson.annotation.JsonFormat;
import org.apache.commons.lang3.builder.ToStringBuilder;
import org.apache.commons.lang3.builder.ToStringStyle;

/**
 * 设备使用统计对象 xm_equipment_usage
 */
public class XmEquipmentUsage extends BaseEntity
{
    private static final long serialVersionUID = 1L;

    /** 使用ID */
    private String usageId;

    /** 统计日期 */
    @JsonFormat(pattern = "yyyy-MM-dd")
    @Excel(name = "统计日期", width = 30, dateFormat = "yyyy-MM-dd")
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

    /** 使用时长（小时） */
    @Excel(name = "使用时长")
    private Double usageHours;

    /** 使用次数 */
    @Excel(name = "使用次数")
    private Integer usageTimes;

    /** 工作区域 */
    @Excel(name = "工作区域")
    private String workArea;

    /** 操作员ID */
    @Excel(name = "操作员ID")
    private String operatorId;

    /** 操作员姓名 */
    @Excel(name = "操作员姓名")
    private String operatorName;

    /** 备注 */
    @Excel(name = "备注")
    private String remark;

    public String getUsageId()
    {
        return usageId;
    }

    public void setUsageId(String usageId)
    {
        this.usageId = usageId;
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

    public Double getUsageHours()
    {
        return usageHours;
    }

    public void setUsageHours(Double usageHours)
    {
        this.usageHours = usageHours;
    }

    public Integer getUsageTimes()
    {
        return usageTimes;
    }

    public void setUsageTimes(Integer usageTimes)
    {
        this.usageTimes = usageTimes;
    }

    public String getWorkArea()
    {
        return workArea;
    }

    public void setWorkArea(String workArea)
    {
        this.workArea = workArea;
    }

    public String getOperatorId()
    {
        return operatorId;
    }

    public void setOperatorId(String operatorId)
    {
        this.operatorId = operatorId;
    }

    public String getOperatorName()
    {
        return operatorName;
    }

    public void setOperatorName(String operatorName)
    {
        this.operatorName = operatorName;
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
            .append("usageId", getUsageId())
            .append("reportDate", getReportDate())
            .append("equipmentType", getEquipmentType())
            .append("equipmentId", getEquipmentId())
            .append("equipmentName", getEquipmentName())
            .append("usageHours", getUsageHours())
            .append("usageTimes", getUsageTimes())
            .append("workArea", getWorkArea())
            .append("operatorId", getOperatorId())
            .append("operatorName", getOperatorName())
            .append("remark", getRemark())
            .append("createTime", getCreateTime())
            .append("updateTime", getUpdateTime())
            .toString();
    }
}