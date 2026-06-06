package com.service;

import com.domain.*;
import com.domain.vo.*;

import java.util.Date;
import java.util.List;
import java.util.Map;

/**
 * 任务规划Service接口
 * 
 * @author HanderHuo
 * @date 2026-02-13
 */
public interface IXmTaskPlanService 
{
    /**
     * 查询任务规划
     * 
     * @param planId 任务规划主键
     * @return 任务规划
     */
    public XmTaskPlan selectXmTaskPlanByPlanId(String planId);

    /**
     * 查询任务规划列表
     * 
     * @param xmTaskPlan 任务规划
     * @return 任务规划集合
     */
    public List<XmTaskPlan> selectXmTaskPlanList(XmTaskPlan xmTaskPlan);

    /**
     * 新增任务规划
     * 
     * @param xmTaskPlan 任务规划
     * @return 结果
     */
    public int insertXmTaskPlan(XmTaskPlan xmTaskPlan);

    /**
     * 修改任务规划
     * 
     * @param xmTaskPlan 任务规划
     * @return 结果
     */
    public int updateXmTaskPlan(XmTaskPlan xmTaskPlan);

    /**
     * 批量删除任务规划
     * 
     * @param planIds 需要删除的任务规划主键集合
     * @return 结果
     */
    public int deleteXmTaskPlanByPlanIds(String[] planIds);

    /**
     * 删除任务规划信息
     * 
     * @param planId 任务规划主键
     * @return 结果
     */
    public int deleteXmTaskPlanByPlanId(String planId);

    /**
     * 任务拆解
     * 
     * @param planId 任务规划主键
     * @return 任务分配列表
     */
    public List<XmTaskAllocation> decomposeTask(String planId);

    /**
     * 预估资源需求
     * 
     * @param plan 任务规划
     * @return 任务分配
     */
    public XmTaskAllocation estimateResource需求(XmTaskPlan plan);

    /**
     * 分配资源
     * 
     * @param allocations 任务分配列表
     * @return 结果
     */
    public int allocateResources(List<XmTaskAllocation> allocations);

    /**
     * 生成时间线
     * 
     * @param planId 任务规划主键
     */
    public void generateTimeline(String planId);
}