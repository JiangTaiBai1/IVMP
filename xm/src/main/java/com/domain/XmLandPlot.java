package com.domain;

import java.math.BigDecimal;
import com.common.BaseEntity;
import com.common.Excel;
import org.apache.commons.lang3.builder.ToStringBuilder;
import org.apache.commons.lang3.builder.ToStringStyle;

/**
 * 地块信息对象 xm_land_plot
 *
 * @author HanderHuo
 * @date 2026-05-29
 */
public class XmLandPlot extends BaseEntity
{
    private static final long serialVersionUID = 1L;

    /** 地块ID */
    private String plotId;

    /** 地块名称 */
    @Excel(name = "地块名称")
    private String plotName;

    /** 面积 */
    @Excel(name = "面积")
    private BigDecimal plotArea;

    /** 位置/描述 */
    @Excel(name = "位置/描述")
    private String location;

    /** 搜索关键字（非数据库字段） */
    private String keyword;

    public String getKeyword() { return keyword; }
    public void setKeyword(String keyword) { this.keyword = keyword; }

    public void setPlotId(String plotId)
    {
        this.plotId = plotId;
    }

    public String getPlotId()
    {
        return plotId;
    }

    public void setPlotName(String plotName)
    {
        this.plotName = plotName;
    }

    public String getPlotName()
    {
        return plotName;
    }

    public void setPlotArea(BigDecimal plotArea)
    {
        this.plotArea = plotArea;
    }

    public BigDecimal getPlotArea()
    {
        return plotArea;
    }

    public void setLocation(String location)
    {
        this.location = location;
    }

    public String getLocation()
    {
        return location;
    }

    @Override
    public String toString() {
        return new ToStringBuilder(this, ToStringStyle.MULTI_LINE_STYLE)
            .append("plotId", getPlotId())
            .append("plotName", getPlotName())
            .append("plotArea", getPlotArea())
            .append("location", getLocation())
            .append("remark", getRemark())
            .append("createTime", getCreateTime())
            .append("updateTime", getUpdateTime())
            .toString();
    }
}
