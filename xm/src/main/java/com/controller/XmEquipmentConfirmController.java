package com.controller;

import com.domain.XmEquipmentConfirm;
import com.service.IXmEquipmentConfirmService;
import com.utils.ExcelUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.stereotype.Controller;
import org.springframework.ui.ModelMap;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseBody;

import java.util.Date;
import java.util.List;

/**
 * 设备状态确认控制器
 */
@Controller
@RequestMapping("/equipment/confirm")
public class XmEquipmentConfirmController
{
    @Autowired
    private IXmEquipmentConfirmService xmEquipmentConfirmService;

    @PreAuthorize("@ss.hasPermi('device:list')")
    @GetMapping("/list")
    public String list(XmEquipmentConfirm xmEquipmentConfirm, ModelMap mmap)
    {
        List<XmEquipmentConfirm> list = xmEquipmentConfirmService.selectXmEquipmentConfirmList(xmEquipmentConfirm);
        mmap.put("list", list);
        return "equipment/confirm/list";
    }

    @GetMapping("/add")
    public String add(ModelMap mmap)
    {
        return "equipment/confirm/add";
    }

    @PreAuthorize("isAuthenticated()")
    @PostMapping("/add")
    @ResponseBody
    public String add(XmEquipmentConfirm xmEquipmentConfirm)
    {
        int rows = xmEquipmentConfirmService.insertXmEquipmentConfirm(xmEquipmentConfirm);
        return rows > 0 ? "success" : "error";
    }

    @GetMapping("/edit/{confirmId}")
    public String edit(@PathVariable("confirmId") String confirmId, ModelMap mmap)
    {
        XmEquipmentConfirm confirm = xmEquipmentConfirmService.selectXmEquipmentConfirmByConfirmId(confirmId);
        mmap.put("confirm", confirm);
        return "equipment/confirm/edit";
    }

    @PreAuthorize("@ss.hasPermi('device:edit')")
    @PostMapping("/edit")
    @ResponseBody
    public String edit(XmEquipmentConfirm xmEquipmentConfirm)
    {
        int rows = xmEquipmentConfirmService.updateXmEquipmentConfirm(xmEquipmentConfirm);
        return rows > 0 ? "success" : "error";
    }

    @PreAuthorize("@ss.hasPermi('device:delete')")
    @PostMapping("/remove")
    @ResponseBody
    public String remove(String[] confirmIds)
    {
        int rows = xmEquipmentConfirmService.deleteXmEquipmentConfirmByConfirmIds(confirmIds);
        return rows > 0 ? "success" : "error";
    }

    @PreAuthorize("@ss.hasPermi('device:export')")
    @PostMapping("/export")
    @ResponseBody
    public void export(XmEquipmentConfirm xmEquipmentConfirm)
    {
        List<XmEquipmentConfirm> list = xmEquipmentConfirmService.selectXmEquipmentConfirmList(xmEquipmentConfirm);
        ExcelUtil<XmEquipmentConfirm> util = new ExcelUtil<XmEquipmentConfirm>(XmEquipmentConfirm.class);
        util.exportExcel(list, "设备状态确认");
    }

    // 新增批量确认页面
    @GetMapping("/batch-confirm")
    public String batchConfirm(ModelMap mmap)
    {
        Date reportDate = new Date();
        mmap.put("reportDate", reportDate);
        return "equipment/confirm/batch-confirm";
    }

    @PostMapping("/batch-confirm")
    @ResponseBody
    public String batchConfirm(List<XmEquipmentConfirm> equipmentConfirms)
    {
        int rows = xmEquipmentConfirmService.batchConfirmEquipmentStatus(equipmentConfirms);
        return rows > 0 ? "success" : "error";
    }

    // 新增标记维修页面
    @GetMapping("/maintenance/{confirmId}")
    public String maintenance(@PathVariable("confirmId") String confirmId, ModelMap mmap)
    {
        XmEquipmentConfirm confirm = xmEquipmentConfirmService.selectXmEquipmentConfirmByConfirmId(confirmId);
        mmap.put("confirm", confirm);
        return "equipment/confirm/maintenance";
    }

    @PostMapping("/maintenance")
    @ResponseBody
    public String maintenance(String confirmId, String remark)
    {
        int rows = xmEquipmentConfirmService.markEquipmentAsMaintenance(confirmId, remark);
        return rows > 0 ? "success" : "error";
    }

    // 新增标记可用页面
    @PostMapping("/available")
    @ResponseBody
    public String available(String confirmId)
    {
        int rows = xmEquipmentConfirmService.markEquipmentAsAvailable(confirmId);
        return rows > 0 ? "success" : "error";
    }

    // 新增当日确认页面
    @GetMapping("/today")
    public String today(ModelMap mmap)
    {
        Date reportDate = new Date();
        List<XmEquipmentConfirm> list = xmEquipmentConfirmService.selectByReportDate(reportDate);
        mmap.put("list", list);
        mmap.put("reportDate", reportDate);
        return "equipment/confirm/today";
    }
}