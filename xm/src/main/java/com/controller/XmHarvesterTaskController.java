package com.controller;

import com.common.AjaxResult;
import com.common.BaseController;
import com.common.XmLog;
import com.common.BusinessType;
import com.common.ServiceException;
import com.domain.XmHarvesterTask;
import com.domain.vo.XmHarvesterDailySalaryVo;
import com.domain.XmTaskProgress;
import com.domain.XmExceptionReport;
import com.domain.XmScanHandover;
import com.domain.XmWorkSchedule;
import com.domain.XmPersonnelWorkload;
import com.service.IXmHarvesterTaskService;
import com.service.IXmTaskProgressService;
import com.service.IXmExceptionReportService;
import com.service.IXmScanHandoverService;
import com.service.IXmWorkScheduleService;
import com.service.IXmPersonnelWorkloadService;
import com.utils.SecurityUtils;
import com.utils.DateUtils;
import com.utils.StringUtils;
import com.utils.QRCodeUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Controller;
import org.springframework.ui.ModelMap;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import javax.validation.constraints.NotBlank;
import javax.validation.constraints.NotNull;
import java.util.Date;
import java.util.List;
import java.util.Calendar;

import org.springframework.web.multipart.MultipartFile;

/**
 * 采摘工任务控制器
 */
@Controller
@RequestMapping("/harvester/task")
@Validated
public class XmHarvesterTaskController extends BaseController
{
    @Autowired
    private IXmHarvesterTaskService xmHarvesterTaskService;
    
    @Autowired
    private IXmTaskProgressService xmTaskProgressService;
    
    @Autowired
    private IXmExceptionReportService xmExceptionReportService;
    
    @Autowired
    private IXmScanHandoverService xmScanHandoverService;
    
    @Autowired
    private IXmWorkScheduleService xmWorkScheduleService;
    
    @Autowired
    private IXmPersonnelWorkloadService xmPersonnelWorkloadService;
    
    @Autowired
    private SimpMessagingTemplate messagingTemplate;

    // 任务列表页面
    @PreAuthorize("isAuthenticated()")
    @GetMapping("/list")
    @XmLog(moduleName = "采摘工任务", businessType = BusinessType.OTHER, content = "查询任务列表")
    public String list(ModelMap mmap)
    {
        // 获取当前登录采摘工ID
        String harvesterId = SecurityUtils.getUsername();
        List<XmHarvesterTask> tasks = xmHarvesterTaskService.selectByHarvesterId(harvesterId);
        mmap.put("tasks", tasks);
        return "harvester/task/list";
    }

    // 任务详情页面
    @PreAuthorize("isAuthenticated()")
    @GetMapping("/detail/{taskId}")
    @XmLog(moduleName = "采摘工任务", businessType = BusinessType.OTHER, content = "查看任务详情")
    public String detail(@PathVariable("taskId") @NotBlank(message = "任务ID不能为空") String taskId, ModelMap mmap)
    {
        XmHarvesterTask task = xmHarvesterTaskService.selectXmHarvesterTaskByTaskId(taskId);
        if (task == null) {
            throw new ServiceException("任务不存在");
        }
        mmap.put("task", task);
        return "harvester/task/detail";
    }

    // 开始任务
    @PreAuthorize("isAuthenticated()")
    @PostMapping("/start")
    @ResponseBody
    @XmLog(moduleName = "采摘工任务", businessType = BusinessType.UPDATE, content = "开始任务")
    public AjaxResult start(@NotBlank(message = "任务ID不能为空") String taskId)
    {
        XmHarvesterTask task = xmHarvesterTaskService.selectXmHarvesterTaskByTaskId(taskId);
        if (task == null) {
            return error("任务不存在");
        }
        
        int rows = xmHarvesterTaskService.startTask(taskId);
        
        // 发送WebSocket通知
        if (rows > 0) {
            String message = "任务 " + task.getTaskId() + " 已开始";
            messagingTemplate.convertAndSend("/topic/task/" + task.getHarvesterId(), message);
        }
        
        return toAjax(rows);
    }

    // 上报进度页面
    @PreAuthorize("isAuthenticated()")
    @GetMapping("/report-progress/{taskId}")
    public String reportProgress(@PathVariable("taskId") @NotBlank(message = "任务ID不能为空") String taskId, ModelMap mmap)
    {
        XmHarvesterTask task = xmHarvesterTaskService.selectXmHarvesterTaskByTaskId(taskId);
        if (task == null) {
            throw new ServiceException("任务不存在");
        }
        mmap.put("task", task);
        return "harvester/task/report-progress";
    }

