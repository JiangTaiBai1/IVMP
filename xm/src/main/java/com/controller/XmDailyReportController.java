package com.controller;

import com.common.AjaxResult;
import com.common.BaseController;
import com.common.XmLog;
import com.common.BusinessType;
import com.domain.XmDailyReport;
import com.service.IXmDailyReportService;
import com.utils.SecurityUtils;
import com.utils.DateUtils;
import com.utils.StringUtils;
import com.utils.ExcelUtil;
import com.utils.IdUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.stereotype.Controller;
import org.springframework.ui.ModelMap;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.Date;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;

/**
 * 日报上报控制器
 */
@Controller
@RequestMapping("/daily/report")
public class XmDailyReportController extends BaseController
{
    @Autowired
    private IXmDailyReportService xmDailyReportService;

    @GetMapping("/list")
    @PreAuthorize("@ss.hasPermi('dailyreport:list')")
    @XmLog(moduleName = "日报上报", businessType = BusinessType.OTHER, content = "查询日报列表")
    public String list(XmDailyReport xmDailyReport, ModelMap mmap)
    {
        List<XmDailyReport> list = xmDailyReportService.selectXmDailyReportList(xmDailyReport);
        mmap.put("list", list);
        return "daily/report/list";
    }

    @GetMapping("/add")
    @PreAuthorize("@ss.hasPermi('dailyreport:list')")
    public String add(ModelMap mmap)
    {
        // 生成当日日报模板
        XmDailyReport report = new XmDailyReport();
        report.setReportDate(new Date());
        report.setReporterId(SecurityUtils.getUsername());
        report.setReporterName(SecurityUtils.getNickName());
        mmap.put("report", report);
        return "daily/report/add";
    }

    @PostMapping("/add")
    @ResponseBody
    @PreAuthorize("@ss.hasPermi('dailyreport:list')")
    @XmLog(moduleName = "日报上报", businessType = BusinessType.INSERT, content = "新增日报")
    public AjaxResult add(XmDailyReport xmDailyReport)
    {
        return toAjax(xmDailyReportService.insertXmDailyReport(xmDailyReport));
    }

    @GetMapping("/edit/{reportId}")
    @PreAuthorize("@ss.hasPermi('dailyreport:list')")
    public String edit(@PathVariable("reportId") String reportId, ModelMap mmap)
    {
        XmDailyReport report = xmDailyReportService.selectXmDailyReportByReportId(reportId);
        mmap.put("report", report);
        return "daily/report/edit";
    }

    @PostMapping("/edit")
    @ResponseBody
    @PreAuthorize("@ss.hasPermi('dailyreport:list')")
    @XmLog(moduleName = "日报上报", businessType = BusinessType.UPDATE, content = "修改日报")
    public AjaxResult edit(XmDailyReport xmDailyReport)
    {
        return toAjax(xmDailyReportService.updateXmDailyReport(xmDailyReport));
    }

    @PostMapping("/remove")
    @ResponseBody
    @PreAuthorize("@ss.hasPermi('dailyreport:list')")
    @XmLog(moduleName = "日报上报", businessType = BusinessType.DELETE, content = "删除日报")
    public AjaxResult remove(String[] reportIds)
    {
        return toAjax(xmDailyReportService.deleteXmDailyReportByReportIds(reportIds));
    }

    @PostMapping("/export")
    @PreAuthorize("@ss.hasPermi('dailyreport:list')")
    @XmLog(moduleName = "日报上报", businessType = BusinessType.EXPORT, content = "导出日报")
    public void export(XmDailyReport xmDailyReport)
    {
        List<XmDailyReport> list = xmDailyReportService.selectXmDailyReportList(xmDailyReport);
        ExcelUtil<XmDailyReport> util = new ExcelUtil<XmDailyReport>(XmDailyReport.class);
        util.exportExcel(list, "日报上报");
    }

