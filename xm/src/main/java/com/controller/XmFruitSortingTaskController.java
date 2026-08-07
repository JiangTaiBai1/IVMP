package com.controller;

import java.time.LocalDate;
import java.time.ZoneId;
import java.math.BigDecimal;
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
 * 分果任务 Controller
 */
@RestController
@RequestMapping("/xm/sorting/task")
public class XmFruitSortingTaskController extends BaseController
{
    @Autowired
    private IXmFruitSortingTaskService xmFruitSortingTaskService;

    /**
     * 查询分果任务列表（管理端）
     */
    @PreAuthorize("@ss.hasPermi('fruittask:list')")
    @XmLog(moduleName = "分果任务", businessType = BusinessType.OTHER, content = "查询任务列表")
    @GetMapping("/list")
    public TableDataInfo list(XmFruitSortingTask xmFruitSortingTask)
    {
        startPage();
        List<XmFruitSortingTask> list = xmFruitSortingTaskService.selectXmFruitSortingTaskList(xmFruitSortingTask);
        return getDataTable(list);
    }

    /**
     * 导出分果任务列表（管理端）
     */
    @PreAuthorize("@ss.hasPermi('fruittask:export')")
    @XmLog(moduleName = "分果任务", businessType = BusinessType.EXPORT, content = "导出任务数据")
    @PostMapping("/export")
    public void export(HttpServletResponse response, XmFruitSortingTask xmFruitSortingTask)
    {
        List<XmFruitSortingTask> list = xmFruitSortingTaskService.selectXmFruitSortingTaskList(xmFruitSortingTask);
        ExcelUtil<XmFruitSortingTask> util = new ExcelUtil<XmFruitSortingTask>(XmFruitSortingTask.class);
        util.exportExcel((javax.servlet.http.HttpServletResponse) response, list, "分果任务数据");
    }

    /**
     * 获取分果任务详细信息（管理端）
     */
    @PreAuthorize("@ss.hasPermi('fruittask:query')")
    @XmLog(moduleName = "分果任务", businessType = BusinessType.OTHER, content = "查看任务详情")
    @GetMapping(value = "/{taskId}")
    public AjaxResult getInfo(@PathVariable("taskId") String taskId)
    {
        return success(xmFruitSortingTaskService.selectXmFruitSortingTaskByTaskId(taskId));
    }

    /**
     * 新增分果任务（管理端）
     */
    @PreAuthorize("@ss.hasPermi('fruittask:add')")
    @XmLog(moduleName = "分果任务", businessType = BusinessType.INSERT, content = "新增任务")
    @PostMapping
    public AjaxResult add(@RequestBody XmFruitSortingTask xmFruitSortingTask)
    {
        if (StringUtils.isBlank(xmFruitSortingTask.getTaskId()))
        {
            return AjaxResult.error("taskId 不能为空（需与 xm_task.task_id 对齐）");
        }
        return toAjax(xmFruitSortingTaskService.insertXmFruitSortingTask(xmFruitSortingTask));
    }

    /**
     * 任务分配（更新负责人）（管理端）
     */
    @PreAuthorize("@ss.hasPermi('fruittask:assign')")
    @XmLog(moduleName = "分果任务", businessType = BusinessType.UPDATE, content = "任务分配")
    @PutMapping("/assign")
    public AjaxResult assign(@RequestBody XmFruitSortingTask xmFruitSortingTask)
    {
        if (StringUtils.isBlank(xmFruitSortingTask.getTaskId()))
        {
            return AjaxResult.error("taskId 不能为空");
        }
        if (StringUtils.isBlank(xmFruitSortingTask.getAssignUserId()))
        {
            return AjaxResult.error("assignUserId 不能为空");
        }
        return toAjax(xmFruitSortingTaskService.assignSortingTask(xmFruitSortingTask.getTaskId(), xmFruitSortingTask.getAssignUserId()));
    }

    /**
     * 修改分果任务（管理端）
     */
    @PreAuthorize("@ss.hasPermi('fruittask:edit')")
    @XmLog(moduleName = "分果任务", businessType = BusinessType.UPDATE, content = "修改任务")
    @PutMapping
    public AjaxResult edit(@RequestBody XmFruitSortingTask xmFruitSortingTask)
    {
        // 状态值白名单校验，防止前端/移动端写入中文脏数据绕过状态机
        if (xmFruitSortingTask.getSortStatus() != null
                && !java.util.Set.of("0", "1", "2", "3", "4").contains(xmFruitSortingTask.getSortStatus())) {
            return error("非法的任务状态值：" + xmFruitSortingTask.getSortStatus());
        }
        if (xmFruitSortingTask.getAssignStatus() != null
                && !java.util.Set.of("0", "1", "2").contains(xmFruitSortingTask.getAssignStatus())) {
            return error("非法的分配状态值：" + xmFruitSortingTask.getAssignStatus());
        }
        return toAjax(xmFruitSortingTaskService.updateXmFruitSortingTask(xmFruitSortingTask));
    }