    @PreAuthorize("isAuthenticated()")
    @PostMapping("/report-progress")
    @ResponseBody
    @XmLog(moduleName = "采摘工任务", businessType = BusinessType.UPDATE, content = "上报进度")
    public AjaxResult reportProgress(
            @NotBlank(message = "任务ID不能为空") String taskId,
            @NotNull(message = "采摘重量不能为空") Double harvestedWeight,
            @NotNull(message = "坏果重量不能为空") Double badFruitWeight,
            @NotNull(message = "坏果率不能为空") Double badFruitRate)
    {
        // 时间限制验证：支持两个上报窗口（中午12:00-13:00 和 下午17:00-18:00）
        Calendar cal = Calendar.getInstance();
        int hour = cal.get(Calendar.HOUR_OF_DAY);
        boolean inNoonWindow = (hour >= 12 && hour < 13);
        boolean inEveningWindow = (hour >= 17 && hour < 18);
        if (!inNoonWindow && !inEveningWindow) {
            return error("只能在中午12:00-13:00或下午17:00-18:00上报进度");
        }
        
        // 数据校验
        if (harvestedWeight < 0) {
            return error("采摘重量不能为负数");
        }
        if (badFruitWeight < 0) {
            return error("坏果重量不能为负数");
        }
        if (badFruitRate < 0 || badFruitRate > 100) {
            return error("坏果率必须在0-100之间");
        }
        
        XmHarvesterTask task = xmHarvesterTaskService.selectXmHarvesterTaskByTaskId(taskId);
        if (task == null) {
            return error("任务不存在");
        }
        
        // 上报任务进度
        int rows = xmHarvesterTaskService.reportProgress(taskId, harvestedWeight, badFruitWeight, badFruitRate);
        
        // 同时创建任务进度记录
        XmTaskProgress progress = new XmTaskProgress();
        progress.setAllocationId(taskId);
        progress.setUserId(SecurityUtils.getUsername());
        progress.setUserName(SecurityUtils.getNickName());
        progress.setStageProgress(harvestedWeight);
        progress.setTotalProgress(harvestedWeight);
        progress.setCompletionRate(badFruitRate);
        progress.setWorkArea(task.getWorkArea());
        xmTaskProgressService.insertXmTaskProgress(progress);
        
        // 发送WebSocket通知
        if (rows > 0) {
            String message = "任务 " + taskId + " 进度已更新：采摘重量 " + harvestedWeight + " 斤，坏果率 " + badFruitRate + "%";
            messagingTemplate.convertAndSend("/topic/task/" + task.getHarvesterId(), message);
        }
        
        return toAjax(rows);
    }
    
    @PreAuthorize("isAuthenticated()")
    @PostMapping("/report-progress-with-photo")
    @ResponseBody
    @XmLog(moduleName = "采摘工任务", businessType = BusinessType.UPDATE, content = "上报进度（带照片）")
    public AjaxResult reportProgressWithPhoto(
            @NotBlank(message = "任务ID不能为空") String taskId,
            @NotNull(message = "采摘重量不能为空") Double harvestedWeight,
            @NotNull(message = "坏果重量不能为空") Double badFruitWeight,
            @NotNull(message = "坏果率不能为空") Double badFruitRate,
            @RequestParam(value = "photo", required = false) MultipartFile photo)
    {
        // 时间限制验证：支持两个上报窗口
        Calendar cal = Calendar.getInstance();
        int hour = cal.get(Calendar.HOUR_OF_DAY);
        boolean inNoonWindow = (hour >= 12 && hour < 13);
        boolean inEveningWindow = (hour >= 17 && hour < 18);
        if (!inNoonWindow && !inEveningWindow) {
            return error("只能在中午12:00-13:00或下午17:00-18:00上报进度");
        }
        
        if (harvestedWeight < 0) {
            return error("采摘重量不能为负数");
        }
        if (badFruitWeight < 0) {
            return error("坏果重量不能为负数");
        }
        if (badFruitRate < 0 || badFruitRate > 100) {
            return error("坏果率必须在0-100之间");
        }
        
        XmHarvesterTask task = xmHarvesterTaskService.selectXmHarvesterTaskByTaskId(taskId);
        if (task == null) {
            return error("任务不存在");
        }
        
        String photoUrls = null;
        if (photo != null && !photo.isEmpty()) {
            try {
                photoUrls = com.utils.file.FileUploadUtils.upload(photo);
            } catch (Exception e) {
                return error("上传照片失败: " + e.getMessage());
            }
        }
        
        int rows = xmHarvesterTaskService.reportProgressWithPhoto(taskId, harvestedWeight, badFruitWeight, badFruitRate, photoUrls);
        
        XmTaskProgress progress = new XmTaskProgress();
        progress.setAllocationId(taskId);
        progress.setUserId(SecurityUtils.getUsername());
        progress.setUserName(SecurityUtils.getNickName());
        progress.setStageProgress(harvestedWeight);
        progress.setTotalProgress(harvestedWeight);
        progress.setCompletionRate(badFruitRate);
        progress.setWorkArea(task.getWorkArea());
        xmTaskProgressService.insertXmTaskProgress(progress);
        
        if (rows > 0) {
            String message = "任务 " + taskId + " 进度已更新：采摘重量 " + harvestedWeight + " 斤，坏果率 " + badFruitRate + "%" + (photoUrls != null ? " [已上传照片]" : "");
            messagingTemplate.convertAndSend("/topic/task/" + task.getHarvesterId(), message);
        }
        
        return toAjax(rows);
    }

