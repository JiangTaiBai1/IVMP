package com.controller;

import com.common.XmLog;
import com.common.AjaxResult;
import com.common.BaseController;
import com.common.TableDataInfo;
import com.domain.XmExceptionReport;
import com.common.BusinessType;
import com.service.IXmExceptionReportService;
import com.service.IXmTaskAllocationService;
import com.domain.XmTaskAllocation;
import com.utils.ExcelUtil;
import com.utils.SecurityUtils;
import com.utils.StringUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Controller;
import org.springframework.ui.ModelMap;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseBody;

import java.util.Date;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import org.springframework.security.access.prepost.PreAuthorize;

/**
 * 异常上报控制器
 */
@Controller
@RequestMapping("/exception/report")
public class XmExceptionReportController extends BaseController {
    @Autowired
    private IXmExceptionReportService xmExceptionReportService;

    @Autowired
    private IXmTaskAllocationService xmTaskAllocationService;

    @PreAuthorize("@ss.hasPermi('exception:list')")
    @GetMapping("/list")
    public String list(XmExceptionReport xmExceptionReport, ModelMap mmap) {
        List<XmExceptionReport> list = xmExceptionReportService.selectXmExceptionReportList(xmExceptionReport);
        mmap.put("list", list);
        return "exception/report/list";
    }

    @PreAuthorize("@ss.hasPermi('exception:list')")
    @GetMapping("/add")
    public String add(ModelMap mmap) {
        // 获取任务分配列表
        List<XmTaskAllocation> allocations = xmTaskAllocationService.selectXmTaskAllocationList(new XmTaskAllocation());
        mmap.put("allocations", allocations);

        return "exception/report/add";
    }

    @PreAuthorize("isAuthenticated()")
    @PostMapping("/add")
    @ResponseBody
    public String add(XmExceptionReport xmExceptionReport) {
        int rows = xmExceptionReportService.insertXmExceptionReport(xmExceptionReport);
        return rows > 0 ? "success" : "error";
    }

    @PreAuthorize("@ss.hasPermi('exception:list')")
    @GetMapping("/edit/{exceptionId}")
    public String edit(@PathVariable("exceptionId") String exceptionId, ModelMap mmap) {
        XmExceptionReport exceptionReport = xmExceptionReportService.selectXmExceptionReportByExceptionId(exceptionId);
        mmap.put("exceptionReport", exceptionReport);

        // 获取任务分配列表
        List<XmTaskAllocation> allocations = xmTaskAllocationService.selectXmTaskAllocationList(new XmTaskAllocation());
        mmap.put("allocations", allocations);

        return "exception/report/edit";
    }

    @PreAuthorize("isAuthenticated()")
    @PostMapping("/edit")
    @ResponseBody
    public String edit(XmExceptionReport xmExceptionReport) {
        int rows = xmExceptionReportService.updateXmExceptionReport(xmExceptionReport);
        return rows > 0 ? "success" : "error";
    }

    @PreAuthorize("isAuthenticated()")
    @PostMapping("/remove")
    @ResponseBody
    public String remove(String[] exceptionIds) {
        int rows = xmExceptionReportService.deleteXmExceptionReportByExceptionIds(exceptionIds);
        return rows > 0 ? "success" : "error";
    }

    @PreAuthorize("isAuthenticated()")
    @PostMapping("/export")
    @ResponseBody
    public void export(XmExceptionReport xmExceptionReport) {
        List<XmExceptionReport> list = xmExceptionReportService.selectXmExceptionReportList(xmExceptionReport);
        ExcelUtil<XmExceptionReport> util = new ExcelUtil<XmExceptionReport>(XmExceptionReport.class);
        util.exportExcel(list, "异常上报");
    }

    // 新增异常处理页面
    @PreAuthorize("@ss.hasPermi('exception:list')")
    @GetMapping("/handle/{exceptionId}")
    public String handle(@PathVariable("exceptionId") String exceptionId, ModelMap mmap) {
        XmExceptionReport exceptionReport = xmExceptionReportService.selectXmExceptionReportByExceptionId(exceptionId);
        mmap.put("exceptionReport", exceptionReport);
        return "exception/report/handle";
    }

    @PreAuthorize("isAuthenticated()")
    @PostMapping("/handle")
    @ResponseBody
    public String handle(String exceptionId, String handlerId, String handlerName, String handleResult) {
        int rows = xmExceptionReportService.handleException(exceptionId, handlerId, handlerName, handleResult);
        return rows > 0 ? "success" : "error";
    }

    @PreAuthorize("isAuthenticated()")
    @PostMapping("/ignore")
    @ResponseBody
    public String ignore(String exceptionId, String handlerId, String handlerName) {
        int rows = xmExceptionReportService.ignoreException(exceptionId, handlerId, handlerName);
        return rows > 0 ? "success" : "error";
    }

