package com.controller;

import java.util.List;
import com.common.*;
import com.domain.XmDailyReport;
import com.service.IXmDailyReportService;
import com.utils.ExcelUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

/**
 * 日报 REST API Controller
 * 前端通过 /xm/report/* 调用，返回 JSON
 *
 * @author HanderHuo
 * @date 2026-05-29
 */
@RestController
@RequestMapping("/xm/report")
public class XmDailyReportRestController extends BaseController
{
    @Autowired
    private IXmDailyReportService xmDailyReportService;

    /**
     * 查询日报列表
     */
    @PreAuthorize("@ss.hasPermi('dailyreport:list')")
    @GetMapping("/list")
    public TableDataInfo list(XmDailyReport xmDailyReport)
    {
        startPage();
        List<XmDailyReport> list = xmDailyReportService.selectXmDailyReportList(xmDailyReport);
        return getDataTable(list);
    }

    /**
     * 导出日报
     */
    @PreAuthorize("@ss.hasPermi('dailyreport:list')")
    @PostMapping("/export")
    public void export(javax.servlet.http.HttpServletResponse response, XmDailyReport xmDailyReport)
    {
        List<XmDailyReport> list = xmDailyReportService.selectXmDailyReportList(xmDailyReport);
        ExcelUtil<XmDailyReport> util = new ExcelUtil<XmDailyReport>(XmDailyReport.class);
        util.exportExcel(response, list, "日报数据");
    }

    /**
     * 获取日报详情
     */
    @PreAuthorize("@ss.hasPermi('dailyreport:list')")
    @GetMapping("/{reportId}")
    public AjaxResult getInfo(@PathVariable("reportId") String reportId)
    {
        return success(xmDailyReportService.selectXmDailyReportByReportId(reportId));
    }

    /**
     * 新增日报
     */
    @PreAuthorize("@ss.hasPermi('dailyreport:list')")
    @PostMapping
    public AjaxResult add(@RequestBody XmDailyReport xmDailyReport)
    {
        return toAjax(xmDailyReportService.insertXmDailyReport(xmDailyReport));
    }

    /**
     * 修改日报
     */
    @PreAuthorize("@ss.hasPermi('dailyreport:list')")
    @PutMapping
    public AjaxResult edit(@RequestBody XmDailyReport xmDailyReport)
    {
        return toAjax(xmDailyReportService.updateXmDailyReport(xmDailyReport));
    }

    /**
     * 删除日报
     */
    @PreAuthorize("@ss.hasPermi('dailyreport:list')")
    @DeleteMapping("/{reportIds}")
    public AjaxResult remove(@PathVariable String[] reportIds)
    {
        return toAjax(xmDailyReportService.deleteXmDailyReportByReportIds(reportIds));
    }

    /**
     * 提交/发送日报（采摘总负责人提交日报给厂长审批）
     */
    @PreAuthorize("@ss.hasPermi('dailyreport:list')")
    @PostMapping("/send")
    public AjaxResult send(@RequestBody XmDailyReport xmDailyReport)
    {
        if (xmDailyReport.getReportId() == null || xmDailyReport.getReportId().isEmpty())
        {
            return error("日报ID不能为空");
        }
        // 先保存日报信息
        int rows = xmDailyReportService.updateXmDailyReport(xmDailyReport);
        if (rows > 0 && xmDailyReport.getDirectorId() != null)
        {
            // 提交给厂长
            xmDailyReportService.submitReportToDirector(
                xmDailyReport.getReportId(),
                xmDailyReport.getDirectorId(),
                xmDailyReport.getDirectorName()
            );
        }
        return toAjax(rows);
    }
}
