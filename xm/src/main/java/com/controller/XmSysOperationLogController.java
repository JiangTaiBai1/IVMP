package com.controller;

import java.time.LocalDate;
import java.time.ZoneId;
import java.util.Date;
import java.util.List;
import java.util.Map;

import com.common.*;
import com.domain.*;
import com.service.*;
import com.utils.ExcelUtil;
import com.utils.SecurityUtils;
import com.utils.StringUtils;
import javax.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import com.domain.vo.XmFinanceProfitLossVo;
/**
 * 系统操作日志Controller
 *
 * @author HanderHuo
 * @date 2026-02-13
 */
@RestController
@RequestMapping("/xm/log")
public class XmSysOperationLogController extends BaseController
{
    @Autowired
    private IXmSysOperationLogService xmSysOperationLogService;

    /**
     * 查询系统操作日志列表（管理端）
     */
    @PreAuthorize("@ss.hasPermi('syslog:list')")
    @XmLog(moduleName = "系统操作日志", businessType = BusinessType.OTHER, content = "查询操作日志列表")
    @GetMapping("/list")
    public TableDataInfo list(XmSysOperationLog xmSysOperationLog)
    {
        startPage();
        List<XmSysOperationLog> list = xmSysOperationLogService.selectXmSysOperationLogList(xmSysOperationLog);
        return getDataTable(list);
    }

    /**
     * 导出系统操作日志列表（管理端）
     */
    @PreAuthorize("@ss.hasPermi('syslog:export')")
    @XmLog(moduleName = "系统操作日志", businessType = BusinessType.EXPORT, content = "导出操作日志数据")
    @PostMapping("/export")
    public void export(HttpServletResponse response, XmSysOperationLog xmSysOperationLog)
    {
        List<XmSysOperationLog> list = xmSysOperationLogService.selectXmSysOperationLogList(xmSysOperationLog);
        ExcelUtil<XmSysOperationLog> util = new ExcelUtil<XmSysOperationLog>(XmSysOperationLog.class);
        util.exportExcel((javax.servlet.http.HttpServletResponse) response, list, "系统操作日志数据");
    }

    /**
     * 获取系统操作日志详细信息（管理端）
     */
    @PreAuthorize("@ss.hasPermi('syslog:query')")
    @XmLog(moduleName = "系统操作日志", businessType = BusinessType.OTHER, content = "查看操作日志详情")
    @GetMapping(value = "/{logId}")
    public AjaxResult getInfo(@PathVariable("logId") String logId)
    {
        return success(xmSysOperationLogService.selectXmSysOperationLogByLogId(logId));
    }

    /**
     * 新增系统操作日志（管理端）
     */
    @PreAuthorize("@ss.hasPermi('syslog:add')")
    @XmLog(moduleName = "系统操作日志", businessType = BusinessType.INSERT, content = "新增操作日志")
    @PostMapping
    public AjaxResult add(@RequestBody XmSysOperationLog xmSysOperationLog)
    {
        return toAjax(xmSysOperationLogService.insertXmSysOperationLog(xmSysOperationLog));
    }

    /**
     * 修改系统操作日志（管理端）
     */
    @PreAuthorize("@ss.hasPermi('syslog:edit')")
    @XmLog(moduleName = "系统操作日志", businessType = BusinessType.UPDATE, content = "修改操作日志")
    @PutMapping
    public AjaxResult edit(@RequestBody XmSysOperationLog xmSysOperationLog)
    {
        return toAjax(xmSysOperationLogService.updateXmSysOperationLog(xmSysOperationLog));
    }

    /**
     * 删除系统操作日志（管理端）
     */
    @PreAuthorize("@ss.hasPermi('syslog:delete')")
    @XmLog(moduleName = "系统操作日志", businessType = BusinessType.DELETE, content = "删除操作日志")
    @DeleteMapping("/{logIds}")
    public AjaxResult remove(@PathVariable String[] logIds)
    {
        return toAjax(xmSysOperationLogService.deleteXmSysOperationLogByLogIds(logIds));
    }
}