package com.controller;

import java.util.List;

import com.common.*;
import com.domain.XmVehicle;
import com.service.IXmVehicleService;
import com.utils.ExcelUtil;
import com.utils.SecurityUtils;
import javax.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

/**
 * 车辆信息Controller
 *
 * @author HanderHuo
 * @date 2026-05-28
 */
@RestController
@RequestMapping("/xm/vehicle")
public class XmVehicleController extends BaseController
{
    @Autowired
    private IXmVehicleService xmVehicleService;

    /**
     * 查询车辆列表
     */
    @PreAuthorize("@ss.hasPermi('vehicle:list')")
    @XmLog(moduleName = "车辆信息", businessType = BusinessType.OTHER, content = "查询车辆列表")
    @GetMapping("/list")
    public TableDataInfo list(XmVehicle xmVehicle)
    {
        startPage();
        List<XmVehicle> list = xmVehicleService.selectXmVehicleList(xmVehicle);
        return getDataTable(list);
    }

    /**
     * 导出车辆列表
     */
    @PreAuthorize("@ss.hasPermi('vehicle:export')")
    @XmLog(moduleName = "车辆信息", businessType = BusinessType.EXPORT, content = "导出车辆数据")
    @PostMapping("/export")
    public void export(HttpServletResponse response, XmVehicle xmVehicle)
    {
        List<XmVehicle> list = xmVehicleService.selectXmVehicleList(xmVehicle);
        ExcelUtil<XmVehicle> util = new ExcelUtil<XmVehicle>(XmVehicle.class);
        util.exportExcel(response, list, "车辆信息数据");
    }

    /**
     * 获取车辆详细信息
     */
    @PreAuthorize("@ss.hasPermi('vehicle:query')")
    @XmLog(moduleName = "车辆信息", businessType = BusinessType.OTHER, content = "查看车辆详情")
    @GetMapping(value = "/{vehicleId}")
    public AjaxResult getInfo(@PathVariable("vehicleId") String vehicleId)
    {
        return success(xmVehicleService.selectXmVehicleByVehicleId(vehicleId));
    }

    /**
     * 新增车辆
     */
    @PreAuthorize("@ss.hasPermi('vehicle:add')")
    @XmLog(moduleName = "车辆信息", businessType = BusinessType.INSERT, content = "新增车辆")
    @PostMapping
    public AjaxResult add(@RequestBody XmVehicle xmVehicle)
    {
        return toAjax(xmVehicleService.insertXmVehicle(xmVehicle));
    }

    /**
     * 修改车辆
     */
    @PreAuthorize("@ss.hasPermi('vehicle:edit')")
    @XmLog(moduleName = "车辆信息", businessType = BusinessType.UPDATE, content = "修改车辆")
    @PutMapping
    public AjaxResult edit(@RequestBody XmVehicle xmVehicle)
    {
        return toAjax(xmVehicleService.updateXmVehicle(xmVehicle));
    }

    /**
     * 删除车辆
     */
    @PreAuthorize("@ss.hasPermi('vehicle:remove')")
    @XmLog(moduleName = "车辆信息", businessType = BusinessType.DELETE, content = "删除车辆")
    @DeleteMapping("/{vehicleIds}")
    public AjaxResult remove(@PathVariable String[] vehicleIds)
    {
        return toAjax(xmVehicleService.deleteXmVehicleByVehicleIds(vehicleIds));
    }
}
