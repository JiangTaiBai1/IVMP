package com.service;

import com.domain.*;
import com.domain.vo.*;

import java.util.Date;
import java.util.List;
import java.util.Map;

/**
 * 采摘任务Service接口
 * 
 * @author HanderHuo
 * @date 2026-02-13
 */
public interface IXmTaskHarvestingService 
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
     * 批量删除采摘任务
     * 
     * @param taskIds 需要删除的采摘任务主键集合
     * @return 结果
     */
    public int deleteXmTaskHarvestingByTaskIds(String[] taskIds);

    /**
     * 删除采摘任务信息
     * 
     * @param taskId 采摘任务主键
     * @return 结果
     */
    public int deleteXmTaskHarvestingByTaskId(String taskId);
}
