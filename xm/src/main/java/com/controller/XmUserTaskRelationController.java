package com.controller;

import java.time.LocalDate;
import java.time.ZoneId;
import java.util.Date;
import java.util.List;
import java.util.Map;

import com.common.*;
import com.domain.*;
import com.domain.vo.XmSysUserVo;
import com.service.IXmUserTaskRelationService;
import io.swagger.annotations.Api;
import io.swagger.annotations.ApiOperation;
import com.service.IXmSysUserService;
import com.utils.ExcelUtil;
import com.utils.SecurityUtils;
import com.utils.StringUtils;
import javax.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import com.domain.vo.XmFinanceProfitLossVo;

import javax.validation.Valid;

/**
 * 员工-任务关联Controller
 *
 * @author HanderHuo
 * @date 2026-02-13
 */
@RestController
@RequestMapping("/xm/user_relation")
public class XmUserTaskRelationController extends BaseController
{
    @Autowired
    private IXmUserTaskRelationService xmUserTaskRelationService;

    /**
     * 查询员工-任务关联列表（管理端）
     */
    @PreAuthorize("@ss.hasPermi('usertask:list')")
    @XmLog(moduleName = "员工-任务关联", businessType = BusinessType.OTHER, content = "查询关联列表")
    @GetMapping("/list")
    public TableDataInfo list(XmUserTaskRelation xmUserTaskRelation)
    {
        startPage();
        List<XmUserTaskRelation> list = xmUserTaskRelationService.selectXmUserTaskRelationList(xmUserTaskRelation);
        return getDataTable(list);
    }

    /**
     * 导出员工-任务关联列表（管理端）
     */
    @PreAuthorize("@ss.hasPermi('usertask:export')")
    @XmLog(moduleName = "员工-任务关联", businessType = BusinessType.EXPORT, content = "导出关联数据")
    @PostMapping("/export")
    public void export(HttpServletResponse response, XmUserTaskRelation xmUserTaskRelation)
    {
        List<XmUserTaskRelation> list = xmUserTaskRelationService.selectXmUserTaskRelationList(xmUserTaskRelation);
        ExcelUtil<XmUserTaskRelation> util = new ExcelUtil<XmUserTaskRelation>(XmUserTaskRelation.class);
        util.exportExcel((javax.servlet.http.HttpServletResponse) response, list, "员工-任务关联数据");
    }

    /**
     * 获取员工-任务关联详细信息（管理端）
     */
    @PreAuthorize("@ss.hasPermi('usertask:query')")
    @XmLog(moduleName = "员工-任务关联", businessType = BusinessType.OTHER, content = "查看关联详情")
    @GetMapping(value = "/{id}")
    public AjaxResult getInfo(@PathVariable("id") Long id)
    {
        return success(xmUserTaskRelationService.selectXmUserTaskRelationById(id));
    }

    /**
     * 新增员工-任务关联（管理端）
     */
    @PreAuthorize("@ss.hasPermi('usertask:add')")
    @XmLog(moduleName = "员工-任务关联", businessType = BusinessType.INSERT, content = "新增关联")
    @PostMapping
    public AjaxResult add(@RequestBody XmUserTaskRelation xmUserTaskRelation)
    {
        return toAjax(xmUserTaskRelationService.insertXmUserTaskRelation(xmUserTaskRelation));
    }

    /**
     * 修改员工-任务关联（管理端）
     */
    @PreAuthorize("@ss.hasPermi('usertask:edit')")
    @XmLog(moduleName = "员工-任务关联", businessType = BusinessType.UPDATE, content = "修改关联")
    @PutMapping
    public AjaxResult edit(@RequestBody XmUserTaskRelation xmUserTaskRelation)
    {
        return toAjax(xmUserTaskRelationService.updateXmUserTaskRelation(xmUserTaskRelation));
    }

    /**
     * 删除员工-任务关联（管理端）
     */
    @PreAuthorize("@ss.hasPermi('usertask:delete')")
    @XmLog(moduleName = "员工-任务关联", businessType = BusinessType.DELETE, content = "删除关联")
    @DeleteMapping("/{ids}")
    public AjaxResult remove(@PathVariable Long[] ids)
    {
        return toAjax(xmUserTaskRelationService.deleteXmUserTaskRelationByIds(ids));
    }
}