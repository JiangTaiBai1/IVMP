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
 * 物流Controller
 *
 * @author HanderHuo
 * @date 2026-02-13
 */
@RestController
@RequestMapping("/xm/logistics")
public class XmLogisticsController extends BaseController
{
    @Autowired
    private IXmLogisticsService xmLogisticsService;

    /**
     * 查询物流列表（管理端）
     */
    @PreAuthorize("@ss.hasPermi('logistics:list')")
    @XmLog(moduleName = "物流", businessType = BusinessType.OTHER, content = "查询物流列表")
    @GetMapping("/list")
    public TableDataInfo list(XmLogistics xmLogistics)
    {
        startPage();
        List<XmLogistics> list = xmLogisticsService.selectXmLogisticsList(xmLogistics);
        return getDataTable(list);
    }

    /**
     * 导出物流列表（管理端）
     */
    @PreAuthorize("@ss.hasPermi('logistics:export')")
    @XmLog(moduleName = "物流", businessType = BusinessType.EXPORT, content = "导出物流数据")
    @PostMapping("/export")
    public void export(HttpServletResponse response, XmLogistics xmLogistics)
    {
        List<XmLogistics> list = xmLogisticsService.selectXmLogisticsList(xmLogistics);
        ExcelUtil<XmLogistics> util = new ExcelUtil<XmLogistics>(XmLogistics.class);
        util.exportExcel((javax.servlet.http.HttpServletResponse) response, list, "物流数据");
    }

    /**
     * 获取物流详细信息（管理端）
     */
    @PreAuthorize("@ss.hasPermi('logistics:query')")
    @XmLog(moduleName = "物流", businessType = BusinessType.OTHER, content = "查看物流详情")
    @GetMapping(value = "/{logisticsId}")
    public AjaxResult getInfo(@PathVariable("logisticsId") String logisticsId)
    {
        return success(xmLogisticsService.selectXmLogisticsByLogisticsId(logisticsId));
    }

    /**
     * 新增物流（管理端）
     */
    @PreAuthorize("@ss.hasPermi('logistics:add')")
    @XmLog(moduleName = "物流", businessType = BusinessType.INSERT, content = "新增物流")
    @PostMapping
    public AjaxResult add(@RequestBody XmLogistics xmLogistics)
    {
        return toAjax(xmLogisticsService.insertXmLogistics(xmLogistics));
    }

    /**
     * 修改物流（管理端）
     */
    @PreAuthorize("@ss.hasPermi('logistics:edit')")
    @XmLog(moduleName = "物流", businessType = BusinessType.UPDATE, content = "修改物流")
    @PutMapping
    public AjaxResult edit(@RequestBody XmLogistics xmLogistics)
    {
        return toAjax(xmLogisticsService.updateXmLogistics(xmLogistics));
    }

    /**
     * 删除物流（管理端）
     */
    @PreAuthorize("@ss.hasPermi('logistics:delete')")
    @XmLog(moduleName = "物流", businessType = BusinessType.DELETE, content = "删除物流")
    @DeleteMapping("/{logisticsIds}")
    public AjaxResult remove(@PathVariable String[] logisticsIds)
    {
        return toAjax(xmLogisticsService.deleteXmLogisticsByLogisticsIds(logisticsIds));
    }

    @PreAuthorize("@ss.hasPermi('logistics:query')")
    @XmLog(moduleName = "物流", businessType = BusinessType.OTHER, content = "查看物流统计")
    @GetMapping("/statistics")
    public AjaxResult statistics()
    {
        return success(xmLogisticsService.getLogisticsStatistics());
    }
}