package com.controller;

import java.time.LocalDate;
import java.time.ZoneId;
import java.util.Date;
import java.util.List;
import java.util.Map;

import com.common.*;
import com.domain.*;
import com.domain.vo.XmSysUserVo;
import com.service.IXmTaskDroneTransportService;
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
 * 无人机运输任务Controller
 *
 * @author HanderHuo
 * @date 2026-02-13
 */
@RestController
@RequestMapping("/xm/transport")
public class XmTaskDroneTransportController extends BaseController
{
    @Autowired
    private IXmTaskDroneTransportService xmTaskDroneTransportService;

    /**
     * 查询无人机运输任务列表（管理端）
     */
    @PreAuthorize("@ss.hasPermi('transport:list')")
    @XmLog(moduleName = "无人机运输任务", businessType = BusinessType.OTHER, content = "查询运输任务列表")
    @GetMapping("/list")
    public TableDataInfo list(XmTaskDroneTransport xmTaskDroneTransport)
    {
        startPage();
        List<XmTaskDroneTransport> list = xmTaskDroneTransportService.selectXmTaskDroneTransportList(xmTaskDroneTransport);
        return getDataTable(list);
    }

    /**
     * 导出无人机运输任务列表（管理端）
     */
    @PreAuthorize("@ss.hasPermi('transport:export')")
    @XmLog(moduleName = "无人机运输任务", businessType = BusinessType.EXPORT, content = "导出运输任务数据")
    @PostMapping("/export")
    public void export(HttpServletResponse response, XmTaskDroneTransport xmTaskDroneTransport)
    {
        List<XmTaskDroneTransport> list = xmTaskDroneTransportService.selectXmTaskDroneTransportList(xmTaskDroneTransport);
        ExcelUtil<XmTaskDroneTransport> util = new ExcelUtil<XmTaskDroneTransport>(XmTaskDroneTransport.class);
        util.exportExcel((javax.servlet.http.HttpServletResponse) response, list, "无人机运输任务数据");
    }

    /**
     * 获取无人机运输任务详细信息（管理端）
     */
    @PreAuthorize("@ss.hasPermi('transport:query')")
    @XmLog(moduleName = "无人机运输任务", businessType = BusinessType.OTHER, content = "查看运输任务详情")
    @GetMapping(value = "/{taskId}")
    public AjaxResult getInfo(@PathVariable("taskId") String taskId)
    {
        return success(xmTaskDroneTransportService.selectXmTaskDroneTransportByTaskId(taskId));
    }

    /**
     * 新增无人机运输任务（管理端）
     */
    @PreAuthorize("@ss.hasPermi('transport:add')")
    @XmLog(moduleName = "无人机运输任务", businessType = BusinessType.INSERT, content = "新增运输任务")
    @PostMapping
    public AjaxResult add(@RequestBody XmTaskDroneTransport xmTaskDroneTransport)
    {
        return toAjax(xmTaskDroneTransportService.insertXmTaskDroneTransport(xmTaskDroneTransport));
    }

    /**
     * 修改无人机运输任务（管理端）
     */
    @PreAuthorize("@ss.hasPermi('transport:edit')")
    @XmLog(moduleName = "无人机运输任务", businessType = BusinessType.UPDATE, content = "修改运输任务")
    @PutMapping
    public AjaxResult edit(@RequestBody XmTaskDroneTransport xmTaskDroneTransport)
    {
        return toAjax(xmTaskDroneTransportService.updateXmTaskDroneTransport(xmTaskDroneTransport));
    }

    /**
     * 删除无人机运输任务（管理端）
     */
    @PreAuthorize("@ss.hasPermi('transport:delete')")
    @XmLog(moduleName = "无人机运输任务", businessType = BusinessType.DELETE, content = "删除运输任务")
    @DeleteMapping("/{taskIds}")
    public AjaxResult remove(@PathVariable String[] taskIds)
    {
        return toAjax(xmTaskDroneTransportService.deleteXmTaskDroneTransportByTaskIds(taskIds));
    }
    
    @GetMapping("/my-tasks")
    @XmLog(moduleName = "无人机运输任务", businessType = BusinessType.OTHER, content = "查询我的任务")
    public AjaxResult myTasks()
    {
        String operatorId = SecurityUtils.getUsername();
        List<XmTaskDroneTransport> list = xmTaskDroneTransportService.selectByOperatorId(operatorId);
        return success(list);
    }
    
