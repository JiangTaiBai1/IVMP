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
 * 系统角色Controller
 *
 * @author HanderHuo
 * @date 2026-02-13
 */
@RestController
@RequestMapping("/xm/role")
public class XmSysRoleController extends BaseController
{
    @Autowired
    private IXmSysRoleService xmSysRoleService;

    /**
     * 查询系统角色列表（管理端）
     */
    @PreAuthorize("@ss.hasPermi('xm:role:list')")
    @XmLog(moduleName = "系统角色", businessType = BusinessType.OTHER, content = "查询角色列表")
    @GetMapping("/list")
    public TableDataInfo list(XmSysRole xmSysRole)
    {
        startPage();
        List<XmSysRole> list = xmSysRoleService.selectXmSysRoleList(xmSysRole);
        return getDataTable(list);
    }

    /**
     * 导出系统角色列表（管理端）
     */
    @PreAuthorize("@ss.hasPermi('xm:role:export')")
    @XmLog(moduleName = "系统角色", businessType = BusinessType.EXPORT, content = "导出角色数据")
    @PostMapping("/export")
    public void export(HttpServletResponse response, XmSysRole xmSysRole)
    {
        List<XmSysRole> list = xmSysRoleService.selectXmSysRoleList(xmSysRole);
        ExcelUtil<XmSysRole> util = new ExcelUtil<XmSysRole>(XmSysRole.class);
        util.exportExcel((javax.servlet.http.HttpServletResponse) response, list, "系统角色数据");
    }

    /**
     * 获取系统角色详细信息（管理端）
     */
    @PreAuthorize("@ss.hasPermi('xm:role:query')")
    @XmLog(moduleName = "系统角色", businessType = BusinessType.OTHER, content = "查看角色详情")
    @GetMapping(value = "/{roleId}")
    public AjaxResult getInfo(@PathVariable("roleId") String roleId)
    {
        return success(xmSysRoleService.selectXmSysRoleByRoleId(roleId));
    }

    /**
     * 新增系统角色（管理端）
     */
    @PreAuthorize("@ss.hasPermi('xm:role:add')")
    @XmLog(moduleName = "系统角色", businessType = BusinessType.INSERT, content = "新增角色")
    @PostMapping
    public AjaxResult add(@RequestBody XmSysRole xmSysRole)
    {
        return toAjax(xmSysRoleService.insertXmSysRole(xmSysRole));
    }

    /**
     * 修改系统角色（管理端）
     */
    @PreAuthorize("@ss.hasPermi('xm:role:edit')")
    @XmLog(moduleName = "系统角色", businessType = BusinessType.UPDATE, content = "修改角色")
    @PutMapping
    public AjaxResult edit(@RequestBody XmSysRole xmSysRole)
    {
        return toAjax(xmSysRoleService.updateXmSysRole(xmSysRole));
    }

    /**
     * 删除系统角色（管理端）
     */
    @PreAuthorize("@ss.hasPermi('xm:role:remove')")
    @XmLog(moduleName = "系统角色", businessType = BusinessType.DELETE, content = "删除角色")
    @DeleteMapping("/{roleIds}")
    public AjaxResult remove(@PathVariable String[] roleIds)
    {
        return toAjax(xmSysRoleService.deleteXmSysRoleByRoleIds(roleIds));
    }
}