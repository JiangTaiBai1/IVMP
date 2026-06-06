package com.controller;

import java.time.LocalDate;
import java.time.ZoneId;
import java.util.Date;
import java.util.List;
import java.util.Map;

import com.common.*;
import com.domain.*;
import com.domain.vo.XmSysUserVo;
import com.service.IXmTaskVehicleOrchardToFactoryService;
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
 * 车辆运输（园→厂）Controller
 *
 * @author HanderHuo
 * @date 2026-02-13
 */
@RestController
@RequestMapping("/xm/factory")
public class XmTaskVehicleOrchardToFactoryController extends BaseController
{
    @Autowired
    private IXmTaskVehicleOrchardToFactoryService xmTaskVehicleOrchardToFactoryService;

    /**
     * 查询车辆运输（园→厂）列表（管理端）
     */
    @PreAuthorize("@ss.hasPermi('factory:list')")
    @XmLog(moduleName = "车辆运输（园→厂）", businessType = BusinessType.OTHER, content = "查询运输任务列表")
    @GetMapping("/list")
    public TableDataInfo list(XmTaskVehicleOrchardToFactory xmTaskVehicleOrchardToFactory)
    {
        startPage();
        List<XmTaskVehicleOrchardToFactory> list = xmTaskVehicleOrchardToFactoryService.selectXmTaskVehicleOrchardToFactoryList(xmTaskVehicleOrchardToFactory);
        return getDataTable(list);
    }

    /**
     * 导出车辆运输（园→厂）列表（管理端）
     */
    @PreAuthorize("@ss.hasPermi('factory:export')")
    @XmLog(moduleName = "车辆运输（园→厂）", businessType = BusinessType.EXPORT, content = "导出运输任务数据")
    @PostMapping("/export")
    public void export(HttpServletResponse response, XmTaskVehicleOrchardToFactory xmTaskVehicleOrchardToFactory)
    {
        List<XmTaskVehicleOrchardToFactory> list = xmTaskVehicleOrchardToFactoryService.selectXmTaskVehicleOrchardToFactoryList(xmTaskVehicleOrchardToFactory);
        ExcelUtil<XmTaskVehicleOrchardToFactory> util = new ExcelUtil<XmTaskVehicleOrchardToFactory>(XmTaskVehicleOrchardToFactory.class);
        util.exportExcel((javax.servlet.http.HttpServletResponse) response, list, "车辆运输（园→厂）数据");
    }

    /**
     * 获取车辆运输（园→厂）详细信息（管理端）
     */
    @PreAuthorize("@ss.hasPermi('factory:query')")
    @XmLog(moduleName = "车辆运输（园→厂）", businessType = BusinessType.OTHER, content = "查看运输任务详情")
    @GetMapping(value = "/{taskId}")
    public AjaxResult getInfo(@PathVariable("taskId") String taskId)
    {
        return success(xmTaskVehicleOrchardToFactoryService.selectXmTaskVehicleOrchardToFactoryByTaskId(taskId));
    }

    /**
     * 新增车辆运输（园→厂）（管理端）
     */
    @PreAuthorize("@ss.hasPermi('factory:add')")
    @XmLog(moduleName = "车辆运输（园→厂）", businessType = BusinessType.INSERT, content = "新增运输任务")
    @PostMapping
    public AjaxResult add(@RequestBody XmTaskVehicleOrchardToFactory xmTaskVehicleOrchardToFactory)
    {
        return toAjax(xmTaskVehicleOrchardToFactoryService.insertXmTaskVehicleOrchardToFactory(xmTaskVehicleOrchardToFactory));
    }

    /**
     * 修改车辆运输（园→厂）（管理端）
     */
    @PreAuthorize("@ss.hasPermi('factory:edit')")
    @XmLog(moduleName = "车辆运输（园→厂）", businessType = BusinessType.UPDATE, content = "修改运输任务")
    @PutMapping
    public AjaxResult edit(@RequestBody XmTaskVehicleOrchardToFactory xmTaskVehicleOrchardToFactory)
    {
        return toAjax(xmTaskVehicleOrchardToFactoryService.updateXmTaskVehicleOrchardToFactory(xmTaskVehicleOrchardToFactory));
    }

    /**
     * 删除车辆运输（园→厂）（管理端）
     */
    @PreAuthorize("@ss.hasPermi('factory:delete')")
    @XmLog(moduleName = "车辆运输（园→厂）", businessType = BusinessType.DELETE, content = "删除运输任务")
    @DeleteMapping("/{taskIds}")
    public AjaxResult remove(@PathVariable String[] taskIds)
    {
        return toAjax(xmTaskVehicleOrchardToFactoryService.deleteXmTaskVehicleOrchardToFactoryByTaskIds(taskIds));
    }
}