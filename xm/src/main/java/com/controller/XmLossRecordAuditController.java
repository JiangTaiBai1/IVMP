package com.controller;

import com.domain.XmLossRecord;
import com.service.IXmLossRecordService;
import com.utils.ExcelUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Controller;
import org.springframework.ui.ModelMap;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseBody;

import java.util.List;
import org.springframework.security.access.prepost.PreAuthorize;

/**
 * 损耗记录审核控制器
 */
@Controller
@RequestMapping("/loss/audit")
public class XmLossRecordAuditController
{
    @Autowired
    private IXmLossRecordService xmLossRecordService;

    @PreAuthorize("@ss.hasPermi('lossrecord:audit')")
    @GetMapping("/list")
    public String list(XmLossRecord xmLossRecord, ModelMap mmap)
    {
        List<XmLossRecord> list = xmLossRecordService.selectXmLossRecordList(xmLossRecord);
        mmap.put("list", list);
        return "loss/audit/list";
    }

    @PreAuthorize("@ss.hasPermi('lossrecord:audit')")
    @PostMapping("/audit")
    @ResponseBody
    public String audit(String lossId, String auditStatus, String auditReason)
    {
        int rows = xmLossRecordService.auditLossRecord(lossId, auditStatus, auditReason);
        return rows > 0 ? "success" : "error";
    }

    @PreAuthorize("@ss.hasPermi('lossrecord:audit')")
    @PostMapping("/export")
    @ResponseBody
    public void export(XmLossRecord xmLossRecord)
    {
        List<XmLossRecord> list = xmLossRecordService.selectXmLossRecordList(xmLossRecord);
        ExcelUtil<XmLossRecord> util = new ExcelUtil<XmLossRecord>(XmLossRecord.class);
        util.exportExcel(list, "损耗记录审核");
    }
}

