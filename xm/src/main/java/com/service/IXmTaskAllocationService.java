package com.service;

import com.domain.XmTaskAllocation;

import java.util.List;

/**
 * 任务分配Service接口
 */
public interface IXmTaskAllocationService
{
    /**
     * 查询任务分配
     */
    public XmTaskAllocation selectXmTaskAllocationByAllocationId(String allocationId);

    /**
     * 查询任务分配列表
     */
    public List<XmTaskAllocation> selectXmTaskAllocationList(XmTaskAllocation xmTaskAllocation);

    /**
     * 新增任务分配
     */
    public int insertXmTaskAllocation(XmTaskAllocation xmTaskAllocation);

    /**
     * 修改任务分配
     */
    public int updateXmTaskAllocation(XmTaskAllocation xmTaskAllocation);

    /**
     * 批量删除任务分配
     */
    public int deleteXmTaskAllocationByAllocationIds(String[] allocationIds);

    /**
     * 删除任务分配
     */
    public int deleteXmTaskAllocationByAllocationId(String allocationId);

    /**
     * 根据任务规划ID查询任务分配
     */
    public List<XmTaskAllocation> selectByPlanId(String planId);

    /**
     * 分配任务
     */
    public int allocateTask(XmTaskAllocation xmTaskAllocation);

    /**
     * 开始任务
     */
    public int startTask(String allocationId);

    /**
     * 完成任务
     */
    public int completeTask(String allocationId);
}