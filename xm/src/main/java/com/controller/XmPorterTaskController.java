package com.controller;

import com.common.BaseController;
import com.common.AjaxResult;
import com.common.XmLog;
import com.common.BusinessType;
import com.utils.SecurityUtils;
import com.domain.XmBoxHandoverScan;
import com.domain.XmTask;
import com.service.IXmBoxHandoverScanService;
import com.service.IXmTaskService;
import com.utils.StringUtils;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.Date;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/porter/task")
@Tag(name = "搬运工任务管理")
public class XmPorterTaskController extends BaseController {

    @Autowired
    private IXmTaskService xmTaskService;

    @Autowired
    private IXmBoxHandoverScanService xmBoxHandoverScanService;

    @GetMapping("/pending-tasks")
    @Operation(summary = "获取待接单搬运任务")
    @PreAuthorize("isAuthenticated()")
    public AjaxResult getPendingTasks() {
        XmTask query = new XmTask();
        query.setTaskType("porter");
        List<XmTask> tasks = xmTaskService.selectXmTaskList(query);
        tasks.removeIf(t -> !"0".equals(t.getTaskStatus()));
        return success(tasks);
    }

    @GetMapping("/my-tasks")
    @Operation(summary = "获取我的搬运任务")
    @PreAuthorize("isAuthenticated()")
    public AjaxResult getMyTasks() {
        String account = SecurityUtils.getUsername();
        XmTask query = new XmTask();
        query.setAssignUserId(account);
        List<XmTask> tasks = xmTaskService.selectXmTaskList(query);
        return success(tasks);
    }

    @GetMapping("/today-tasks")
    @Operation(summary = "获取今日搬运任务")
    @PreAuthorize("isAuthenticated()")
    public AjaxResult getTodayTasks() {
        String account = SecurityUtils.getUsername();
        XmTask query = new XmTask();
        query.setAssignUserId(account);
        List<XmTask> allTasks = xmTaskService.selectXmTaskList(query);
        // 过滤今日任务
        java.text.SimpleDateFormat sdf = new java.text.SimpleDateFormat("yyyy-MM-dd");
        String today = sdf.format(new Date());
        allTasks.removeIf(t -> t.getCreateTime() == null || !today.equals(sdf.format(t.getCreateTime())));
        return success(allTasks);
    }

    @GetMapping("/{taskId}")
    @Operation(summary = "获取任务详情")
    @PreAuthorize("isAuthenticated()")
    public AjaxResult getTaskDetail(@PathVariable String taskId) {
        XmTask task = xmTaskService.selectXmTaskByTaskId(taskId);
        return success(task);
    }

    @PostMapping("/accept")
    @Operation(summary = "接单")
    @XmLog(moduleName = "搬运任务", businessType = BusinessType.INSERT, content = "搬运工接单")
    @PreAuthorize("isAuthenticated()")
    public AjaxResult acceptTask(@RequestBody Map<String, String> params) {
        String taskId = params.get("taskId");
        if (StringUtils.isBlank(taskId)) {
            return error("任务ID不能为空");
        }

        String account = SecurityUtils.getUsername();
        XmTask task = new XmTask();
        task.setTaskId(taskId);
        task.setTaskStatus("1");
        task.setAssignTime(new Date());
        task.setAssignUserId(account); // 记录接单人为当前搬运工

        int rows = xmTaskService.updateXmTask(task);
        return toAjax(rows);
    }

    @PostMapping("/start")
    @Operation(summary = "开始搬运任务（到达起点）")
    @XmLog(moduleName = "搬运任务", businessType = BusinessType.INSERT, content = "搬运工开始任务")
    @PreAuthorize("isAuthenticated()")
    public AjaxResult startTask(@RequestBody Map<String, String> params) {
        String taskId = params.get("taskId");
        String location = params.get("location");

        if (StringUtils.isBlank(taskId)) {
            return error("任务ID不能为空");
        }

        XmTask task = new XmTask();
        task.setTaskId(taskId);
        task.setTaskStatus("2");
        task.setStartTime(new Date());

        int rows = xmTaskService.updateXmTask(task);
        return toAjax(rows);
    }