    // 新增未处理异常列表页面
    @PreAuthorize("@ss.hasPermi('exception:list')")
    @GetMapping("/unhandled")
    public String unhandled(ModelMap mmap) {
        List<XmExceptionReport> list = xmExceptionReportService.selectUnHandledExceptions();
        mmap.put("list", list);
        return "exception/report/unhandled";
    }

    // 新增个人异常上报记录页面
    @PreAuthorize("@ss.hasPermi('exception:list')")
    @GetMapping("/personal")
    public String personal(ModelMap mmap) {
        // 这里需要获取当前登录用户ID
        String userId = "current_user_id";
        List<XmExceptionReport> list = xmExceptionReportService.selectXmExceptionReportList(new XmExceptionReport());
        mmap.put("list", list);
        return "exception/report/personal";
    }

    @PreAuthorize("@ss.hasPermi('exception:list')")
    @GetMapping("/api/list")
    @ResponseBody
    @XmLog(moduleName = "异常上报", businessType = BusinessType.OTHER, content = "查询异常工单列表")
    public TableDataInfo apiList(XmExceptionReport xmExceptionReport) {
        startPage();
        List<XmExceptionReport> list = xmExceptionReportService.selectXmExceptionReportList(xmExceptionReport);
        return getDataTable(list);
    }

    @PreAuthorize("@ss.hasPermi('exception:list')")
    @GetMapping("/api/{exceptionId}")
    @ResponseBody
    @XmLog(moduleName = "异常上报", businessType = BusinessType.OTHER, content = "查询异常工单详情")
    public AjaxResult apiDetail(@PathVariable("exceptionId") String exceptionId) {
        return success(xmExceptionReportService.selectXmExceptionReportByExceptionId(exceptionId));
    }

    @PreAuthorize("isAuthenticated()")
    @PostMapping("/api")
    @ResponseBody
    @XmLog(moduleName = "异常上报", businessType = BusinessType.INSERT, content = "创建异常工单")
    public AjaxResult apiCreate(@RequestBody XmExceptionReport xmExceptionReport) {
        if (StringUtils.isBlank(xmExceptionReport.getUserId())) {
            xmExceptionReport.setUserId(SecurityUtils.getUsername());
        }
        if (StringUtils.isBlank(xmExceptionReport.getUserName())) {
            xmExceptionReport
                    .setUserName(StringUtils.defaultIfBlank(SecurityUtils.getNickName(), SecurityUtils.getUsername()));
        }

        int rows = xmExceptionReportService.insertXmExceptionReport(xmExceptionReport);
        if (rows <= 0) {
            return error("异常工单创建失败");
        }

        XmExceptionReport saved = xmExceptionReportService
                .selectXmExceptionReportByExceptionId(xmExceptionReport.getExceptionId());
        return success(saved);
    }

    @PreAuthorize("isAuthenticated()")
    @PostMapping("/api/process")
    @ResponseBody
    @XmLog(moduleName = "异常上报", businessType = BusinessType.UPDATE, content = "处理异常工单")
    public AjaxResult apiProcess(@RequestBody Map<String, String> params) {
        String exceptionId = params.get("exceptionId");
        String handleStatus = params.get("handleStatus");
        String handlerId = StringUtils.defaultIfBlank(params.get("handlerId"), SecurityUtils.getUsername());
        String handlerName = StringUtils.defaultIfBlank(params.get("handlerName"),
                StringUtils.defaultIfBlank(SecurityUtils.getNickName(), handlerId));
        String handleResult = params.get("handleResult");

        if (StringUtils.isBlank(exceptionId)) {
            return error("异常工单 ID 不能为空");
        }

        XmExceptionReport update = new XmExceptionReport();
        update.setExceptionId(exceptionId);
        update.setHandleStatus(StringUtils.defaultIfBlank(handleStatus, "1"));
        update.setHandlerId(handlerId);
        update.setHandlerName(handlerName);
        update.setHandleResult(handleResult);
        update.setHandleTime(new Date());
        update.setUpdateTime(new Date());

        int rows = xmExceptionReportService.updateXmExceptionReport(update);
        if (rows <= 0) {
            return error("异常工单处理失败");
        }

        XmExceptionReport saved = xmExceptionReportService.selectXmExceptionReportByExceptionId(exceptionId);
        return success(saved);
    }

    @PreAuthorize("@ss.hasPermi('exception:list')")
    @GetMapping("/api/unhandled")
    @ResponseBody
    @XmLog(moduleName = "异常上报", businessType = BusinessType.OTHER, content = "查询待处理异常工单")
    public AjaxResult apiUnhandled() {
        Map<String, Object> result = new HashMap<>();
        List<XmExceptionReport> list = xmExceptionReportService.selectUnHandledExceptions();
        result.put("rows", list);
        result.put("total", list.size());
        return success(result);
    }
}

