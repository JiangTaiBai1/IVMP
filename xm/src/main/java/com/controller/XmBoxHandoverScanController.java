package com.controller;

import java.util.Date;
import java.util.List;
import java.util.Map;

import com.common.*;
import com.domain.XmAttendanceRecord;
import com.domain.XmBoxHandoverScan;
import com.domain.XmSysUser;
import com.service.IXmAttendanceRecordService;
import com.service.IXmBoxHandoverScanService;
import com.service.IXmSysUserService;
import com.utils.ExcelUtil;
import com.utils.SecurityUtils;
import com.utils.StringUtils;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import javax.servlet.http.HttpServletResponse;

/**
 * 扫码交接Controller
 */
@RestController
@RequestMapping("/xm/handover/scan")
public class XmBoxHandoverScanController extends BaseController
{
    @Autowired
    private IXmBoxHandoverScanService xmBoxHandoverScanService;

    @Autowired
    private IXmSysUserService xmSysUserService;

    /**
     * 获取当前登录的 XM 员工信息，若未登记则抛异常
     */
    private XmSysUser getCurrentXmUserOrThrow()
    {
        String account = SecurityUtils.getUsername();
        XmSysUser xmUser = xmSysUserService.selectXmSysUserByAccount(account);
        if (xmUser == null || StringUtils.isBlank(xmUser.getUserId()))
        {
            throw new IllegalStateException("当前登录账号未在 XM 员工表中登记：account=" + account);
        }
        return xmUser;
    }

    /**
     * 查询扫码交接列表（管理端）
     */
    @PreAuthorize("@ss.hasPermi('handover:list')")
    @XmLog(moduleName = "扫码交接", businessType = BusinessType.OTHER, content = "查询扫码交接列表")
    @GetMapping("/list")
    public TableDataInfo list(XmBoxHandoverScan xmBoxHandoverScan)
    {
        startPage();
        List<XmBoxHandoverScan> list = xmBoxHandoverScanService.selectXmBoxHandoverScanList(xmBoxHandoverScan);
        return getDataTable(list);
    }

    /**
     * 导出扫码交接数据（管理端）
     */
    @PreAuthorize("@ss.hasPermi('handover:export')")
    @XmLog(moduleName = "扫码交接", businessType = BusinessType.EXPORT, content = "导出扫码交接数据")
    @PostMapping("/export")
    public void export(HttpServletResponse response, XmBoxHandoverScan xmBoxHandoverScan)
    {
        List<XmBoxHandoverScan> list = xmBoxHandoverScanService.selectXmBoxHandoverScanList(xmBoxHandoverScan);
        ExcelUtil<XmBoxHandoverScan> util = new ExcelUtil<XmBoxHandoverScan>(XmBoxHandoverScan.class);
        util.exportExcel((javax.servlet.http.HttpServletResponse) response, list, "扫码交接数据");
    }

    /**
     * 获取扫码交接详细信息（管理端）
     */
    @PreAuthorize("@ss.hasPermi('handover:query')")
    @XmLog(moduleName = "扫码交接", businessType = BusinessType.OTHER, content = "查看扫码交接详情")
    @GetMapping(value = "/{scanId}")
    public AjaxResult getInfo(@PathVariable("scanId") String scanId)
    {
        return success(xmBoxHandoverScanService.selectXmBoxHandoverScanByScanId(scanId));
    }

    /**
     * 扫码交接（员工端核心操作，仅需登录）
     * 此接口会同步更新箱单当前持有人/箱状态
     */
    @PreAuthorize("isAuthenticated()")
    @XmLog(moduleName = "扫码交接", businessType = BusinessType.INSERT, content = "扫码交接")
    @PostMapping("/handover")
    public AjaxResult handover(@RequestBody XmBoxHandoverScan xmBoxHandoverScan)
    {
        if (StringUtils.isBlank(xmBoxHandoverScan.getScanUserId()))
        {
            XmSysUser xmUser = getCurrentXmUserOrThrow();
            xmBoxHandoverScan.setScanUserId(xmUser.getUserId());
        }
        return toAjax(xmBoxHandoverScanService.handoverScan(xmBoxHandoverScan));
    }

    /**
     * 新增扫码交接记录（管理端手动录入）
     */
    @PreAuthorize("@ss.hasPermi('handover:add')")
    @XmLog(moduleName = "扫码交接", businessType = BusinessType.INSERT, content = "新增扫码交接记录")
    @PostMapping
    public AjaxResult add(@RequestBody XmBoxHandoverScan xmBoxHandoverScan)
    {
        return toAjax(xmBoxHandoverScanService.insertXmBoxHandoverScan(xmBoxHandoverScan));
    }

    /**
     * 修改扫码交接记录（管理端）
     */
    @PreAuthorize("@ss.hasPermi('handover:edit')")
    @XmLog(moduleName = "扫码交接", businessType = BusinessType.UPDATE, content = "修改扫码交接记录")
    @PutMapping
    public AjaxResult edit(@RequestBody XmBoxHandoverScan xmBoxHandoverScan)
    {
        return toAjax(xmBoxHandoverScanService.updateXmBoxHandoverScan(xmBoxHandoverScan));
    }

    /**
     * 删除扫码交接记录（管理端）
     */
    @PreAuthorize("@ss.hasPermi('handover:delete')")
    @XmLog(moduleName = "扫码交接", businessType = BusinessType.DELETE, content = "删除扫码交接记录")
    @DeleteMapping("/{scanIds}")
    public AjaxResult remove(@PathVariable String[] scanIds)
    {
        return toAjax(xmBoxHandoverScanService.deleteXmBoxHandoverScanByScanIds(scanIds));
    }
}