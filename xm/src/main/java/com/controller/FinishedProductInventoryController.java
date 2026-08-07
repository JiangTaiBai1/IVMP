package com.controller;

import java.util.List;
import javax.servlet.http.HttpServletResponse;

import com.common.AjaxResult;
import com.common.BaseController;
import com.common.BusinessType;
import com.common.TableDataInfo;
import com.common.XmLog;
import com.utils.ExcelUtil;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import com.service.IFinishedProductInventoryService;
import com.domain.FinishedProductInventory;

/**
 * 成品库存管理Controller
 * 
 * @author xm
 * @date 2026-06-12
 */
@RestController
@RequestMapping("/xm/finished_inventory")
public class FinishedProductInventoryController extends BaseController {
    @Autowired
    private IFinishedProductInventoryService finishedProductInventoryService;

    /**
     * 查询成品库存列表
     */
    @PreAuthorize("@ss.hasPermi('fruitinventory:list')")
    @GetMapping("/list")
    @XmLog(moduleName = "成品库存管理", businessType = BusinessType.OTHER, content = "查询成品库存列表")
    public TableDataInfo list(FinishedProductInventory finishedProductInventory) {
        startPage();
        List<FinishedProductInventory> list = finishedProductInventoryService
                .selectFinishedProductInventoryList(finishedProductInventory);
        return getDataTable(list);
    }

    /**
     * 导出成品库存
     */
    @PreAuthorize("@ss.hasPermi('fruitinventory:export')")
    @PostMapping("/export")
    @XmLog(moduleName = "成品库存管理", businessType = BusinessType.EXPORT, content = "导出成品库存数据")
    public void export(HttpServletResponse response, FinishedProductInventory finishedProductInventory) {
        List<FinishedProductInventory> list = finishedProductInventoryService
                .selectFinishedProductInventoryList(finishedProductInventory);
        ExcelUtil<FinishedProductInventory> util = new ExcelUtil<FinishedProductInventory>(
                FinishedProductInventory.class);
        util.exportExcel(response, list, "成品库存数据");
    }

    /**
     * 新增成品库存
     */
    @PreAuthorize("@ss.hasPermi('fruitinventory:add')")
    @XmLog(moduleName = "成品库存管理", businessType = BusinessType.INSERT, content = "新增成品库存")
    @PostMapping
    public AjaxResult add(@RequestBody FinishedProductInventory finishedProductInventory) {
        return toAjax(finishedProductInventoryService.insertFinishedProductInventory(finishedProductInventory));
    }

    /**
     * 修改成品库存
     */
    @PreAuthorize("@ss.hasPermi('fruitinventory:edit')")
    @XmLog(moduleName = "成品库存管理", businessType = BusinessType.UPDATE, content = "修改成品库存")
    @PutMapping
    public AjaxResult edit(@RequestBody FinishedProductInventory finishedProductInventory) {
        return toAjax(finishedProductInventoryService.updateFinishedProductInventory(finishedProductInventory));
    }

    /**
     * 删除成品库存
     */
    @PreAuthorize("@ss.hasPermi('fruitinventory:remove')")
    @XmLog(moduleName = "成品库存管理", businessType = BusinessType.DELETE, content = "删除成品库存")
    @DeleteMapping("/{ids}")
    public AjaxResult remove(@PathVariable Long[] ids) {
        return toAjax(finishedProductInventoryService.deleteFinishedProductInventoryByIds(ids));
    }

    /**
     * 查询按等级汇总的库存
     */
    @PreAuthorize("@ss.hasPermi('fruitinventory:list')")
    @GetMapping("/summary")
    @XmLog(moduleName = "成品库存管理", businessType = BusinessType.OTHER, content = "查询库存汇总")
    public AjaxResult summary() {
        List<FinishedProductInventory> list = finishedProductInventoryService
                .selectFinishedProductInventoryList(new FinishedProductInventory());
        // 按等级汇总
        java.math.BigDecimal topGrade = java.math.BigDecimal.ZERO;
        java.math.BigDecimal firstGrade = java.math.BigDecimal.ZERO;
        java.math.BigDecimal secondGrade = java.math.BigDecimal.ZERO;
        for (FinishedProductInventory item : list) {
            if (item.getQuantity() == null)
                continue;
            String grade = item.getGrade();
            if ("特级".equals(grade)) {
                topGrade = topGrade.add(item.getQuantity());
            } else if ("一级".equals(grade)) {
                firstGrade = firstGrade.add(item.getQuantity());
            } else if ("二级".equals(grade)) {
                secondGrade = secondGrade.add(item.getQuantity());
            }
        }
        java.util.Map<String, java.math.BigDecimal> result = new java.util.LinkedHashMap<>();
        result.put("特级", topGrade);
        result.put("一级", firstGrade);
        result.put("二级", secondGrade);
        return success(result);
    }
}
