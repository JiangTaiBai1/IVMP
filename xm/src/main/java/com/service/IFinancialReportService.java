package com.service;

import com.domain.XmFinanceLedgerEntry;

import java.util.Date;
import java.util.Map;

/**
 * 财务报表服务接口
 */
public interface IFinancialReportService
{
    /**
     * 生成月度财务报表
     */
    Map<String, Object> generateMonthlyReport(int year, int month);

    /**
     * 生成季度财务报表
     */
    Map<String, Object> generateQuarterlyReport(int year, int quarter);

    /**
     * 生成年度财务报表
     */
    Map<String, Object> generateAnnualReport(int year);

    /**
     * 查询财务收支明细
     */
    Map<String, Object> getFinancialDetails(Date startDate, Date endDate);
}