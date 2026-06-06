package com.controller;

import java.time.LocalDate;
import java.time.ZoneId;
import java.util.Date;
import java.util.List;
import java.util.Map;

import com.common.*;
import com.domain.*;
import com.domain.vo.XmSysUserVo;
import com.service.IXmTaskHarvestingService;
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
 * 采摘任务Controller
 *
 * @author HanderHuo
 * @date 2026-02-13
 */
@RestController
@RequestMapping("/xm/harvesting")
public class XmTaskHarvestingController extends BaseController
{
    @Autowired
    private IXmTaskHarvestingService xmTaskHarvestingService;

    /**
     * 查询采摘任务列表（管理端）
     */
    @PreAuthorize("@ss.hasPermi('harvesting:list')")
    @XmLog(moduleName = "采摘任务", businessType = BusinessType.OTHER, content = "查询采摘任务列表")
    @GetMapping("/list")
    public TableDataInfo list(XmTaskHarvesting xmTaskHarvesting)
    {
        startPage();
        List<XmTaskHarvesting> list = xmTaskHarvestingService.selectXmTaskHarvestingList(xmTaskHarvesting);
        return getDataTable(list);
    }

    /**
     * 导出采摘任务列表（管理端）
     */
    @PreAuthorize("@ss.hasPermi('harvesting:export')")
    @XmLog(moduleName = "采摘任务", businessType = BusinessType.EXPORT, content = "导出采摘任务数据")
    @PostMapping("/export")
    public void export(HttpServletResponse response, XmTaskHarvesting xmTaskHarvesting)
    {
        List<XmTaskHarvesting> list = xmTaskHarvestingService.selectXmTaskHarvestingList(xmTaskHarvesting);
        ExcelUtil<XmTaskHarvesting> util = new ExcelUtil<XmTaskHarvesting>(XmTaskHarvesting.class);
        util.exportExcel((javax.servlet.http.HttpServletResponse) response, list, "采摘任务数据");
    }

    /**
     * 获取采摘任务详细信息（管理端）
     */
    @PreAuthorize("@ss.hasPermi('harvesting:query')")
    @XmLog(moduleName = "采摘任务", businessType = BusinessType.OTHER, content = "查看采摘任务详情")
    @GetMapping(value = "/{taskId}")
    public AjaxResult getInfo(@PathVariable("taskId") String taskId)
    {
        return success(xmTaskHarvestingService.selectXmTaskHarvestingByTaskId(taskId));
    }

    /**
     * 新增采摘任务（管理端）
     */
    @PreAuthorize("@ss.hasPermi('harvesting:add')")
    @XmLog(moduleName = "采摘任务", businessType = BusinessType.INSERT, content = "新增采摘任务")
    @PostMapping
    public AjaxResult add(@RequestBody XmTaskHarvesting xmTaskHarvesting)
    {
        return toAjax(xmTaskHarvestingService.insertXmTaskHarvesting(xmTaskHarvesting));
    }

    /**
     * 修改采摘任务（管理端）
     */
    @PreAuthorize("@ss.hasPermi('harvesting:edit')")
    @XmLog(moduleName = "采摘任务", businessType = BusinessType.UPDATE, content = "修改采摘任务")
    @PutMapping
    public AjaxResult edit(@RequestBody XmTaskHarvesting xmTaskHarvesting)
    {
        return toAjax(xmTaskHarvestingService.updateXmTaskHarvesting(xmTaskHarvesting));
    }

    /**
     * 删除采摘任务（管理端）
     */
    @PreAuthorize("@ss.hasPermi('harvesting:delete')")
    @XmLog(moduleName = "采摘任务", businessType = BusinessType.DELETE, content = "删除采摘任务")
    @DeleteMapping("/{taskIds}")
    public AjaxResult remove(@PathVariable String[] taskIds)
    {
        return toAjax(xmTaskHarvestingService.deleteXmTaskHarvestingByTaskIds(taskIds));
    }
}