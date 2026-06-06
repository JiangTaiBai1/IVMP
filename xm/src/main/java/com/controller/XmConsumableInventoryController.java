package com.controller;

import java.util.Date;
import java.util.List;
import java.util.Map;

import com.common.*;
import com.domain.XmAttendanceRecord;
import com.domain.XmBoxHandoverScan;
import com.domain.XmConsumableInventory;
import com.domain.XmSysUser;
import com.service.IXmAttendanceRecordService;
import com.service.IXmBoxHandoverScanService;
import com.service.IXmConsumableInventoryService;
import com.service.IXmSysUserService;
import com.utils.ExcelUtil;
import com.utils.SecurityUtils;
import com.utils.StringUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import javax.servlet.http.HttpServletResponse;


/**
 * 耗材库存Controller
 *
 * @author HanderHuo
 * @date 2026-02-13
 */
@RestController
@RequestMapping("/xm/con_inventory")
public class XmConsumableInventoryController extends BaseController
{
    @Autowired
    private IXmConsumableInventoryService xmConsumableInventoryService;

    /**
     * 查询耗材库存列表（管理端）
     */
    @PreAuthorize("@ss.hasPermi('consumable:list')")
    @XmLog(moduleName = "耗材库存", businessType = BusinessType.OTHER, content = "查询耗材库存列表")
    @GetMapping("/list")
    public TableDataInfo list(XmConsumableInventory xmConsumableInventory)
    {
        startPage();
        List<XmConsumableInventory> list = xmConsumableInventoryService.selectXmConsumableInventoryList(xmConsumableInventory);
        return getDataTable(list);
    }

    /**
     * 导出耗材库存列表（管理端）
     */
    @PreAuthorize("@ss.hasPermi('consumable:export')")
    @XmLog(moduleName = "耗材库存", businessType = BusinessType.EXPORT, content = "导出耗材库存数据")
    @PostMapping("/export")
    public void export(HttpServletResponse response, XmConsumableInventory xmConsumableInventory)
    {
        List<XmConsumableInventory> list = xmConsumableInventoryService.selectXmConsumableInventoryList(xmConsumableInventory);
        ExcelUtil<XmConsumableInventory> util = new ExcelUtil<XmConsumableInventory>(XmConsumableInventory.class);
        util.exportExcel((javax.servlet.http.HttpServletResponse) response, list, "耗材库存数据");
    }

    /**
     * 获取耗材库存详细信息（管理端）
     */
    @PreAuthorize("@ss.hasPermi('consumable:query')")
    @XmLog(moduleName = "耗材库存", businessType = BusinessType.OTHER, content = "查看耗材库存详情")
    @GetMapping(value = "/{inventoryId}")
    public AjaxResult getInfo(@PathVariable("inventoryId") String inventoryId)
    {
        return success(xmConsumableInventoryService.selectXmConsumableInventoryByInventoryId(inventoryId));
    }

    /**
     * 新增耗材库存（管理端）
     */
    @PreAuthorize("@ss.hasPermi('consumable:add')")
    @XmLog(moduleName = "耗材库存", businessType = BusinessType.INSERT, content = "新增耗材库存")
    @PostMapping
    public AjaxResult add(@RequestBody XmConsumableInventory xmConsumableInventory)
    {
        return toAjax(xmConsumableInventoryService.insertXmConsumableInventory(xmConsumableInventory));
    }

    /**
     * 修改耗材库存（管理端）
     */
    @PreAuthorize("@ss.hasPermi('consumable:edit')")
    @XmLog(moduleName = "耗材库存", businessType = BusinessType.UPDATE, content = "修改耗材库存")
    @PutMapping
    public AjaxResult edit(@RequestBody XmConsumableInventory xmConsumableInventory)
    {
        return toAjax(xmConsumableInventoryService.updateXmConsumableInventory(xmConsumableInventory));
    }

    /**
     * 删除耗材库存（管理端）
     */
    @PreAuthorize("@ss.hasPermi('consumable:delete')")
    @XmLog(moduleName = "耗材库存", businessType = BusinessType.DELETE, content = "删除耗材库存")
    @DeleteMapping("/{inventoryIds}")
    public AjaxResult remove(@PathVariable String[] inventoryIds)
    {
        return toAjax(xmConsumableInventoryService.deleteXmConsumableInventoryByInventoryIds(inventoryIds));
    }
}