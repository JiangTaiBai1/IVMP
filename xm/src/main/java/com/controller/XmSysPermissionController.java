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
 * 系统权限Controller
 *
 * @author HanderHuo
 * @date 2026-02-13
 */
@RestController
@RequestMapping("/xm/permission")
public class XmSysPermissionController extends BaseController
{
    @Autowired
    private IXmSysPermissionService xmSysPermissionService;

    /**
     * 查询系统权限列表（管理端）
     */
    @PreAuthorize("@ss.hasPermi('xm:permission:list')")
    @XmLog(moduleName = "系统权限", businessType = BusinessType.OTHER, content = "查询权限列表")
    @GetMapping("/list")
    public TableDataInfo list(XmSysPermission xmSysPermission)
    {
        startPage();
        List<XmSysPermission> list = xmSysPermissionService.selectXmSysPermissionList(xmSysPermission);
        return getDataTable(list);
    }

    /**
     * 导出系统权限列表（管理端）
     */
    @PreAuthorize("@ss.hasPermi('xm:permission:export')")
    @XmLog(moduleName = "系统权限", businessType = BusinessType.EXPORT, content = "导出权限数据")
    @PostMapping("/export")
    public void export(HttpServletResponse response, XmSysPermission xmSysPermission)
    {
        List<XmSysPermission> list = xmSysPermissionService.selectXmSysPermissionList(xmSysPermission);
        ExcelUtil<XmSysPermission> util = new ExcelUtil<XmSysPermission>(XmSysPermission.class);
        util.exportExcel((javax.servlet.http.HttpServletResponse) response, list, "系统权限数据");
    }

    /**
     * 获取系统权限详细信息（管理端）
     */
    @PreAuthorize("@ss.hasPermi('xm:permission:query')")
    @XmLog(moduleName = "系统权限", businessType = BusinessType.OTHER, content = "查看权限详情")
    @GetMapping(value = "/{permissionId}")
    public AjaxResult getInfo(@PathVariable("permissionId") String permissionId)
    {
        return success(xmSysPermissionService.selectXmSysPermissionByPermissionId(permissionId));
    }

    /**
     * 新增系统权限（管理端）
     */
    @PreAuthorize("@ss.hasPermi('xm:permission:add')")
    @XmLog(moduleName = "系统权限", businessType = BusinessType.INSERT, content = "新增权限")
    @PostMapping
    public AjaxResult add(@RequestBody XmSysPermission xmSysPermission)
    {
        return toAjax(xmSysPermissionService.insertXmSysPermission(xmSysPermission));
    }

    /**
     * 修改系统权限（管理端）
     */
    @PreAuthorize("@ss.hasPermi('xm:permission:edit')")
    @XmLog(moduleName = "系统权限", businessType = BusinessType.UPDATE, content = "修改权限")
    @PutMapping
    public AjaxResult edit(@RequestBody XmSysPermission xmSysPermission)
    {
        return toAjax(xmSysPermissionService.updateXmSysPermission(xmSysPermission));
    }

    /**
     * 删除系统权限（管理端）
     */
    @PreAuthorize("@ss.hasPermi('xm:permission:remove')")
    @XmLog(moduleName = "系统权限", businessType = BusinessType.DELETE, content = "删除权限")
    @DeleteMapping("/{permissionIds}")
    public AjaxResult remove(@PathVariable String[] permissionIds)
    {
        return toAjax(xmSysPermissionService.deleteXmSysPermissionByPermissionIds(permissionIds));
    }
}