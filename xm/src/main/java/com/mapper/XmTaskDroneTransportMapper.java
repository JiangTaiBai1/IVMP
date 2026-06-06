package com.mapper;

import java.util.List;
import com.domain.*;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

/**
 * 无人机运输任务Mapper接口
 * 
 * @author HanderHuo
 * @date 2026-02-13
 */
@Mapper

public interface XmTaskDroneTransportMapper 
{
    /**
     * 查询无人机运输任务
     * 
     * @param taskId 无人机运输任务主键
     * @return 无人机运输任务
     */
    public XmTaskDroneTransport selectXmTaskDroneTransportByTaskId(String taskId);

    /**
     * 查询无人机运输任务列表
     * 
     * @param xmTaskDroneTransport 无人机运输任务
     * @return 无人机运输任务集合
     */
    public List<XmTaskDroneTransport> selectXmTaskDroneTransportList(XmTaskDroneTransport xmTaskDroneTransport);
    
    List<XmTaskDroneTransport> selectByOperatorId(@Param("operatorId") String operatorId);
    
    List<XmTaskDroneTransport> selectPendingTasksByOperatorId(@Param("operatorId") String operatorId);

    /**
     * 新增无人机运输任务
     * 
     * @param xmTaskDroneTransport 无人机运输任务
     * @return 结果
     */
    public int insertXmTaskDroneTransport(XmTaskDroneTransport xmTaskDroneTransport);

    /**
     * 修改无人机运输任务
     * 
     * @param xmTaskDroneTransport 无人机运输任务
     * @return 结果
     */
    public int updateXmTaskDroneTransport(XmTaskDroneTransport xmTaskDroneTransport);

    /**
     * 删除无人机运输任务
     * 
     * @param taskId 无人机运输任务主键
     * @return 结果
     */
    public int deleteXmTaskDroneTransportByTaskId(String taskId);

    /**
     * 批量删除无人机运输任务
     * 
     * @param taskIds 需要删除的数据主键集合
     * @return 结果
     */
    public int deleteXmTaskDroneTransportByTaskIds(String[] taskIds);
}