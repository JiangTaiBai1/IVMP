package com.mapper;

import com.domain.vo.XmDashboardKpiVo;
import com.domain.vo.XmDashboardKpiVo.*;
import com.domain.vo.XmKeyValueCountVo;
import com.domain.vo.XmOrderTrendVo;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.math.BigDecimal;
import java.util.List;

@Mapper
public interface XmDashboardMapper
{
    Long selectOrderCount();

    BigDecimal selectOrderTotalAmount();

    List<XmKeyValueCountVo> selectOrderStatusCounts();

    List<XmKeyValueCountVo> selectPayStatusCounts();

    Long selectTaskCount();

    List<XmKeyValueCountVo> selectTaskTypeCounts();

    Long selectFruitInventoryQuantityTotal();

    BigDecimal selectLossQuantityTotal();

    Long selectTodayAttendanceCount();

    Long selectAfterSaleCount();

    List<XmKeyValueCountVo> selectAfterSaleStatusCounts();

    List<XmOrderTrendVo> selectOrderTrendByDay();

    List<XmOrderTrendVo> selectOrderTrendByMonth();

    List<XmKeyValueCountVo> selectProvinceStats();
    
    List<XmKeyValueCountVo> selectProvinceOrderDistribution();

    XmDashboardKpiVo.MetricsData selectMetrics();

    List<OrderLogData> selectRecentOrderLogs(@Param("limit") int limit);

    List<FinancialTrendData> selectFinancialTrend(@Param("limit") int limit);

    List<LandPlotData> selectLandPlots(@Param("limit") int limit);

    List<InventoryData> selectInventoryData();

    List<LossRateData> selectLossRateData();

    List<EmployeeCountData> selectEmployeeCountByRole();

    class MetricsData {
        private Long totalOrders;
        private BigDecimal avgPrice;
        private BigDecimal totalRevenue;
        private BigDecimal totalWeight;

        public Long getTotalOrders() { return totalOrders; }
        public void setTotalOrders(Long totalOrders) { this.totalOrders = totalOrders; }
        public BigDecimal getAvgPrice() { return avgPrice; }
        public void setAvgPrice(BigDecimal avgPrice) { this.avgPrice = avgPrice; }
        public BigDecimal getTotalRevenue() { return totalRevenue; }
        public void setTotalRevenue(BigDecimal totalRevenue) { this.totalRevenue = totalRevenue; }
        public BigDecimal getTotalWeight() { return totalWeight; }
        public void setTotalWeight(BigDecimal totalWeight) { this.totalWeight = totalWeight; }
    }

    class FinancialTrendData {
        private String month;
        private BigDecimal revenue;
        private BigDecimal expenses;
        private BigDecimal profit;

        public String getMonth() { return month; }
        public void setMonth(String month) { this.month = month; }
        public BigDecimal getRevenue() { return revenue; }
        public void setRevenue(BigDecimal revenue) { this.revenue = revenue; }
        public BigDecimal getExpenses() { return expenses; }
        public void setExpenses(BigDecimal expenses) { this.expenses = expenses; }
        public BigDecimal getProfit() { return profit; }
        public void setProfit(BigDecimal profit) { this.profit = profit; }
    }

    class EmployeeCountData {
        private String roleKey;
        private Long count;

        public String getRoleKey() { return roleKey; }
        public void setRoleKey(String roleKey) { this.roleKey = roleKey; }
        public Long getCount() { return count; }
        public void setCount(Long count) { this.count = count; }
    }
}