    @GetMapping("/pending-tasks")
    @XmLog(moduleName = "无人机运输任务", businessType = BusinessType.OTHER, content = "查询待接单任务")
    public AjaxResult pendingTasks()
    {
        String operatorId = SecurityUtils.getUsername();
        List<XmTaskDroneTransport> list = xmTaskDroneTransportService.selectPendingTasksByOperatorId(operatorId);
        return success(list);
    }
    
    @PostMapping("/accept")
    @XmLog(moduleName = "无人机运输任务", businessType = BusinessType.UPDATE, content = "接单")
    public AjaxResult acceptTask(@RequestBody Map<String, String> params)
    {
        String taskId = params.get("taskId");
        String operatorId = SecurityUtils.getUsername();
        return toAjax(xmTaskDroneTransportService.acceptTask(taskId, operatorId));
    }
    
    @PostMapping("/reject")
    @XmLog(moduleName = "无人机运输任务", businessType = BusinessType.UPDATE, content = "拒单")
    public AjaxResult rejectTask(@RequestBody Map<String, String> params)
    {
        String taskId = params.get("taskId");
        String rejectReason = params.get("rejectReason");
        String operatorId = SecurityUtils.getUsername();
        if (rejectReason == null || rejectReason.isEmpty()) {
            return error("拒单原因不能为空");
        }
        return toAjax(xmTaskDroneTransportService.rejectTask(taskId, operatorId, rejectReason));
    }
    
    /**
     * 起飞前检查（验证8项检查清单全部通过后方可起飞）
     */
    @PostMapping("/preflight-check")
    @XmLog(moduleName = "无人机运输任务", businessType = BusinessType.UPDATE, content = "起飞前检查")
    public AjaxResult preflightCheck(@RequestBody Map<String, String> params)
    {
        String taskId = params.get("taskId");
        String checklistJson = params.get("checklistJson");
        return toAjax(xmTaskDroneTransportService.preflightCheck(taskId, checklistJson));
    }
    
    @PostMapping("/start-flight")
    @XmLog(moduleName = "无人机运输任务", businessType = BusinessType.UPDATE, content = "开始飞行")
    public AjaxResult startFlight(@RequestBody Map<String, String> params)
    {
        String taskId = params.get("taskId");
        return toAjax(xmTaskDroneTransportService.startFlight(taskId));
    }
    
    @PostMapping("/complete-flight")
    @XmLog(moduleName = "无人机运输任务", businessType = BusinessType.UPDATE, content = "完成任务")
    public AjaxResult completeFlight(@RequestBody Map<String, String> params)
    {
        String taskId = params.get("taskId");
        String flightLog = params.get("flightLog");
        return toAjax(xmTaskDroneTransportService.completeFlight(taskId, flightLog));
    }
    
    @PostMapping("/report-exception")
    @XmLog(moduleName = "无人机运输任务", businessType = BusinessType.INSERT, content = "上报异常")
    public AjaxResult reportException(@RequestBody Map<String, String> params)
    {
        String taskId = params.get("taskId");
        String exceptionType = params.get("exceptionType");
        String exceptionDescription = params.get("exceptionDescription");
        if (exceptionType == null || exceptionType.isEmpty()) {
            return error("异常类型不能为空");
        }
        if (exceptionDescription == null || exceptionDescription.isEmpty()) {
            return error("异常描述不能为空");
        }
        return toAjax(xmTaskDroneTransportService.reportException(taskId, exceptionType, exceptionDescription));
    }
    
    @GetMapping("/task-detail/{taskId}")
    @XmLog(moduleName = "无人机运输任务", businessType = BusinessType.OTHER, content = "获取任务详情(含设备)")
    public AjaxResult getTaskDetailWithDrone(@PathVariable String taskId)
    {
        return success(xmTaskDroneTransportService.getTaskDetailWithDrone(taskId));
    }
    
    @GetMapping("/available-drones")
    @XmLog(moduleName = "无人机运输任务", businessType = BusinessType.OTHER, content = "获取可用无人机列表")
    public AjaxResult getAvailableDrones(
        @RequestParam(required = false) String taskType,
        @RequestParam(required = false) Integer loadRequirement)
    {
        return success(xmTaskDroneTransportService.getAvailableDronesForTask(taskType, loadRequirement));
    }
    
