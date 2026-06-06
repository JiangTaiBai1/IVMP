package com.mapper;

import com.domain.XmTaskProgress;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.Date;
import java.util.List;

/**
 * 任务进度上报 Mapper
 */
@Mapper
public interface XmTaskProgressMapper
{
    /**
     * 新增任务进度上报
     */
    int insertXmTaskProgress(XmTaskProgress xmTaskProgress);

    /**
     * 查询任务进度上报列表
     */
    List<XmTaskProgress> selectXmTaskProgressList(XmTaskProgress xmTaskProgress);

    /**
     * 根据进度ID查询任务进度上报
     */
    XmTaskProgress selectXmTaskProgressByProgressId(String progressId);

    /**
     * 根据任务分配ID查询进度
     */
    List<XmTaskProgress> selectByAllocationId(@Param("allocationId") String allocationId);

    /**
     * 根据员工ID和时间范围查询进度
     */
    List<XmTaskProgress> selectByUserIdAndTimeRange(@Param("userId") String userId, @Param("startTime") Date startTime, @Param("endTime") Date endTime);

    /**
     * 更新任务进度上报
     */
    int updateXmTaskProgress(XmTaskProgress xmTaskProgress);

    /**
     * 删除任务进度上报
     */
    int deleteXmTaskProgressByProgressId(String progressId);

    /**
     * 批量删除任务进度上报
     */
    int deleteXmTaskProgressByProgressIds(@Param("progressIds") String[] progressIds);
}