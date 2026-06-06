package com.controller;

import java.util.Date;
import java.util.List;
import java.util.Map;

import com.common.*;
import com.domain.XmAttendanceRecord;
import com.domain.XmBoxHandoverScan;
import com.domain.XmConsumableUsage;
import com.domain.XmSysUser;
import com.service.IXmAttendanceRecordService;
import com.service.IXmBoxHandoverScanService;
import com.service.IXmConsumableUsageService;
import com.service.IXmSysUserService;
import com.utils.ExcelUtil;
import com.utils.SecurityUtils;
import com.utils.StringUtils;
import javax.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

/**
 * 耗材使用记录Controller
 *
 * @author HanderHuo
 * @date 2026-02-13
 */
@RestController
@RequestMapping("/xm/usage")
public class XmConsumableUsageController extends BaseController
{
    @Autowired
    private IXmConsumableUsageService xmConsumableUsageService;

    /**
     * 查询耗材使用记录列表（管理端）
     */
    @PreAuthorize("@ss.hasPermi('usage:list')")
    @XmLog(moduleName = "耗材使用记录", businessType = BusinessType.OTHER, content = "查询使用记录列表")
    @GetMapping("/list")
    public TableDataInfo list(XmConsumableUsage xmConsumableUsage)
    {
        startPage();
        List<XmConsumableUsage> list = xmConsumableUsageService.selectXmConsumableUsageList(xmConsumableUsage);
        return getDataTable(list);
    }

    /**
     * 导出耗材使用记录列表（管理端）
     */
    @PreAuthorize("@ss.hasPermi('usage:export')")
    @XmLog(moduleName = "耗材使用记录", businessType = BusinessType.EXPORT, content = "导出使用记录数据")
    @PostMapping("/export")
    public void export(HttpServletResponse response, XmConsumableUsage xmConsumableUsage)
    {
        List<XmConsumableUsage> list = xmConsumableUsageService.selectXmConsumableUsageList(xmConsumableUsage);
        ExcelUtil<XmConsumableUsage> util = new ExcelUtil<XmConsumableUsage>(XmConsumableUsage.class);
        util.exportExcel((javax.servlet.http.HttpServletResponse) response, list, "耗材使用记录数据");
    }

    /**
     * 获取耗材使用记录详细信息（管理端）
     */
    @PreAuthorize("@ss.hasPermi('usage:query')")
    @XmLog(moduleName = "耗材使用记录", businessType = BusinessType.OTHER, content = "查看使用记录详情")
    @GetMapping(value = "/{usageId}")
    public AjaxResult getInfo(@PathVariable("usageId") String usageId)
    {
        return success(xmConsumableUsageService.selectXmConsumableUsageByUsageId(usageId));
    }

    /**
     * 新增耗材使用记录（管理端）
     */
    @PreAuthorize("@ss.hasPermi('usage:add')")
    @XmLog(moduleName = "耗材使用记录", businessType = BusinessType.INSERT, content = "新增使用记录")
    @PostMapping
    public AjaxResult add(@RequestBody XmConsumableUsage xmConsumableUsage)
    {
        return toAjax(xmConsumableUsageService.insertXmConsumableUsage(xmConsumableUsage));
    }

    /**
     * 耗材使用上报：按库存ID扣减库存，并写入使用记录（员工上报接口）
     * 若允许员工使用，可将权限表达式改为 isAuthenticated() 或分配 usage:report 权限
     */
    @PreAuthorize("@ss.hasPermi('usage:report')")
    @XmLog(moduleName = "耗材使用记录", businessType = BusinessType.INSERT, content = "耗材使用上报")
    @PostMapping("/reportByInventory")
    public AjaxResult reportByInventory(@RequestBody XmConsumableUsage xmConsumableUsage)
    {
        if (xmConsumableUsage == null || StringUtils.isBlank(xmConsumableUsage.getInventoryId()))
        {
            return error("inventoryId不能为空");
        }
        return success(xmConsumableUsageService.reportUsageByInventoryId(xmConsumableUsage));
    }

    /**
     * 修改耗材使用记录（管理端）
     */
    @PreAuthorize("@ss.hasPermi('usage:edit')")
    @XmLog(moduleName = "耗材使用记录", businessType = BusinessType.UPDATE, content = "修改使用记录")
    @PutMapping
    public AjaxResult edit(@RequestBody XmConsumableUsage xmConsumableUsage)
    {
        return toAjax(xmConsumableUsageService.updateXmConsumableUsage(xmConsumableUsage));
    }

    /**
     * 删除耗材使用记录（管理端）
     */
    @PreAuthorize("@ss.hasPermi('usage:delete')")
    @XmLog(moduleName = "耗材使用记录", businessType = BusinessType.DELETE, content = "删除使用记录")
    @DeleteMapping("/{usageIds}")
    public AjaxResult remove(@PathVariable String[] usageIds)
    {
        return toAjax(xmConsumableUsageService.deleteXmConsumableUsageByUsageIds(usageIds));
    }
}