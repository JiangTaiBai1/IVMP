package com.controller;

import com.domain.XmFruitInventory;
import com.service.IInventorySafetyService;
import com.utils.ExcelUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.stereotype.Controller;
import org.springframework.ui.ModelMap;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseBody;

import java.util.List;

/**
 * 库存安全指标控制器
 */
@Controller
@RequestMapping("/inventory/safety")
public class InventorySafetyController
{
    @Autowired
    private IInventorySafetyService inventorySafetyService;

    @PreAuthorize("@ss.hasPermi('fruitinventory:list')")
    @GetMapping("/list")
    public String list(XmFruitInventory inventory, ModelMap mmap)
    {
        List<XmFruitInventory> list = inventorySafetyService.selectInventorySafetyList(inventory);
        mmap.put("list", list);
        return "inventory/safety/list";
    }

    @PreAuthorize("@ss.hasPermi('fruitinventory:edit')")
    @PostMapping("/update")
    @ResponseBody
    public String update(XmFruitInventory inventory)
    {
        int rows = inventorySafetyService.updateInventorySafety(inventory);
        return rows > 0 ? "success" : "error";
    }

    @PreAuthorize("@ss.hasPermi('fruitinventory:list')")
    @GetMapping("/warning")
    public String warning(ModelMap mmap)
    {
        List<XmFruitInventory> list = inventorySafetyService.selectInventoryWarning();
        mmap.put("list", list);
        return "inventory/safety/warning";
    }

    @PreAuthorize("@ss.hasPermi('fruitinventory:export')")
    @PostMapping("/export")
    @ResponseBody
    public void export(XmFruitInventory inventory)
    {
        List<XmFruitInventory> list = inventorySafetyService.selectInventorySafetyList(inventory);
        ExcelUtil<XmFruitInventory> util = new ExcelUtil<XmFruitInventory>(XmFruitInventory.class);
        util.exportExcel(list, "库存安全指标");
    }
}