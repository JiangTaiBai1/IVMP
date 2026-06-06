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
 * 合作方信息维护Controller
 */
@RestController
@RequestMapping("/xm/partner")
public class XmPartnerInfoController extends BaseController
{
    @Autowired
    private IXmPartnerInfoService xmPartnerInfoService;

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
     * 查询合作方信息列表（管理端）
     */
    @PreAuthorize("@ss.hasPermi('partner:list')")
    @XmLog(moduleName = "合作方管理", businessType = BusinessType.OTHER, content = "查询合作方列表")
    @GetMapping("/list")
    public TableDataInfo list(XmPartnerInfo xmPartnerInfo)
    {
        startPage();
        List<XmPartnerInfo> list = xmPartnerInfoService.selectXmPartnerInfoList(xmPartnerInfo);
        return getDataTable(list);
    }

    /**
     * 获取合作方信息详细（管理端）
     */
    @PreAuthorize("@ss.hasPermi('partner:query')")
    @XmLog(moduleName = "合作方管理", businessType = BusinessType.OTHER, content = "查看合作方详情")
    @GetMapping(value = "/{partnerId}")
    public AjaxResult getInfo(@PathVariable("partnerId") String partnerId)
    {
        return success(xmPartnerInfoService.selectXmPartnerInfoByPartnerId(partnerId));
    }

    /**
     * 新增合作方信息（管理端）
     */
    @PreAuthorize("@ss.hasPermi('partner:add')")
    @XmLog(moduleName = "合作方管理", businessType = BusinessType.INSERT, content = "新增合作方")
    @PostMapping
    public AjaxResult add(@RequestBody XmPartnerInfo xmPartnerInfo)
    {
        XmSysUser operator = getCurrentXmUserOrThrow();
        if (xmPartnerInfo != null && StringUtils.isBlank(xmPartnerInfo.getCreateUserId()))
        {
            xmPartnerInfo.setCreateUserId(operator.getUserId());
        }
        return toAjax(xmPartnerInfoService.insertXmPartnerInfo(xmPartnerInfo));
    }

    /**
     * 修改合作方信息（管理端）
     */
    @PreAuthorize("@ss.hasPermi('partner:edit')")
    @XmLog(moduleName = "合作方管理", businessType = BusinessType.UPDATE, content = "修改合作方")
    @PutMapping
    public AjaxResult edit(@RequestBody XmPartnerInfo xmPartnerInfo)
    {
        return toAjax(xmPartnerInfoService.updateXmPartnerInfo(xmPartnerInfo));
    }

    /**
     * 删除合作方信息（管理端）
     */
    @PreAuthorize("@ss.hasPermi('partner:delete')")
    @XmLog(moduleName = "合作方管理", businessType = BusinessType.DELETE, content = "删除合作方")
    @DeleteMapping("/{partnerIds}")
    public AjaxResult remove(@PathVariable String[] partnerIds)
    {
        return toAjax(xmPartnerInfoService.deleteXmPartnerInfoByPartnerIds(partnerIds));
    }
}