    // 个人日报记录页面
    @GetMapping("/personal")
    @PreAuthorize("@ss.hasPermi('dailyreport:list')")
    @XmLog(moduleName = "日报上报", businessType = BusinessType.OTHER, content = "查询个人日报")
    public String personal(ModelMap mmap)
    {
        // 获取当前登录用户ID
        String reporterId = SecurityUtils.getUsername();
        Date startDate = DateUtils.addDays(new Date(), -30); // 显示最近30天
        Date endDate = new Date();
        // 这里需要在IXmDailyReportService中添加selectByReporterIdAndTimeRange方法
        // List<XmDailyReport> list = xmDailyReportService.selectByReporterIdAndTimeRange(reporterId, startDate, endDate);
        // 暂时使用默认列表
        List<XmDailyReport> list = xmDailyReportService.selectXmDailyReportList(new XmDailyReport());
        mmap.put("list", list);
        return "daily/report/personal";
    }

    // 日报详情页面
    @GetMapping("/detail/{reportId}")
    @PreAuthorize("@ss.hasPermi('dailyreport:list')")
    @XmLog(moduleName = "日报上报", businessType = BusinessType.OTHER, content = "查看日报详情")
    public String detail(@PathVariable("reportId") String reportId, ModelMap mmap)
    {
        XmDailyReport report = xmDailyReportService.selectXmDailyReportByReportId(reportId);
        mmap.put("report", report);
        return "daily/report/detail";
    }

    // 日报复盘页面
    @GetMapping("/review")
    @PreAuthorize("@ss.hasPermi('dailyreport:list')")
    @XmLog(moduleName = "日报上报", businessType = BusinessType.OTHER, content = "生成日报复盘")
    public String review(ModelMap mmap)
    {
        // 生成当日日报复盘
        String reporterId = SecurityUtils.getUsername();
        String reporterName = SecurityUtils.getNickName();
        Date reportDate = new Date();
        XmDailyReport report = xmDailyReportService.generateDailyReview(reporterId, reporterName, reportDate);
        mmap.put("report", report);
        return "daily/report/review";
    }

    @PostMapping("/review")
    @ResponseBody
    @PreAuthorize("@ss.hasPermi('dailyreport:list')")
    @XmLog(moduleName = "日报上报", businessType = BusinessType.INSERT, content = "保存日报复盘")
    public AjaxResult review(XmDailyReport xmDailyReport)
    {
        return toAjax(xmDailyReportService.insertXmDailyReport(xmDailyReport));
    }

    // 提交日报给厂长功能
    @PostMapping("/submit-to-director")
    @ResponseBody
    @PreAuthorize("@ss.hasPermi('dailyreport:list')")
    @XmLog(moduleName = "日报上报", businessType = BusinessType.UPDATE, content = "提交日报给厂长")
    public AjaxResult submitToDirector(String reportId, String directorId, String directorName)
    {
        return toAjax(xmDailyReportService.submitReportToDirector(reportId, directorId, directorName));
    }

    // 确认设备状态页面
    @GetMapping("/confirm-equipment")
    @PreAuthorize("@ss.hasPermi('dailyreport:list')")
    public String confirmEquipment(ModelMap mmap)
    {
        Date reportDate = new Date();
        mmap.put("reportDate", reportDate);
        return "daily/report/confirm-equipment";
    }

    @PostMapping("/confirm-equipment")
    @ResponseBody
    @PreAuthorize("@ss.hasPermi('dailyreport:list')")
    @XmLog(moduleName = "日报上报", businessType = BusinessType.UPDATE, content = "确认设备状态")
    public AjaxResult confirmEquipment(Date reportDate)
    {
        return toAjax(xmDailyReportService.confirmEquipmentStatus(reportDate));
    }

    // 数据汇总页面
    @GetMapping("/summary")
    @PreAuthorize("@ss.hasPermi('dailyreport:list')")
    @XmLog(moduleName = "日报上报", businessType = BusinessType.OTHER, content = "查看数据汇总")
    public String summary(ModelMap mmap)
    {
        Date reportDate = new Date();
        String harvestSummary = xmDailyReportService.summaryHarvestData(reportDate);
        String exceptionSummary = xmDailyReportService.summaryExceptions(reportDate);
        String tomorrowPlan = xmDailyReportService.generateTomorrowPlan(reportDate);
        
        mmap.put("harvestSummary", harvestSummary);
        mmap.put("exceptionSummary", exceptionSummary);
        mmap.put("tomorrowPlan", tomorrowPlan);
        return "daily/report/summary";
    }
    
