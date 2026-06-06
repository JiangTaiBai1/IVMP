package com.service;

import java.util.List;
import com.domain.XmPlanSchedule;

/**
 * 规划排班Service接口
 *
 * @author HanderHuo
 * @date 2026-05-29
 */
public interface IXmPlanScheduleService
{
    /**
     * 查询规划排班
     *
     * @param scheduleId 规划排班主键
     * @return 规划排班
     */
    public XmPlanSchedule selectXmPlanScheduleByScheduleId(String scheduleId);

    /**
     * 查询规划排班列表
     *
     * @param xmPlanSchedule 规划排班
     * @return 规划排班集合
     */
    public List<XmPlanSchedule> selectXmPlanScheduleList(XmPlanSchedule xmPlanSchedule);

    /**
     * 新增规划排班
     *
     * @param xmPlanSchedule 规划排班
     * @return 结果
     */
    public int insertXmPlanSchedule(XmPlanSchedule xmPlanSchedule);

    /**
     * 修改规划排班
     *
     * @param xmPlanSchedule 规划排班
     * @return 结果
     */
    public int updateXmPlanSchedule(XmPlanSchedule xmPlanSchedule);

    /**
     * 批量删除规划排班
     *
     * @param scheduleIds 需要删除的数据主键集合
     * @return 结果
     */
    public int deleteXmPlanScheduleByScheduleIds(String[] scheduleIds);

    /**
     * 删除规划排班
     *
     * @param scheduleId 规划排班主键
     * @return 结果
     */
    public int deleteXmPlanScheduleByScheduleId(String scheduleId);
}
