package com.mapper;

import java.util.List;
import com.domain.*;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

/**
 * 采摘任务Mapper接口
 * 
 * @author HanderHuo
 * @date 2026-02-13
 */
@Mapper

public interface XmTaskHarvestingMapper 
{
    /**
     * 查询采摘任务
     * 
     * @param taskId 采摘任务主键
     * @return 采摘任务
     */
    public XmTaskHarvesting selectXmTaskHarvestingByTaskId(String taskId);

    /**
     * 查询采摘任务列表
     * 
     * @param xmTaskHarvesting 采摘任务
     * @return 采摘任务集合
     */
    public List<XmTaskHarvesting> selectXmTaskHarvestingList(XmTaskHarvesting xmTaskHarvesting);

    /**
     * 新增采摘任务
     * 
     * @param xmTaskHarvesting 采摘任务
     * @return 结果
     */
    public int insertXmTaskHarvesting(XmTaskHarvesting xmTaskHarvesting);

    /**
     * 修改采摘任务
     * 
     * @param xmTaskHarvesting 采摘任务
     * @return 结果
     */
    public int updateXmTaskHarvesting(XmTaskHarvesting xmTaskHarvesting);

    /**
     * 删除采摘任务
     * 
     * @param taskId 采摘任务主键
     * @return 结果
     */
    public int deleteXmTaskHarvestingByTaskId(String taskId);

    /**
     * 批量删除采摘任务
     * 
     * @param taskIds 需要删除的数据主键集合
     * @return 结果
     */
    public int deleteXmTaskHarvestingByTaskIds(String[] taskIds);
}