    @PostMapping("/auto-submit")
    @PreAuthorize("@ss.hasPermi('dailyreport:list')")
    @XmLog(moduleName = "日报上报", businessType = BusinessType.INSERT, content = "一键提交日报")
    @ResponseBody
    public AjaxResult autoSubmitDailyReport(@RequestBody Map<String, Object> params)
    {
        String reportDate = (String) params.get("reportDate");
        String reviewContent = (String) params.get("reviewContent");
        
        Date date = new Date();
        if (reportDate != null && !reportDate.isEmpty()) {
            try {
                java.text.SimpleDateFormat sdf = new java.text.SimpleDateFormat("yyyy-MM-dd");
                date = sdf.parse(reportDate);
            } catch (Exception e) {
                date = new Date();
            }
        }
        
        Map<String, Object> summaryData = new HashMap<>();
        
        summaryData.put("harvestSummary", xmDailyReportService.summaryHarvestData(date));
        summaryData.put("exceptionSummary", xmDailyReportService.summaryExceptions(date));
        
        XmDailyReport report = new XmDailyReport();
        report.setReportId(IdUtils.fastUUID());
        report.setReportDate(date);
        report.setReportType("daily");
        report.setReporterId(SecurityUtils.getUsername());
        report.setReportContent(reviewContent != null ? reviewContent : "");
        report.setWorkSummary(summaryData.toString());
        report.setReportStatus("1");
        report.setCreateTime(new Date());
        
        int rows = xmDailyReportService.insertXmDailyReport(report);
        
        if (rows > 0) {
            return AjaxResult.success("日报提交成功").put("data", summaryData);
        } else {
            return AjaxResult.error("日报提交失败");
        }
    }
    
    @GetMapping("/director-dashboard")
    @XmLog(moduleName = "日报上报", businessType = BusinessType.OTHER, content = "采摘总负责人看板")
    @ResponseBody
    public AjaxResult getDirectorDashboard()
    {
        Map<String, Object> dashboard = new HashMap<>();
        
        Date today = new Date();
        
        dashboard.put("harvestSummary", xmDailyReportService.summaryHarvestData(today));
        dashboard.put("exceptionSummary", xmDailyReportService.summaryExceptions(today));
        
        List<XmDailyReport> todayReports = xmDailyReportService.selectXmDailyReportList(
            new XmDailyReport() {{ setReportDate(today); }}
        );
        dashboard.put("todayReportCount", todayReports.size());
        
        return AjaxResult.success(dashboard);
    }
    // ========== 移动端接口 ==========

    /**
     * 采摘工上报 - 每日采摘量、坏果、照片
     */
    @PostMapping("/harvester/submit")
    @ResponseBody
    @XmLog(moduleName = "日报上报", businessType = BusinessType.INSERT, content = "采摘工上报")
    public AjaxResult submitHarvesterReport(@RequestBody Map<String, Object> params) {
        Double harvestQuantity = Double.valueOf(params.get("harvestQuantity").toString());
        Double badFruitQuantity = Double.valueOf(params.get("badFruitQuantity").toString());
        String photoUrls = (String) params.get("photoUrls");

        XmDailyReport report = new XmDailyReport();
        report.setReportId(IdUtils.fastUUID());
        report.setReportDate(new Date());
        report.setReportType("harvester_daily");
        report.setReporterId(SecurityUtils.getUsername());
        report.setHarvesterCount(harvestQuantity.intValue());
        report.setExceptionSituation("坏果数量: " + badFruitQuantity);
        report.setStageSummary("采摘量: " + harvestQuantity + "kg, 坏果: " + badFruitQuantity + "kg");
        report.setWorkSummary(photoUrls);
        report.setReportStatus("0");
        report.setCreateTime(new Date());

        return toAjax(xmDailyReportService.insertXmDailyReport(report));
    }

