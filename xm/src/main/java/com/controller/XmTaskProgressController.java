package com.controller;

import com.domain.XmTaskProgress;
import com.service.IXmTaskProgressService;
import com.service.IXmTaskAllocationService;
import com.domain.XmTaskAllocation;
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
 * 任务进度上报控制器
 */
@Controller
@RequestMapping("/task/progress")
public class XmTaskProgressController
{
    @Autowired
    private IXmTaskProgressService xmTaskProgressService;
    
    @Autowired
    private IXmTaskAllocationService xmTaskAllocationService;

    @PreAuthorize("@ss.hasPermi('progress:list')")
    @GetMapping("/list")
    public String list(XmTaskProgress xmTaskProgress, ModelMap mmap)
    {
        List<XmTaskProgress> list = xmTaskProgressService.selectXmTaskProgressList(xmTaskProgress);
        mmap.put("list", list);
        return "task/progress/list";
    }

    @PreAuthorize("@ss.hasPermi('progress:list')")
    @GetMapping("/add")
    public String add(ModelMap mmap)
    {
        // 获取任务分配列表
        List<XmTaskAllocation> allocations = xmTaskAllocationService.selectXmTaskAllocationList(new XmTaskAllocation());
        mmap.put("allocations", allocations);
        
        return "task/progress/add";
    }

    @PreAuthorize("isAuthenticated()")
    @PostMapping("/add")
    @ResponseBody
    public String add(XmTaskProgress xmTaskProgress)
    {
        int rows = xmTaskProgressService.insertXmTaskProgress(xmTaskProgress);
        return rows > 0 ? "success" : "error";
    }

    @PreAuthorize("@ss.hasPermi('progress:list')")
    @GetMapping("/edit/{progressId}")
    public String edit(@PathVariable("progressId") String progressId, ModelMap mmap)
    {
        XmTaskProgress progress = xmTaskProgressService.selectXmTaskProgressByProgressId(progressId);
        mmap.put("progress", progress);
        
        // 获取任务分配列表
        List<XmTaskAllocation> allocations = xmTaskAllocationService.selectXmTaskAllocationList(new XmTaskAllocation());
        mmap.put("allocations", allocations);
        
        return "task/progress/edit";
    }

    @PreAuthorize("isAuthenticated()")
    @PostMapping("/edit")
    @ResponseBody
    public String edit(XmTaskProgress xmTaskProgress)
    {
        int rows = xmTaskProgressService.updateXmTaskProgress(xmTaskProgress);
        return rows > 0 ? "success" : "error";
    }

    @PreAuthorize("isAuthenticated()")
    @PostMapping("/remove")
    @ResponseBody
    public String remove(String[] progressIds)
    {
        int rows = xmTaskProgressService.deleteXmTaskProgressByProgressIds(progressIds);
        return rows > 0 ? "success" : "error";
    }

    @PreAuthorize("isAuthenticated()")
    @PostMapping("/export")
    @ResponseBody
    public void export(XmTaskProgress xmTaskProgress)
    {
        List<XmTaskProgress> list = xmTaskProgressService.selectXmTaskProgressList(xmTaskProgress);
        ExcelUtil<XmTaskProgress> util = new ExcelUtil<XmTaskProgress>(XmTaskProgress.class);
        util.exportExcel(list, "任务进度");
    }

    // 新增进度监控页面
    @PreAuthorize("@ss.hasPermi('progress:list')")
    @GetMapping("/monitoring")
    public String monitoring(ModelMap mmap)
    {
        // 获取所有任务分配
        List<XmTaskAllocation> allocations = xmTaskAllocationService.selectXmTaskAllocationList(new XmTaskAllocation());
        mmap.put("allocations", allocations);
        
        // 计算每个任务的进度
        for (XmTaskAllocation allocation : allocations) {
            Double progress = xmTaskProgressService.calculateTaskProgress(allocation.getAllocationId());
            allocation.setRemark("进度: " + progress + "斤");
        }
        
        return "task/progress/monitoring";
    }

    // 新增个人进度页面
    @PreAuthorize("@ss.hasPermi('progress:list')")
    @GetMapping("/personal")
    public String personalProgress(ModelMap mmap)
    {
        // 这里需要获取当前登录用户ID
        String userId = "current_user_id";
        Date startDate = new Date();
        Date endDate = new Date();
        List<XmTaskProgress> list = xmTaskProgressService.selectByUserIdAndTimeRange(userId, startDate, endDate);
        mmap.put("list", list);
        
        return "task/progress/personal";
    }

    // 新增区域进度页面
    @PreAuthorize("@ss.hasPermi('progress:list')")
    @GetMapping("/area")
    public String areaProgress(ModelMap mmap)
    {
        // 这里可以根据实际需求查询区域列表
        // 暂时返回所有进度
        List<XmTaskProgress> list = xmTaskProgressService.selectXmTaskProgressList(new XmTaskProgress());
        mmap.put("list", list);
        
        return "task/progress/area";
    }
}