    @GetMapping("/flight-log/{taskId}")
    @XmLog(moduleName = "无人机运输任务", businessType = BusinessType.OTHER, content = "获取飞行日志")
    public AjaxResult getFlightLog(@PathVariable String taskId)
    {
        XmTaskDroneTransport task = xmTaskDroneTransportService.selectXmTaskDroneTransportByTaskId(taskId);
        if (task != null) {
            return success(task.getFlightLog());
        }
        return error("任务不存在");
    }
    
    /**
     * 记录飞行关键节点（到达集货点/起飞运输/到达分果厂/起飞/降落）
     * 可选传入 location（格式："经度,纬度"）记录当前位置
     */
    @PostMapping("/checkpoint")
    @XmLog(moduleName = "无人机运输任务", businessType = BusinessType.UPDATE, content = "记录飞行关键节点")
    public AjaxResult recordFlightCheckpoint(@RequestBody Map<String, String> params)
    {
        String taskId = params.get("taskId");
        String checkpointType = params.get("checkpointType");
        String location = params.get("location");
        return toAjax(xmTaskDroneTransportService.recordFlightCheckpoint(taskId, checkpointType, location));
    }
    
    @PostMapping("/checklist")
    @XmLog(moduleName = "无人机运输任务", businessType = BusinessType.UPDATE, content = "提交起飞前检查清单")
    public AjaxResult submitChecklist(@RequestBody Map<String, String> params)
    {
        String taskId = params.get("taskId");
        String checklistJson = params.get("checklistJson");
        return toAjax(xmTaskDroneTransportService.submitChecklist(taskId, checklistJson));
    }
    
    @PostMapping("/trajectory")
    @XmLog(moduleName = "无人机运输任务", businessType = BusinessType.UPDATE, content = "更新飞行轨迹")
    public AjaxResult updateFlightTrajectory(@RequestBody Map<String, String> params)
    {
        String taskId = params.get("taskId");
        String trajectoryJson = params.get("trajectoryJson");
        return toAjax(xmTaskDroneTransportService.updateFlightTrajectory(taskId, trajectoryJson));
    }
    
    @PostMapping("/flight-data")
    @XmLog(moduleName = "无人机运输任务", businessType = BusinessType.UPDATE, content = "更新飞行数据")
    public AjaxResult updateFlightData(@RequestBody Map<String, String> params)
    {
        String taskId = params.get("taskId");
        String batteryLog = params.get("batteryLog");
        String signalLog = params.get("signalLog");
        return toAjax(xmTaskDroneTransportService.updateFlightLogData(taskId, batteryLog, signalLog));
    }
    
    @PostMapping("/complete-confirm")
    @XmLog(moduleName = "无人机运输任务", businessType = BusinessType.UPDATE, content = "确认完成任务")
    public AjaxResult completeTaskWithConfirmation(@RequestBody Map<String, Object> params)
    {
        String taskId = (String) params.get("taskId");
        String completionChecklistJson = (String) params.get("completionChecklistJson");
        Integer actualLoad = params.get("actualLoad") != null ? (Integer) params.get("actualLoad") : null;
        return toAjax(xmTaskDroneTransportService.completeTaskWithConfirmation(taskId, completionChecklistJson, actualLoad));
    }
    
    @PostMapping("/exception-detail")
    @XmLog(moduleName = "无人机运输任务", businessType = BusinessType.INSERT, content = "详细异常上报")
    public AjaxResult reportExceptionDetail(@RequestBody Map<String, String> params)
    {
        String taskId = params.get("taskId");
        String exceptionType = params.get("exceptionType");
        String exceptionDescription = params.get("exceptionDescription");
        String exceptionMeasure = params.get("exceptionMeasure");
        String exceptionLocation = params.get("exceptionLocation");
        String exceptionPhotoUrl = params.get("exceptionPhotoUrl");
        return toAjax(xmTaskDroneTransportService.reportExceptionWithDetail(
            taskId, exceptionType, exceptionDescription, exceptionMeasure, exceptionLocation, exceptionPhotoUrl));
    }
    
    @PostMapping("/exception-handle")
    @XmLog(moduleName = "无人机运输任务", businessType = BusinessType.UPDATE, content = "处理异常")
    public AjaxResult handleException(@RequestBody Map<String, String> params)
    {
        String taskId = params.get("taskId");
        String handlerId = SecurityUtils.getUsername();
        String handleRemark = params.get("handleRemark");
        String handleStatus = params.get("handleStatus");
        return toAjax(xmTaskDroneTransportService.handleException(taskId, handlerId, handleRemark, handleStatus));
    }
}