    // 完成任务
    @PreAuthorize("isAuthenticated()")
    @PostMapping("/complete")
    @ResponseBody
    @XmLog(moduleName = "采摘工任务", businessType = BusinessType.UPDATE, content = "完成任务")
    public AjaxResult complete(@NotBlank(message = "任务ID不能为空") String taskId)
    {
        XmHarvesterTask task = xmHarvesterTaskService.selectXmHarvesterTaskByTaskId(taskId);
        if (task == null) {
            return error("任务不存在");
        }
        
        int rows = xmHarvesterTaskService.completeTask(taskId);
        
        // 发送WebSocket通知
        if (rows > 0) {
            String message = "任务 " + taskId + " 已完成";
            messagingTemplate.convertAndSend("/topic/task/" + task.getHarvesterId(), message);
        }
        
        return toAjax(rows);
    }

    // 上报异常页面
    @PreAuthorize("isAuthenticated()")
    @GetMapping("/report-exception/{taskId}")
    public String reportException(@PathVariable("taskId") @NotBlank(message = "任务ID不能为空") String taskId, ModelMap mmap)
    {
        XmHarvesterTask task = xmHarvesterTaskService.selectXmHarvesterTaskByTaskId(taskId);
        if (task == null) {
            throw new ServiceException("任务不存在");
        }
        mmap.put("task", task);
        return "harvester/task/report-exception";
    }

    @PreAuthorize("isAuthenticated()")
    @PostMapping("/report-exception")
    @ResponseBody
    @XmLog(moduleName = "采摘工任务", businessType = BusinessType.INSERT, content = "上报异常")
    public AjaxResult reportException(
            @NotBlank(message = "任务ID不能为空") String taskId,
            @NotBlank(message = "异常类型不能为空") String exceptionType,
            @NotBlank(message = "异常描述不能为空") String exceptionDescription)
    {
        XmHarvesterTask task = xmHarvesterTaskService.selectXmHarvesterTaskByTaskId(taskId);
        if (task == null) {
            return error("任务不存在");
        }
        
        XmExceptionReport exceptionReport = new XmExceptionReport();
        exceptionReport.setAllocationId(taskId);
        exceptionReport.setUserId(SecurityUtils.getUsername());
        exceptionReport.setUserName(SecurityUtils.getNickName());
        exceptionReport.setExceptionType(exceptionType);
        exceptionReport.setExceptionDescription(exceptionDescription);
        exceptionReport.setWorkArea(task.getWorkArea());
        int rows = xmExceptionReportService.insertXmExceptionReport(exceptionReport);
        
        // 标记任务为异常
        if (rows > 0) {
            xmHarvesterTaskService.markTaskException(taskId, exceptionDescription);
            
            // 发送WebSocket通知
            String message = "任务 " + taskId + " 上报异常：" + exceptionDescription;
            messagingTemplate.convertAndSend("/topic/task/" + task.getHarvesterId(), message);
            // 同时通知管理员
            messagingTemplate.convertAndSend("/topic/task/admin", message);
        }
        
        return toAjax(rows);
    }
    