    /**
     * 无人机操作员上报 - 飞行日志、设备异常
     */
    @PostMapping("/drone/submit")
    @ResponseBody
    @XmLog(moduleName = "日报上报", businessType = BusinessType.INSERT, content = "无人机操作员上报")
    public AjaxResult submitDroneReport(@RequestBody Map<String, Object> params) {
        String flightLog = (String) params.get("flightLog");
        String deviceException = (String) params.get("deviceException");
        String exceptionLevel = (String) params.get("exceptionLevel");

        XmDailyReport report = new XmDailyReport();
        report.setReportId(IdUtils.fastUUID());
        report.setReportDate(new Date());
        report.setReportType("drone_daily");
        report.setReporterId(SecurityUtils.getUsername());
        report.setDroneOperatorCount(1);
        report.setStageSummary("飞行日志: " + flightLog);
        report.setExceptionSituation(deviceException);
        report.setHandlingMeasures(exceptionLevel);
        report.setReportStatus("0");
        report.setCreateTime(new Date());

        int rows = xmDailyReportService.insertXmDailyReport(report);

        // 异常需即时上报
        if (StringUtils.isNotBlank(deviceException) && "high".equals(exceptionLevel)) {
            // 推送给采摘总负责人
        }

        return toAjax(rows);
    }

    /**
     * 采摘总负责人上报 - 日报（重量、坏果、工作陈述）
     */
    @PostMapping("/director/submit")
    @ResponseBody
    @XmLog(moduleName = "日报上报", businessType = BusinessType.INSERT, content = "采摘总负责人日报")
    public AjaxResult submitDirectorReport(@RequestBody Map<String, Object> params) {
        Double totalWeight = Double.valueOf(params.get("totalWeight").toString());
        Double badFruitWeight = Double.valueOf(params.get("badFruitWeight").toString());
        String workReview = (String) params.get("workReview");

        XmDailyReport report = new XmDailyReport();
        report.setReportId(IdUtils.fastUUID());
        report.setReportDate(new Date());
        report.setReportType("director_daily");
        report.setReporterId(SecurityUtils.getUsername());
        report.setReporterName(SecurityUtils.getNickName());
        report.setStageSummary("总重量: " + totalWeight + "kg, 坏果: " + badFruitWeight + "kg");
        report.setReportContent(workReview);
        report.setReportStatus("1"); // 需厂长审批
        report.setCreateTime(new Date());

        return toAjax(xmDailyReportService.insertXmDailyReport(report));
    }

    /**
     * 分果员上报 - 各等级重量、次果重量
     */
    @PostMapping("/sorter/submit")
    @ResponseBody
    @XmLog(moduleName = "日报上报", businessType = BusinessType.INSERT, content = "分果员上报")
    public AjaxResult submitSorterReport(@RequestBody Map<String, Object> params) {
        Double gradeAWeight = Double.valueOf(params.get("gradeAWeight").toString());
        Double gradeBWeight = Double.valueOf(params.get("gradeBWeight").toString());
        Double gradeCWeight = Double.valueOf(params.get("gradeCWeight").toString());
        Double secondFruitWeight = Double.valueOf(params.get("secondFruitWeight").toString());

        XmDailyReport report = new XmDailyReport();
        report.setReportId(IdUtils.fastUUID());
        report.setReportDate(new Date());
        report.setReportType("sorter_daily");
        report.setReporterId(SecurityUtils.getUsername());
        report.setStageSummary("A级: " + gradeAWeight + "kg, B级: " + gradeBWeight + "kg, C级: " + gradeCWeight + "kg, 次果: " + secondFruitWeight + "kg");
        report.setReportStatus("0");
        report.setCreateTime(new Date());

        return toAjax(xmDailyReportService.insertXmDailyReport(report));
    }

