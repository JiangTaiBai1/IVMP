package com.domain.vo;

import java.io.Serializable;
import java.math.BigDecimal;
import java.util.List;

public class XmDashboardKpiVo implements Serializable
{
    private static final long serialVersionUID = 1L;

    private List<XmKeyValueCountVo> provinceOrderDistribution;
    private List<XmKeyValueCountVo> provinces;
    private MetricsData metrics;
    private List<OrderLogData> orderLogs;
    private FinancialData financialData;
    private List<LandPlotData> landPlots;
    private List<InventoryData> inventory;
    private LossRateData lossRate;
    private EmployeeData employees;

    public static class MetricsData implements Serializable {
        private Long orderCount;
        private BigDecimal orderTotalAmount;
        private Long taskCount;
        private Long fruitInventoryQuantityTotal;
        private BigDecimal lossQuantityTotal;
        private Long todayAttendanceCount;
        private Long afterSaleCount;
        private List<XmKeyValueCountVo> orderStatusCounts;
        private List<XmKeyValueCountVo> payStatusCounts;
        private List<XmKeyValueCountVo> taskTypeCounts;
        private List<XmKeyValueCountVo> afterSaleStatusCounts;

        public Long getOrderCount() { return orderCount; }
        public void setOrderCount(Long orderCount) { this.orderCount = orderCount; }
        public BigDecimal getOrderTotalAmount() { return orderTotalAmount; }
        public void setOrderTotalAmount(BigDecimal orderTotalAmount) { this.orderTotalAmount = orderTotalAmount; }
        public Long getTaskCount() { return taskCount; }
        public void setTaskCount(Long taskCount) { this.taskCount = taskCount; }
        public Long getFruitInventoryQuantityTotal() { return fruitInventoryQuantityTotal; }
        public void setFruitInventoryQuantityTotal(Long fruitInventoryQuantityTotal) { this.fruitInventoryQuantityTotal = fruitInventoryQuantityTotal; }
        public BigDecimal getLossQuantityTotal() { return lossQuantityTotal; }
        public void setLossQuantityTotal(BigDecimal lossQuantityTotal) { this.lossQuantityTotal = lossQuantityTotal; }
        public Long getTodayAttendanceCount() { return todayAttendanceCount; }
        public void setTodayAttendanceCount(Long todayAttendanceCount) { this.todayAttendanceCount = todayAttendanceCount; }
        public Long getAfterSaleCount() { return afterSaleCount; }
        public void setAfterSaleCount(Long afterSaleCount) { this.afterSaleCount = afterSaleCount; }
        public List<XmKeyValueCountVo> getOrderStatusCounts() { return orderStatusCounts; }
        public void setOrderStatusCounts(List<XmKeyValueCountVo> orderStatusCounts) { this.orderStatusCounts = orderStatusCounts; }
        public List<XmKeyValueCountVo> getPayStatusCounts() { return payStatusCounts; }
        public void setPayStatusCounts(List<XmKeyValueCountVo> payStatusCounts) { this.payStatusCounts = payStatusCounts; }
        public List<XmKeyValueCountVo> getTaskTypeCounts() { return taskTypeCounts; }
        public void setTaskTypeCounts(List<XmKeyValueCountVo> taskTypeCounts) { this.taskTypeCounts = taskTypeCounts; }
        public List<XmKeyValueCountVo> getAfterSaleStatusCounts() { return afterSaleStatusCounts; }
        public void setAfterSaleStatusCounts(List<XmKeyValueCountVo> afterSaleStatusCounts) { this.afterSaleStatusCounts = afterSaleStatusCounts; }
    }

    public static class OrderLogData implements Serializable {
        private String orderId;
        private String orderStatus;
        private String updateTime;
        private String receiverName;
        private String receiverPhone;
        private String receiverAddress;

        public String getOrderId() { return orderId; }
        public void setOrderId(String orderId) { this.orderId = orderId; }
        public String getOrderStatus() { return orderStatus; }
        public void setOrderStatus(String orderStatus) { this.orderStatus = orderStatus; }
        public String getUpdateTime() { return updateTime; }
        public void setUpdateTime(String updateTime) { this.updateTime = updateTime; }
        public String getReceiverName() { return receiverName; }
        public void setReceiverName(String receiverName) { this.receiverName = receiverName; }
        public String getReceiverPhone() { return receiverPhone; }
        public void setReceiverPhone(String receiverPhone) { this.receiverPhone = receiverPhone; }
        public String getReceiverAddress() { return receiverAddress; }
        public void setReceiverAddress(String receiverAddress) { this.receiverAddress = receiverAddress; }
    }

