package com.mapper;

import com.domain.XmHarvesterTask;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.Date;
import java.util.List;

/**
 * 采摘工任务 Mapper
 */
@Mapper
public interface XmHarvesterTaskMapper
{
    /**
     * 新增采摘工任务
     */
    int insertXmHarvesterTask(XmHarvesterTask xmHarvesterTask);

    /**
     * 查询采摘工任务列表
     */
    List<XmHarvesterTask> selectXmHarvesterTaskList(XmHarvesterTask xmHarvesterTask);

    /**
     * 根据任务ID查询采摘工任务
     */
    XmHarvesterTask selectXmHarvesterTaskByTaskId(String taskId);

    /**
     * 根据采摘工ID查询任务
     */
    List<XmHarvesterTask> selectByHarvesterId(@Param("harvesterId") String harvesterId);

    /**
     * 根据分配ID查询任务
     */
    List<XmHarvesterTask> selectByAllocationId(@Param("allocationId") String allocationId);

    /**
     * 根据状态查询任务
     */
    List<XmHarvesterTask> selectByTaskStatus(@Param("taskStatus") String taskStatus);

    /**
     * 更新采摘工任务
     */
    int updateXmHarvesterTask(XmHarvesterTask xmHarvesterTask);

    /**
     * 删除采摘工任务
     */
    int deleteXmHarvesterTaskByTaskId(String taskId);

    /**
     * 批量删除采摘工任务
     */
    int deleteXmHarvesterTaskByTaskIds(@Param("taskIds") String[] taskIds);
}