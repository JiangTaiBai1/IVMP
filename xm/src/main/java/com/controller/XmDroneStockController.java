package com.controller;

import com.domain.XmDroneDevice;
import com.service.IXmDroneDeviceService;
import com.utils.ExcelUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.stereotype.Controller;
import org.springframework.ui.ModelMap;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseBody;

import java.util.List;

/**
 * 无人机库存管理控制器
 */
@Controller
@RequestMapping("/drone/stock")
public class XmDroneStockController
{
    @Autowired
    private IXmDroneDeviceService xmDroneDeviceService;

    @PreAuthorize("@ss.hasPermi('device:list')")
    @GetMapping("/list")
    public String list(ModelMap mmap)
    {
        List<XmDroneDevice> list = xmDroneDeviceService.selectDroneStockStatus();
        mmap.put("list", list);
        return "drone/stock/list";
    }

    @PreAuthorize("isAuthenticated()")
    @PostMapping("/out")
    @ResponseBody
    public String droneOut(String droneId)
    {
        try {
            int rows = xmDroneDeviceService.droneOut(droneId);
            return rows > 0 ? "success" : "error";
        } catch (Exception e) {
            return e.getMessage();
        }
    }

    @PreAuthorize("isAuthenticated()")
    @PostMapping("/in")
    @ResponseBody
    public String droneIn(String droneId)
    {
        try {
            int rows = xmDroneDeviceService.droneIn(droneId);
            return rows > 0 ? "success" : "error";
        } catch (Exception e) {
            return e.getMessage();
        }
    }

    @PreAuthorize("isAuthenticated()")
    @GetMapping("/stats")
    @ResponseBody
    public java.util.Map<String, Object> stats()
    {
        return xmDroneDeviceService.getDroneStats();
    }

    @PostMapping("/export")
    @ResponseBody
    public void export()
    {
        List<XmDroneDevice> list = xmDroneDeviceService.selectDroneStockStatus();
        ExcelUtil<XmDroneDevice> util = new ExcelUtil<XmDroneDevice>(XmDroneDevice.class);
        util.exportExcel(list, "无人机库存状态");
    }
}