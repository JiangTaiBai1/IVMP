package com.controller;

import com.domain.XmWorkSchedule;
import com.service.IXmWorkScheduleService;
import com.service.IXmTaskAllocationService;
import com.service.IXmDroneDeviceService;
import com.service.IXmTaskPlanService;
import com.domain.XmTaskAllocation;
import com.domain.XmTaskPlan;
import com.domain.XmDroneDevice;
import com.utils.ExcelUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Controller;
import org.springframework.ui.ModelMap;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseBody;

import java.util.Date;
import java.util.List;
import org.springframework.security.access.prepost.PreAuthorize;

/**
 * 排班表控制器
 */
@Controller
@RequestMapping("/work/schedule")
public class XmWorkScheduleController
{
    @Autowired
    private IXmWorkScheduleService xmWorkScheduleService;
    
    @Autowired
    private IXmTaskAllocationService xmTaskAllocationService;
    
    @Autowired
    private IXmDroneDeviceService xmDroneDeviceService;
    
    @Autowired
    private IXmTaskPlanService xmTaskPlanService;

    @PreAuthorize("@ss.hasPermi('schedule:list')")
    @GetMapping("/list")
    public String list(XmWorkSchedule xmWorkSchedule, ModelMap mmap)
    {
        List<XmWorkSchedule> list = xmWorkScheduleService.selectXmWorkScheduleList(xmWorkSchedule);
        mmap.put("list", list);
        return "work/schedule/list";
    }

    @PreAuthorize("@ss.hasPermi('schedule:list')")
    @GetMapping("/today-tomorrow")
    public String todayTomorrowSchedule(ModelMap mmap)
    {
        List<XmWorkSchedule> list = xmWorkScheduleService.selectTodayTomorrowSchedule();
        mmap.put("list", list);
        return "work/schedule/today-tomorrow";
    }

    @PreAuthorize("@ss.hasPermi('schedule:list')")
    @GetMapping("/personal")
    public String personalSchedule(ModelMap mmap)
    {
        // 这里需要获取当前登录用户ID
        String userId = "current_user_id";
        Date startDate = new Date();
        Date endDate = new Date();
        List<XmWorkSchedule> list = xmWorkScheduleService.selectUserSchedule(userId, startDate, endDate);
        mmap.put("list", list);
        return "work/schedule/personal";
    }

    @PreAuthorize("@ss.hasPermi('schedule:list')")
    @GetMapping("/add")
    public String add(ModelMap mmap)
    {
        // 获取任务规划列表
        List<XmTaskPlan> plans = xmTaskPlanService.selectXmTaskPlanList(new XmTaskPlan());
        mmap.put("plans", plans);
        
        // 获取可用无人机列表
        List<XmDroneDevice> drones = xmDroneDeviceService.selectXmDroneDeviceList(new XmDroneDevice());
        mmap.put("drones", drones);
        
        return "work/schedule/add";
    }

    @PreAuthorize("@ss.hasPermi('schedule:edit')")
    @PostMapping("/add")
    @ResponseBody
    public String add(XmWorkSchedule xmWorkSchedule)
    {
        int rows = xmWorkScheduleService.insertXmWorkSchedule(xmWorkSchedule);
        return rows > 0 ? "success" : "error";
    }

    @PreAuthorize("@ss.hasPermi('schedule:list')")
    @GetMapping("/edit/{scheduleId}")
    public String edit(@PathVariable("scheduleId") String scheduleId, ModelMap mmap)
    {
        XmWorkSchedule schedule = xmWorkScheduleService.selectXmWorkScheduleByScheduleId(scheduleId);
        mmap.put("schedule", schedule);
        
        // 获取任务规划列表
        List<XmTaskPlan> plans = xmTaskPlanService.selectXmTaskPlanList(new XmTaskPlan());
        mmap.put("plans", plans);
        
        return "work/schedule/edit";
    }

    @PreAuthorize("@ss.hasPermi('schedule:edit')")
    @PostMapping("/edit")
    @ResponseBody
    public String edit(XmWorkSchedule xmWorkSchedule)
    {
        int rows = xmWorkScheduleService.updateXmWorkSchedule(xmWorkSchedule);
        return rows > 0 ? "success" : "error";
    }

    @PreAuthorize("@ss.hasPermi('schedule:edit')")
    @PostMapping("/confirm")
    @ResponseBody
    public String confirm(String scheduleId)
    {
        int rows = xmWorkScheduleService.confirmSchedule(scheduleId);
        return rows > 0 ? "success" : "error";
    }

    @PreAuthorize("@ss.hasPermi('schedule:edit')")
    @PostMapping("/remove")
    @ResponseBody
    public String remove(String[] scheduleIds)
    {
        int rows = xmWorkScheduleService.deleteXmWorkScheduleByScheduleIds(scheduleIds);
        return rows > 0 ? "success" : "error";
    }

    @PreAuthorize("@ss.hasPermi('schedule:edit')")
    @PostMapping("/export")
    @ResponseBody
    public void export(XmWorkSchedule xmWorkSchedule)
    {
        List<XmWorkSchedule> list = xmWorkScheduleService.selectXmWorkScheduleList(xmWorkSchedule);
        ExcelUtil<XmWorkSchedule> util = new ExcelUtil<XmWorkSchedule>(XmWorkSchedule.class);
        util.exportExcel(list, "排班表");
    }

    // 新增任务拆解页面
    @PreAuthorize("@ss.hasPermi('schedule:list')")
    @GetMapping("/task-decomposition")
    public String taskDecomposition(ModelMap mmap)
    {
        // 获取任务规划列表
        List<XmTaskPlan> plans = xmTaskPlanService.selectXmTaskPlanList(new XmTaskPlan());
        mmap.put("plans", plans);
        
        return "work/schedule/task-decomposition";
    }

    // 新增资源分配页面
    @PreAuthorize("@ss.hasPermi('schedule:list')")
    @GetMapping("/resource-allocation")
    public String resourceAllocation(ModelMap mmap)
    {
        // 获取任务规划列表
        List<XmTaskPlan> plans = xmTaskPlanService.selectXmTaskPlanList(new XmTaskPlan());
        mmap.put("plans", plans);
        
        // 获取可用无人机列表
        List<XmDroneDevice> drones = xmDroneDeviceService.selectXmDroneDeviceList(new XmDroneDevice());
        mmap.put("drones", drones);
        
        return "work/schedule/resource-allocation";
    }

    // 新增进度监控页面
    @PreAuthorize("@ss.hasPermi('schedule:list')")
    @GetMapping("/progress-monitoring")
    public String progressMonitoring(ModelMap mmap)
    {
        // 获取任务分配列表
        List<XmTaskAllocation> allocations = xmTaskAllocationService.selectXmTaskAllocationList(new XmTaskAllocation());
        mmap.put("allocations", allocations);
        
        return "work/schedule/progress-monitoring";
    }

    // 新增时间线页面
    @PreAuthorize("@ss.hasPermi('schedule:list')")
    @GetMapping("/timeline")
    public String timeline(ModelMap mmap)
    {
        // 获取任务分配列表
        List<XmTaskAllocation> allocations = xmTaskAllocationService.selectXmTaskAllocationList(new XmTaskAllocation());
        mmap.put("allocations", allocations);
        
        return "work/schedule/timeline";
    }
}

