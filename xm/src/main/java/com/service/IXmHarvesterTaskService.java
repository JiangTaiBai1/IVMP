package com.service;

import com.domain.XmHarvesterTask;

import java.util.List;

/**
 * 采摘工任务Service接口
 */
public interface IXmHarvesterTaskService
{
    /**
     * 查询采摘工任务
     */
    public XmHarvesterTask selectXmHarvesterTaskByTaskId(String taskId);

    /**
     * 查询采摘工任务列表
     */
    public List<XmHarvesterTask> selectXmHarvesterTaskList(XmHarvesterTask xmHarvesterTask);

    /**
     * 新增采摘工任务
     */
    public int insertXmHarvesterTask(XmHarvesterTask xmHarvesterTask);

    /**
     * 修改采摘工任务
     */
    public int updateXmHarvesterTask(XmHarvesterTask xmHarvesterTask);

    /**
     * 批量删除采摘工任务
     */
    public int deleteXmHarvesterTaskByTaskIds(String[] taskIds);

    /**
     * 删除采摘工任务
     */
    public int deleteXmHarvesterTaskByTaskId(String taskId);

    /**
     * 根据采摘工ID查询任务
     */
    public List<XmHarvesterTask> selectByHarvesterId(String harvesterId);

    /**
     * 根据分配ID查询任务
     */
    public List<XmHarvesterTask> selectByAllocationId(String allocationId);

    /**
     * 根据状态查询任务
     */
    public List<XmHarvesterTask> selectByTaskStatus(String taskStatus);

    /**
     * 开始任务
     */
    public int startTask(String taskId);

    /**
     * 上报进度
     */
    public int reportProgress(String taskId, Double harvestedWeight, Double badFruitWeight, Double badFruitRate);
    
    public int reportProgressWithPhoto(String taskId, Double harvestedWeight, Double badFruitWeight, Double badFruitRate, String photoUrls);

    /**
     * 完成任务
     */
    public int completeTask(String taskId);

    /**
     * 标记任务异常
     */
    public int markTaskException(String taskId, String remark);

    /**
     * 获取采摘工当日任务
     */
    public List<XmHarvesterTask> getTodayTasks(String harvesterId);

    /**
     * 获取采摘工待完成任务
     */
    public List<XmHarvesterTask> getPendingTasks(String harvesterId);
    
    /**
     * 计算采摘工日工资
     * @param userId 用户ID
     * @param workDate 工作日期
     * @return 日工资明细
     */
    public com.domain.vo.XmHarvesterDailySalaryVo calculateDailySalary(String userId, java.util.Date workDate);
}