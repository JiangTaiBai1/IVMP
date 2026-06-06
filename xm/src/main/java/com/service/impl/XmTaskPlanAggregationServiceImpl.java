package com.service.impl;

import java.math.BigDecimal;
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
public class XmTaskPlanAggregationServiceImpl implements IXmTaskPlanAggregationService
{
    @Autowired
    private XmTaskPlanMapper xmTaskPlanMapper;

    @Autowired
    private XmTaskHarvestingMapper xmTaskHarvestingMapper;

    @Autowired
    private XmTaskPlanAggregationMapper xmTaskPlanAggregationMapper;

    @Override
    public XmTaskPlanFullVo selectTaskPlanFullByPlanId(String planId)
    {
        XmTaskPlan plan = xmTaskPlanMapper.selectXmTaskPlanByPlanId(planId);

        XmTaskHarvesting taskQuery = new XmTaskHarvesting();
        taskQuery.setPlanId(planId);
        List<XmTaskHarvesting> tasks = xmTaskHarvestingMapper.selectXmTaskHarvestingList(taskQuery);

        List<XmPlanScheduleDetailVo> schedules = xmTaskPlanAggregationMapper.selectScheduleDetailByPlanId(planId);
        List<XmTaskProgressRecordVo> progressRecords = xmTaskPlanAggregationMapper.selectProgressRecordByPlanId(planId);
        List<XmDailyReportVo> dailyReports = xmTaskPlanAggregationMapper.selectDailyReportsByPlanId(planId);

        XmTaskPlanFullVo vo = new XmTaskPlanFullVo();
        vo.setPlan(plan);
        vo.setHarvestingTasks(tasks);
        vo.setSchedules(schedules);
        vo.setProgressRecords(progressRecords);
        vo.setDailyReports(dailyReports);
        return vo;
    }
}
