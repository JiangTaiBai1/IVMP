package com.controller;

import com.common.BaseController;
import com.common.AjaxResult;
import com.common.XmLog;
import com.common.BusinessType;
import com.utils.SecurityUtils;
import com.domain.XmTaskVehicleOrchardToFactory;
import com.domain.XmTransportPod;
import com.service.IXmTaskVehicleOrchardToFactoryService;
import com.service.IXmTransportPodService;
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
@RequestMapping("/driver/task")
@Tag(name = "司机运输任务管理")
public class XmDriverTaskController extends BaseController {

    @Autowired
    private IXmTaskVehicleOrchardToFactoryService xmTaskVehicleOrchardToFactoryService;

    @Autowired
    private IXmTransportPodService xmTransportPodService;

    @GetMapping("/pending-tasks")
    @Operation(summary = "获取待接单运输任务")
    @PreAuthorize("isAuthenticated()")
    public AjaxResult getPendingTasks() {
        String account = SecurityUtils.getUsername();
        XmTaskVehicleOrchardToFactory query = new XmTaskVehicleOrchardToFactory();
        query.setDriverId(account);
        List<XmTaskVehicleOrchardToFactory> tasks = xmTaskVehicleOrchardToFactoryService.selectXmTaskVehicleOrchardToFactoryList(query);
        tasks.removeIf(t -> !"0".equals(t.getTaskStatus()));
        return success(tasks);
    }

    @GetMapping("/my-tasks")
    @Operation(summary = "获取我的运输任务")
    @PreAuthorize("isAuthenticated()")
    public AjaxResult getMyTasks() {
        String account = SecurityUtils.getUsername();
        XmTaskVehicleOrchardToFactory query = new XmTaskVehicleOrchardToFactory();
        query.setDriverId(account);
        List<XmTaskVehicleOrchardToFactory> tasks = xmTaskVehicleOrchardToFactoryService.selectXmTaskVehicleOrchardToFactoryList(query);
        return success(tasks);
    }

    @GetMapping("/today-tasks")
    @Operation(summary = "获取今日运输任务")
    @PreAuthorize("isAuthenticated()")
    public AjaxResult getTodayTasks() {
        String account = SecurityUtils.getUsername();
        XmTaskVehicleOrchardToFactory query = new XmTaskVehicleOrchardToFactory();
        query.setDriverId(account);
        List<XmTaskVehicleOrchardToFactory> allTasks = xmTaskVehicleOrchardToFactoryService.selectXmTaskVehicleOrchardToFactoryList(query);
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
        XmTaskVehicleOrchardToFactory task = xmTaskVehicleOrchardToFactoryService.selectXmTaskVehicleOrchardToFactoryByTaskId(taskId);
        return success(task);
    }

    @PostMapping("/accept")
    @Operation(summary = "接单")
    @XmLog(moduleName = "运输任务", businessType = BusinessType.INSERT, content = "司机接单")
    @PreAuthorize("isAuthenticated()")
    public AjaxResult acceptTask(@RequestBody Map<String, String> params) {
        String taskId = params.get("taskId");
        if (StringUtils.isBlank(taskId)) {
            return error("任务ID不能为空");
        }

        XmTaskVehicleOrchardToFactory task = new XmTaskVehicleOrchardToFactory();
        task.setTaskId(taskId);
        task.setTaskStatus("1");

        int rows = xmTaskVehicleOrchardToFactoryService.updateXmTaskVehicleOrchardToFactory(task);
        return toAjax(rows);
    }

    @PostMapping("/reject")
    @Operation(summary = "拒单")
    @XmLog(moduleName = "运输任务", businessType = BusinessType.INSERT, content = "司机拒单")
    @PreAuthorize("isAuthenticated()")
    public AjaxResult rejectTask(@RequestBody Map<String, String> params) {
        String taskId = params.get("taskId");
        String reason = params.get("reason");
        if (StringUtils.isBlank(taskId)) {
            return error("任务ID不能为空");
        }

        XmTaskVehicleOrchardToFactory task = new XmTaskVehicleOrchardToFactory();
        task.setTaskId(taskId);
        task.setTaskStatus("4");
        task.setRemark("拒单原因: " + reason);

        int rows = xmTaskVehicleOrchardToFactoryService.updateXmTaskVehicleOrchardToFactory(task);
        return toAjax(rows);
    }

