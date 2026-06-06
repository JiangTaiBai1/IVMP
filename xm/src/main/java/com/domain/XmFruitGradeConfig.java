package com.domain;

import java.math.BigDecimal;
import com.common.BaseEntity;
import com.common.Excel;
import org.apache.commons.lang3.builder.ToStringBuilder;
import org.apache.commons.lang3.builder.ToStringStyle;


/**
 * 水果等级配置对象 xm_fruit_grade_config
 */
public class XmFruitGradeConfig extends BaseEntity
{
    private static final long serialVersionUID = 1L;

    /** 等级ID */
    private String gradeId;

    /** 等级编码 */
    @Excel(name = "等级编码")
    private String gradeCode;

    /** 等级名称 */
    @Excel(name = "等级名称")
    private String gradeName;

    /** 最小重量 */
    private BigDecimal minWeight;

    /** 最大重量 */
    private BigDecimal maxWeight;

    /** 最小直径 */
    private BigDecimal minDiameter;

    /** 最大直径 */
    private BigDecimal maxDiameter;

    /** 排序号 */
    private Integer sortOrder;

    /** 是否启用（1启用0禁用） */
    private Integer enableFlag;

    public String getGradeId()
    {
        return gradeId;
    }

    public void setGradeId(String gradeId)
    {
        this.gradeId = gradeId;
    }

    public String getGradeCode()
    {
        return gradeCode;
    }

    public void setGradeCode(String gradeCode)
    {
        this.gradeCode = gradeCode;
    }

    public String getGradeName()
    {
        return gradeName;
    }

    public void setGradeName(String gradeName)
    {
        this.gradeName = gradeName;
    }

    public BigDecimal getMinWeight()
    {
        return minWeight;
    }

    public void setMinWeight(BigDecimal minWeight)
    {
        this.minWeight = minWeight;
    }

    public BigDecimal getMaxWeight()
    {
        return maxWeight;
    }

    public void setMaxWeight(BigDecimal maxWeight)
    {
        this.maxWeight = maxWeight;
    }

    public BigDecimal getMinDiameter()
    {
        return minDiameter;
    }

    public void setMinDiameter(BigDecimal minDiameter)
    {
        this.minDiameter = minDiameter;
    }

    public BigDecimal getMaxDiameter()
    {
        return maxDiameter;
    }

    public void setMaxDiameter(BigDecimal maxDiameter)
    {
        this.maxDiameter = maxDiameter;
    }

    public Integer getSortOrder()
    {
        return sortOrder;
    }

    public void setSortOrder(Integer sortOrder)
    {
        this.sortOrder = sortOrder;
    }

    public Integer getEnableFlag()
    {
        return enableFlag;
    }

    public void setEnableFlag(Integer enableFlag)
    {
        this.enableFlag = enableFlag;
    }

    @Override
    public String toString()
    {
        return new ToStringBuilder(this, ToStringStyle.MULTI_LINE_STYLE)
            .append("gradeId", getGradeId())
            .append("gradeCode", getGradeCode())
            .append("gradeName", getGradeName())
            .append("minWeight", getMinWeight())
            .append("maxWeight", getMaxWeight())
            .append("minDiameter", getMinDiameter())
            .append("maxDiameter", getMaxDiameter())
            .append("sortOrder", getSortOrder())
            .append("enableFlag", getEnableFlag())
            .append("remark", getRemark())
            .append("createTime", getCreateTime())
            .append("updateTime", getUpdateTime())
            .toString();
    }
}
