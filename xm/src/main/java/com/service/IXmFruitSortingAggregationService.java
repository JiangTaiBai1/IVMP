package com.service;

import com.domain.*;
import com.domain.vo.*;

import java.util.Date;
import java.util.List;
import java.util.Map;
/**
 * 分果聚合 Service。
 */
public interface IXmFruitSortingAggregationService
{
    /**
     * 分果 Full 聚合：任务详情 + 等级配置 + 结果明细/汇总 + 质检复核 + 损耗率。
     */
    public XmFruitSortingFullVo selectFruitSortingFullByTaskId(String taskId);
}
