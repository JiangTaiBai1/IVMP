package com.controller;

import java.util.List;

import com.common.*;
import com.domain.XmLandPlot;
import com.service.IXmLandPlotService;
import com.utils.ExcelUtil;
import javax.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

/**
 * 地块信息Controller
 *
 * @author HanderHuo
 * @date 2026-05-29
 */
@RestController
@RequestMapping("/xm/land_plot")
public class XmLandPlotController extends BaseController
{
    @Autowired
    private IXmLandPlotService xmLandPlotService;

    /**
     * 查询地块列表
     */
    @PreAuthorize("@ss.hasPermi('land_plot:list')")
    @XmLog(moduleName = "地块信息", businessType = BusinessType.OTHER, content = "查询地块列表")
    @GetMapping("/list")
    public TableDataInfo list(XmLandPlot xmLandPlot)
    {
        startPage();
        List<XmLandPlot> list = xmLandPlotService.selectXmLandPlotList(xmLandPlot);
        return getDataTable(list);
    }

    /**
     * 导出地块列表
     */
    @PreAuthorize("@ss.hasPermi('land_plot:export')")
    @XmLog(moduleName = "地块信息", businessType = BusinessType.EXPORT, content = "导出地块数据")
    @PostMapping("/export")
    public void export(HttpServletResponse response, XmLandPlot xmLandPlot)
    {
        List<XmLandPlot> list = xmLandPlotService.selectXmLandPlotList(xmLandPlot);
        ExcelUtil<XmLandPlot> util = new ExcelUtil<XmLandPlot>(XmLandPlot.class);
        util.exportExcel(response, list, "地块信息数据");
    }

    /**
     * 获取地块详细信息
     */
    @PreAuthorize("@ss.hasPermi('land_plot:query')")
    @XmLog(moduleName = "地块信息", businessType = BusinessType.OTHER, content = "查看地块详情")
    @GetMapping(value = "/{plotId}")
    public AjaxResult getInfo(@PathVariable("plotId") String plotId)
    {
        return success(xmLandPlotService.selectXmLandPlotByPlotId(plotId));
    }

    /**
     * 新增地块
     */
    @PreAuthorize("@ss.hasPermi('land_plot:add')")
    @XmLog(moduleName = "地块信息", businessType = BusinessType.INSERT, content = "新增地块")
    @PostMapping
    public AjaxResult add(@RequestBody XmLandPlot xmLandPlot)
    {
        return toAjax(xmLandPlotService.insertXmLandPlot(xmLandPlot));
    }

    /**
     * 修改地块
     */
    @PreAuthorize("@ss.hasPermi('land_plot:edit')")
    @XmLog(moduleName = "地块信息", businessType = BusinessType.UPDATE, content = "修改地块")
    @PutMapping
    public AjaxResult edit(@RequestBody XmLandPlot xmLandPlot)
    {
        return toAjax(xmLandPlotService.updateXmLandPlot(xmLandPlot));
    }

    /**
     * 删除地块
     */
    @PreAuthorize("@ss.hasPermi('land_plot:remove')")
    @XmLog(moduleName = "地块信息", businessType = BusinessType.DELETE, content = "删除地块")
    @DeleteMapping("/{plotIds}")
    public AjaxResult remove(@PathVariable String[] plotIds)
    {
        return toAjax(xmLandPlotService.deleteXmLandPlotByPlotIds(plotIds));
    }
}
