package com.mapper;

import com.domain.XmWorkSchedule;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.Date;
import java.util.List;

/**
 * 排班表 Mapper
 */
@Mapper
public interface XmWorkScheduleMapper
{
    /**
     * 新增排班表
     */
    int insertXmWorkSchedule(XmWorkSchedule xmWorkSchedule);

    /**
     * 查询排班表列表
     */
    List<XmWorkSchedule> selectXmWorkScheduleList(XmWorkSchedule xmWorkSchedule);

    /**
     * 根据排班ID查询排班表
     */
    XmWorkSchedule selectXmWorkScheduleByScheduleId(String scheduleId);

    /**
     * 根据员工ID和日期查询排班
     */
    XmWorkSchedule selectByUserIdAndDate(@Param("userId") String userId, @Param("scheduleDate") Date scheduleDate);

    /**
     * 查询当日/次日排班
     */
    List<XmWorkSchedule> selectScheduleByDateRange(@Param("startDate") Date startDate, @Param("endDate") Date endDate);

    /**
     * 更新排班表
     */
    int updateXmWorkSchedule(XmWorkSchedule xmWorkSchedule);

    /**
     * 删除排班表
     */
    int deleteXmWorkScheduleByScheduleId(String scheduleId);

    /**
     * 批量删除排班表
     */
    int deleteXmWorkScheduleByScheduleIds(@Param("scheduleIds") String[] scheduleIds);
}