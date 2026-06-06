package com.controller;

import java.time.LocalDate;
import java.time.ZoneId;
import java.util.Date;
import java.util.List;
import java.util.Map;

import com.common.*;
import com.domain.*;
import com.service.*;
import com.utils.ExcelUtil;
import com.utils.SecurityUtils;
import com.utils.StringUtils;
import javax.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import com.domain.vo.XmFinanceProfitLossVo;

/**
 * 合作方对账结算Controller（生成账单、在线确认）
 */
@RestController
@RequestMapping("/xm/partner/settlement")
public class XmPartnerSettlementController extends BaseController
{
    @Autowired
    private IXmPartnerSettlementService xmPartnerSettlementService;

    @Autowired
    private IXmSysUserService xmSysUserService;

    private XmSysUser getCurrentXmUserOrThrow()
    {
        String account = SecurityUtils.getUsername();
        XmSysUser xmUser = xmSysUserService.selectXmSysUserByAccount(account);
        if (xmUser == null || StringUtils.isBlank(xmUser.getUserId()))
        {
            throw new IllegalStateException("当前登录账号未在 XM 员工表中登记：account=" + account);
        }
        return xmUser;
    }

    /**
     * 查询结算列表（管理端）
     */
    @PreAuthorize("@ss.hasPermi('partner:settlement:list')")
    @XmLog(moduleName = "合作方结算", businessType = BusinessType.OTHER, content = "查询结算列表")
    @GetMapping("/list")
    public TableDataInfo list(XmPartnerSettlement xmPartnerSettlement)
    {
        startPage();
        List<XmPartnerSettlement> list = xmPartnerSettlementService.selectXmPartnerSettlementList(xmPartnerSettlement);
        return getDataTable(list);
    }

    /**
     * 获取结算详情（管理端）
     */
    @PreAuthorize("@ss.hasPermi('partner:settlement:query')")
    @XmLog(moduleName = "合作方结算", businessType = BusinessType.OTHER, content = "查看结算详情")
    @GetMapping(value = "/{settlementId}")
    public AjaxResult getInfo(@PathVariable("settlementId") String settlementId)
    {
        return success(xmPartnerSettlementService.selectXmPartnerSettlementBySettlementId(settlementId));
    }

    /**
     * 生成某合作方某月账单（管理端）
     */
    @PreAuthorize("@ss.hasPermi('partner:settlement:generate')")
    @XmLog(moduleName = "合作方结算", businessType = BusinessType.INSERT, content = "生成月度账单")
    @PostMapping("/generate")
    public AjaxResult generate(@RequestParam("partnerId") String partnerId, @RequestParam("month") String month,
                               @RequestParam(value = "overwrite", required = false, defaultValue = "false") boolean overwrite)
    {
        XmSysUser operator = getCurrentXmUserOrThrow();
        int affected = xmPartnerSettlementService.generateMonthlySettlement(partnerId, month, overwrite, operator.getUserId());
        return AjaxResult.success("生成完成", affected);
    }

    /**
     * 在线确认（管理端/合作方确认，此处按管理端权限处理）
     */
    @PreAuthorize("@ss.hasPermi('partner:settlement:confirm')")
    @XmLog(moduleName = "合作方结算", businessType = BusinessType.UPDATE, content = "在线确认")
    @PostMapping("/confirm")
    public AjaxResult confirm(@RequestBody Map<String, String> body)
    {
        String settlementId = body.get("settlementId");
        XmSysUser operator = getCurrentXmUserOrThrow();
        return toAjax(xmPartnerSettlementService.confirm(settlementId, operator.getUserId()));
    }

    /**
     * 付款确认（管理端）
     */
    @PreAuthorize("@ss.hasPermi('partner:settlement:pay')")
    @XmLog(moduleName = "合作方结算", businessType = BusinessType.UPDATE, content = "付款确认")
    @PostMapping("/pay")
    public AjaxResult pay(@RequestBody Map<String, String> body)
    {
        String settlementId = body.get("settlementId");
        XmSysUser operator = getCurrentXmUserOrThrow();
        return toAjax(xmPartnerSettlementService.pay(settlementId, operator.getUserId()));
    }

    /**
     * 开票登记（管理端）
     */
    @PreAuthorize("@ss.hasPermi('partner:settlement:invoice')")
    @XmLog(moduleName = "合作方结算", businessType = BusinessType.UPDATE, content = "开票登记")
    @PostMapping("/invoice")
    public AjaxResult invoice(@RequestBody Map<String, String> body)
    {
        String settlementId = body.get("settlementId");
        String invoiceNo = body.get("invoiceNo");
        XmSysUser operator = getCurrentXmUserOrThrow();
        return toAjax(xmPartnerSettlementService.invoice(settlementId, invoiceNo, operator.getUserId()));
    }
}