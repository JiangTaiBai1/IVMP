package com.service;

import com.domain.XmWorkSchedule;

import java.util.Date;
import java.util.List;

/**
 * 排班表Service接口
 */
public interface IXmWorkScheduleService
{
    /**
     * 查询排班表
     */
    public XmWorkSchedule selectXmWorkScheduleByScheduleId(String scheduleId);

    /**
     * 查询排班表列表
     */
    public List<XmWorkSchedule> selectXmWorkScheduleList(XmWorkSchedule xmWorkSchedule);

    /**
     * 新增排班表
     */
    public int insertXmWorkSchedule(XmWorkSchedule xmWorkSchedule);

    /**
     * 修改排班表
     */
    public int updateXmWorkSchedule(XmWorkSchedule xmWorkSchedule);

    /**
     * 批量删除排班表
     */
    public int deleteXmWorkScheduleByScheduleIds(String[] scheduleIds);

    /**
     * 删除排班表
     */
    public int deleteXmWorkScheduleByScheduleId(String scheduleId);

    /**
     * 查询当日/次日排班
     */
    public List<XmWorkSchedule> selectTodayTomorrowSchedule();

    /**
     * 查询员工个人排班
     */
    public List<XmWorkSchedule> selectUserSchedule(String userId, Date startDate, Date endDate);

    /**
     * 确认排班
     */
    public int confirmSchedule(String scheduleId);
}