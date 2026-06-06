package com.mapper;

import com.domain.XmFruitSortingTask;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;


/**
 * 分果任务Mapper接口
 */
@Mapper

public interface XmFruitSortingTaskMapper
{
    public XmFruitSortingTask selectXmFruitSortingTaskByTaskId(String taskId);

    public List<XmFruitSortingTask> selectXmFruitSortingTaskList(XmFruitSortingTask xmFruitSortingTask);

    public int insertXmFruitSortingTask(XmFruitSortingTask xmFruitSortingTask);

    public int updateXmFruitSortingTask(XmFruitSortingTask xmFruitSortingTask);

    public int deleteXmFruitSortingTaskByTaskId(String taskId);

    public int deleteXmFruitSortingTaskByTaskIds(String[] taskIds);
    
    List<XmFruitSortingTask> selectByAssignUserId(@Param("assignUserId") String assignUserId);
    
    List<XmFruitSortingTask> selectPendingByAssignUserId(@Param("assignUserId") String assignUserId);
}