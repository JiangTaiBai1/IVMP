package com.controller;

import java.time.LocalDate;
import java.time.ZoneId;
import java.util.Date;
import java.util.List;
import java.util.Map;

import com.common.*;
import com.domain.XmAttendanceRecord;
import com.domain.XmBoxHandoverScan;
import com.domain.XmFinanceLedgerEntry;
import com.domain.XmSysUser;
import com.service.IXmAttendanceRecordService;
import com.service.IXmBoxHandoverScanService;
import com.service.IXmFinanceLedgerEntryService;
import com.service.IXmSysUserService;
import com.utils.ExcelUtil;
import com.utils.SecurityUtils;
import com.utils.StringUtils;
import javax.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import com.domain.vo.XmFinanceProfitLossVo;

/**
 * 财务收支台账 Controller（收支录入 + 月度盈亏汇总）
 */
@RestController
@RequestMapping("/xm/finance/ledger")
public class XmFinanceLedgerEntryController extends BaseController
{
    @Autowired
    private IXmFinanceLedgerEntryService xmFinanceLedgerEntryService;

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

    private static Date toDate(LocalDate localDate)
    {
        return Date.from(localDate.atStartOfDay(ZoneId.systemDefault()).toInstant());
    }

    private static LocalDate parseMonth(String month)
    {
        if (StringUtils.isBlank(month) || month.length() != 7)
        {
            throw new IllegalArgumentException("month 必须为 YYYY-MM");
        }
        String[] parts = month.split("-");
        int y = Integer.parseInt(parts[0]);
        int m = Integer.parseInt(parts[1]);
        return LocalDate.of(y, m, 1);
    }

    /**
     * 查询台账列表（管理端）
     */
    @PreAuthorize("@ss.hasPermi('finance:ledger:list')")
    @XmLog(moduleName = "财务台账", businessType = BusinessType.OTHER, content = "查询台账列表")
    @GetMapping("/list")
    public TableDataInfo list(XmFinanceLedgerEntry xmFinanceLedgerEntry)
    {
        startPage();
        List<XmFinanceLedgerEntry> list = xmFinanceLedgerEntryService.selectXmFinanceLedgerEntryList(xmFinanceLedgerEntry);
        return getDataTable(list);
    }

    /**
     * 导出台账列表（管理端）
     */
    @PreAuthorize("@ss.hasPermi('finance:ledger:export')")
    @XmLog(moduleName = "财务台账", businessType = BusinessType.EXPORT, content = "导出台账数据")
    @PostMapping("/export")
    public void export(HttpServletResponse response, XmFinanceLedgerEntry xmFinanceLedgerEntry)
    {
        List<XmFinanceLedgerEntry> list = xmFinanceLedgerEntryService.selectXmFinanceLedgerEntryList(xmFinanceLedgerEntry);
        ExcelUtil<XmFinanceLedgerEntry> util = new ExcelUtil<XmFinanceLedgerEntry>(XmFinanceLedgerEntry.class);
        util.exportExcel((javax.servlet.http.HttpServletResponse) response, list, "财务台账数据");
    }

    /**
     * 获取台账详细（管理端）
     */
    @PreAuthorize("@ss.hasPermi('finance:ledger:query')")
    @XmLog(moduleName = "财务台账", businessType = BusinessType.OTHER, content = "查看台账详情")
    @GetMapping(value = "/{entryId}")
    public AjaxResult getInfo(@PathVariable("entryId") String entryId)
    {
        return success(xmFinanceLedgerEntryService.selectXmFinanceLedgerEntryByEntryId(entryId));
    }

    /**
     * 新增台账（管理端/财务人员）
     */
    @PreAuthorize("@ss.hasPermi('finance:ledger:add')")
    @XmLog(moduleName = "财务台账", businessType = BusinessType.INSERT, content = "新增台账")
    @PostMapping
    public AjaxResult add(@RequestBody XmFinanceLedgerEntry xmFinanceLedgerEntry)
    {
        if (StringUtils.isBlank(xmFinanceLedgerEntry.getCreateUserId()))
        {
            XmSysUser xmUser = getCurrentXmUserOrThrow();
            xmFinanceLedgerEntry.setCreateUserId(xmUser.getUserId());
        }
        return toAjax(xmFinanceLedgerEntryService.insertXmFinanceLedgerEntry(xmFinanceLedgerEntry));
    }

    /**
     * 修改台账（管理端）
     */
    @PreAuthorize("@ss.hasPermi('finance:ledger:edit')")
    @XmLog(moduleName = "财务台账", businessType = BusinessType.UPDATE, content = "修改台账")
    @PutMapping
    public AjaxResult edit(@RequestBody XmFinanceLedgerEntry xmFinanceLedgerEntry)
    {
        return toAjax(xmFinanceLedgerEntryService.updateXmFinanceLedgerEntry(xmFinanceLedgerEntry));
    }

    /**
     * 删除台账（管理端）
     */
    @PreAuthorize("@ss.hasPermi('finance:ledger:delete')")
    @XmLog(moduleName = "财务台账", businessType = BusinessType.DELETE, content = "删除台账")
    @DeleteMapping("/{entryIds}")
    public AjaxResult remove(@PathVariable String[] entryIds)
    {
        return toAjax(xmFinanceLedgerEntryService.deleteXmFinanceLedgerEntryByEntryIds(entryIds));
    }

    /**
     * 月度盈亏汇总（startMonth/endMonth 可选，格式 YYYY-MM）
     */
    @PreAuthorize("@ss.hasPermi('finance:summary:view')")
    @XmLog(moduleName = "财务盈亏", businessType = BusinessType.OTHER, content = "查看月度盈亏汇总")
    @GetMapping("/summary")
    public AjaxResult summary(@RequestParam(value = "startMonth", required = false) String startMonth,
                              @RequestParam(value = "endMonth", required = false) String endMonth)
    {
        Date startDate = null;
        Date endDate = null;
        if (StringUtils.isNotBlank(startMonth))
        {
            startDate = toDate(parseMonth(startMonth));
        }
        if (StringUtils.isNotBlank(endMonth))
        {
            endDate = toDate(parseMonth(endMonth).plusMonths(1));
        }
        List<XmFinanceProfitLossVo> list = xmFinanceLedgerEntryService.selectProfitLossSummary(startDate, endDate);
        return AjaxResult.success(list);
    }

    /**
     * 导出月度盈亏汇总
     */
    @PreAuthorize("@ss.hasPermi('finance:summary:export')")
    @XmLog(moduleName = "财务盈亏", businessType = BusinessType.EXPORT, content = "导出月度盈亏汇总")
    @PostMapping("/summary/export")
    public void exportSummary(HttpServletResponse response,
                              @RequestParam(value = "startMonth", required = false) String startMonth,
                              @RequestParam(value = "endMonth", required = false) String endMonth)
    {
        Date startDate = null;
        Date endDate = null;
        if (StringUtils.isNotBlank(startMonth))
        {
            startDate = toDate(parseMonth(startMonth));
        }
        if (StringUtils.isNotBlank(endMonth))
        {
            endDate = toDate(parseMonth(endMonth).plusMonths(1));
        }
        List<XmFinanceProfitLossVo> list = xmFinanceLedgerEntryService.selectProfitLossSummary(startDate, endDate);
        ExcelUtil<XmFinanceProfitLossVo> util = new ExcelUtil<XmFinanceProfitLossVo>(XmFinanceProfitLossVo.class);
        util.exportExcel((javax.servlet.http.HttpServletResponse) response, list, "月度盈亏汇总");
    }
}