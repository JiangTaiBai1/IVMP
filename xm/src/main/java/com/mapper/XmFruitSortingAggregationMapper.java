package com.mapper;

import com.domain.vo.XmFruitSortingGradeSummaryVo;
import com.domain.vo.XmFruitSortingResultDetailVo;
import com.domain.vo.XmFruitSortingTaskDetailVo;
import com.domain.vo.XmFruitQualityReviewDetailVo;
import org.apache.ibatis.annotations.Mapper;


import java.util.List;


/**
 * 分果聚合查询Mapper（多表联查）。
 */
@Mapper

public interface XmFruitSortingAggregationMapper
{
    /**
     * 分果任务详情：分果任务 + 任务主表 + 负责人姓名。
     */
    public XmFruitSortingTaskDetailVo selectSortingTaskDetailByTaskId(String taskId);

    /**
     * 分果结果明细：结果 + 等级名称 + 上报人姓名。
     */
    public List<XmFruitSortingResultDetailVo> selectSortingResultDetailByTaskId(String taskId);

    /**
     * 分果结果按等级汇总。
     */
    public List<XmFruitSortingGradeSummaryVo> selectSortingGradeSummaryByTaskId(String taskId);

    /**
     * 质检复核明细：复核 + 等级名称 + 质检员姓名。
     */
    public List<XmFruitQualityReviewDetailVo> selectQualityReviewDetailByTaskId(String taskId);
}