    @PreAuthorize("isAuthenticated()")
    @PostMapping("/report-exception-with-photo")
    @ResponseBody
    @XmLog(moduleName = "采摘工任务", businessType = BusinessType.INSERT, content = "上报异常（带照片）")
    public AjaxResult reportExceptionWithPhoto(
            @NotBlank(message = "任务ID不能为空") String taskId,
            @NotBlank(message = "异常类型不能为空") String exceptionType,
            @NotBlank(message = "异常描述不能为空") String exceptionDescription,
            @RequestParam(value = "photos", required = false) MultipartFile[] photos)
    {
        XmHarvesterTask task = xmHarvesterTaskService.selectXmHarvesterTaskByTaskId(taskId);
        if (task == null) {
            return error("任务不存在");
        }
        
        String photoUrls = null;
        if (photos != null && photos.length > 0) {
            StringBuilder urlBuilder = new StringBuilder();
            for (MultipartFile photo : photos) {
                if (!photo.isEmpty()) {
                    try {
                        String url = com.utils.file.FileUploadUtils.upload(photo);
                        if (urlBuilder.length() > 0) {
                            urlBuilder.append(",");
                        }
                        urlBuilder.append(url);
                    } catch (Exception e) {
                        return error("上传照片失败: " + e.getMessage());
                    }
                }
            }
            photoUrls = urlBuilder.toString();
        }
        
        XmExceptionReport exceptionReport = new XmExceptionReport();
        exceptionReport.setAllocationId(taskId);
        exceptionReport.setUserId(SecurityUtils.getUsername());
        exceptionReport.setUserName(SecurityUtils.getNickName());
        exceptionReport.setExceptionType(exceptionType);
        exceptionReport.setExceptionDescription(exceptionDescription);
        exceptionReport.setWorkArea(task.getWorkArea());
        exceptionReport.setPhotoUrls(photoUrls);
        int rows = xmExceptionReportService.insertXmExceptionReport(exceptionReport);
        
        if (rows > 0) {
            xmHarvesterTaskService.markTaskException(taskId, exceptionDescription);
            
            String message = "任务 " + taskId + " 上报异常：" + exceptionDescription + (photoUrls != null ? " [已上传" + photos.length + "张照片]" : "");
            messagingTemplate.convertAndSend("/topic/task/" + task.getHarvesterId(), message);
            messagingTemplate.convertAndSend("/topic/task/admin", message);
        }
        
        return toAjax(rows);
    }

    // 扫码交接页面
    @PreAuthorize("isAuthenticated()")
    @GetMapping("/scan-handover")
    public String scanHandover(ModelMap mmap)
    {
        return "harvester/task/scan-handover";
    }

    @PreAuthorize("isAuthenticated()")
    @PostMapping("/scan-handover")
    @ResponseBody
    @XmLog(moduleName = "采摘工任务", businessType = BusinessType.INSERT, content = "扫码交接")
    public AjaxResult scanHandover(
            @NotBlank(message = "扫码不能为空") String scanCode,
            @NotBlank(message = "交接类型不能为空") String handoverType,
            @NotBlank(message = "交接节点不能为空") String handoverNode,
            @NotNull(message = "交接重量不能为空") Double handoverWeight)
    {
        // 数据校验
        if (handoverWeight < 0) {
            return error("交接重量不能为负数");
        }
        
        XmScanHandover handover = new XmScanHandover();
        handover.setScanCode(scanCode);
        handover.setHandoverType(handoverType);
        handover.setHandoverNode(handoverNode);
        handover.setHandoverPersonId(SecurityUtils.getUsername());
        handover.setHandoverPersonName(SecurityUtils.getNickName());
        handover.setHandoverWeight(handoverWeight);
        handover.setWorkArea("工作区域");
        int rows = xmScanHandoverService.scanHandover(handover);
        
        // 发送WebSocket通知
        if (rows > 0) {
            String message = "交接完成：类型 " + handoverType + "，重量 " + handoverWeight + " 斤";
            messagingTemplate.convertAndSend("/topic/task/" + SecurityUtils.getUsername(), message);
        }
        
        return toAjax(rows);
    }

    // 生成二维码
    @PreAuthorize("isAuthenticated()")
    @GetMapping("/generate-qr/{taskId}")
    @ResponseBody
    @XmLog(moduleName = "采摘工任务", businessType = BusinessType.OTHER, content = "生成交接二维码")
    public AjaxResult generateQR(@PathVariable("taskId") @NotBlank(message = "任务ID不能为空") String taskId)
    {
        XmHarvesterTask task = xmHarvesterTaskService.selectXmHarvesterTaskByTaskId(taskId);
        if (task == null) {
            return error("任务不存在");
        }
        
        // 生成二维码内容
        String qrContent = "taskId:" + taskId + ",harvesterId:" + SecurityUtils.getUsername() + ",time:" + System.currentTimeMillis();
        
        // 生成二维码
        try {
            String qrCode = QRCodeUtils.generateBase64(qrContent, 200, 200);
            return success(qrCode);
        } catch (Exception e) {
            return error("生成二维码失败：" + e.getMessage());
        }
    }

