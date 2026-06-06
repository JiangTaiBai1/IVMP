package com.domain;

import java.util.Date;
import com.common.BaseEntity;
import com.common.Excel;
import com.fasterxml.jackson.annotation.JsonFormat;
import org.apache.commons.lang3.builder.ToStringBuilder;
import org.apache.commons.lang3.builder.ToStringStyle;

/**
 * 任务规划对象 xm_task_plan
 * 
 * @author HanderHuo
 * @date 2026-02-13
 */
public class XmTaskPlan extends BaseEntity
{
    private static final long serialVersionUID = 1L;

    /** 规划唯一标识 */
    private String planId;

    /** 需求内容 */
    @Excel(name = "需求内容")
    private String demandContent;

    /** 总任务量 */
    @Excel(name = "总任务量")
    private Long totalTaskQuantity;

    /** 规划状态 */
    @Excel(name = "规划状态")
    private String planStatus;

    /** 创建时间 */
    @JsonFormat(pattern = "yyyy-MM-dd")
    @Excel(name = "创建时间", width = 30, dateFormat = "yyyy-MM-dd")
    private Date planCreateTime;

    /** 创建人ID */
    @Excel(name = "创建人ID")
    private String createUserId;

    /** 任务批次 */
    @Excel(name = "任务批次")
    private String taskBatch;

    /** 预计产量 */
    @Excel(name = "预计产量")
    private Long estimatedYield;

    /** 采摘开始时间 */
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    @Excel(name = "采摘开始时间", width = 30, dateFormat = "yyyy-MM-dd HH:mm:ss")
    private Date harvestStartTime;

    /** 采摘结束时间 */
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    @Excel(name = "采摘结束时间", width = 30, dateFormat = "yyyy-MM-dd HH:mm:ss")
    private Date harvestEndTime;

    /** 质量标准 */
    @Excel(name = "质量标准")
    private String qualityStandard;

    /** 坏果率上限 */
    @Excel(name = "坏果率上限")
    private Double badFruitRateLimit;

    /** 采摘区域 */
    @Excel(name = "采摘区域")
    private String harvestArea;

    /** 分配状态 */
    @Excel(name = "分配状态")
    private String allocationStatus;

    // ===== 前端预测规划专用字段 =====

    /** 大果数量(kg) */
    private java.math.BigDecimal fruitLarge;

    /** 中果数量(kg) */
    private java.math.BigDecimal fruitMid;

    /** 小果数量(kg) */
    private java.math.BigDecimal fruitSmall;

    /** 作业地形 */
    private String terrainFactor;

    /** 任务优先级 */
    private String priority;

    /** 预估总重量(kg) */
    private java.math.BigDecimal estimatedWeight;

    /** 推荐工人数 */
    private Integer recommendWorkers;

    /** 推荐无人机数 */
    private Integer recommendDrones;

    /** 推荐车辆数 */
    private Integer recommendTrucks;

    /** 推荐箱数 */
    private Integer recommendBoxes;

    /** 推荐工期(天) */
    private Integer recommendDays;

    /** 任务名称 */
    private String taskName;

    /** 负责人ID */
    private String managerId;

    public void setPlanId(String planId) 
    {
        this.planId = planId;
    }

    public String getPlanId() 
    {
        return planId;
    }

    public void setDemandContent(String demandContent) 
    {
        this.demandContent = demandContent;
    }

    public String getDemandContent() 
    {
        return demandContent;
    }

    public void setTotalTaskQuantity(Long totalTaskQuantity) 
    {
        this.totalTaskQuantity = totalTaskQuantity;
    }

    public Long getTotalTaskQuantity() 
    {
        return totalTaskQuantity;
    }

    public void setPlanStatus(String planStatus) 
    {
        this.planStatus = planStatus;
    }

    public String getPlanStatus() 
    {
        return planStatus;
    }

    public void setPlanCreateTime(Date planCreateTime) 
    {
        this.planCreateTime = planCreateTime;
    }

    public Date getPlanCreateTime() 
    {
        return planCreateTime;
    }

    public void setCreateUserId(String createUserId) 
    {
        this.createUserId = createUserId;
    }

    public String getCreateUserId() 
    {
        return createUserId;
    }

    public String getTaskBatch() 
    {
        return taskBatch;
    }

    public void setTaskBatch(String taskBatch) 
    {
        this.taskBatch = taskBatch;
    }

    public Long getEstimatedYield() 
    {
        return estimatedYield;
    }

