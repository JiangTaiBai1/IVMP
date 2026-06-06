package com.controller;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.Date;
import java.util.List;
import java.util.Map;

import com.common.*;
import com.domain.*;
import com.domain.vo.XmFruitSortingRoughSummaryVo;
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
 * 水果分拣（粗分）Controller
 *
 * @author HanderHuo
 * @date 2026-02-13
 */
@RestController
@RequestMapping("/xm/rough")
public class XmFruitSortingRoughController extends BaseController
{
    @Autowired
    private IXmFruitSortingRoughService xmFruitSortingRoughService;

    /**
     * 查询水果分拣（粗分）列表（管理端）
     */
    @PreAuthorize("@ss.hasPermi('fruitsortingrough:list')")
    @XmLog(moduleName = "水果分拣（粗分）", businessType = BusinessType.OTHER, content = "查询粗分列表")
    @GetMapping("/list")
    public TableDataInfo list(XmFruitSortingRough xmFruitSortingRough)
    {
        startPage();
        List<XmFruitSortingRough> list = xmFruitSortingRoughService.selectXmFruitSortingRoughList(xmFruitSortingRough);
        return getDataTable(list);
    }

    /**
     * 导出水果分拣（粗分）列表（管理端）
     */
    @PreAuthorize("@ss.hasPermi('fruitsortingrough:export')")
    @XmLog(moduleName = "水果分拣（粗分）", businessType = BusinessType.EXPORT, content = "导出粗分数据")
    @PostMapping("/export")
    public void export(HttpServletResponse response, XmFruitSortingRough xmFruitSortingRough)
    {
        List<XmFruitSortingRough> list = xmFruitSortingRoughService.selectXmFruitSortingRoughList(xmFruitSortingRough);
        ExcelUtil<XmFruitSortingRough> util = new ExcelUtil<XmFruitSortingRough>(XmFruitSortingRough.class);
        util.exportExcel((javax.servlet.http.HttpServletResponse) response, list, "水果分拣（粗分）数据");
    }

    /**
     * 获取水果分拣（粗分）详细信息（管理端）
     */
    @PreAuthorize("@ss.hasPermi('fruitsortingrough:query')")
    @XmLog(moduleName = "水果分拣（粗分）", businessType = BusinessType.OTHER, content = "查看粗分详情")
    @GetMapping(value = "/{roughId}")
    public AjaxResult getInfo(@PathVariable("roughId") String roughId)
    {
        return success(xmFruitSortingRoughService.selectXmFruitSortingRoughByRoughId(roughId));
    }

    /**
     * 分果（粗分）结果汇总：按 taskId 聚合各等级重量，并计算坏果率（管理端）
     */
    @PreAuthorize("@ss.hasPermi('fruitsortingrough:summary')")
    @XmLog(moduleName = "水果分拣（粗分）", businessType = BusinessType.OTHER, content = "查看粗分汇总")
    @GetMapping(value = "/summary/{taskId}")
    public AjaxResult summary(@PathVariable("taskId") String taskId)
    {
        XmFruitSortingRough query = new XmFruitSortingRough();
        query.setTaskId(taskId);
        List<XmFruitSortingRough> rows = xmFruitSortingRoughService.selectXmFruitSortingRoughList(query);

        BigDecimal big = BigDecimal.ZERO;
        BigDecimal medium = BigDecimal.ZERO;
        BigDecimal small = BigDecimal.ZERO;
        BigDecimal bad = BigDecimal.ZERO;

        if (rows != null)
        {
            for (XmFruitSortingRough r : rows)
            {
                if (r.getBigWeight() != null) big = big.add(r.getBigWeight());
                if (r.getMediumWeight() != null) medium = medium.add(r.getMediumWeight());
                if (r.getSmallWeight() != null) small = small.add(r.getSmallWeight());
                if (r.getBadWeight() != null) bad = bad.add(r.getBadWeight());
            }
        }

        BigDecimal total = big.add(medium).add(small).add(bad);
        BigDecimal badRate = BigDecimal.ZERO;
        if (total.compareTo(BigDecimal.ZERO) > 0)
        {
            badRate = bad.divide(total, 4, RoundingMode.HALF_UP);
        }

        XmFruitSortingRoughSummaryVo vo = new XmFruitSortingRoughSummaryVo();
        vo.setTaskId(taskId);
        vo.setBigWeight(big);
        vo.setMediumWeight(medium);
        vo.setSmallWeight(small);
        vo.setBadWeight(bad);
        vo.setTotalWeight(total);
        vo.setBadRate(badRate);
        return success(vo);
    }

    /**
     * 新增水果分拣（粗分）（管理端/员工录入）
     */
    @PreAuthorize("@ss.hasPermi('fruitsortingrough:add')")
    @XmLog(moduleName = "水果分拣（粗分）", businessType = BusinessType.INSERT, content = "新增粗分记录")
    @PostMapping
    public AjaxResult add(@RequestBody XmFruitSortingRough xmFruitSortingRough)
    {
        return toAjax(xmFruitSortingRoughService.insertXmFruitSortingRough(xmFruitSortingRough));
    }

    /**
     * 修改水果分拣（粗分）（管理端）
     */
    @PreAuthorize("@ss.hasPermi('fruitsortingrough:edit')")
    @XmLog(moduleName = "水果分拣（粗分）", businessType = BusinessType.UPDATE, content = "修改粗分记录")
    @PutMapping
    public AjaxResult edit(@RequestBody XmFruitSortingRough xmFruitSortingRough)
    {
        return toAjax(xmFruitSortingRoughService.updateXmFruitSortingRough(xmFruitSortingRough));
    }

    /**
     * 删除水果分拣（粗分）（管理端）
     */
    @PreAuthorize("@ss.hasPermi('fruitsortingrough:delete')")
    @XmLog(moduleName = "水果分拣（粗分）", businessType = BusinessType.DELETE, content = "删除粗分记录")
    @DeleteMapping("/{roughIds}")
    public AjaxResult remove(@PathVariable String[] roughIds)
    {
        return toAjax(xmFruitSortingRoughService.deleteXmFruitSortingRoughByRoughIds(roughIds));
    }
}