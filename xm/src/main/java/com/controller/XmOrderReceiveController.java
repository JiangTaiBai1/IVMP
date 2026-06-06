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
 * 订单收货信息Controller
 *
 * @author HanderHuo
 * @date 2026-02-13
 */
@RestController
@RequestMapping("/xm/receive")
public class XmOrderReceiveController extends BaseController
{
    @Autowired
    private IXmOrderReceiveService xmOrderReceiveService;

    /**
     * 查询订单收货信息列表（管理端）
     */
    @PreAuthorize("@ss.hasPermi('orderreceive:list')")
    @XmLog(moduleName = "订单收货信息", businessType = BusinessType.OTHER, content = "查询收货信息列表")
    @GetMapping("/list")
    public TableDataInfo list(XmOrderReceive xmOrderReceive)
    {
        startPage();
        List<XmOrderReceive> list = xmOrderReceiveService.selectXmOrderReceiveList(xmOrderReceive);
        return getDataTable(list);
    }

    /**
     * 导出订单收货信息列表（管理端）
     */
    @PreAuthorize("@ss.hasPermi('orderreceive:export')")
    @XmLog(moduleName = "订单收货信息", businessType = BusinessType.EXPORT, content = "导出收货信息数据")
    @PostMapping("/export")
    public void export(HttpServletResponse response, XmOrderReceive xmOrderReceive)
    {
        List<XmOrderReceive> list = xmOrderReceiveService.selectXmOrderReceiveList(xmOrderReceive);
        ExcelUtil<XmOrderReceive> util = new ExcelUtil<XmOrderReceive>(XmOrderReceive.class);
        util.exportExcel((javax.servlet.http.HttpServletResponse) response, list, "订单收货信息数据");
    }

    /**
     * 获取订单收货信息详细信息（管理端）
     */
    @PreAuthorize("@ss.hasPermi('orderreceive:query')")
    @XmLog(moduleName = "订单收货信息", businessType = BusinessType.OTHER, content = "查看收货信息详情")
    @GetMapping(value = "/{receiveId}")
    public AjaxResult getInfo(@PathVariable("receiveId") Long receiveId)
    {
        return success(xmOrderReceiveService.selectXmOrderReceiveByReceiveId(receiveId));
    }

    /**
     * 新增订单收货信息（管理端）
     */
    @PreAuthorize("@ss.hasPermi('orderreceive:add')")
    @XmLog(moduleName = "订单收货信息", businessType = BusinessType.INSERT, content = "新增收货信息")
    @PostMapping
    public AjaxResult add(@RequestBody XmOrderReceive xmOrderReceive)
    {
        return toAjax(xmOrderReceiveService.insertXmOrderReceive(xmOrderReceive));
    }

    /**
     * 修改订单收货信息（管理端）
     */
    @PreAuthorize("@ss.hasPermi('orderreceive:edit')")
    @XmLog(moduleName = "订单收货信息", businessType = BusinessType.UPDATE, content = "修改收货信息")
    @PutMapping
    public AjaxResult edit(@RequestBody XmOrderReceive xmOrderReceive)
    {
        return toAjax(xmOrderReceiveService.updateXmOrderReceive(xmOrderReceive));
    }

    /**
     * 删除订单收货信息（管理端）
     */
    @PreAuthorize("@ss.hasPermi('orderreceive:delete')")
    @XmLog(moduleName = "订单收货信息", businessType = BusinessType.DELETE, content = "删除收货信息")
    @DeleteMapping("/{receiveIds}")
    public AjaxResult remove(@PathVariable Long[] receiveIds)
    {
        return toAjax(xmOrderReceiveService.deleteXmOrderReceiveByReceiveIds(receiveIds));
    }
}