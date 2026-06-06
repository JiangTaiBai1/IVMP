package com.service.impl;

import java.util.List;
import com.domain.XmPlanSchedule;
import com.mapper.XmPlanScheduleMapper;
import com.service.IXmPlanScheduleService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

/**
 * 规划排班Service业务层处理
 *
 * @author HanderHuo
 * @date 2026-05-29
 */
@Service
public class XmPlanScheduleServiceImpl implements IXmPlanScheduleService
{
    @Autowired
    private XmPlanScheduleMapper xmPlanScheduleMapper;

    /**
     * 查询规划排班
     *
     * @param scheduleId 规划排班主键
     * @return 规划排班
     */
    @Override
    public XmPlanSchedule selectXmPlanScheduleByScheduleId(String scheduleId)
    {
        return xmPlanScheduleMapper.selectXmPlanScheduleByScheduleId(scheduleId);
    }

    /**
     * 查询规划排班列表
     *
     * @param xmPlanSchedule 规划排班
     * @return 规划排班
     */
    @Override
    public List<XmPlanSchedule> selectXmPlanScheduleList(XmPlanSchedule xmPlanSchedule)
    {
        return xmPlanScheduleMapper.selectXmPlanScheduleList(xmPlanSchedule);
    }

    /**
     * 新增规划排班
     *
     * @param xmPlanSchedule 规划排班
     * @return 结果
     */
    @Override
    public int insertXmPlanSchedule(XmPlanSchedule xmPlanSchedule)
    {
        return xmPlanScheduleMapper.insertXmPlanSchedule(xmPlanSchedule);
    }

    /**
     * 修改规划排班
     *
     * @param xmPlanSchedule 规划排班
     * @return 结果
     */
    @Override
    public int updateXmPlanSchedule(XmPlanSchedule xmPlanSchedule)
    {
        return xmPlanScheduleMapper.updateXmPlanSchedule(xmPlanSchedule);
    }

    /**
     * 批量删除规划排班
     *
     * @param scheduleIds 需要删除的数据主键集合
     * @return 结果
     */
    @Override
    public int deleteXmPlanScheduleByScheduleIds(String[] scheduleIds)
    {
        return xmPlanScheduleMapper.deleteXmPlanScheduleByScheduleIds(scheduleIds);
    }

    /**
     * 删除规划排班
     *
     * @param scheduleId 规划排班主键
     * @return 结果
     */
    @Override
    public int deleteXmPlanScheduleByScheduleId(String scheduleId)
    {
        return xmPlanScheduleMapper.deleteXmPlanScheduleByScheduleId(scheduleId);
    }
}