    /**
     * 分果厂合作方上报 - 分果结果、产能上报、对账确认
     */
    @PostMapping("/partner/submit")
    @ResponseBody
    @XmLog(moduleName = "日报上报", businessType = BusinessType.INSERT, content = "分果厂合作方上报")
    public AjaxResult submitPartnerReport(@RequestBody Map<String, Object> params) {
        String sortingResult = (String) params.get("sortingResult");
        Double capacity = Double.valueOf(params.get("capacity").toString());
        String reconciliationConfirm = (String) params.get("reconciliationConfirm");

        XmDailyReport report = new XmDailyReport();
        report.setReportId(IdUtils.fastUUID());
        report.setReportDate(new Date());
        report.setReportType("partner_daily");
        report.setReporterId(SecurityUtils.getUsername());
        report.setStageSummary("分果结果: " + sortingResult + ", 产能: " + capacity + "kg");
        report.setReportContent("对账确认: " + reconciliationConfirm);
        report.setReportStatus("1"); // 需厂长知晓
        report.setCreateTime(new Date());

        return toAjax(xmDailyReportService.insertXmDailyReport(report));
    }

    /**
     * 财务人员上报 - 周报（收支汇总、成本分析）
     */
    @PostMapping("/finance/weekly-submit")
    @ResponseBody
    @XmLog(moduleName = "周报上报", businessType = BusinessType.INSERT, content = "财务人员周报")
    public AjaxResult submitFinanceWeeklyReport(@RequestBody Map<String, Object> params) {
        BigDecimal totalIncome = new BigDecimal(params.get("totalIncome").toString());
        BigDecimal totalExpense = new BigDecimal(params.get("totalExpense").toString());
        String costAnalysis = (String) params.get("costAnalysis");
        String weekRange = (String) params.get("weekRange");

        XmDailyReport report = new XmDailyReport();
        report.setReportId(IdUtils.fastUUID());
        report.setReportDate(new Date());
        report.setReportType("finance_weekly");
        report.setReporterId(SecurityUtils.getUsername());
        report.setStageSummary("周次: " + weekRange + ", 收入: " + totalIncome + ", 支出: " + totalExpense + ", 利润: " + totalIncome.subtract(totalExpense));
        report.setReportContent("成本分析: " + costAnalysis);
        report.setReportStatus("1"); // 需厂长审批
        report.setCreateTime(new Date());

        return toAjax(xmDailyReportService.insertXmDailyReport(report));
    }

    /**
     * 获取我的上报记录
     */
    @GetMapping("/my-reports")
    @ResponseBody
    @XmLog(moduleName = "日报上报", businessType = BusinessType.OTHER, content = "查看我的上报")
    public AjaxResult getMyReports(@RequestParam(defaultValue = "30") Integer days) {
        String reporterId = SecurityUtils.getUsername();
        XmDailyReport query = new XmDailyReport();
        query.setReporterId(reporterId);
        List<XmDailyReport> list = xmDailyReportService.selectXmDailyReportList(query);
        return success(list);
    }

    /**
     * 获取待处理的上报（厂长/负责人可见）
     */
    @GetMapping("/pending-reports")
    @ResponseBody
    @XmLog(moduleName = "日报上报", businessType = BusinessType.OTHER, content = "查看待处理上报")
    public AjaxResult getPendingReports() {
        XmDailyReport query = new XmDailyReport();
        query.setReportStatus("1");
        List<XmDailyReport> list = xmDailyReportService.selectXmDailyReportList(query);
        return success(list);
    }

    /**
     * 审批/处理上报
     */
    @PostMapping("/process")
    @ResponseBody
    @XmLog(moduleName = "日报上报", businessType = BusinessType.UPDATE, content = "处理上报")
    public AjaxResult processReport(@RequestBody Map<String, String> params) {
        String reportId = params.get("reportId");
        String processResult = params.get("processResult");
        String status = params.get("status");

        XmDailyReport report = new XmDailyReport();
        report.setReportId(reportId);
        report.setReportStatus(status);
        report.setHandlingMeasures(processResult);
        report.setUpdateTime(new Date());

        return toAjax(xmDailyReportService.updateXmDailyReport(report));
    }
}