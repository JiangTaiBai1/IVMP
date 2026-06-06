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
 * 角色-权限关联Controller
 *
 * @author HanderHuo
 * @date 2026-02-13
 */
@RestController
@RequestMapping("/xm/role_permission")
public class XmSysRolePermissionController extends BaseController
{
    @Autowired
    private IXmSysRolePermissionService xmSysRolePermissionService;

    /**
     * 查询角色-权限关联列表（管理端）
     */
    @PreAuthorize("@ss.hasPermi('xm:role_permission:list')")
    @XmLog(moduleName = "角色-权限关联", businessType = BusinessType.OTHER, content = "查询角色-权限关联列表")
    @GetMapping("/list")
    public TableDataInfo list(XmSysRolePermission xmSysRolePermission)
    {
        startPage();
        List<XmSysRolePermission> list = xmSysRolePermissionService.selectXmSysRolePermissionList(xmSysRolePermission);
        return getDataTable(list);
    }

    /**
     * 导出角色-权限关联列表（管理端）
     */
    @PreAuthorize("@ss.hasPermi('xm:role_permission:export')")
    @XmLog(moduleName = "角色-权限关联", businessType = BusinessType.EXPORT, content = "导出角色-权限关联数据")
    @PostMapping("/export")
    public void export(HttpServletResponse response, XmSysRolePermission xmSysRolePermission)
    {
        List<XmSysRolePermission> list = xmSysRolePermissionService.selectXmSysRolePermissionList(xmSysRolePermission);
        ExcelUtil<XmSysRolePermission> util = new ExcelUtil<XmSysRolePermission>(XmSysRolePermission.class);
        util.exportExcel((javax.servlet.http.HttpServletResponse) response, list, "角色-权限关联数据");
    }

    /**
     * 获取角色-权限关联详细信息（管理端）
     */
    @PreAuthorize("@ss.hasPermi('xm:role_permission:query')")
    @XmLog(moduleName = "角色-权限关联", businessType = BusinessType.OTHER, content = "查看角色-权限关联详情")
    @GetMapping(value = "/{id}")
    public AjaxResult getInfo(@PathVariable("id") Long id)
    {
        return success(xmSysRolePermissionService.selectXmSysRolePermissionById(id));
    }

    /**
     * 新增角色-权限关联（管理端）
     */
    @PreAuthorize("@ss.hasPermi('xm:role_permission:add')")
    @XmLog(moduleName = "角色-权限关联", businessType = BusinessType.INSERT, content = "新增角色-权限关联")
    @PostMapping
    public AjaxResult add(@RequestBody XmSysRolePermission xmSysRolePermission)
    {
        return toAjax(xmSysRolePermissionService.insertXmSysRolePermission(xmSysRolePermission));
    }

    /**
     * 修改角色-权限关联（管理端）
     */
    @PreAuthorize("@ss.hasPermi('xm:role_permission:edit')")
    @XmLog(moduleName = "角色-权限关联", businessType = BusinessType.UPDATE, content = "修改角色-权限关联")
    @PutMapping
    public AjaxResult edit(@RequestBody XmSysRolePermission xmSysRolePermission)
    {
        return toAjax(xmSysRolePermissionService.updateXmSysRolePermission(xmSysRolePermission));
    }

    /**
     * 删除角色-权限关联（管理端）
     */
    @PreAuthorize("@ss.hasPermi('xm:role_permission:remove')")
    @XmLog(moduleName = "角色-权限关联", businessType = BusinessType.DELETE, content = "删除角色-权限关联")
    @DeleteMapping("/{ids}")
    public AjaxResult remove(@PathVariable Long[] ids)
    {
        return toAjax(xmSysRolePermissionService.deleteXmSysRolePermissionByIds(ids));
    }
}