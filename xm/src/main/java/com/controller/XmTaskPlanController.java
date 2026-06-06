package com.controller;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.Date;
import java.util.List;
import java.util.Map;

import com.common.*;
import com.domain.*;
import com.domain.vo.XmSysUserVo;
import com.domain.vo.XmTaskPlanFullVo;
import com.domain.vo.XmTaskPlanProgressVo;
import com.service.IXmTaskHarvestingService;
import com.service.IXmTaskPlanAggregationService;
import com.service.IXmTaskPlanService;
import io.swagger.annotations.Api;
import io.swagger.annotations.ApiOperation;
import com.service.IXmSysUserService;
import com.utils.ExcelUtil;
import com.utils.SecurityUtils;
import com.utils.StringUtils;
import javax.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import com.domain.vo.XmFinanceProfitLossVo;

import javax.validation.Valid;

/**
 * 任务规划Controller
 *
 * @author HanderHuo
 * @date 2026-02-13
 */
@RestController
@RequestMapping("/xm/plan")
public class XmTaskPlanController extends BaseController
{
    @Autowired
    private IXmTaskPlanService xmTaskPlanService;

    @Autowired
    private IXmTaskHarvestingService xmTaskHarvestingService;

    @Autowired
    private IXmTaskPlanAggregationService xmTaskPlanAggregationService;

    /**
     * 查询任务规划列表（管理端）
     */
    @PreAuthorize("@ss.hasPermi('plan:list')")
    @XmLog(moduleName = "任务规划", businessType = BusinessType.OTHER, content = "查询任务规划列表")
    @GetMapping("/list")
    public TableDataInfo list(XmTaskPlan xmTaskPlan)
    {
        startPage();
        List<XmTaskPlan> list = xmTaskPlanService.selectXmTaskPlanList(xmTaskPlan);
        return getDataTable(list);
    }

    /**
     * 导出任务规划列表（管理端）
     */
    @PreAuthorize("@ss.hasPermi('plan:export')")
    @XmLog(moduleName = "任务规划", businessType = BusinessType.EXPORT, content = "导出任务规划数据")
    @PostMapping("/export")
    public void export(HttpServletResponse response, XmTaskPlan xmTaskPlan)
    {
        List<XmTaskPlan> list = xmTaskPlanService.selectXmTaskPlanList(xmTaskPlan);
        ExcelUtil<XmTaskPlan> util = new ExcelUtil<XmTaskPlan>(XmTaskPlan.class);
        util.exportExcel((javax.servlet.http.HttpServletResponse) response, list, "任务规划数据");
    }

    /**
     * 获取任务规划详细信息（管理端）
     */
    @PreAuthorize("@ss.hasPermi('plan:query')")
    @XmLog(moduleName = "任务规划", businessType = BusinessType.OTHER, content = "查看任务规划详情")
    @GetMapping(value = "/{planId}")
    public AjaxResult getInfo(@PathVariable("planId") String planId)
    {
        return success(xmTaskPlanService.selectXmTaskPlanByPlanId(planId));
    }

