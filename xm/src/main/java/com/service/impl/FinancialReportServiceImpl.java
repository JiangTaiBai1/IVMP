package com.service.impl;

import com.domain.XmFinanceLedgerEntry;
import com.mapper.XmFinanceLedgerEntryMapper;
import com.service.IFinancialReportService;
import com.utils.DateUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.*;

/**
 * 财务报表服务实现
 */
@Service
public class FinancialReportServiceImpl implements IFinancialReportService
{
    @Autowired
    private XmFinanceLedgerEntryMapper xmFinanceLedgerEntryMapper;

    @Override
    public Map<String, Object> generateMonthlyReport(int year, int month)
    {
        Date startDate = DateUtils.getMonthStart(year, month);
        Date endDate = DateUtils.getMonthEnd(year, month);
        return generateReport(startDate, endDate, "月度");
    }

    @Override
    public Map<String, Object> generateQuarterlyReport(int year, int quarter)
    {
        Date startDate = DateUtils.getQuarterStart(year, quarter);
        Date endDate = DateUtils.getQuarterEnd(year, quarter);
        return generateReport(startDate, endDate, "季度");
    }

    @Override
    public Map<String, Object> generateAnnualReport(int year)
    {
        Date startDate = DateUtils.getYearStart(year);
        Date endDate = DateUtils.getYearEnd(year);
        return generateReport(startDate, endDate, "年度");
    }

    @Override
    public Map<String, Object> getFinancialDetails(Date startDate, Date endDate)
    {
        XmFinanceLedgerEntry query = new XmFinanceLedgerEntry();
        // 这里需要根据实际的查询条件设置
        List<XmFinanceLedgerEntry> entries = xmFinanceLedgerEntryMapper.selectXmFinanceLedgerEntryList(query);
        
        Map<String, Object> result = new HashMap<>();
        result.put("details", entries);
        
        // 计算总收入和总支出
        BigDecimal totalIncome = BigDecimal.ZERO;
        BigDecimal totalExpense = BigDecimal.ZERO;
        
        for (XmFinanceLedgerEntry entry : entries) {
            if ("INCOME".equals(entry.getEntryType())) {
                totalIncome = totalIncome.add(entry.getAmount());
            } else if ("EXPENSE".equals(entry.getEntryType())) {
                totalExpense = totalExpense.add(entry.getAmount());
            }
        }
        
        result.put("totalIncome", totalIncome);
        result.put("totalExpense", totalExpense);
        result.put("netProfit", totalIncome.subtract(totalExpense));
        
        return result;
    }

    private Map<String, Object> generateReport(Date startDate, Date endDate, String reportType)
    {
        Map<String, Object> result = new HashMap<>();
        result.put("reportType", reportType);
        result.put("startDate", startDate);
        result.put("endDate", endDate);
        
        // 这里需要根据实际的查询条件设置
        XmFinanceLedgerEntry query = new XmFinanceLedgerEntry();
        List<XmFinanceLedgerEntry> entries = xmFinanceLedgerEntryMapper.selectXmFinanceLedgerEntryList(query);
        
        // 计算营收、成本、利润
        BigDecimal revenue = BigDecimal.ZERO;
        BigDecimal cost = BigDecimal.ZERO;
        
        Map<String, BigDecimal> costBreakdown = new HashMap<>();
        
        for (XmFinanceLedgerEntry entry : entries) {
            if ("INCOME".equals(entry.getEntryType())) {
                revenue = revenue.add(entry.getAmount());
            } else if ("EXPENSE".equals(entry.getEntryType())) {
                cost = cost.add(entry.getAmount());
                // 成本明细
                String category = entry.getCategory();
                BigDecimal amount = costBreakdown.getOrDefault(category, BigDecimal.ZERO);
                costBreakdown.put(category, amount.add(entry.getAmount()));
            }
        }
        
        BigDecimal profit = revenue.subtract(cost);
        BigDecimal profitRate = revenue.compareTo(BigDecimal.ZERO) > 0 ? 
            profit.divide(revenue, 4, BigDecimal.ROUND_HALF_UP).multiply(new BigDecimal(100)) : 
            BigDecimal.ZERO;
        
        result.put("revenue", revenue);
        result.put("cost", cost);
        result.put("profit", profit);
        result.put("profitRate", profitRate);
        result.put("costBreakdown", costBreakdown);
        
        return result;
    }
}