    /**
     * 删除分果任务（管理端）
     */
    @PreAuthorize("@ss.hasPermi('fruittask:delete')")
    @XmLog(moduleName = "分果任务", businessType = BusinessType.DELETE, content = "删除任务")
    @DeleteMapping("/{taskIds}")
    public AjaxResult remove(@PathVariable String[] taskIds)
    {
        return toAjax(xmFruitSortingTaskService.deleteXmFruitSortingTaskByTaskIds(taskIds));
    }
    
    @GetMapping("/my-tasks")
    @XmLog(moduleName = "分果任务", businessType = BusinessType.OTHER, content = "查询我的任务")
    public AjaxResult myTasks()
    {
        String userId = SecurityUtils.getUsername();
        List<XmFruitSortingTask> list = xmFruitSortingTaskService.selectMyTasks(userId);
        return success(list);
    }
    
    @GetMapping("/pending-tasks")
    @XmLog(moduleName = "分果任务", businessType = BusinessType.OTHER, content = "查询待接单任务")
    public AjaxResult pendingTasks()
    {
        String userId = SecurityUtils.getUsername();
        List<XmFruitSortingTask> list = xmFruitSortingTaskService.selectPendingTasks(userId);
        return success(list);
    }
    
    @PostMapping("/accept")
    @XmLog(moduleName = "分果任务", businessType = BusinessType.UPDATE, content = "接单")
    public AjaxResult acceptTask(@RequestBody Map<String, String> params)
    {
        String taskId = params.get("taskId");
        String userId = SecurityUtils.getUsername();
        return toAjax(xmFruitSortingTaskService.acceptTask(taskId, userId));
    }
    
    @PostMapping("/reject")
    @XmLog(moduleName = "分果任务", businessType = BusinessType.UPDATE, content = "拒单")
    public AjaxResult rejectTask(@RequestBody Map<String, String> params)
    {
        String taskId = params.get("taskId");
        String rejectReason = params.get("rejectReason");
        String userId = SecurityUtils.getUsername();
        if (rejectReason == null || rejectReason.isEmpty()) {
            return error("拒单原因不能为空");
        }
        return toAjax(xmFruitSortingTaskService.rejectTask(taskId, userId, rejectReason));
    }
    
    @PostMapping("/start")
    @XmLog(moduleName = "分果任务", businessType = BusinessType.UPDATE, content = "开始分果")
    public AjaxResult startTask(@RequestBody Map<String, String> params)
    {
        String taskId = params.get("taskId");
        return toAjax(xmFruitSortingTaskService.startTask(taskId));
    }
    
    @PostMapping("/report-grade")
    @XmLog(moduleName = "分果任务", businessType = BusinessType.INSERT, content = "上报分果结果")
    public AjaxResult reportGradeResult(@RequestBody Map<String, Object> params)
    {
        String taskId = (String) params.get("taskId");
        String sortPhase = (String) params.get("sortPhase");
        String sizeCategory = (String) params.get("sizeCategory");
        String grade = (String) params.get("grade");
        Object weightObj = params.get("weight");
        Object badWeightObj = params.get("badWeight");
        
        if (sortPhase == null || sortPhase.isEmpty()) {
            return error("分果阶段不能为空");
        }
        if (grade == null || grade.isEmpty()) {
            return error("等级不能为空");
        }
        
        BigDecimal weight = new BigDecimal(weightObj.toString());
        BigDecimal badWeight = badWeightObj != null ? new BigDecimal(badWeightObj.toString()) : BigDecimal.ZERO;
        
        return toAjax(xmFruitSortingTaskService.reportGradeResult(taskId, sortPhase, sizeCategory, grade, weight, badWeight));
    }
    
    @GetMapping("/validate-phase-weight")
    @XmLog(moduleName = "分果任务", businessType = BusinessType.OTHER, content = "校验阶段重量")
    public AjaxResult validatePhaseWeight(
            @RequestParam String taskId,
            @RequestParam(required = false) BigDecimal reportedWeight,
            @RequestParam String sortPhase)
    {
        Map<String, Object> result = xmFruitSortingTaskService.validatePhaseWeight(taskId, reportedWeight, sortPhase);
        return success(result);
    }
    
