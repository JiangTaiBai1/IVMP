package com.controller;

import com.common.ServiceException;
import com.domain.XmTaskAllocation;   
import com.service.IXmTaskAllocationService;
import com.service.IXmTaskPlanService;
import com.service.IXmDroneDeviceService;
import com.service.IXmUserTaskRelationService;  
import com.domain.XmTaskPlan;
import com.domain.XmDroneDevice;
import com.utils.ExcelUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Controller;
import org.springframework.ui.ModelMap;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseBody;

import java.math.BigDecimal;
import java.util.Date;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.ArrayList;
import org.springframework.security.access.prepost.PreAuthorize;

/**
 * 任务分配控制器
 */
@Controller
@RequestMapping("/task/allocation")
public class XmTaskAllocationController {
    @Autowired
    private IXmTaskAllocationService xmTaskAllocationService;

    @Autowired
    private IXmTaskPlanService xmTaskPlanService;

    @Autowired
    private IXmDroneDeviceService xmDroneDeviceService;

    @Autowired
    private IXmUserTaskRelationService xmUserTaskRelationService; 

    @PreAuthorize("@ss.hasPermi('allocation:list')")
    @GetMapping("/list")
    public String list(XmTaskAllocation xmTaskAllocation, ModelMap mmap) {
        List<XmTaskAllocation> list = xmTaskAllocationService.selectXmTaskAllocationList(xmTaskAllocation);
        mmap.put("list", list);
        return "task/allocation/list";
    }

    @PreAuthorize("@ss.hasPermi('allocation:list')")
    @GetMapping("/add")
    public String add(ModelMap mmap) {
        // 获取任务规划列表
        List<XmTaskPlan> plans = xmTaskPlanService.selectXmTaskPlanList(new XmTaskPlan());
        mmap.put("plans", plans);

        // 获取可用无人机列表
        List<XmDroneDevice> drones = xmDroneDeviceService.selectXmDroneDeviceList(new XmDroneDevice());
        mmap.put("drones", drones);

        return "task/allocation/add";
    }

    @PreAuthorize("@ss.hasPermi('allocation:edit')")
    @PostMapping("/add")
    @ResponseBody
    public String add(XmTaskAllocation xmTaskAllocation) {
        int rows = xmTaskAllocationService.insertXmTaskAllocation(xmTaskAllocation);
        return rows > 0 ? "success" : "error";
    }

    @PreAuthorize("@ss.hasPermi('allocation:list')")
    @GetMapping("/edit/{allocationId}")
    public String edit(@PathVariable("allocationId") String allocationId, ModelMap mmap) {
        XmTaskAllocation allocation = xmTaskAllocationService.selectXmTaskAllocationByAllocationId(allocationId);
        mmap.put("allocation", allocation);

        // 获取任务规划列表
        List<XmTaskPlan> plans = xmTaskPlanService.selectXmTaskPlanList(new XmTaskPlan());
        mmap.put("plans", plans);

        return "task/allocation/edit";
    }

    @PreAuthorize("@ss.hasPermi('allocation:edit')")
    @PostMapping("/edit")
    @ResponseBody
    public String edit(XmTaskAllocation xmTaskAllocation) {
        int rows = xmTaskAllocationService.updateXmTaskAllocation(xmTaskAllocation);
        return rows > 0 ? "success" : "error";
    }

    @PreAuthorize("@ss.hasPermi('allocation:edit')")
    @PostMapping("/allocate")
    @ResponseBody
    public String allocate(XmTaskAllocation xmTaskAllocation) {
        int rows = xmTaskAllocationService.allocateTask(xmTaskAllocation);
        return rows > 0 ? "success" : "error";
    }

    @PreAuthorize("@ss.hasPermi('allocation:edit')")
    @PostMapping("/start")
    @ResponseBody
    public String start(String allocationId) {
        int rows = xmTaskAllocationService.startTask(allocationId);
        return rows > 0 ? "success" : "error";
    }

    @PreAuthorize("@ss.hasPermi('allocation:edit')")
    @PostMapping("/complete")
    @ResponseBody
    public String complete(String allocationId) {
        int rows = xmTaskAllocationService.completeTask(allocationId);
        return rows > 0 ? "success" : "error";
    }

    @PreAuthorize("@ss.hasPermi('allocation:edit')")
    @PostMapping("/remove")
    @ResponseBody
    public String remove(String[] allocationIds) {
        int rows = xmTaskAllocationService.deleteXmTaskAllocationByAllocationIds(allocationIds);
        return rows > 0 ? "success" : "error";
    }