    /**
     * 采摘规划进度：返回规划 + 采摘任务列表 + 汇总统计（管理端）
     *
     * 说明：当前数据模型未包含“班组任务/员工执行表/进度记录表”，因此这里先基于 xm_task_harvesting 做可落地的进度汇总。
     */
    @PreAuthorize("@ss.hasPermi('plan:progress')")
    @XmLog(moduleName = "任务规划", businessType = BusinessType.OTHER, content = "查看采摘规划进度")
    @GetMapping(value = "/progress/{planId}")
    public AjaxResult progress(@PathVariable("planId") String planId)
    {
        XmTaskPlan plan = xmTaskPlanService.selectXmTaskPlanByPlanId(planId);

        XmTaskHarvesting taskQuery = new XmTaskHarvesting();
        taskQuery.setPlanId(planId);
        List<XmTaskHarvesting> tasks = xmTaskHarvestingService.selectXmTaskHarvestingList(taskQuery);

        BigDecimal totalLaborFee = BigDecimal.ZERO;
        Date earliestStartTime = null;
        Date latestEndTime = null;
        long reportedCount = 0;
        long completedCount = 0;

        if (tasks != null)
        {
            for (XmTaskHarvesting t : tasks)
            {
                if (t.getLaborFee() != null)
                {
                    totalLaborFee = totalLaborFee.add(t.getLaborFee());
                }
                if (t.getStartTime() != null && (earliestStartTime == null || t.getStartTime().before(earliestStartTime)))
                {
                    earliestStartTime = t.getStartTime();
                }
                if (t.getEndTime() != null && (latestEndTime == null || t.getEndTime().after(latestEndTime)))
                {
                    latestEndTime = t.getEndTime();
                }

                if (t.getReportTime() != null || (t.getReportUserId() != null && !t.getReportUserId().trim().isEmpty()))
                {
                    reportedCount++;
                }
                // 完成判定：优先用 endTime；若没有 endTime，则不强行猜测 taskStatus 值
                if (t.getEndTime() != null)
                {
                    completedCount++;
                }
            }
        }

        XmTaskPlanProgressVo vo = new XmTaskPlanProgressVo();
        vo.setPlan(plan);
        vo.setHarvestingTasks(tasks);
        vo.setTaskCount(tasks == null ? 0L : (long) tasks.size());
        vo.setReportedCount(reportedCount);
        vo.setCompletedCount(completedCount);
        vo.setTotalLaborFee(totalLaborFee);
        vo.setEarliestStartTime(earliestStartTime);
        vo.setLatestEndTime(latestEndTime);
        return success(vo);
    }

    /**
     * 采摘规划 Full（多表聚合）：规划 + 采摘任务 + 排班/班组/地块 + 进度记录 + 日报（管理端）
     *
     * 依赖表见缺失表脚本：sql/alter_20260224_xm_missing_tables.sql
     */
    @PreAuthorize("@ss.hasPermi('plan:full')")
    @XmLog(moduleName = "任务规划", businessType = BusinessType.OTHER, content = "查看采摘规划全量数据")
    @GetMapping(value = "/full/{planId}")
    public AjaxResult full(@PathVariable("planId") String planId)
    {
        XmTaskPlanFullVo vo = xmTaskPlanAggregationService.selectTaskPlanFullByPlanId(planId);
        return success(vo);
    }

    /**
     * 新增任务规划（管理端）
     */
    @PreAuthorize("@ss.hasPermi('plan:add')")
    @XmLog(moduleName = "任务规划", businessType = BusinessType.INSERT, content = "新增任务规划")
    @PostMapping
    public AjaxResult add(@RequestBody XmTaskPlan xmTaskPlan)
    {
        return toAjax(xmTaskPlanService.insertXmTaskPlan(xmTaskPlan));
    }

    /**
     * 修改任务规划（管理端）
     */
    @PreAuthorize("@ss.hasPermi('plan:edit')")
    @XmLog(moduleName = "任务规划", businessType = BusinessType.UPDATE, content = "修改任务规划")
    @PutMapping
    public AjaxResult edit(@RequestBody XmTaskPlan xmTaskPlan)
    {
        return toAjax(xmTaskPlanService.updateXmTaskPlan(xmTaskPlan));
    }

    /**
     * 删除任务规划（管理端）
     */
    @PreAuthorize("@ss.hasPermi('plan:delete')")
    @XmLog(moduleName = "任务规划", businessType = BusinessType.DELETE, content = "删除任务规划")
    @DeleteMapping("/{planIds}")
    public AjaxResult remove(@PathVariable String[] planIds)
    {
        return toAjax(xmTaskPlanService.deleteXmTaskPlanByPlanIds(planIds));
    }
}