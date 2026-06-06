package com.controller;

import com.domain.XmPartnerInfo;
import com.service.IXmPartnerInfoService;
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
 * 合作方信息审核控制器
 */
@Controller
@RequestMapping("/partner/audit")
public class XmPartnerInfoAuditController
{
    @Autowired
    private IXmPartnerInfoService xmPartnerInfoService;

    @PreAuthorize("@ss.hasPermi('partner:audit')")
    @GetMapping("/list")
    public String list(XmPartnerInfo xmPartnerInfo, ModelMap mmap)
    {
        List<XmPartnerInfo> list = xmPartnerInfoService.selectXmPartnerInfoList(xmPartnerInfo);
        mmap.put("list", list);
        return "partner/audit/list";
    }

    @PreAuthorize("@ss.hasPermi('partner:audit')")
    @PostMapping("/audit")
    @ResponseBody
    public String audit(String partnerId, String auditStatus, String auditReason)
    {
        int rows = xmPartnerInfoService.auditPartnerInfo(partnerId, auditStatus, auditReason);
        return rows > 0 ? "success" : "error";
    }

    @PreAuthorize("@ss.hasPermi('partner:audit')")
    @PostMapping("/export")
    @ResponseBody
    public void export(XmPartnerInfo xmPartnerInfo)
    {
        List<XmPartnerInfo> list = xmPartnerInfoService.selectXmPartnerInfoList(xmPartnerInfo);
        ExcelUtil<XmPartnerInfo> util = new ExcelUtil<XmPartnerInfo>(XmPartnerInfo.class);
        util.exportExcel(list, "合作方信息审核");
    }
}

