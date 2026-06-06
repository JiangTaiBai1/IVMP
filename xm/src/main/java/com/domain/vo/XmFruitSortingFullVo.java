package com.domain.vo;

import com.domain.XmFruitGradeConfig;

import java.io.Serializable;
import java.math.BigDecimal;
import java.util.List;



/**
 * 分果 Full 聚合：任务详情 + 等级配置 + 结果明细/汇总 + 质检复核 + 损耗率。
 */
public class XmFruitSortingFullVo implements Serializable
{
    private static final long serialVersionUID = 1L;

    private XmFruitSortingTaskDetailVo task;

    private List<XmFruitGradeConfig> gradeConfigs;

    private List<XmFruitSortingResultDetailVo> results;

    private List<XmFruitSortingGradeSummaryVo> gradeSummary;

    private List<XmFruitQualityReviewDetailVo> qualityReviews;

    private BigDecimal totalWeight;

    private BigDecimal totalBadWeight;

    private BigDecimal badRate;

    public XmFruitSortingTaskDetailVo getTask()
    {
        return task;
    }

    public void setTask(XmFruitSortingTaskDetailVo task)
    {
        this.task = task;
    }

    public List<XmFruitGradeConfig> getGradeConfigs()
    {
        return gradeConfigs;
    }

    public void setGradeConfigs(List<XmFruitGradeConfig> gradeConfigs)
    {
        this.gradeConfigs = gradeConfigs;
    }

    public List<XmFruitSortingResultDetailVo> getResults()
    {
        return results;
    }

    public void setResults(List<XmFruitSortingResultDetailVo> results)
    {
        this.results = results;
    }

    public List<XmFruitSortingGradeSummaryVo> getGradeSummary()
    {
        return gradeSummary;
    }

    public void setGradeSummary(List<XmFruitSortingGradeSummaryVo> gradeSummary)
    {
        this.gradeSummary = gradeSummary;
    }

    public List<XmFruitQualityReviewDetailVo> getQualityReviews()
    {
        return qualityReviews;
    }

    public void setQualityReviews(List<XmFruitQualityReviewDetailVo> qualityReviews)
    {
        this.qualityReviews = qualityReviews;
    }

    public BigDecimal getTotalWeight()
    {
        return totalWeight;
    }

    public void setTotalWeight(BigDecimal totalWeight)
    {
        this.totalWeight = totalWeight;
    }

    public BigDecimal getTotalBadWeight()
    {
        return totalBadWeight;
    }

    public void setTotalBadWeight(BigDecimal totalBadWeight)
    {
        this.totalBadWeight = totalBadWeight;
    }

    public BigDecimal getBadRate()
    {
        return badRate;
    }

    public void setBadRate(BigDecimal badRate)
    {
        this.badRate = badRate;
    }
}
