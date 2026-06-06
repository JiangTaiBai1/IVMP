package com.mapper;

import java.util.Date;
import java.util.List;

import com.domain.vo.XmKeyValueCountVo;
import com.domain.vo.XmUserTaskTypeCountVo;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

/**
 * 薪资核算聚合 Mapper：用于统计员工工作量（按任务完成闭环）。
 */
@Mapper

public interface XmSalaryAggregationMapper
{
    /**
     * 单个员工：按任务类型统计完成数量。
     */
    public List<XmKeyValueCountVo> selectTaskTypeCountsByUserInRange(@Param("userId") String userId,
                                                                     @Param("startTime") Date startTime, @Param("endTime") Date endTime);

    /**
     * 全量员工：按 userId + taskType 统计完成数量。
     */
    public List<XmUserTaskTypeCountVo> selectUserTaskTypeCountsInRange(@Param("startTime") Date startTime,
                                                                       @Param("endTime") Date endTime);
}
