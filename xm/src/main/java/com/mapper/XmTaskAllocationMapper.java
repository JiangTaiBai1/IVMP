package com.mapper;

import com.domain.XmTaskAllocation;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;
import java.util.Map;

/**
 * 任务分配 Mapper
 */
@Mapper
public interface XmTaskAllocationMapper
{
    /**
     * 新增任务分配
     */
    int insertXmTaskAllocation(XmTaskAllocation xmTaskAllocation);

    /**
     * 查询任务分配列表
     */
    List<XmTaskAllocation> selectXmTaskAllocationList(XmTaskAllocation xmTaskAllocation);

    /**
     * 根据分配ID查询任务分配
     */
    XmTaskAllocation selectXmTaskAllocationByAllocationId(String allocationId);

    /**
     * 根据任务规划ID查询任务分配
     */
    List<XmTaskAllocation> selectByPlanId(@Param("planId") String planId);

    /**
     * 更新任务分配
     */
    int updateXmTaskAllocation(XmTaskAllocation xmTaskAllocation);

    /**
     * 删除任务分配
     */
    int deleteXmTaskAllocationByAllocationId(String allocationId);

    /**
     * 批量删除任务分配
     */
    int deleteXmTaskAllocationByAllocationIds(@Param("allocationIds") String[] allocationIds);

    /**
     * 按设备（无人机）分组查询任务进度
     * JOIN xm_task_harvesting 获取 drone_id
     */
    List<Map<String, Object>> selectProgressByDevice();

    /**
     * 实时进度动态数据聚合
     * LEFT JOIN xm_task_progress 获取最新上报的阶段重量和上报时间
     */
    List<Map<String, Object>> selectRealtimeProgressAggregation();
}