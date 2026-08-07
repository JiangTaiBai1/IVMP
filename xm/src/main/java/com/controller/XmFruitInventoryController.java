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
 * 水果库存Controller
 *
 * @author HanderHuo
 * @date 2026-02-13
 */
@RestController
@RequestMapping("/xm/fruit_inventory")
public class XmFruitInventoryController extends BaseController
{
    @Autowired
    private IXmFruitInventoryService xmFruitInventoryService;

    /**
     * 查询水果库存列表（管理端）
     */
    @PreAuthorize("@ss.hasPermi('fruitinventory:list')")
    @XmLog(moduleName = "水果库存", businessType = BusinessType.OTHER, content = "查询水果库存列表")
    @GetMapping("/list")
    public TableDataInfo list(XmFruitInventory xmFruitInventory)
    {
        startPage();
        List<XmFruitInventory> list = xmFruitInventoryService.selectXmFruitInventoryList(xmFruitInventory);
        return getDataTable(list);
    }

    /**
     * 导出水果库存列表（管理端）
     */
    @PreAuthorize("@ss.hasPermi('fruitinventory:export')")
    @XmLog(moduleName = "水果库存", businessType = BusinessType.EXPORT, content = "导出水果库存数据")
    @PostMapping("/export")
    public void export(HttpServletResponse response, XmFruitInventory xmFruitInventory)
    {
        List<XmFruitInventory> list = xmFruitInventoryService.selectXmFruitInventoryList(xmFruitInventory);
        ExcelUtil<XmFruitInventory> util = new ExcelUtil<XmFruitInventory>(XmFruitInventory.class);
        util.exportExcel((javax.servlet.http.HttpServletResponse) response, list, "水果库存数据");
    }

    /**
     * 获取水果库存详细信息（管理端）
     */
    @PreAuthorize("@ss.hasPermi('fruitinventory:query')")
    @XmLog(moduleName = "水果库存", businessType = BusinessType.OTHER, content = "查看水果库存详情")
    @GetMapping(value = "/{inventoryId}")
    public AjaxResult getInfo(@PathVariable("inventoryId") String inventoryId)
    {
        return success(xmFruitInventoryService.selectXmFruitInventoryByInventoryId(inventoryId));
    }

    /**
     * 新增水果库存（管理端）
     */
    @PreAuthorize("@ss.hasPermi('fruitinventory:add')")
    @XmLog(moduleName = "水果库存", businessType = BusinessType.INSERT, content = "新增水果库存")
    @PostMapping
    public AjaxResult add(@RequestBody XmFruitInventory xmFruitInventory)
    {
        return toAjax(xmFruitInventoryService.insertXmFruitInventory(xmFruitInventory));
    }

    /**
     * 修改水果库存（管理端）
     */
    @PreAuthorize("@ss.hasPermi('fruitinventory:edit')")
    @XmLog(moduleName = "水果库存", businessType = BusinessType.UPDATE, content = "修改水果库存")
    @PutMapping
    public AjaxResult edit(@RequestBody XmFruitInventory xmFruitInventory)
    {
        return toAjax(xmFruitInventoryService.updateXmFruitInventory(xmFruitInventory));
    }

    /**
     * 删除水果库存（管理端）
     */
    @PreAuthorize("@ss.hasPermi('fruitinventory:delete')")
    @XmLog(moduleName = "水果库存", businessType = BusinessType.DELETE, content = "删除水果库存")
    @DeleteMapping("/{inventoryIds}")
    public AjaxResult remove(@PathVariable String[] inventoryIds)
    {
        return toAjax(xmFruitInventoryService.deleteXmFruitInventoryByInventoryIds(inventoryIds));
    }

    /**
     * 查询安全库存预警列表（REST JSON）
     * 返回所有当前库存量低于安全库存阈值的库存记录
     */
    @PreAuthorize("@ss.hasPermi('fruitinventory:list')")
    @XmLog(moduleName = "水果库存", businessType = BusinessType.OTHER, content = "查询安全库存预警")
    @GetMapping("/warning")
    public AjaxResult warning()
    {
        List<XmFruitInventory> list = xmFruitInventoryService.selectXmFruitInventoryList(new XmFruitInventory());
        // 过滤出库存量低于安全库存的记录
        list.removeIf(inv -> inv.getFruitQuantity() == null || inv.getSafeStock() == null
                || inv.getFruitQuantity() >= inv.getSafeStock());
        return success(list);
    }
}