    // 个人排班页面
    @PreAuthorize("isAuthenticated()")
    @GetMapping("/schedule")
    public String schedule(ModelMap mmap)
    {
        String userId = SecurityUtils.getUsername();
        Date startDate = new Date();
        Date endDate = DateUtils.addDays(startDate, 7); // 显示7天排班
        List<XmWorkSchedule> schedules = xmWorkScheduleService.selectUserSchedule(userId, startDate, endDate);
        mmap.put("schedules", schedules);
        return "harvester/task/schedule";
    }

    // 个人工作量统计页面
    @PreAuthorize("isAuthenticated()")
    @GetMapping("/workload")
    public String workload(ModelMap mmap)
    {
        String userId = SecurityUtils.getUsername();
        Date reportDate = new Date();
        XmPersonnelWorkload workload = xmPersonnelWorkloadService.selectByUserIdAndDate(userId, reportDate);
        mmap.put("workload", workload);
        return "harvester/task/workload";
    }
    
    @PreAuthorize("isAuthenticated()")
    @GetMapping("/calculate-salary")
    @ResponseBody
    @XmLog(moduleName = "采摘工任务", businessType = BusinessType.OTHER, content = "计算日工资")
    public AjaxResult calculateSalary(
            @RequestParam(value = "userId", required = false) String userId,
            @RequestParam(value = "workDate", required = false) String workDateStr)
    {
        // 安全限制：仅允许查询自己的工资，或需有薪资查看权限
        String currentUserId = SecurityUtils.getUsername();
        String targetUserId;
        if (userId != null && !userId.equals(currentUserId)) {
            // 查询他人工资需要薪资查看权限
            String roleId = SecurityUtils.getRoleId();
            boolean canViewOthers = "role_admin".equals(roleId) || "role_finance".equals(roleId)
                    || "role_harvest_director".equals(roleId);
            if (!canViewOthers) {
                return error("无权限查看他人工资");
            }
            targetUserId = userId;
        } else {
            targetUserId = currentUserId;
        }
        
        Date workDate;
        if (workDateStr != null && !workDateStr.isEmpty()) {
            try {
                workDate = DateUtils.parseDate(workDateStr);
            } catch (Exception e) {
                return error("日期格式错误，请使用yyyy-MM-dd格式");
            }
        } else {
            workDate = new Date();
        }
        
        XmHarvesterDailySalaryVo salary = xmHarvesterTaskService.calculateDailySalary(targetUserId, workDate);
        return success(salary);
    }
    
    @PreAuthorize("isAuthenticated()")
    @GetMapping("/my-salary-today")
    @ResponseBody
    @XmLog(moduleName = "采摘工任务", businessType = BusinessType.OTHER, content = "查看今日工资")
    public AjaxResult mySalaryToday()
    {
        String userId = SecurityUtils.getUsername();
        Date workDate = new Date();
        XmHarvesterDailySalaryVo salary = xmHarvesterTaskService.calculateDailySalary(userId, workDate);
        return success(salary);
    }

    // 当日任务页面
    @PreAuthorize("isAuthenticated()")
    @GetMapping("/today-tasks")
    @XmLog(moduleName = "采摘工任务", businessType = BusinessType.OTHER, content = "查询当日任务")
    public String todayTasks(ModelMap mmap)
    {
        String harvesterId = SecurityUtils.getUsername();
        List<XmHarvesterTask> tasks = xmHarvesterTaskService.getTodayTasks(harvesterId);
        mmap.put("tasks", tasks);
        return "harvester/task/today-tasks";
    }

    // 待完成任务页面
    @PreAuthorize("isAuthenticated()")
    @GetMapping("/pending-tasks")
    @XmLog(moduleName = "采摘工任务", businessType = BusinessType.OTHER, content = "查询待完成任务")
    public String pendingTasks(ModelMap mmap)
    {
        String harvesterId = SecurityUtils.getUsername();
        List<XmHarvesterTask> tasks = xmHarvesterTaskService.getPendingTasks(harvesterId);
        mmap.put("tasks", tasks);
        return "harvester/task/pending-tasks";
    }
}
