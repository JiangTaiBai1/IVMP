package com.service;

import com.domain.XmTaskProgress;

import java.util.Date;
import java.util.List;

/**
 * 任务进度上报Service接口
 */
public interface IXmTaskProgressService
{
    /**
     * 查询任务进度上报
     */
    public XmTaskProgress selectXmTaskProgressByProgressId(String progressId);

    /**
     * 查询任务进度上报列表
     */
    public List<XmTaskProgress> selectXmTaskProgressList(XmTaskProgress xmTaskProgress);

    /**
     * 新增任务进度上报
     */
    public int insertXmTaskProgress(XmTaskProgress xmTaskProgress);

    /**
     * 修改任务进度上报
     */
    public int updateXmTaskProgress(XmTaskProgress xmTaskProgress);

    /**
     * 批量删除任务进度上报
     */
    public int deleteXmTaskProgressByProgressIds(String[] progressIds);

    /**
     * 删除任务进度上报
     */
    public int deleteXmTaskProgressByProgressId(String progressId);

    /**
     * 根据任务分配ID查询进度
     */
    public List<XmTaskProgress> selectByAllocationId(String allocationId);

    /**
     * 根据员工ID和时间范围查询进度
     */
    public List<XmTaskProgress> selectByUserIdAndTimeRange(String userId, Date startTime, Date endTime);

    /**
     * 计算任务整体进度（完成率 = 累计重量/目标重量×100）
     */
    public Double calculateTaskProgress(String allocationId);

    /**
     * 为进度记录填充完成率
     */
    public void fillCompletionRate(com.domain.XmTaskProgress progress);

    /**
     * 计算区域整体进度
     */
    public Double calculateAreaProgress(String workArea);
}