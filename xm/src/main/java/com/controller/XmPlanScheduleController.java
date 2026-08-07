package com.controller;

import java.util.List;
import java.util.Map;

import com.common.*;
import com.domain.XmPlanSchedule;
import com.service.IXmPlanScheduleService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

/**
 * 规划排班Controller
 *
 * @deprecated 该表功能已合并至 xm_work_schedule.plan_id，本控制器保留以兼容前端调用，
 *             新功能请直接使用 XmWorkScheduleController。
 * @author HanderHuo
 * @date 2026-05-29
 */
@Deprecated
@RestController
@RequestMapping("/xm/plan_schedule")
public class XmPlanScheduleController extends BaseController
{
    @Autowired
    private IXmPlanScheduleService xmPlanScheduleService;

    /**
     * 查询规划排班列表
     */
    @PreAuthorize("@ss.hasPermi('plan_schedule:list')")
    @XmLog(moduleName = "规划排班", businessType = BusinessType.OTHER, content = "查询规划排班列表")
    @GetMapping("/list")
    public TableDataInfo list(XmPlanSchedule xmPlanSchedule)
    {
        startPage();
        List<XmPlanSchedule> list = xmPlanScheduleService.selectXmPlanScheduleList(xmPlanSchedule);
        return getDataTable(list);
    }

    /**
     * 获取规划排班详细信息
     */
    @PreAuthorize("@ss.hasPermi('plan_schedule:query')")
    @XmLog(moduleName = "规划排班", businessType = BusinessType.OTHER, content = "查看规划排班详情")
    @GetMapping(value = "/{scheduleId}")
    public AjaxResult getInfo(@PathVariable("scheduleId") String scheduleId)
    {
        return success(xmPlanScheduleService.selectXmPlanScheduleByScheduleId(scheduleId));
    }

    /**
     * 新增规划排班
     */
    @PreAuthorize("@ss.hasPermi('plan_schedule:add')")
    @XmLog(moduleName = "规划排班", businessType = BusinessType.INSERT, content = "新增规划排班")
    @PostMapping
    public AjaxResult add(@RequestBody XmPlanSchedule xmPlanSchedule)
    {
        return toAjax(xmPlanScheduleService.insertXmPlanSchedule(xmPlanSchedule));
    }

    /**
     * 修改规划排班
     */
    @PreAuthorize("@ss.hasPermi('plan_schedule:edit')")
    @XmLog(moduleName = "规划排班", businessType = BusinessType.UPDATE, content = "修改规划排班")
    @PutMapping
    public AjaxResult edit(@RequestBody XmPlanSchedule xmPlanSchedule)
    {
        return toAjax(xmPlanScheduleService.updateXmPlanSchedule(xmPlanSchedule));
    }

    /**
     * 删除规划排班（DELETE方式）
     */
    @PreAuthorize("@ss.hasPermi('plan_schedule:remove')")
    @XmLog(moduleName = "规划排班", businessType = BusinessType.DELETE, content = "删除规划排班")
    @DeleteMapping("/{scheduleIds}")
    public AjaxResult remove(@PathVariable String[] scheduleIds)
    {
        return toAjax(xmPlanScheduleService.deleteXmPlanScheduleByScheduleIds(scheduleIds));
    }

    /**
     * 删除规划排班（POST方式，备选）
     */
    @PreAuthorize("@ss.hasPermi('plan_schedule:remove')")
    @XmLog(moduleName = "规划排班", businessType = BusinessType.DELETE, content = "删除规划排班(POST)")
    @PostMapping("/delete")
    public AjaxResult removePost(@RequestBody Map<String, Object> params)
    {
        String scheduleIdsStr = (String) params.get("scheduleIds");
        String[] scheduleIds = scheduleIdsStr != null ? scheduleIdsStr.split(",") : new String[0];
        return toAjax(xmPlanScheduleService.deleteXmPlanScheduleByScheduleIds(scheduleIds));
    }
}
