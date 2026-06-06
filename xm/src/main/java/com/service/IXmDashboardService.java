package com.service;

import com.domain.*;
import com.domain.vo.*;

import java.util.Date;
import java.util.List;
import java.util.Map;

/**
 * XM 看板 Service。
 */
public interface IXmDashboardService
{
    public XmDashboardKpiVo getKpi();
    // 新增：获取日维度产销趋势
    List<XmOrderTrendVo> getOrderTrendByDay();

    // 新增：获取月维度产销趋势
    List<XmOrderTrendVo> getOrderTrendByMonth();

    // 新增：日趋势转ECharts格式
    XmOrderTrendEchartsVo getOrderTrendEchartsByDay();
    // 新增：月趋势转ECharts格式
    XmOrderTrendEchartsVo getOrderTrendEchartsByMonth();
}