    @PostMapping("/batch-report-phase1")
    @XmLog(moduleName = "分果任务", businessType = BusinessType.INSERT, content = "批量上报粗分结果")
    public AjaxResult batchReportPhase1(@RequestBody Map<String, Object> params)
    {
        String taskId = (String) params.get("taskId");
        @SuppressWarnings("unchecked")
        List<Map<String, Object>> sizeData = (List<Map<String, Object>>) params.get("sizeData");
        if (taskId == null || taskId.isEmpty()) {
            return error("任务ID不能为空");
        }
        if (sizeData == null || sizeData.isEmpty()) {
            return error("数据不能为空");
        }
        int rows = xmFruitSortingTaskService.batchReportPhase1(taskId, sizeData);
        return success("成功上报" + rows + "条记录");
    }
    
    @PostMapping("/batch-report-phase2")
    @XmLog(moduleName = "分果任务", businessType = BusinessType.INSERT, content = "批量上报细分结果")
    public AjaxResult batchReportPhase2(@RequestBody Map<String, Object> params)
    {
        String taskId = (String) params.get("taskId");
        String sizeCategory = (String) params.get("sizeCategory");
        @SuppressWarnings("unchecked")
        List<Map<String, Object>> gradeData = (List<Map<String, Object>>) params.get("gradeData");
        if (taskId == null || taskId.isEmpty()) {
            return error("任务ID不能为空");
        }
        if (sizeCategory == null || sizeCategory.isEmpty()) {
            return error("大小分类不能为空");
        }
        if (gradeData == null || gradeData.isEmpty()) {
            return error("数据不能为空");
        }
        int rows = xmFruitSortingTaskService.batchReportPhase2(taskId, sizeCategory, gradeData);
        return success("成功上报" + rows + "条记录");
    }
    
    @GetMapping("/phase-summary")
    @XmLog(moduleName = "分果任务", businessType = BusinessType.OTHER, content = "获取阶段汇总")
    public AjaxResult getPhaseSummary(
            @RequestParam String taskId,
            @RequestParam String sortPhase)
    {
        Map<String, Object> summary = xmFruitSortingTaskService.getPhaseSummary(taskId, sortPhase);
        return success(summary);
    }
    
    @GetMapping("/all-phase-summary")
    @XmLog(moduleName = "分果任务", businessType = BusinessType.OTHER, content = "获取全部阶段汇总")
    public AjaxResult getAllPhaseSummary(@RequestParam String taskId)
    {
        Map<String, Object> summary = xmFruitSortingTaskService.getAllPhaseSummary(taskId);
        return success(summary);
    }
    
    @PreAuthorize("@ss.hasPermi('fruittask:edit')")
    @PostMapping("/complete")
    @XmLog(moduleName = "分果任务", businessType = BusinessType.UPDATE, content = "完成任务")
    public AjaxResult completeTask(@RequestBody Map<String, String> params)
    {
        String taskId = params.get("taskId");
        return toAjax(xmFruitSortingTaskService.completeTask(taskId));
    }

    /**
     * 厂长确认完成（待确认 → 已完成），同步创建成品库存
     */
    @PreAuthorize("@ss.hasPermi('fruittask:confirm')")
    @PostMapping("/confirm-complete")
    @XmLog(moduleName = "分果任务", businessType = BusinessType.UPDATE, content = "厂长确认完成")
    public AjaxResult confirmComplete(@RequestBody Map<String, String> params)
    {
        String taskId = params.get("taskId");
        if (StringUtils.isBlank(taskId)) {
            return error("taskId 不能为空");
        }
        return toAjax(xmFruitSortingTaskService.confirmComplete(taskId));
    }
    
    @PostMapping("/report-exception")
    @XmLog(moduleName = "分果任务", businessType = BusinessType.INSERT, content = "上报异常")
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
        
        return toAjax(xmFruitSortingTaskService.reportException(taskId, exceptionType, exceptionDescription));
    }
    
    @PostMapping("/escalate")
    @XmLog(moduleName = "分果任务", businessType = BusinessType.UPDATE, content = "升级至厂长")
    public AjaxResult escalateToDirector(@RequestBody Map<String, String> params)
    {
        String taskId = params.get("taskId");
        String reason = params.get("reason");
        
        if (reason == null || reason.isEmpty()) {
            return error("升级原因不能为空");
        }
        
        return toAjax(xmFruitSortingTaskService.escalateToDirector(taskId, reason));
    }
}