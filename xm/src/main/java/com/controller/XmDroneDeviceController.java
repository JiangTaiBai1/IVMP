package com.controller;

import java.util.Date;
import java.util.List;
import java.util.Map;

import com.common.*;
import com.domain.XmAttendanceRecord;
import com.domain.XmBoxHandoverScan;
import com.domain.XmDroneDevice;
import com.domain.XmSysUser;
import com.service.IXmAttendanceRecordService;
import com.service.IXmBoxHandoverScanService;
import com.service.IXmDroneDeviceService;
import com.service.IXmSysUserService;
import com.utils.ExcelUtil;
import com.utils.SecurityUtils;
import com.utils.StringUtils;
import javax.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;


/**
 * 无人机设备Controller
 *
 * @author HanderHuo
 * @date 2026-02-13
 */
@RestController
@RequestMapping("/xm/device")
public class XmDroneDeviceController extends BaseController
{
    @Autowired
    private IXmDroneDeviceService xmDroneDeviceService;

    /**
     * 查询无人机设备列表（管理端）
     */
    @PreAuthorize("@ss.hasPermi('device:list')")
    @XmLog(moduleName = "无人机设备", businessType = BusinessType.OTHER, content = "查询设备列表")
    @GetMapping("/list")
    public TableDataInfo list(XmDroneDevice xmDroneDevice)
    {
        startPage();
        List<XmDroneDevice> list = xmDroneDeviceService.selectXmDroneDeviceList(xmDroneDevice);
        return getDataTable(list);
    }

    /**
     * 导出无人机设备列表（管理端）
     */
    @PreAuthorize("@ss.hasPermi('device:export')")
    @XmLog(moduleName = "无人机设备", businessType = BusinessType.EXPORT, content = "导出设备数据")
    @PostMapping("/export")
    public void export(HttpServletResponse response, XmDroneDevice xmDroneDevice)
    {
        List<XmDroneDevice> list = xmDroneDeviceService.selectXmDroneDeviceList(xmDroneDevice);
        ExcelUtil<XmDroneDevice> util = new ExcelUtil<XmDroneDevice>(XmDroneDevice.class);
        util.exportExcel((javax.servlet.http.HttpServletResponse) response, list, "无人机设备数据");
    }

    /**
     * 获取无人机设备详细信息（管理端）
     */
    @PreAuthorize("@ss.hasPermi('device:query')")
    @XmLog(moduleName = "无人机设备", businessType = BusinessType.OTHER, content = "查看设备详情")
    @GetMapping(value = "/{droneId}")
    public AjaxResult getInfo(@PathVariable("droneId") String droneId)
    {
        return success(xmDroneDeviceService.selectXmDroneDeviceByDroneId(droneId));
    }

    /**
     * 新增无人机设备（管理端）
     */
    @PreAuthorize("@ss.hasPermi('device:add')")
    @XmLog(moduleName = "无人机设备", businessType = BusinessType.INSERT, content = "新增设备")
    @PostMapping
    public AjaxResult add(@RequestBody XmDroneDevice xmDroneDevice)
    {
        return toAjax(xmDroneDeviceService.insertXmDroneDevice(xmDroneDevice));
    }

    /**
     * 修改无人机设备（管理端）
     */
    @PreAuthorize("@ss.hasPermi('device:edit')")
    @XmLog(moduleName = "无人机设备", businessType = BusinessType.UPDATE, content = "修改设备")
    @PutMapping
    public AjaxResult edit(@RequestBody XmDroneDevice xmDroneDevice)
    {
        return toAjax(xmDroneDeviceService.updateXmDroneDevice(xmDroneDevice));
    }

    /**
     * 删除无人机设备（管理端）
     */
    @PreAuthorize("@ss.hasPermi('device:delete')")
    @XmLog(moduleName = "无人机设备", businessType = BusinessType.DELETE, content = "删除设备")
    @DeleteMapping("/{droneIds}")
    public AjaxResult remove(@PathVariable String[] droneIds)
    {
        return toAjax(xmDroneDeviceService.deleteXmDroneDeviceByDroneIds(droneIds));
    }

    /**
     * 获取无人机机队统计（聚合数据）
     * 返回: {total, idle, working, maintenance, other, safeStock, belowSafe}
     */
    @PreAuthorize("isAuthenticated()")
    @GetMapping("/stats")
    @ResponseBody
    public AjaxResult stats()
    {
        return success(xmDroneDeviceService.getDroneStats());
    }
}