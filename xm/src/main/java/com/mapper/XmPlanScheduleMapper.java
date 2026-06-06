package com.mapper;

import java.util.List;
import com.domain.XmPlanSchedule;
import org.apache.ibatis.annotations.Mapper;

/**
 * 规划排班Mapper接口
 *
 * @author HanderHuo
 * @date 2026-05-29
 */
@Mapper
public interface XmPlanScheduleMapper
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
     * 删除规划排班
     *
     * @param scheduleId 规划排班主键
     * @return 结果
     */
    public int deleteXmPlanScheduleByScheduleId(String scheduleId);

    /**
     * 批量删除规划排班
     *
     * @param scheduleIds 需要删除的数据主键集合
     * @return 结果
     */
    public int deleteXmPlanScheduleByScheduleIds(String[] scheduleIds);
}