    @PreAuthorize("@ss.hasPermi('allocation:edit')")
    @PostMapping("/export")
    @ResponseBody
    public void export(XmTaskAllocation xmTaskAllocation) {
        List<XmTaskAllocation> list = xmTaskAllocationService.selectXmTaskAllocationList(xmTaskAllocation);
        ExcelUtil<XmTaskAllocation> util = new ExcelUtil<XmTaskAllocation>(XmTaskAllocation.class);
        util.exportExcel(list, "任务分配");
    }

    // 新增任务拆解功能
    @PreAuthorize("@ss.hasPermi('allocation:list')")
    @GetMapping("/decompose/{planId}")
    public String decompose(@PathVariable("planId") String planId, ModelMap mmap) {
        // 获取任务规划详情
        XmTaskPlan plan = xmTaskPlanService.selectXmTaskPlanByPlanId(planId);
        mmap.put("plan", plan);

        // 获取该规划的现有分配
        List<XmTaskAllocation> allocations = xmTaskAllocationService.selectByPlanId(planId);
        mmap.put("allocations", allocations);

        return "task/allocation/decompose";
    }

    // 新增资源分配详情页面
    @PreAuthorize("@ss.hasPermi('allocation:list')")
    @GetMapping("/detail/{allocationId}")
    public String detail(@PathVariable("allocationId") String allocationId, ModelMap mmap) {
        XmTaskAllocation allocation = xmTaskAllocationService.selectXmTaskAllocationByAllocationId(allocationId);
        mmap.put("allocation", allocation);

        // 获取任务规划详情
        if (allocation != null && allocation.getPlanId() != null) {
            XmTaskPlan plan = xmTaskPlanService.selectXmTaskPlanByPlanId(allocation.getPlanId());
            mmap.put("plan", plan);
        }

        return "task/allocation/detail";
    }

    // 新增批量分配功能
    @PreAuthorize("@ss.hasPermi('allocation:edit')")
    @PostMapping("/batch-allocate")
    @ResponseBody
    public String batchAllocate(List<XmTaskAllocation> allocations) {
        int count = 0;
        for (XmTaskAllocation allocation : allocations) {
            int rows = xmTaskAllocationService.allocateTask(allocation);
            if (rows > 0) {
                count++;
            }
        }
        return count > 0 ? "success" : "error";
    }

    @PreAuthorize("@ss.hasPermi('allocation:list')")
    @GetMapping("/realtime-progress")
    @ResponseBody
    public Map<String, Object> getRealtimeProgress() {
        // SQL聚合：四态模型 0=待分配/1=已分配/2=进行中/3=已完成
        List<Map<String, Object>> rows = xmTaskAllocationService.selectRealtimeProgressAggregation();
        Map<String, Object> row = rows != null && !rows.isEmpty() ? rows.get(0) : new java.util.HashMap<>();

        Map<String, Object> result = new java.util.HashMap<>();
        result.put("totalTasks",      row.getOrDefault("totalTasks", 0));
        result.put("pendingTasks",    row.getOrDefault("pendingTasks", 0));
        result.put("allocatedTasks",  row.getOrDefault("allocatedTasks", 0));
        result.put("inProgressTasks", row.getOrDefault("inProgressTasks", 0));
        result.put("completedTasks",  row.getOrDefault("completedTasks", 0));

        BigDecimal totalWeight   = row.get("totalWeight")   != null ? new BigDecimal(row.get("totalWeight").toString())   : BigDecimal.ZERO;
        BigDecimal totalBadWeight = row.get("totalBadWeight") != null ? new BigDecimal(row.get("totalBadWeight").toString()) : BigDecimal.ZERO;

        result.put("totalWeight",    totalWeight);
        result.put("totalBadWeight", totalBadWeight);
        result.put("avgCompletionRate", row.getOrDefault("avgCompletionRate", 0));
        result.put("badFruitRate",
                totalWeight.compareTo(BigDecimal.ZERO) > 0
                        ? totalBadWeight.divide(totalWeight, 4, BigDecimal.ROUND_HALF_UP).multiply(new BigDecimal("100"))
                        : BigDecimal.ZERO);

        return result;
    }

