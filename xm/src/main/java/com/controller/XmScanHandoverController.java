package com.controller;

import com.domain.XmScanHandover;
import com.service.IXmScanHandoverService;
import com.service.IXmTaskAllocationService;
import com.domain.XmTaskAllocation;
import com.utils.ExcelUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Controller;
import org.springframework.ui.ModelMap;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseBody;

import java.util.Date;
import java.util.List;
import org.springframework.security.access.prepost.PreAuthorize;

/**
 * 扫码交接记录控制器
 */
@Controller
@RequestMapping("/xm/scan/handover")
public class XmScanHandoverController
{
    @Autowired
    private IXmScanHandoverService xmScanHandoverService;
    
    @Autowired
    private IXmTaskAllocationService xmTaskAllocationService;

    @PreAuthorize("@ss.hasPermi('handover:list')")
    @GetMapping("/list")
    public String list(XmScanHandover xmScanHandover, ModelMap mmap)
    {
        List<XmScanHandover> list = xmScanHandoverService.selectXmScanHandoverList(xmScanHandover);
        mmap.put("list", list);
        return "scan/handover/list";
    }

    @PreAuthorize("@ss.hasPermi('handover:list')")
    @GetMapping("/add")
    public String add(ModelMap mmap)
    {
        // 获取任务分配列表
        List<XmTaskAllocation> allocations = xmTaskAllocationService.selectXmTaskAllocationList(new XmTaskAllocation());
        mmap.put("allocations", allocations);
        
        return "scan/handover/add";
    }

    @PreAuthorize("isAuthenticated()")
    @PostMapping("/add")
    @ResponseBody
    public String add(XmScanHandover xmScanHandover)
    {
        int rows = xmScanHandoverService.insertXmScanHandover(xmScanHandover);
        return rows > 0 ? "success" : "error";
    }

    @PreAuthorize("@ss.hasPermi('handover:list')")
    @GetMapping("/edit/{handoverId}")
    public String edit(@PathVariable("handoverId") String handoverId, ModelMap mmap)
    {
        XmScanHandover handover = xmScanHandoverService.selectXmScanHandoverByHandoverId(handoverId);
        mmap.put("handover", handover);
        
        // 获取任务分配列表
        List<XmTaskAllocation> allocations = xmTaskAllocationService.selectXmTaskAllocationList(new XmTaskAllocation());
        mmap.put("allocations", allocations);
        
        return "scan/handover/edit";
    }

    @PreAuthorize("isAuthenticated()")
    @PostMapping("/edit")
    @ResponseBody
    public String edit(XmScanHandover xmScanHandover)
    {
        int rows = xmScanHandoverService.updateXmScanHandover(xmScanHandover);
        return rows > 0 ? "success" : "error";
    }

    @PreAuthorize("isAuthenticated()")
    @PostMapping("/remove")
    @ResponseBody
    public String remove(String[] handoverIds)
    {
        int rows = xmScanHandoverService.deleteXmScanHandoverByHandoverIds(handoverIds);
        return rows > 0 ? "success" : "error";
    }

    @PreAuthorize("isAuthenticated()")
    @PostMapping("/export")
    @ResponseBody
    public void export(XmScanHandover xmScanHandover)
    {
        List<XmScanHandover> list = xmScanHandoverService.selectXmScanHandoverList(xmScanHandover);
        ExcelUtil<XmScanHandover> util = new ExcelUtil<XmScanHandover>(XmScanHandover.class);
        util.exportExcel(list, "扫码交接记录");
    }

    // 新增扫码交接页面
    @PreAuthorize("@ss.hasPermi('handover:list')")
    @GetMapping("/scan")
    public String scan(ModelMap mmap)
    {
        return "scan/handover/scan";
    }

    @PreAuthorize("isAuthenticated()")
    @PostMapping("/scan")
    @ResponseBody
    public String scan(String scanCode, String handoverPersonId, String handoverPersonName, String handoverType, String handoverNode, Double handoverWeight)
    {
        XmScanHandover handover = new XmScanHandover();
        handover.setScanCode(scanCode);
        handover.setHandoverPersonId(handoverPersonId);
        handover.setHandoverPersonName(handoverPersonName);
        handover.setHandoverType(handoverType);
        handover.setHandoverNode(handoverNode);
        handover.setHandoverWeight(handoverWeight);
        int rows = xmScanHandoverService.scanHandover(handover);
        return rows > 0 ? "success" : "error";
    }

    // 新增确认接收页面
    @PreAuthorize("@ss.hasPermi('handover:list')")
    @GetMapping("/confirm/{handoverId}")
    public String confirm(@PathVariable("handoverId") String handoverId, ModelMap mmap)
    {
        XmScanHandover handover = xmScanHandoverService.selectXmScanHandoverByHandoverId(handoverId);
        mmap.put("handover", handover);
        return "scan/handover/confirm";
    }

    @PreAuthorize("isAuthenticated()")
    @PostMapping("/confirm")
    @ResponseBody
    public String confirm(String handoverId, String receiverId, String receiverName)
    {
        int rows = xmScanHandoverService.confirmReceipt(handoverId, receiverId, receiverName);
        return rows > 0 ? "success" : "error";
    }

    // 新增标记异常页面
    @PreAuthorize("@ss.hasPermi('handover:list')")
    @GetMapping("/exception/{handoverId}")
    public String exception(@PathVariable("handoverId") String handoverId, ModelMap mmap)
    {
        XmScanHandover handover = xmScanHandoverService.selectXmScanHandoverByHandoverId(handoverId);
        mmap.put("handover", handover);
        return "scan/handover/exception";
    }

    @PreAuthorize("isAuthenticated()")
    @PostMapping("/exception")
    @ResponseBody
    public String exception(String handoverId, String remark)
    {
        int rows = xmScanHandoverService.markException(handoverId, remark);
        return rows > 0 ? "success" : "error";
    }

    // 新增交接统计页面
    @PreAuthorize("@ss.hasPermi('handover:list')")
    @GetMapping("/statistics")
    public String statistics(ModelMap mmap)
    {
        Date startDate = new Date();
        Date endDate = new Date();
        List<XmScanHandover> list = xmScanHandoverService.statisticsHandoverData(startDate, endDate);
        mmap.put("list", list);
        return "scan/handover/statistics";
    }

    // 新增任务交接记录页面
    @PreAuthorize("@ss.hasPermi('handover:list')")
    @GetMapping("/task/{allocationId}")
    public String taskHandover(@PathVariable("allocationId") String allocationId, ModelMap mmap)
    {
        List<XmScanHandover> list = xmScanHandoverService.selectByAllocationId(allocationId);
        mmap.put("list", list);
        return "scan/handover/task";
    }
}