    @PostMapping("/scan-load")
    @Operation(summary = "扫码装货")
    @XmLog(moduleName = "搬运任务", businessType = BusinessType.INSERT, content = "扫码装货")
    @PreAuthorize("isAuthenticated()")
    public AjaxResult scanLoad(@RequestBody XmBoxHandoverScan scan) {
        String account = SecurityUtils.getUsername();

        scan.setScanType("load");
        scan.setScanTime(new Date());
        scan.setScanUserId(account);

        int rows = xmBoxHandoverScanService.insertXmBoxHandoverScan(scan);
        return toAjax(rows);
    }

    @PostMapping("/scan-unload")
    @Operation(summary = "扫码卸货")
    @XmLog(moduleName = "搬运任务", businessType = BusinessType.INSERT, content = "扫码卸货")
    @PreAuthorize("isAuthenticated()")
    public AjaxResult scanUnload(@RequestBody XmBoxHandoverScan scan) {
        String account = SecurityUtils.getUsername();

        scan.setScanType("unload");
        scan.setScanTime(new Date());
        scan.setScanUserId(account);

        int rows = xmBoxHandoverScanService.insertXmBoxHandoverScan(scan);
        return toAjax(rows);
    }

    @PostMapping("/complete")
    @Operation(summary = "完成任务")
    @XmLog(moduleName = "搬运任务", businessType = BusinessType.INSERT, content = "搬运工完成任务")
    @PreAuthorize("isAuthenticated()")
    public AjaxResult completeTask(@RequestBody Map<String, Object> params) {
        String taskId = (String) params.get("taskId");
        String remark = (String) params.get("remark");

        if (StringUtils.isBlank(taskId)) {
            return error("任务ID不能为空");
        }

        XmTask task = new XmTask();
        task.setTaskId(taskId);
        task.setTaskStatus("3");
        task.setEndTime(new Date());
        task.setRemark(remark);

        int rows = xmTaskService.updateXmTask(task);
        return toAjax(rows);
    }

    @PostMapping("/report-exception")
    @Operation(summary = "异常上报")
    @XmLog(moduleName = "搬运任务", businessType = BusinessType.INSERT, content = "搬运工异常上报")
    @PreAuthorize("isAuthenticated()")
    public AjaxResult reportException(@RequestBody Map<String, String> params) {
        String taskId = params.get("taskId");
        String exceptionType = params.get("exceptionType");
        String exceptionDesc = params.get("exceptionDesc");

        if (StringUtils.isBlank(taskId)) {
            return error("任务ID不能为空");
        }

        XmTask task = new XmTask();
        task.setTaskId(taskId);
        task.setTaskStatus("4");
        task.setRemark("异常:" + exceptionType + ", " + exceptionDesc);

        int rows = xmTaskService.updateXmTask(task);
        return toAjax(rows);
    }

    @GetMapping("/handover-history")
    @Operation(summary = "交接历史记录")
    @PreAuthorize("isAuthenticated()")
    public AjaxResult getHandoverHistory(@RequestParam(required = false) String taskId) {
        XmBoxHandoverScan scan = new XmBoxHandoverScan();
        scan.setTaskId(taskId);
        List<XmBoxHandoverScan> list = xmBoxHandoverScanService.selectXmBoxHandoverScanList(scan);
        return success(list);
    }

    @GetMapping("/workload")
    @Operation(summary = "获取今日工作量统计")
    @PreAuthorize("isAuthenticated()")
    public AjaxResult getWorkload() {
        String account = SecurityUtils.getUsername();
        XmTask query = new XmTask();
        query.setAssignUserId(account);
        List<XmTask> allTasks = xmTaskService.selectXmTaskList(query);
        java.text.SimpleDateFormat sdf = new java.text.SimpleDateFormat("yyyy-MM-dd");
        String today = sdf.format(new Date());
        long todayCount = allTasks.stream().filter(t -> t.getCreateTime() != null && today.equals(sdf.format(t.getCreateTime()))).count();
        long completedCount = allTasks.stream().filter(t -> "3".equals(t.getTaskStatus())).count();
        Map<String, Object> result = new HashMap<>();
        result.put("todayTasks", todayCount);
        result.put("completedTasks", completedCount);
        result.put("totalWeight", allTasks.size());
        return success(result);
    }
}