    @PreAuthorize("@ss.hasPermi('allocation:list')")
    @GetMapping("/progress-by-area")
    @ResponseBody
    public List<Map<String, Object>> getProgressByArea() {
        List<Map<String, Object>> result = new ArrayList<>();

        List<XmTaskAllocation> allTasks = xmTaskAllocationService.selectXmTaskAllocationList(new XmTaskAllocation());
        Map<String, Map<String, Object>> areaMap = new LinkedHashMap<>();

        for (XmTaskAllocation task : allTasks) {
            String areaName = task.getAllocationArea() != null ? task.getAllocationArea() : "未分配地块";
            Map<String, Object> areaData = areaMap.computeIfAbsent(areaName, k -> {
                Map<String, Object> m = new HashMap<>();
                m.put("areaName", areaName);
                m.put("totalTasks", 0);
                m.put("completedTasks", 0);
                m.put("totalWeight", BigDecimal.ZERO);
                return m;
            });

            areaData.put("totalTasks", (Integer) areaData.get("totalTasks") + 1);
            if ("3".equals(task.getAllocationStatus())) {
                areaData.put("completedTasks", (Integer) areaData.get("completedTasks") + 1);
            }
            if (task.getActualProgress() != null) {
                areaData.put("totalWeight",
                        ((BigDecimal) areaData.get("totalWeight")).add(BigDecimal.valueOf(task.getActualProgress())));
            }
        }

        result.addAll(areaMap.values());
        return result;
    }

    @PreAuthorize("@ss.hasPermi('allocation:list')")
    @GetMapping("/progress-by-person")
    @ResponseBody
    public List<Map<String, Object>> getProgressByPerson() {
       return xmUserTaskRelationService.selectProgressByPerson();
    }

    @PreAuthorize("@ss.hasPermi('allocation:list')")
    @GetMapping("/progress-by-device")
    @ResponseBody
    public List<Map<String, Object>> getProgressByDevice() {
        //join xm_task_harvesting huoqu drone_id,按无人机/车俩分组统计
        return xmTaskAllocationService.selectProgressByDevice();
    }

    @PreAuthorize("@ss.hasPermi('allocation:edit')")
    @PostMapping("/batch-assign-workers")
    @ResponseBody
    public Map<String, Object> batchAssignWorkers(@RequestBody Map<String, Object> params) {
        Map<String, Object> result = new HashMap<>();

        @SuppressWarnings("unchecked")
        List<Map<String, String>> assignments = (List<Map<String, String>>) params.get("assignments");

        int successCount = 0;
        int failCount = 0;
        List<String> errors = new ArrayList<>();

        for (Map<String, String> assignment : assignments) {
            try {
                String allocationId = assignment.get("allocationId");
                String workerId = assignment.get("workerId");

                XmTaskAllocation task = xmTaskAllocationService.selectXmTaskAllocationByAllocationId(allocationId);
                if (task == null) {
                    failCount++;
                    errors.add("分配记录 " + allocationId + " 不存在");
                    continue;
                }
                // 走 allocateTask() 而非直接 update，确保状态守卫生效
                task.setStartTime(new Date());
                try {
                    xmTaskAllocationService.allocateTask(task);
                    successCount++;
                } catch (ServiceException se) {
                    failCount++;
                    errors.add("分配 " + allocationId + ": " + se.getMessage());
                }
            } catch (Exception e) {
                failCount++;
                errors.add("分配异常: " + e.getMessage());
            }
        }

        result.put("successCount", successCount);
        result.put("failCount", failCount);
        result.put("errors", errors);

        return result;
    }

    @PreAuthorize("@ss.hasPermi('allocation:edit')")
    @PostMapping("/batch-assign-devices")
    @ResponseBody
    public Map<String, Object> batchAssignDevices(@RequestBody Map<String, Object> params) {
        Map<String, Object> result = new HashMap<>();

        @SuppressWarnings("unchecked")
        List<Map<String, String>> assignments = (List<Map<String, String>>) params.get("assignments");

        int successCount = 0;
        int failCount = 0;
        List<String> errors = new ArrayList<>();

        for (Map<String, String> assignment : assignments) {
            try {
                String allocationId = assignment.get("allocationId");
                String deviceId = assignment.get("deviceId");

                XmTaskAllocation task = xmTaskAllocationService.selectXmTaskAllocationByAllocationId(allocationId);
                if (task == null) {
                    failCount++;
                    errors.add("分配记录 " + allocationId + " 不存在");
                    continue;
                }
                // drone_codes 字段已废弃，设备分配关系由 xm_user_task_relation 管理

                int rows = xmTaskAllocationService.updateXmTaskAllocation(task);
                if (rows > 0) {
                    successCount++;
                } else {
                    failCount++;
                    errors.add("分配 " + allocationId + " 的设备更新失败");
                }
            } catch (Exception e) {
                failCount++;
                errors.add("设备分配异常: " + e.getMessage());
            }
        }

        result.put("successCount", successCount);
        result.put("failCount", failCount);
        result.put("errors", errors);

        return result;
    }
}
