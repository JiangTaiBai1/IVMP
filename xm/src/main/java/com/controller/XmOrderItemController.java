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
 * 订单明细Controller
 *
 * @author HanderHuo
 * @date 2026-02-13
 */
@RestController
@RequestMapping("/xm/item")
public class XmOrderItemController extends BaseController
{
    @Autowired
    private IXmOrderItemService xmOrderItemService;

    /**
     * 查询订单明细列表（管理端）
     */
    @PreAuthorize("@ss.hasPermi('orderitem:list')")
    @XmLog(moduleName = "订单明细", businessType = BusinessType.OTHER, content = "查询订单明细列表")
    @GetMapping("/list")
    public TableDataInfo list(XmOrderItem xmOrderItem)
    {
        startPage();
        List<XmOrderItem> list = xmOrderItemService.selectXmOrderItemList(xmOrderItem);
        return getDataTable(list);
    }

    /**
     * 导出订单明细列表（管理端）
     */
    @PreAuthorize("@ss.hasPermi('orderitem:export')")
    @XmLog(moduleName = "订单明细", businessType = BusinessType.EXPORT, content = "导出订单明细数据")
    @PostMapping("/export")
    public void export(HttpServletResponse response, XmOrderItem xmOrderItem)
    {
        List<XmOrderItem> list = xmOrderItemService.selectXmOrderItemList(xmOrderItem);
        ExcelUtil<XmOrderItem> util = new ExcelUtil<XmOrderItem>(XmOrderItem.class);
        util.exportExcel((javax.servlet.http.HttpServletResponse) response, list, "订单明细数据");
    }

    /**
     * 获取订单明细详细信息（管理端）
     */
    @PreAuthorize("@ss.hasPermi('orderitem:query')")
    @XmLog(moduleName = "订单明细", businessType = BusinessType.OTHER, content = "查看订单明细详情")
    @GetMapping(value = "/{itemId}")
    public AjaxResult getInfo(@PathVariable("itemId") Long itemId)
    {
        return success(xmOrderItemService.selectXmOrderItemByItemId(itemId));
    }

    /**
     * 新增订单明细（管理端）
     */
    @PreAuthorize("@ss.hasPermi('orderitem:add')")
    @XmLog(moduleName = "订单明细", businessType = BusinessType.INSERT, content = "新增订单明细")
    @PostMapping
    public AjaxResult add(@RequestBody XmOrderItem xmOrderItem)
    {
        return toAjax(xmOrderItemService.insertXmOrderItem(xmOrderItem));
    }

    /**
     * 修改订单明细（管理端）
     */
    @PreAuthorize("@ss.hasPermi('orderitem:edit')")
    @XmLog(moduleName = "订单明细", businessType = BusinessType.UPDATE, content = "修改订单明细")
    @PutMapping
    public AjaxResult edit(@RequestBody XmOrderItem xmOrderItem)
    {
        return toAjax(xmOrderItemService.updateXmOrderItem(xmOrderItem));
    }

    /**
     * 删除订单明细（管理端）
     */
    @PreAuthorize("@ss.hasPermi('orderitem:delete')")
    @XmLog(moduleName = "订单明细", businessType = BusinessType.DELETE, content = "删除订单明细")
    @DeleteMapping("/{itemIds}")
    public AjaxResult remove(@PathVariable Long[] itemIds)
    {
        return toAjax(xmOrderItemService.deleteXmOrderItemByItemIds(itemIds));
    }
}