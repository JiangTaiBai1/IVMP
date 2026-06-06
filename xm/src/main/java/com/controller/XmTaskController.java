package com.controller;

import java.time.LocalDate;
import java.time.ZoneId;
import java.util.Date;
import java.util.List;
import java.util.Map;

import com.common.*;
import com.domain.*;
import com.domain.vo.XmSysUserVo;
import com.service.IXmTaskService;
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
 * 任务主Controller
 *
 * @author HanderHuo
 * @date 2026-02-13
 */
@RestController
@RequestMapping("/xm/task")
public class XmTaskController extends BaseController
{
    @Autowired
    private IXmTaskService xmTaskService;

    /**
     * 查询任务主列表（管理端）
     */
    @PreAuthorize("@ss.hasPermi('task:list')")
    @XmLog(moduleName = "任务主", businessType = BusinessType.OTHER, content = "查询任务列表")
    @GetMapping("/list")
    public TableDataInfo list(XmTask xmTask)
    {
        startPage();
        List<XmTask> list = xmTaskService.selectXmTaskList(xmTask);
        return getDataTable(list);
    }

    /**
     * 导出任务主列表（管理端）
     */
    @PreAuthorize("@ss.hasPermi('task:export')")
    @XmLog(moduleName = "任务主", businessType = BusinessType.EXPORT, content = "导出任务数据")
    @PostMapping("/export")
    public void export(HttpServletResponse response, XmTask xmTask)
    {
        List<XmTask> list = xmTaskService.selectXmTaskList(xmTask);
        ExcelUtil<XmTask> util = new ExcelUtil<XmTask>(XmTask.class);
        util.exportExcel((javax.servlet.http.HttpServletResponse) response, list, "任务主数据");
    }

    /**
     * 获取任务主详细信息（管理端）
     */
    @PreAuthorize("@ss.hasPermi('task:query')")
    @XmLog(moduleName = "任务主", businessType = BusinessType.OTHER, content = "查看任务详情")
    @GetMapping(value = "/{taskId}")
    public AjaxResult getInfo(@PathVariable("taskId") String taskId)
    {
        return success(xmTaskService.selectXmTaskByTaskId(taskId));
    }

    /**
     * 新增任务主（管理端）
     */
    @PreAuthorize("@ss.hasPermi('task:add')")
    @XmLog(moduleName = "任务主", businessType = BusinessType.INSERT, content = "新增任务")
    @PostMapping
    public AjaxResult add(@RequestBody XmTask xmTask)
    {
        return toAjax(xmTaskService.insertXmTask(xmTask));
    }

    /**
     * 修改任务主（管理端）
     */
    @PreAuthorize("@ss.hasPermi('task:edit')")
    @XmLog(moduleName = "任务主", businessType = BusinessType.UPDATE, content = "修改任务")
    @PutMapping
    public AjaxResult edit(@RequestBody XmTask xmTask)
    {
        return toAjax(xmTaskService.updateXmTask(xmTask));
    }

    /**
     * 删除任务主（管理端）
     */
    @PreAuthorize("@ss.hasPermi('task:remove')")
    @XmLog(moduleName = "任务主", businessType = BusinessType.DELETE, content = "删除任务")
    @DeleteMapping("/{taskIds}")
    public AjaxResult remove(@PathVariable String[] taskIds)
    {
        return toAjax(xmTaskService.deleteXmTaskByTaskIds(taskIds));
    }
}