    public static class FinancialData implements Serializable {
        private BigDecimal totalIncome;
        private BigDecimal totalExpense;
        private BigDecimal profit;

        public BigDecimal getTotalIncome() { return totalIncome; }
        public void setTotalIncome(BigDecimal totalIncome) { this.totalIncome = totalIncome; }
        public BigDecimal getTotalExpense() { return totalExpense; }
        public void setTotalExpense(BigDecimal totalExpense) { this.totalExpense = totalExpense; }
        public BigDecimal getProfit() { return profit; }
        public void setProfit(BigDecimal profit) { this.profit = profit; }
    }

    public static class LandPlotData implements Serializable {
        private String plotId;
        private String plotName;
        private BigDecimal plotArea;
        private String fruitType;
        private BigDecimal yield_;
        private String location;

        public String getPlotId() { return plotId; }
        public void setPlotId(String plotId) { this.plotId = plotId; }
        public String getPlotName() { return plotName; }
        public void setPlotName(String plotName) { this.plotName = plotName; }
        public BigDecimal getPlotArea() { return plotArea; }
        public void setPlotArea(BigDecimal plotArea) { this.plotArea = plotArea; }
        public String getFruitType() { return fruitType; }
        public void setFruitType(String fruitType) { this.fruitType = fruitType; }
        public BigDecimal getYield() { return yield_; }
        public void setYield(BigDecimal yield_) { this.yield_ = yield_; }
        public String getLocation() { return location; }
        public void setLocation(String location) { this.location = location; }
    }

    public static class InventoryData implements Serializable {
        private String fruitGrade;
        private Long fruitQuantity;
        private String storageLocation;

        public String getFruitGrade() { return fruitGrade; }
        public void setFruitGrade(String fruitGrade) { this.fruitGrade = fruitGrade; }
        public Long getFruitQuantity() { return fruitQuantity; }
        public void setFruitQuantity(Long fruitQuantity) { this.fruitQuantity = fruitQuantity; }
        public String getStorageLocation() { return storageLocation; }
        public void setStorageLocation(String storageLocation) { this.storageLocation = storageLocation; }
    }

    public static class LossRateData implements Serializable {
        private Long totalLossQuantity;
        private BigDecimal lossRate;

        public Long getTotalLossQuantity() { return totalLossQuantity; }
        public void setTotalLossQuantity(Long totalLossQuantity) { this.totalLossQuantity = totalLossQuantity; }
        public BigDecimal getLossRate() { return lossRate; }
        public void setLossRate(BigDecimal lossRate) { this.lossRate = lossRate; }
    }

    public static class EmployeeData implements Serializable {
        private Long totalEmployees;
        private Long todayAttendanceCount;

        public Long getTotalEmployees() { return totalEmployees; }
        public void setTotalEmployees(Long totalEmployees) { this.totalEmployees = totalEmployees; }
        public Long getTodayAttendanceCount() { return todayAttendanceCount; }
        public void setTodayAttendanceCount(Long todayAttendanceCount) { this.todayAttendanceCount = todayAttendanceCount; }
    }

    public List<XmKeyValueCountVo> getProvinceOrderDistribution() { return provinceOrderDistribution; }
    public void setProvinceOrderDistribution(List<XmKeyValueCountVo> provinceOrderDistribution) { this.provinceOrderDistribution = provinceOrderDistribution; }
    public List<XmKeyValueCountVo> getProvinces() { return provinces; }
    public void setProvinces(List<XmKeyValueCountVo> provinces) { this.provinces = provinces; }
    public MetricsData getMetrics() { return metrics; }
    public void setMetrics(MetricsData metrics) { this.metrics = metrics; }
    public List<OrderLogData> getOrderLogs() { return orderLogs; }
    public void setOrderLogs(List<OrderLogData> orderLogs) { this.orderLogs = orderLogs; }
    public FinancialData getFinancialData() { return financialData; }
    public void setFinancialData(FinancialData financialData) { this.financialData = financialData; }
    public List<LandPlotData> getLandPlots() { return landPlots; }
    public void setLandPlots(List<LandPlotData> landPlots) { this.landPlots = landPlots; }
    public List<InventoryData> getInventory() { return inventory; }
    public void setInventory(List<InventoryData> inventory) { this.inventory = inventory; }
    public LossRateData getLossRate() { return lossRate; }
    public void setLossRate(LossRateData lossRate) { this.lossRate = lossRate; }
    public EmployeeData getEmployees() { return employees; }
    public void setEmployees(EmployeeData employees) { this.employees = employees; }
}