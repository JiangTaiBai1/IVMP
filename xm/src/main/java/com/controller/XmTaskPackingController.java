package com.controller;

import java.time.LocalDate;
import java.time.ZoneId;
import java.util.Date;
import java.util.List;
import java.util.Map;

import com.common.*;
import com.domain.*;
import com.domain.vo.XmSysUserVo;
import com.service.IXmTaskPackingService;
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
 * 打包任务Controller
 *
 * @author HanderHuo
 * @date 2026-02-13
 */
@RestController
@RequestMapping("/xm/packing")
public class XmTaskPackingController extends BaseController
{
    @Autowired
    private IXmTaskPackingService xmTaskPackingService;

    /**
     * 查询打包任务列表（管理端）
     */
    @PreAuthorize("@ss.hasPermi('packing:list')")
    @XmLog(moduleName = "打包任务", businessType = BusinessType.OTHER, content = "查询打包任务列表")
    @GetMapping("/list")
    public TableDataInfo list(XmTaskPacking xmTaskPacking)
    {
        startPage();
        List<XmTaskPacking> list = xmTaskPackingService.selectXmTaskPackingList(xmTaskPacking);
        return getDataTable(list);
    }

    /**
     * 导出打包任务列表（管理端）
     */
    @PreAuthorize("@ss.hasPermi('packing:export')")
    @XmLog(moduleName = "打包任务", businessType = BusinessType.EXPORT, content = "导出打包任务数据")
    @PostMapping("/export")
    public void export(HttpServletResponse response, XmTaskPacking xmTaskPacking)
    {
        List<XmTaskPacking> list = xmTaskPackingService.selectXmTaskPackingList(xmTaskPacking);
        ExcelUtil<XmTaskPacking> util = new ExcelUtil<XmTaskPacking>(XmTaskPacking.class);
        util.exportExcel((javax.servlet.http.HttpServletResponse) response, list, "打包任务数据");
    }

    /**
     * 获取打包任务详细信息（管理端）
     */
    @PreAuthorize("@ss.hasPermi('packing:query')")
    @XmLog(moduleName = "打包任务", businessType = BusinessType.OTHER, content = "查看打包任务详情")
    @GetMapping(value = "/{detailId}")
    public AjaxResult getInfo(@PathVariable("detailId") String detailId)
    {
        return success(xmTaskPackingService.selectXmTaskPackingByDetailId(detailId));
    }

    /**
     * 新增打包任务（管理端）
     */
    @PreAuthorize("@ss.hasPermi('packing:add')")
    @XmLog(moduleName = "打包任务", businessType = BusinessType.INSERT, content = "新增打包任务")
    @PostMapping
    public AjaxResult add(@RequestBody XmTaskPacking xmTaskPacking)
    {
        return toAjax(xmTaskPackingService.insertXmTaskPacking(xmTaskPacking));
    }

    /**
     * 修改打包任务（管理端）
     */
    @PreAuthorize("@ss.hasPermi('packing:edit')")
    @XmLog(moduleName = "打包任务", businessType = BusinessType.UPDATE, content = "修改打包任务")
    @PutMapping
    public AjaxResult edit(@RequestBody XmTaskPacking xmTaskPacking)
    {
        return toAjax(xmTaskPackingService.updateXmTaskPacking(xmTaskPacking));
    }

    /**
     * 删除打包任务（管理端）
     */
    @PreAuthorize("@ss.hasPermi('packing:delete')")
    @XmLog(moduleName = "打包任务", businessType = BusinessType.DELETE, content = "删除打包任务")
    @DeleteMapping("/{detailIds}")
    public AjaxResult remove(@PathVariable String[] detailIds)
    {
        return toAjax(xmTaskPackingService.deleteXmTaskPackingByDetailIds(detailIds));
    }
}