package com.mapper;

import java.util.List;
import com.domain.*;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

/**
 * 任务主Mapper接口
 * 
 * @author HanderHuo
 * @date 2026-02-13
 */
@Mapper

public interface XmTaskMapper 
{
    /**
     * 查询任务主
     * 
     * @param taskId 任务主主键
     * @return 任务主
     */
    public XmTask selectXmTaskByTaskId(String taskId);

    /**
     * 查询任务主列表
     * 
     * @param xmTask 任务主
     * @return 任务主集合
     */
    public List<XmTask> selectXmTaskList(XmTask xmTask);

    /**
     * 新增任务主
     * 
     * @param xmTask 任务主
     * @return 结果
     */
    public int insertXmTask(XmTask xmTask);

    /**
     * 修改任务主
     * 
     * @param xmTask 任务主
     * @return 结果
     */
    public int updateXmTask(XmTask xmTask);

    /**
     * 删除任务主
     * 
     * @param taskId 任务主主键
     * @return 结果
     */
    public int deleteXmTaskByTaskId(String taskId);

    /**
     * 批量删除任务主
     * 
     * @param taskIds 需要删除的数据主键集合
     * @return 结果
     */
    public int deleteXmTaskByTaskIds(String[] taskIds);
}