    @PostMapping("/arrival-pickup")
    @Operation(summary = "到达取货点")
    @XmLog(moduleName = "运输任务", businessType = BusinessType.INSERT, content = "到达取货点")
    @PreAuthorize("isAuthenticated()")
    public AjaxResult arrivalPickup(@RequestBody Map<String, String> params) {
        String taskId = params.get("taskId");
        if (StringUtils.isBlank(taskId)) {
            return error("任务ID不能为空");
        }

        XmTaskVehicleOrchardToFactory task = new XmTaskVehicleOrchardToFactory();
        task.setTaskId(taskId);
        task.setTaskStatus("2");
        task.setArrivalPickupTime(new Date());

        int rows = xmTaskVehicleOrchardToFactoryService.updateXmTaskVehicleOrchardToFactory(task);
        return toAjax(rows);
    }

    @PostMapping("/confirm-load")
    @Operation(summary = "确认装载")
    @XmLog(moduleName = "运输任务", businessType = BusinessType.INSERT, content = "确认装载")
    @PreAuthorize("isAuthenticated()")
    public AjaxResult confirmLoad(@RequestBody Map<String, Object> params) {
        String taskId = (String) params.get("taskId");
        String actualLoad = (String) params.get("actualLoad");
        String handoverUserId = (String) params.get("handoverUserId");

        if (StringUtils.isBlank(taskId)) {
            return error("任务ID不能为空");
        }

        XmTaskVehicleOrchardToFactory task = new XmTaskVehicleOrchardToFactory();
        task.setTaskId(taskId);
        task.setTaskStatus("2");
        task.setActualLoad(new java.math.BigDecimal(actualLoad));
        task.setHandoverUserId(handoverUserId);
        task.setDepartureTime(new Date());

        int rows = xmTaskVehicleOrchardToFactoryService.updateXmTaskVehicleOrchardToFactory(task);
        return toAjax(rows);
    }

    @PostMapping("/report-node")
    @Operation(summary = "运输节点上报")
    @XmLog(moduleName = "运输任务", businessType = BusinessType.INSERT, content = "运输节点上报")
    @PreAuthorize("isAuthenticated()")
    public AjaxResult reportNode(@RequestBody Map<String, String> params) {
        String taskId = params.get("taskId");
        String nodeName = params.get("nodeName");
        String location = params.get("location");

        if (StringUtils.isBlank(taskId)) {
            return error("任务ID不能为空");
        }

        XmTaskVehicleOrchardToFactory task = new XmTaskVehicleOrchardToFactory();
        task.setTaskId(taskId);
        task.setRemark("节点上报: " + (nodeName != null ? nodeName : "") + " - " + (location != null ? location : ""));
        task.setUpdateTime(new Date());

        int rows = xmTaskVehicleOrchardToFactoryService.updateXmTaskVehicleOrchardToFactory(task);
        return toAjax(rows);
    }

    @PostMapping("/exception")
    @Operation(summary = "异常上报")
    @XmLog(moduleName = "运输任务", businessType = BusinessType.INSERT, content = "司机异常上报")
    @PreAuthorize("isAuthenticated()")
    public AjaxResult reportException(@RequestBody Map<String, String> params) {
        String taskId = params.get("taskId");
        String exceptionType = params.get("exceptionType");
        String exceptionDesc = params.get("exceptionDesc");

        if (StringUtils.isBlank(taskId)) {
            return error("任务ID不能为空");
        }

        XmTaskVehicleOrchardToFactory task = new XmTaskVehicleOrchardToFactory();
        task.setTaskId(taskId);
        task.setTaskStatus("4");
        task.setRemark("异常类型: " + exceptionType + ", 描述: " + exceptionDesc);

        int rows = xmTaskVehicleOrchardToFactoryService.updateXmTaskVehicleOrchardToFactory(task);
        return toAjax(rows);
    }

    @PostMapping("/arrival-delivery")
    @Operation(summary = "到达目的地")
    @XmLog(moduleName = "运输任务", businessType = BusinessType.INSERT, content = "到达目的地")
    @PreAuthorize("isAuthenticated()")
    public AjaxResult arrivalDelivery(@RequestBody Map<String, String> params) {
        String taskId = params.get("taskId");
        if (StringUtils.isBlank(taskId)) {
            return error("任务ID不能为空");
        }

        XmTaskVehicleOrchardToFactory task = new XmTaskVehicleOrchardToFactory();
        task.setTaskId(taskId);
        task.setTaskStatus("3");
        task.setArrivalDeliveryTime(new Date());

        int rows = xmTaskVehicleOrchardToFactoryService.updateXmTaskVehicleOrchardToFactory(task);
        return toAjax(rows);
    }

