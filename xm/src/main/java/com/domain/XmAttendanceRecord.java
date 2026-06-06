package com.domain;

import java.math.BigDecimal;
import java.util.Date;

import com.common.BaseEntity;
import com.common.Excel;
import com.fasterxml.jackson.annotation.JsonFormat;
import org.apache.commons.lang3.builder.ToStringBuilder;
import org.apache.commons.lang3.builder.ToStringStyle;

/**
 * 考勤打卡记录对象 xm_attendance_record
 */
public class XmAttendanceRecord extends BaseEntity
{
    private static final long serialVersionUID = 1L;

    /** 考勤记录ID */
    private String recordId;

    /** XM 员工ID */
    @Excel(name = "员工ID")
    private String userId;

    /** 打卡日期 */
    @JsonFormat(pattern = "yyyy-MM-dd")
    @Excel(name = "打卡日期", width = 30, dateFormat = "yyyy-MM-dd")
    private Date punchDate;

    /** 打卡时间 */
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    @Excel(name = "打卡时间", width = 30, dateFormat = "yyyy-MM-dd HH:mm:ss")
    private Date punchTime;

    /** 打卡类型（IN/OUT） */
    @Excel(name = "打卡类型")
    private String punchType;

    /** 纬度 */
    private BigDecimal latitude;

    /** 经度 */
    private BigDecimal longitude;

    /** 地址 */
    @Excel(name = "地址")
    private String address;

    /** 设备信息 */
    private String deviceInfo;

    /** 来源 */
    private String source;

    public String getRecordId()
    {
        return recordId;
    }

    public void setRecordId(String recordId)
    {
        this.recordId = recordId;
    }

    public String getUserId()
    {
        return userId;
    }

    public void setUserId(String userId)
    {
        this.userId = userId;
    }

    public Date getPunchDate()
    {
        return punchDate;
    }

    public void setPunchDate(Date punchDate)
    {
        this.punchDate = punchDate;
    }

    public Date getPunchTime()
    {
        return punchTime;
    }

    public void setPunchTime(Date punchTime)
    {
        this.punchTime = punchTime;
    }

    public String getPunchType()
    {
        return punchType;
    }

    public void setPunchType(String punchType)
    {
        this.punchType = punchType;
    }

    public BigDecimal getLatitude()
    {
        return latitude;
    }

    public void setLatitude(BigDecimal latitude)
    {
        this.latitude = latitude;
    }

    public BigDecimal getLongitude()
    {
        return longitude;
    }

    public void setLongitude(BigDecimal longitude)
    {
        this.longitude = longitude;
    }

    public String getAddress()
    {
        return address;
    }

    public void setAddress(String address)
    {
        this.address = address;
    }

    public String getDeviceInfo()
    {
        return deviceInfo;
    }

    public void setDeviceInfo(String deviceInfo)
    {
        this.deviceInfo = deviceInfo;
    }

    public String getSource()
    {
        return source;
    }

    public void setSource(String source)
    {
        this.source = source;
    }

    @Override
    public String toString()
    {
        return new ToStringBuilder(this, ToStringStyle.MULTI_LINE_STYLE)
                .append("recordId", getRecordId())
                .append("userId", getUserId())
                .append("punchDate", getPunchDate())
                .append("punchTime", getPunchTime())
                .append("punchType", getPunchType())
                .append("latitude", getLatitude())
                .append("longitude", getLongitude())
                .append("address", getAddress())
                .append("deviceInfo", getDeviceInfo())
                .append("source", getSource())
                .append("createTime", getCreateTime())
                .append("updateTime", getUpdateTime())
                .toString();
    }
}
