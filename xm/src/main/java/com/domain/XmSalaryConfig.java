package com.domain;

import java.math.BigDecimal;
import com.common.BaseEntity;
import com.common.Excel;
import org.apache.commons.lang3.builder.ToStringBuilder;
import org.apache.commons.lang3.builder.ToStringStyle;

/**
 * 薪资配置对象 xm_salary_config
 * 
 * @author HanderHuo
 * @date 2026-02-13
 */
public class XmSalaryConfig extends BaseEntity {
    private static final long serialVersionUID = 1L;

    /** 配置ID */
    private String configId;

    /** 岗位/角色ID */
    @Excel(name = "岗位/角色ID")
    private String roleId;

    /** 配置名称 */
    @Excel(name = "配置名称")
    private String configName;

    /** 计费类型 */
    @Excel(name = "计费类型")
    private String salaryCalcType;

    /** 薪资标准 */
    @Excel(name = "薪资标准")
    private BigDecimal salaryStandard;

    /** 状态 */
    @Excel(name = "状态")
    private Integer status;

    /** 创建人ID */
    @Excel(name = "创建人ID")
    private String createUserId;

    /** 坏果率每低于计划标准1个百分点奖励金额 */
    private BigDecimal rewardPerPoint;

    /** 用户ID（个人薪资配置） */
    private String userId;

    /** 坏果率标准（%） */
    private BigDecimal badFruitStandard;

    /** 良好率奖励 */
    private BigDecimal goodRateBonus;

    public void setConfigId(String configId) {
        this.configId = configId;
    }

    public String getConfigId() {
        return configId;
    }

    public void setRoleId(String roleId) {
        this.roleId = roleId;
    }

    public String getRoleId() {
        return roleId;
    }

    public void setConfigName(String configName) {
        this.configName = configName;
    }

    public String getConfigName() {
        return configName;
    }

    public void setSalaryCalcType(String salaryCalcType) {
        this.salaryCalcType = salaryCalcType;
    }

    public String getSalaryCalcType() {
        return salaryCalcType;
    }

    public void setSalaryStandard(BigDecimal salaryStandard) {
        this.salaryStandard = salaryStandard;
    }

    public BigDecimal getSalaryStandard() {
        return salaryStandard;
    }

    public void setStatus(Integer status) {
        this.status = status;
    }

    public Integer getStatus() {
        return status;
    }

    public void setCreateUserId(String createUserId) {
        this.createUserId = createUserId;
    }

    public String getCreateUserId() {
        return createUserId;
    }

    public BigDecimal getRewardPerPoint() {
        return rewardPerPoint;
    }

    public void setRewardPerPoint(BigDecimal rewardPerPoint) {
        this.rewardPerPoint = rewardPerPoint;
    }

    public String getUserId() {
        return userId;
    }

    public void setUserId(String userId) {
        this.userId = userId;
    }

    public BigDecimal getBadFruitStandard() {
        return badFruitStandard;
    }

    public void setBadFruitStandard(BigDecimal badFruitStandard) {
        this.badFruitStandard = badFruitStandard;
    }

    public BigDecimal getGoodRateBonus() {
        return goodRateBonus;
    }

    public void setGoodRateBonus(BigDecimal goodRateBonus) {
        this.goodRateBonus = goodRateBonus;
    }

    @Override
    public String toString() {
        return new ToStringBuilder(this, ToStringStyle.MULTI_LINE_STYLE)
                .append("configId", getConfigId())
                .append("roleId", getRoleId())
                .append("configName", getConfigName())
                .append("salaryCalcType", getSalaryCalcType())
                .append("salaryStandard", getSalaryStandard())
                .append("rewardPerPoint", getRewardPerPoint())
                .append("status", getStatus())
                .append("userId", getUserId())
                .append("badFruitStandard", getBadFruitStandard())
                .append("goodRateBonus", getGoodRateBonus())
                .append("createUserId", getCreateUserId())
                .append("createTime", getCreateTime())
                .append("updateTime", getUpdateTime())
                .toString();
    }
}