    @PostMapping("/sign-receipt")
    @Operation(summary = "签收确认")
    @XmLog(moduleName = "运输任务", businessType = BusinessType.INSERT, content = "签收确认")
    @PreAuthorize("isAuthenticated()")
    public AjaxResult signReceipt(@RequestBody Map<String, String> params) {
        String taskId = params.get("taskId");
        String signUserId = params.get("signUserId");

        if (StringUtils.isBlank(taskId)) {
            return error("任务ID不能为空");
        }

        XmTaskVehicleOrchardToFactory task = new XmTaskVehicleOrchardToFactory();
        task.setTaskId(taskId);
        task.setSignStatus("1");

        int rows = xmTaskVehicleOrchardToFactoryService.updateXmTaskVehicleOrchardToFactory(task);
        return toAjax(rows);
    }

    @PostMapping("/upload-pod")
    @Operation(summary = "上传回单")
    @XmLog(moduleName = "运输任务", businessType = BusinessType.INSERT, content = "上传回单")
    @PreAuthorize("isAuthenticated()")
    public AjaxResult uploadPod(@RequestBody Map<String, String> params) {
        String taskId = params.get("taskId");
        String podImageUrl = params.get("podImageUrl");
        String remark = params.get("remark");

        if (StringUtils.isBlank(taskId)) {
            return error("任务ID不能为空");
        }

        XmTaskVehicleOrchardToFactory task = new XmTaskVehicleOrchardToFactory();
        task.setTaskId(taskId);
        task.setTaskStatus("3");
        task.setPodImageUrl(podImageUrl);

        int rows = xmTaskVehicleOrchardToFactoryService.updateXmTaskVehicleOrchardToFactory(task);

        if (rows > 0) {
            XmTransportPod pod = new XmTransportPod();
            pod.setTransportTaskId(taskId);
            pod.setSubmitUserId(SecurityUtils.getUsername());
            pod.setSubmitTime(new Date());
            pod.setPodImages(podImageUrl);
            pod.setRemark(remark);
            xmTransportPodService.insertXmTransportPod(pod);
        }

        return toAjax(rows);
    }

    @PostMapping("/complete")
    @Operation(summary = "完成任务")
    @XmLog(moduleName = "运输任务", businessType = BusinessType.INSERT, content = "完成任务")
    @PreAuthorize("isAuthenticated()")
    public AjaxResult completeTask(@RequestBody Map<String, String> params) {
        String taskId = params.get("taskId");
        if (StringUtils.isBlank(taskId)) {
            return error("任务ID不能为空");
        }

        XmTaskVehicleOrchardToFactory task = new XmTaskVehicleOrchardToFactory();
        task.setTaskId(taskId);
        task.setTaskStatus("3");
        task.setEndTime(new Date());

        int rows = xmTaskVehicleOrchardToFactoryService.updateXmTaskVehicleOrchardToFactory(task);
        return toAjax(rows);
    }

    @GetMapping("/workload")
    @Operation(summary = "获取今日工作量统计")
    @PreAuthorize("isAuthenticated()")
    public AjaxResult getWorkload() {
        String account = SecurityUtils.getUsername();
        XmTaskVehicleOrchardToFactory query = new XmTaskVehicleOrchardToFactory();
        query.setDriverId(account);
        List<XmTaskVehicleOrchardToFactory> allTasks = xmTaskVehicleOrchardToFactoryService.selectXmTaskVehicleOrchardToFactoryList(query);
        java.text.SimpleDateFormat sdf = new java.text.SimpleDateFormat("yyyy-MM-dd");
        String today = sdf.format(new Date());
        long todayCount = allTasks.stream().filter(t -> t.getCreateTime() != null && today.equals(sdf.format(t.getCreateTime()))).count();
        long completedCount = allTasks.stream().filter(t -> "3".equals(t.getTaskStatus())).count();
        Map<String, Object> result = new HashMap<>();
        result.put("todayTasks", todayCount);
        result.put("completedTasks", completedCount);
        result.put("totalDistance", allTasks.size());
        return success(result);
    }
}