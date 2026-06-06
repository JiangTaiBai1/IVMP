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

import com.mapper.XmDashboardMapper.*;

@Service
public class XmDashboardServiceImpl implements IXmDashboardService {
    @Autowired
    private XmDashboardMapper xmDashboardMapper;

    @Override
    public XmDashboardKpiVo getKpi() {
        XmDashboardKpiVo vo = new XmDashboardKpiVo();
        
        XmDashboardKpiVo.MetricsData metrics = new XmDashboardKpiVo.MetricsData();
        metrics.setOrderCount(xmDashboardMapper.selectOrderCount());
        metrics.setOrderTotalAmount(xmDashboardMapper.selectOrderTotalAmount());
        metrics.setOrderStatusCounts(xmDashboardMapper.selectOrderStatusCounts());
        metrics.setPayStatusCounts(xmDashboardMapper.selectPayStatusCounts());
        metrics.setTaskCount(xmDashboardMapper.selectTaskCount());
        metrics.setTaskTypeCounts(xmDashboardMapper.selectTaskTypeCounts());
        metrics.setFruitInventoryQuantityTotal(xmDashboardMapper.selectFruitInventoryQuantityTotal());
        metrics.setLossQuantityTotal(xmDashboardMapper.selectLossQuantityTotal());
        metrics.setTodayAttendanceCount(xmDashboardMapper.selectTodayAttendanceCount());
        metrics.setAfterSaleCount(xmDashboardMapper.selectAfterSaleCount());
        metrics.setAfterSaleStatusCounts(xmDashboardMapper.selectAfterSaleStatusCounts());
        vo.setMetrics(metrics);
        
        vo.setProvinceOrderDistribution(xmDashboardMapper.selectProvinceOrderDistribution());
        vo.setProvinces(xmDashboardMapper.selectProvinceStats());
        vo.setOrderLogs(xmDashboardMapper.selectRecentOrderLogs(10));
        vo.setLandPlots(xmDashboardMapper.selectLandPlots(10));
        vo.setInventory(xmDashboardMapper.selectInventoryData());
        
        XmDashboardKpiVo.LossRateData lossRateData = new XmDashboardKpiVo.LossRateData();
        BigDecimal lossQty = xmDashboardMapper.selectLossQuantityTotal();
        lossRateData.setTotalLossQuantity(lossQty != null ? lossQty.longValue() : 0L);
        Long totalFruit = xmDashboardMapper.selectFruitInventoryQuantityTotal();
        if (totalFruit != null && totalFruit > 0 && lossQty != null) {
            lossRateData.setLossRate(lossQty.divide(new BigDecimal(totalFruit), 6, BigDecimal.ROUND_HALF_UP));
        } else {
            lossRateData.setLossRate(BigDecimal.ZERO);
        }
        vo.setLossRate(lossRateData);
        
        List<FinancialTrendData> financialTrendList = xmDashboardMapper.selectFinancialTrend(6);
        XmDashboardKpiVo.FinancialData financialData = new XmDashboardKpiVo.FinancialData();
        BigDecimal totalRevenue = BigDecimal.ZERO;
        BigDecimal totalExpenses = BigDecimal.ZERO;
        
        for (FinancialTrendData trend : financialTrendList) {
            totalRevenue = totalRevenue.add(trend.getRevenue() != null ? trend.getRevenue() : BigDecimal.ZERO);
            totalExpenses = totalExpenses.add(trend.getExpenses() != null ? trend.getExpenses() : BigDecimal.ZERO);
        }
        financialData.setTotalIncome(totalRevenue);
        financialData.setTotalExpense(totalExpenses);
        financialData.setProfit(totalRevenue.subtract(totalExpenses));
        vo.setFinancialData(financialData);
        
        List<EmployeeCountData> employeeCounts = xmDashboardMapper.selectEmployeeCountByRole();
        XmDashboardKpiVo.EmployeeData employeeData = new XmDashboardKpiVo.EmployeeData();
        long total = 0;
        for (EmployeeCountData emp : employeeCounts) {
            total += emp.getCount() != null ? emp.getCount() : 0;
        }
        employeeData.setTotalEmployees(total);
        employeeData.setTodayAttendanceCount(xmDashboardMapper.selectTodayAttendanceCount());
        vo.setEmployees(employeeData);

        return vo;
    }
    @Override
    public List<XmOrderTrendVo> getOrderTrendByDay() {
        return xmDashboardMapper.selectOrderTrendByDay();
    }

    @Override
    public List<XmOrderTrendVo> getOrderTrendByMonth() {
        return xmDashboardMapper.selectOrderTrendByMonth();
    }
    /**
     * 日趋势数据适配ECharts格式
     */
    @Override
    public XmOrderTrendEchartsVo getOrderTrendEchartsByDay() {
        return convertTrendToEcharts(xmDashboardMapper.selectOrderTrendByDay());
    }

    /**
     * 月趋势数据适配ECharts格式
     */
    @Override
    public XmOrderTrendEchartsVo getOrderTrendEchartsByMonth() {
        return convertTrendToEcharts(xmDashboardMapper.selectOrderTrendByMonth());
    }

    /**
     * 通用转换方法：将趋势列表转为ECharts格式
     */
    private XmOrderTrendEchartsVo convertTrendToEcharts(List<XmOrderTrendVo> trendList) {
        XmOrderTrendEchartsVo echartsVo = new XmOrderTrendEchartsVo();

        // 初始化三个列表
        List<String> xAxisLabels = new ArrayList<>();
        List<Long> orderCountSeries = new ArrayList<>();
        List<BigDecimal> orderAmountSeries = new ArrayList<>();

        // 遍历趋势数据，拆分到对应列表
        for (XmOrderTrendVo trend : trendList) {
            xAxisLabels.add(trend.getTimeLabel());
            orderCountSeries.add(trend.getOrderCount());
            orderAmountSeries.add(trend.getOrderAmount());
        }

        // 赋值给ECharts VO
        echartsVo.setXAxisLabels(xAxisLabels);
        echartsVo.setOrderCountSeries(orderCountSeries);
        echartsVo.setOrderAmountSeries(orderAmountSeries);

        return echartsVo;
    }
}