    public void setEstimatedYield(Long estimatedYield) 
    {
        this.estimatedYield = estimatedYield;
    }

    public Date getHarvestStartTime() 
    {
        return harvestStartTime;
    }

    public void setHarvestStartTime(Date harvestStartTime) 
    {
        this.harvestStartTime = harvestStartTime;
    }

    public Date getHarvestEndTime() 
    {
        return harvestEndTime;
    }

    public void setHarvestEndTime(Date harvestEndTime) 
    {
        this.harvestEndTime = harvestEndTime;
    }

    public String getQualityStandard() 
    {
        return qualityStandard;
    }

    public void setQualityStandard(String qualityStandard) 
    {
        this.qualityStandard = qualityStandard;
    }

    public Double getBadFruitRateLimit() 
    {
        return badFruitRateLimit;
    }

    public void setBadFruitRateLimit(Double badFruitRateLimit) 
    {
        this.badFruitRateLimit = badFruitRateLimit;
    }

    public String getHarvestArea() 
    {
        return harvestArea;
    }

    public void setHarvestArea(String harvestArea) 
    {
        this.harvestArea = harvestArea;
    }

    public String getAllocationStatus() 
    {
        return allocationStatus;
    }

    public void setAllocationStatus(String allocationStatus) 
    {
        this.allocationStatus = allocationStatus;
    }

    // ===== 预测规划字段 getters/setters =====

    public java.math.BigDecimal getFruitLarge() { return fruitLarge; }
    public void setFruitLarge(java.math.BigDecimal fruitLarge) { this.fruitLarge = fruitLarge; }

    public java.math.BigDecimal getFruitMid() { return fruitMid; }
    public void setFruitMid(java.math.BigDecimal fruitMid) { this.fruitMid = fruitMid; }

    public java.math.BigDecimal getFruitSmall() { return fruitSmall; }
    public void setFruitSmall(java.math.BigDecimal fruitSmall) { this.fruitSmall = fruitSmall; }

    public String getTerrainFactor() { return terrainFactor; }
    public void setTerrainFactor(String terrainFactor) { this.terrainFactor = terrainFactor; }

    public String getPriority() { return priority; }
    public void setPriority(String priority) { this.priority = priority; }

    public java.math.BigDecimal getEstimatedWeight() { return estimatedWeight; }
    public void setEstimatedWeight(java.math.BigDecimal estimatedWeight) { this.estimatedWeight = estimatedWeight; }

    public Integer getRecommendWorkers() { return recommendWorkers; }
    public void setRecommendWorkers(Integer recommendWorkers) { this.recommendWorkers = recommendWorkers; }

    public Integer getRecommendDrones() { return recommendDrones; }
    public void setRecommendDrones(Integer recommendDrones) { this.recommendDrones = recommendDrones; }

    public Integer getRecommendTrucks() { return recommendTrucks; }
    public void setRecommendTrucks(Integer recommendTrucks) { this.recommendTrucks = recommendTrucks; }

    public Integer getRecommendBoxes() { return recommendBoxes; }
    public void setRecommendBoxes(Integer recommendBoxes) { this.recommendBoxes = recommendBoxes; }

    public Integer getRecommendDays() { return recommendDays; }
    public void setRecommendDays(Integer recommendDays) { this.recommendDays = recommendDays; }

    public String getTaskName() { return taskName; }
    public void setTaskName(String taskName) { this.taskName = taskName; }

    public String getManagerId() { return managerId; }
    public void setManagerId(String managerId) { this.managerId = managerId; }

    @Override
    public String toString() {
        return new ToStringBuilder(this,ToStringStyle.MULTI_LINE_STYLE)
            .append("planId", getPlanId())
            .append("demandContent", getDemandContent())
            .append("totalTaskQuantity", getTotalTaskQuantity())
            .append("planStatus", getPlanStatus())
            .append("planCreateTime", getPlanCreateTime())
            .append("createUserId", getCreateUserId())
            .append("taskBatch", getTaskBatch())
            .append("estimatedYield", getEstimatedYield())
            .append("harvestStartTime", getHarvestStartTime())
            .append("harvestEndTime", getHarvestEndTime())
            .append("qualityStandard", getQualityStandard())
            .append("badFruitRateLimit", getBadFruitRateLimit())
            .append("harvestArea", getHarvestArea())
            .append("allocationStatus", getAllocationStatus())
            .append("updateTime", getUpdateTime())
            .toString();
    }
}