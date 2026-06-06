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
import com.domain.vo.XmOrderLifecycleVo;
/**
 * 订单主Controller
 *
 * @author HanderHuo
 * @date 2026-02-13
 */
@RestController
@RequestMapping("/xm/main")
public class XmOrderMainController extends BaseController
{
    @Autowired
    private IXmOrderMainService xmOrderMainService;

    /**
     * 查询订单主列表（管理端）
     */
    @PreAuthorize("@ss.hasPermi('ordermain:list')")
    @XmLog(moduleName = "订单主", businessType = BusinessType.OTHER, content = "查询订单列表")
    @GetMapping("/list")
    public TableDataInfo list(XmOrderMain xmOrderMain)
    {
        startPage();
        List<XmOrderMain> list = xmOrderMainService.selectXmOrderMainList(xmOrderMain);
        return getDataTable(list);
    }

    /**
     * 导出订单主列表（管理端）
     */
    @PreAuthorize("@ss.hasPermi('ordermain:export')")
    @XmLog(moduleName = "订单主", businessType = BusinessType.EXPORT, content = "导出订单数据")
    @PostMapping("/export")
    public void export(HttpServletResponse response, XmOrderMain xmOrderMain)
    {
        List<XmOrderMain> list = xmOrderMainService.selectXmOrderMainList(xmOrderMain);
        ExcelUtil<XmOrderMain> util = new ExcelUtil<XmOrderMain>(XmOrderMain.class);
        util.exportExcel((javax.servlet.http.HttpServletResponse) response, list, "订单主数据");
    }

    /**
     * 获取订单主详细信息（管理端）
     */
    @PreAuthorize("@ss.hasPermi('ordermain:query')")
    @XmLog(moduleName = "订单主", businessType = BusinessType.OTHER, content = "查看订单详情")
    @GetMapping(value = "/{orderId}")
    public AjaxResult getInfo(@PathVariable("orderId") String orderId)
    {
        return success(xmOrderMainService.selectXmOrderMainByOrderId(orderId));
    }

    /**
     * 订单生命周期跟踪：订单主 + 明细 + 收货 + 物流 + 时间轴。
     */
    @PreAuthorize("@ss.hasPermi('ordermain:query')")
    @XmLog(moduleName = "订单主", businessType = BusinessType.OTHER, content = "查看订单生命周期")
    @GetMapping(value = "/lifecycle/{orderId}")
    public AjaxResult getLifecycle(@PathVariable("orderId") String orderId)
    {
        XmOrderLifecycleVo vo = xmOrderMainService.selectXmOrderLifecycleByOrderId(orderId);
        return success(vo);
    }

    /**
     * 订单生命周期跟踪（增强版）：订单主 + 明细 + 收货 + 物流 + 支付记录 + 售后记录 + 物流节点 + 时间轴。
     *
     * 依赖表见缺失表脚本：sql/alter_20260224_xm_missing_tables.sql
     */
    @PreAuthorize("@ss.hasPermi('ordermain:query')")
    @XmLog(moduleName = "订单主", businessType = BusinessType.OTHER, content = "查看订单完整生命周期")
    @GetMapping(value = "/lifecycleFull/{orderId}")
    public AjaxResult getLifecycleFull(@PathVariable("orderId") String orderId)
    {
        XmOrderLifecycleVo vo = xmOrderMainService.selectXmOrderLifecycleFullByOrderId(orderId);
        return success(vo);
    }

    /**
     * 新增订单主（管理端）
     */
    @PreAuthorize("@ss.hasPermi('ordermain:add')")
    @XmLog(moduleName = "订单主", businessType = BusinessType.INSERT, content = "新增订单")
    @PostMapping
    public AjaxResult add(@RequestBody XmOrderMain xmOrderMain)
    {
        return toAjax(xmOrderMainService.insertXmOrderMain(xmOrderMain));
    }

    /**
     * 修改订单主（管理端）
     */
    @PreAuthorize("@ss.hasPermi('ordermain:edit')")
    @XmLog(moduleName = "订单主", businessType = BusinessType.UPDATE, content = "修改订单")
    @PutMapping
    public AjaxResult edit(@RequestBody XmOrderMain xmOrderMain)
    {
        return toAjax(xmOrderMainService.updateXmOrderMain(xmOrderMain));
    }

    /**
     * 删除订单主（管理端）
     */
    @PreAuthorize("@ss.hasPermi('ordermain:delete')")
    @XmLog(moduleName = "订单主", businessType = BusinessType.DELETE, content = "删除订单")
    @DeleteMapping("/{orderIds}")
    public AjaxResult remove(@PathVariable String[] orderIds)
    {
        return toAjax(xmOrderMainService.deleteXmOrderMainByOrderIds(orderIds));
    }

    @PreAuthorize("@ss.hasPermi('ordermain:query')")
    @XmLog(moduleName = "订单主", businessType = BusinessType.OTHER, content = "查看订单统计")
    @GetMapping("/statistics")
    public AjaxResult statistics()
    {
        return success(xmOrderMainService.getOrderStatistics());
    }
}