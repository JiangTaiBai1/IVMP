package com.controller;

import com.common.AjaxResult;
import com.common.BaseController;
import com.common.TableDataInfo;
import com.domain.XmExceptionReport;
import com.service.IXmExceptionReportService;
import com.utils.SecurityUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.Date;
import java.util.List;
import java.util.Map;

/**
 * 异常管理 REST API 控制器
 * 前端调用路径: /xm/exception/**
 */
@RestController
@RequestMapping("/xm/exception")
public class XmExceptionApiController extends BaseController {

    @Autowired
    private IXmExceptionReportService xmExceptionReportService;

    /**
     * 获取异常列表
     * GET /xm/exception/list
     */
    @PreAuthorize("@ss.hasPermi('exception:list')")
    @GetMapping("/list")
    public TableDataInfo list(XmExceptionReport xmExceptionReport) {
        startPage();
        List<XmExceptionReport> list = xmExceptionReportService.selectXmExceptionReportList(xmExceptionReport);
        return getDataTable(list);
    }

    /**
     * 导出异常
     * POST /xm/exception/export
     */
    @PreAuthorize("@ss.hasPermi('exception:list')")
    @PostMapping("/export")
    public AjaxResult export(@RequestBody Map<String, Object> params) {
        XmExceptionReport query = new XmExceptionReport();
        if (params.containsKey("exceptionType")) {
            query.setExceptionType(toString(params.get("exceptionType")));
        }
        List<XmExceptionReport> list = xmExceptionReportService.selectXmExceptionReportList(query);
        return AjaxResult.success(list);
    }

    /**
     * 处理异常
     * PUT /xm/exception/handle
     */
    @PreAuthorize("@ss.hasPermi('exception:list')")
    @PutMapping("/handle")
    public AjaxResult handle(@RequestBody Map<String, Object> params) {
        String exceptionId = toString(params.get("exceptionId"));
        String handlerId = SecurityUtils.getUserId();
        String handlerName = SecurityUtils.getUsername();
        String handleResult = toString(params.getOrDefault("handleRemark", ""));
        
        if (params.containsKey("status")) {
            handleResult = "状态更新: " + toString(params.get("status"));
        }
        
        return toAjax(xmExceptionReportService.handleException(exceptionId, handlerId, handlerName, handleResult));
    }

    /**
     * 获取未处理的异常
     * GET /xm/exception/unhandled
     */
    @PreAuthorize("@ss.hasPermi('exception:list')")
    @GetMapping("/unhandled")
    public AjaxResult unhandled() {
        XmExceptionReport query = new XmExceptionReport();
        query.setHandleStatus("0");
        List<XmExceptionReport> list = xmExceptionReportService.selectXmExceptionReportList(query);
        return AjaxResult.success(list);
    }

    /**
     * 获取异常详情
     * GET /xm/exception/{exceptionId}
     */
    @PreAuthorize("@ss.hasPermi('exception:list')")
    @GetMapping("/{exceptionId}")
    public AjaxResult getInfo(@PathVariable("exceptionId") String exceptionId) {
        XmExceptionReport report = xmExceptionReportService.selectXmExceptionReportByExceptionId(exceptionId);
        return AjaxResult.success(report);
    }

    /**
     * 创建异常记录
     * POST /xm/exception
     */
    @PreAuthorize("isAuthenticated()")
    @PostMapping
    public AjaxResult add(@RequestBody Map<String, Object> params) {
        XmExceptionReport report = new XmExceptionReport();
        
        String userId = SecurityUtils.getUserId();
        String userName = SecurityUtils.getUsername();
        
        report.setUserId(userId);
        report.setUserName(userName);
        report.setReportTime(new Date());
        report.setHandleStatus("0"); // 未处理
        
        if (params.containsKey("taskId")) {
            report.setAllocationId(toString(params.get("taskId")));
        }
        if (params.containsKey("exceptionType")) {
            report.setExceptionType(toString(params.get("exceptionType")));
        }
        if (params.containsKey("exceptionDetail")) {
            report.setExceptionDescription(toString(params.get("exceptionDetail")));
        }
        if (params.containsKey("remark")) {
            report.setRemark(toString(params.get("remark")));
        }
        
        return toAjax(xmExceptionReportService.insertXmExceptionReport(report));
    }

    /**
     * 更新异常记录
     * PUT /xm/exception
     */
    @PreAuthorize("@ss.hasPermi('exception:list')")
    @PutMapping
    public AjaxResult edit(@RequestBody Map<String, Object> params) {
        String exceptionId = toString(params.get("exceptionId"));
        XmExceptionReport report = xmExceptionReportService.selectXmExceptionReportByExceptionId(exceptionId);
        if (report == null) {
            return AjaxResult.error("异常记录不存在");
        }
        
        if (params.containsKey("exceptionType")) {
            report.setExceptionType(toString(params.get("exceptionType")));
        }
        if (params.containsKey("exceptionDetail")) {
            report.setExceptionDescription(toString(params.get("exceptionDetail")));
        }
        if (params.containsKey("remark")) {
            report.setRemark(toString(params.get("remark")));
        }
        if (params.containsKey("status")) {
            report.setHandleStatus(toString(params.get("status")));
        }
        
        return toAjax(xmExceptionReportService.updateXmExceptionReport(report));
    }

    /**
     * 删除异常记录
     * DELETE /xm/exception/{exceptionId}
     */
    @PreAuthorize("@ss.hasPermi('exception:list')")
    @DeleteMapping("/{exceptionId}")
    public AjaxResult remove(@PathVariable("exceptionId") String exceptionId) {
        return toAjax(xmExceptionReportService.deleteXmExceptionReportByExceptionId(exceptionId));
    }

    private String toString(Object obj) {
        return obj != null ? obj.toString() : null;
    }
}
