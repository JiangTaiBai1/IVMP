package com.service.impl;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.ArrayList;
import java.util.Date;
import java.util.List;

import com.common.*;
import com.domain.*;
import com.domain.vo.*;
import com.mapper.*;
import com.service.*;

import org.springframework.transaction.annotation.Transactional;
import com.service.IXmConsumableUsageService;
import com.service.IXmSysUserService;
import com.utils.DateUtils;
import com.utils.*;
import com.utils.StringUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import com.utils.SecurityUtils;

@Service
public class XmFruitSortingAggregationServiceImpl implements IXmFruitSortingAggregationService
{
    @Autowired
    private XmFruitSortingAggregationMapper xmFruitSortingAggregationMapper;

    @Autowired
    private XmFruitGradeConfigMapper xmFruitGradeConfigMapper;

    @Override
    public XmFruitSortingFullVo selectFruitSortingFullByTaskId(String taskId)
    {
        XmFruitSortingTaskDetailVo task = xmFruitSortingAggregationMapper.selectSortingTaskDetailByTaskId(taskId);

        XmFruitGradeConfig gradeQuery = new XmFruitGradeConfig();
        gradeQuery.setEnableFlag(1);
        List<XmFruitGradeConfig> gradeConfigs = xmFruitGradeConfigMapper.selectXmFruitGradeConfigList(gradeQuery);

        List<XmFruitSortingResultDetailVo> results = xmFruitSortingAggregationMapper.selectSortingResultDetailByTaskId(taskId);
        List<XmFruitSortingGradeSummaryVo> gradeSummary = xmFruitSortingAggregationMapper.selectSortingGradeSummaryByTaskId(taskId);
        List<XmFruitQualityReviewDetailVo> qualityReviews = xmFruitSortingAggregationMapper.selectQualityReviewDetailByTaskId(taskId);

        BigDecimal totalWeight = BigDecimal.ZERO;
        BigDecimal totalBadWeight = BigDecimal.ZERO;
        if (results != null)
        {
            for (XmFruitSortingResultDetailVo r : results)
            {
                if (r.getWeight() != null)
                {
                    totalWeight = totalWeight.add(r.getWeight());
                }
                if (r.getBadWeight() != null)
                {
                    totalBadWeight = totalBadWeight.add(r.getBadWeight());
                }
            }
        }

        BigDecimal badRate = BigDecimal.ZERO;
        if (totalWeight.compareTo(BigDecimal.ZERO) > 0)
        {
            badRate = totalBadWeight.divide(totalWeight, 4, RoundingMode.HALF_UP);
        }

        XmFruitSortingFullVo vo = new XmFruitSortingFullVo();
        vo.setTask(task);
        vo.setGradeConfigs(gradeConfigs);
        vo.setResults(results);
        vo.setGradeSummary(gradeSummary);
        vo.setQualityReviews(qualityReviews);
        vo.setTotalWeight(totalWeight);
        vo.setTotalBadWeight(totalBadWeight);
        vo.setBadRate(badRate);
        return vo;
    }
}
