package com.controller;

import com.service.IFinancialReportService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.stereotype.Controller;
import org.springframework.ui.ModelMap;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;

import java.util.Date;
import java.util.Map;

/**
 * 财务报表控制器
 */
@Controller
@RequestMapping("/xm/finance/report")
public class FinancialReportController
{
    @Autowired
    private IFinancialReportService financialReportService;

    @PreAuthorize("@ss.hasPermi('finance:report:view')")
    @GetMapping("/monthly")
    public String monthlyReport(@RequestParam(defaultValue = "2026") int year, 
                               @RequestParam(defaultValue = "4") int month, 
                               ModelMap mmap)
    {
        Map<String, Object> report = financialReportService.generateMonthlyReport(year, month);
        mmap.put("report", report);
        mmap.put("year", year);
        mmap.put("month", month);
        return "finance/report/monthly";
    }

    @PreAuthorize("@ss.hasPermi('finance:report:view')")
    @GetMapping("/quarterly")
    public String quarterlyReport(@RequestParam(defaultValue = "2026") int year, 
                                 @RequestParam(defaultValue = "2") int quarter, 
                                 ModelMap mmap)
    {
        Map<String, Object> report = financialReportService.generateQuarterlyReport(year, quarter);
        mmap.put("report", report);
        mmap.put("year", year);
        mmap.put("quarter", quarter);
        return "finance/report/quarterly";
    }

    @PreAuthorize("@ss.hasPermi('finance:report:view')")
    @GetMapping("/annual")
    public String annualReport(@RequestParam(defaultValue = "2026") int year, 
                             ModelMap mmap)
    {
        Map<String, Object> report = financialReportService.generateAnnualReport(year);
        mmap.put("report", report);
        mmap.put("year", year);
        return "finance/report/annual";
    }

    @PreAuthorize("@ss.hasPermi('finance:report:view')")
    @GetMapping("/details")
    public String financialDetails(ModelMap mmap)
    {
        // 默认查询当前月份
        Date startDate = new Date();
        Date endDate = new Date();
        Map<String, Object> details = financialReportService.getFinancialDetails(startDate, endDate);
        mmap.put("details", details);
        return "finance/report/details";
    }
}