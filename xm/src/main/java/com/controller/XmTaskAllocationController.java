package com.controller;

import com.domain.XmTaskAllocation;
import com.service.IXmTaskAllocationService;
import com.service.IXmTaskPlanService;
import com.service.IXmDroneDeviceService;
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
public class XmTaskAllocationController
{
    @Autowired
    private IXmTaskAllocationService xmTaskAllocationService;
    
    @Autowired
    private IXmTaskPlanService xmTaskPlanService;
    
    @Autowired
    private IXmDroneDeviceService xmDroneDeviceService;

    @PreAuthorize("@ss.hasPermi('allocation:list')")
    @GetMapping("/list")
    public String list(XmTaskAllocation xmTaskAllocation, ModelMap mmap)
    {
        List<XmTaskAllocation> list = xmTaskAllocationService.selectXmTaskAllocationList(xmTaskAllocation);
        mmap.put("list", list);
        return "task/allocation/list";
    }

    @PreAuthorize("@ss.hasPermi('allocation:list')")
    @GetMapping("/add")
    public String add(ModelMap mmap)
    {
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
    public String add(XmTaskAllocation xmTaskAllocation)
    {
        int rows = xmTaskAllocationService.insertXmTaskAllocation(xmTaskAllocation);
        return rows > 0 ? "success" : "error";
    }

    @PreAuthorize("@ss.hasPermi('allocation:list')")
    @GetMapping("/edit/{allocationId}")
    public String edit(@PathVariable("allocationId") String allocationId, ModelMap mmap)
    {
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
    public String edit(XmTaskAllocation xmTaskAllocation)
    {
        int rows = xmTaskAllocationService.updateXmTaskAllocation(xmTaskAllocation);
        return rows > 0 ? "success" : "error";
    }

    @PreAuthorize("@ss.hasPermi('allocation:edit')")
    @PostMapping("/allocate")
    @ResponseBody
    public String allocate(XmTaskAllocation xmTaskAllocation)
    {
        int rows = xmTaskAllocationService.allocateTask(xmTaskAllocation);
        return rows > 0 ? "success" : "error";
    }

    @PreAuthorize("@ss.hasPermi('allocation:edit')")
    @PostMapping("/start")
    @ResponseBody
    public String start(String allocationId)
    {
        int rows = xmTaskAllocationService.startTask(allocationId);
        return rows > 0 ? "success" : "error";
    }

    @PreAuthorize("@ss.hasPermi('allocation:edit')")
    @PostMapping("/complete")
    @ResponseBody
    public String complete(String allocationId)
    {
        int rows = xmTaskAllocationService.completeTask(allocationId);
        return rows > 0 ? "success" : "error";
    }

    @PreAuthorize("@ss.hasPermi('allocation:edit')")
    @PostMapping("/remove")
    @ResponseBody
    public String remove(String[] allocationIds)
    {
        int rows = xmTaskAllocationService.deleteXmTaskAllocationByAllocationIds(allocationIds);
        return rows > 0 ? "success" : "error";
    }

    @PreAuthorize("@ss.hasPermi('allocation:edit')")
    @PostMapping("/export")
    @ResponseBody
    public void export(XmTaskAllocation xmTaskAllocation)
    {
        List<XmTaskAllocation> list = xmTaskAllocationService.selectXmTaskAllocationList(xmTaskAllocation);
        ExcelUtil<XmTaskAllocation> util = new ExcelUtil<XmTaskAllocation>(XmTaskAllocation.class);
        util.exportExcel(list, "任务分配");
    }

    // 新增任务拆解功能
    @PreAuthorize("@ss.hasPermi('allocation:list')")
    @GetMapping("/decompose/{planId}")
    public String decompose(@PathVariable("planId") String planId, ModelMap mmap)
    {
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
    public String detail(@PathVariable("allocationId") String allocationId, ModelMap mmap)
    {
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
    public String batchAllocate(List<XmTaskAllocation> allocations)
    {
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
    public Map<String, Object> getRealtimeProgress()
    {
        Map<String, Object> result = new java.util.HashMap<>();
        
        List<XmTaskAllocation> allTasks = xmTaskAllocationService.selectXmTaskAllocationList(new XmTaskAllocation());
        
        int totalTasks = allTasks.size();
        int pendingTasks = 0;
        int inProgressTasks = 0;
        int completedTasks = 0;
        
        BigDecimal totalWeight = BigDecimal.ZERO;
        BigDecimal totalBadWeight = BigDecimal.ZERO;
        
        for (XmTaskAllocation task : allTasks) {
            if ("0".equals(task.getStatus())) {
                pendingTasks++;
            } else if ("1".equals(task.getStatus())) {
                inProgressTasks++;
            } else if ("2".equals(task.getStatus())) {
                completedTasks++;
            }
            if (task.getActualProgress() != null) {
                totalWeight = totalWeight.add(BigDecimal.valueOf(task.getActualProgress()));
            }
            if (task.getBadFruitRate() != null) {
                totalBadWeight = totalBadWeight.add(BigDecimal.valueOf(task.getBadFruitRate()));
            }
        }
        
        result.put("totalTasks", totalTasks);
        result.put("pendingTasks", pendingTasks);
        result.put("inProgressTasks", inProgressTasks);
        result.put("completedTasks", completedTasks);
        result.put("totalWeight", totalWeight);
        result.put("totalBadWeight", totalBadWeight);
        result.put("badFruitRate", totalWeight.compareTo(BigDecimal.ZERO) > 0 ? 
            totalBadWeight.divide(totalWeight, 4, BigDecimal.ROUND_HALF_UP).multiply(new BigDecimal("100")) : BigDecimal.ZERO);
        
        return result;
    }
    
    @PreAuthorize("@ss.hasPermi('allocation:list')")
    @GetMapping("/progress-by-area")
    @ResponseBody
    public List<Map<String, Object>> getProgressByArea()
    {
        List<Map<String, Object>> result = new ArrayList<>();
        
        List<XmTaskAllocation> allTasks = xmTaskAllocationService.selectXmTaskAllocationList(new XmTaskAllocation());
        Map<String, Map<String, Object>> areaMap = new LinkedHashMap<>();
        
        for (XmTaskAllocation task : allTasks) {
            String areaName = task.getAreaName() != null ? task.getAreaName() : "未分配地块";
            Map<String, Object> areaData = areaMap.computeIfAbsent(areaName, k -> {
                Map<String, Object> m = new HashMap<>();
                m.put("areaName", areaName);
                m.put("totalTasks", 0);
                m.put("completedTasks", 0);
                m.put("totalWeight", BigDecimal.ZERO);
                return m;
            });
            
            areaData.put("totalTasks", (Integer)areaData.get("totalTasks") + 1);
            if ("2".equals(task.getStatus())) {
                areaData.put("completedTasks", (Integer)areaData.get("completedTasks") + 1);
            }
            if (task.getActualProgress() != null) {
                areaData.put("totalWeight", ((BigDecimal)areaData.get("totalWeight")).add(BigDecimal.valueOf(task.getActualProgress())));
            }
        }
        
        result.addAll(areaMap.values());
        return result;
    }
    
    @PreAuthorize("@ss.hasPermi('allocation:list')")
    @GetMapping("/progress-by-person")
    @ResponseBody
    public List<Map<String, Object>> getProgressByPerson()
    {
        List<Map<String, Object>> result = new ArrayList<>();
        
        List<XmTaskAllocation> allTasks = xmTaskAllocationService.selectXmTaskAllocationList(new XmTaskAllocation());
        Map<String, Map<String, Object>> personMap = new LinkedHashMap<>();
        
        for (XmTaskAllocation task : allTasks) {
            // 注：xm_task_allocation 表无 worker_id 列。
            // 按人员分组需等 DB 新增该列或 JOIN xm_harvester_task 等明细表。
            String workerId = task.getAllocationId();
            Map<String, Object> personData = personMap.computeIfAbsent(workerId, k -> {
                Map<String, Object> m = new HashMap<>();
                m.put("workerId", workerId);
                m.put("totalTasks", 0);
                m.put("completedTasks", 0);
                m.put("totalWeight", BigDecimal.ZERO);
                return m;
            });
            
            personData.put("totalTasks", (Integer)personData.get("totalTasks") + 1);
            if ("2".equals(task.getStatus())) {
                personData.put("completedTasks", (Integer)personData.get("completedTasks") + 1);
            }
            if (task.getActualProgress() != null) {
                personData.put("totalWeight", ((BigDecimal)personData.get("totalWeight")).add(BigDecimal.valueOf(task.getActualProgress())));
            }
        }
        
        result.addAll(personMap.values());
        return result;
    }
    
    @PreAuthorize("@ss.hasPermi('allocation:list')")
    @GetMapping("/progress-by-device")
    @ResponseBody
    public List<Map<String, Object>> getProgressByDevice()
    {
        List<Map<String, Object>> result = new ArrayList<>();
        
        List<XmTaskAllocation> allTasks = xmTaskAllocationService.selectXmTaskAllocationList(new XmTaskAllocation());
        Map<String, Map<String, Object>> deviceMap = new LinkedHashMap<>();
        
        for (XmTaskAllocation task : allTasks) {
            // 注：xm_task_allocation 表无 device_id 列。
            // 按设备分组需等 DB 新增该列或从 drone_codes/vehicle_codes 解析。
            String deviceId = task.getAllocationId();
            Map<String, Object> deviceData = deviceMap.computeIfAbsent(deviceId, k -> {
                Map<String, Object> m = new HashMap<>();
                m.put("deviceId", deviceId);
                m.put("totalTasks", 0);
                m.put("inProgressTasks", 0);
                return m;
            });
            
            deviceData.put("totalTasks", (Integer)deviceData.get("totalTasks") + 1);
            if ("1".equals(task.getStatus())) {
                deviceData.put("inProgressTasks", (Integer)deviceData.get("inProgressTasks") + 1);
            }
        }
        
        result.addAll(deviceMap.values());
        return result;
    }
    
    @PreAuthorize("@ss.hasPermi('allocation:edit')")
    @PostMapping("/batch-assign-workers")
    @ResponseBody
    public Map<String, Object> batchAssignWorkers(@RequestBody Map<String, Object> params)
    {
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
                task.setAllocationStatus("0");
                task.setStartTime(new Date());
                
                int rows = xmTaskAllocationService.updateXmTaskAllocation(task);
                if (rows > 0) {
                    successCount++;
                } else {
                    failCount++;
                    errors.add("分配 " + allocationId + " 更新失败");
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
    public Map<String, Object> batchAssignDevices(@RequestBody Map<String, Object> params)
    {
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
                task.setDroneCodes(deviceId);
                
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

