package com.service.impl;

import com.utils.IdUtils;
import com.utils.SecurityUtils;
import com.domain.XmWorkSchedule;
import com.mapper.XmWorkScheduleMapper;
import com.service.IXmWorkScheduleService;
import com.utils.DateUtils;
import com.utils.StringUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Date;
import java.util.List;

/**
 * 排班表Service业务层处理
 */
@Service
public class XmWorkScheduleServiceImpl implements IXmWorkScheduleService
{
    @Autowired
    private XmWorkScheduleMapper xmWorkScheduleMapper;

    @Override
    public XmWorkSchedule selectXmWorkScheduleByScheduleId(String scheduleId)
    {
        return xmWorkScheduleMapper.selectXmWorkScheduleByScheduleId(scheduleId);
    }

    @Override
    public List<XmWorkSchedule> selectXmWorkScheduleList(XmWorkSchedule xmWorkSchedule)
    {
        return xmWorkScheduleMapper.selectXmWorkScheduleList(xmWorkSchedule);
    }

    @Override
    @Transactional
    public int insertXmWorkSchedule(XmWorkSchedule xmWorkSchedule)
    {
        if (xmWorkSchedule != null && StringUtils.isBlank(xmWorkSchedule.getScheduleId()))
        {
            xmWorkSchedule.setScheduleId(IdUtils.fastUUID());
        }
        xmWorkSchedule.setStatus("0"); // 待确认
        return xmWorkScheduleMapper.insertXmWorkSchedule(xmWorkSchedule);
    }

    @Override
    @Transactional
    public int updateXmWorkSchedule(XmWorkSchedule xmWorkSchedule)
    {
        xmWorkSchedule.setUpdateTime(DateUtils.getNowDate());
        return xmWorkScheduleMapper.updateXmWorkSchedule(xmWorkSchedule);
    }

    @Override
    @Transactional
    public int deleteXmWorkScheduleByScheduleIds(String[] scheduleIds)
    {
        return xmWorkScheduleMapper.deleteXmWorkScheduleByScheduleIds(scheduleIds);
    }

    @Override
    @Transactional
    public int deleteXmWorkScheduleByScheduleId(String scheduleId)
    {
        return xmWorkScheduleMapper.deleteXmWorkScheduleByScheduleId(scheduleId);
    }

    @Override
    public List<XmWorkSchedule> selectTodayTomorrowSchedule()
    {
        Date today = DateUtils.getToday();
        Date tomorrow = DateUtils.addDays(today, 1);
        return xmWorkScheduleMapper.selectScheduleByDateRange(today, tomorrow);
    }

    @Override
    public List<XmWorkSchedule> selectUserSchedule(String userId, Date startDate, Date endDate)
    {
        XmWorkSchedule schedule = new XmWorkSchedule();
        schedule.setUserId(userId);
        // 这里需要根据实际的查询条件设置
        return xmWorkScheduleMapper.selectXmWorkScheduleList(schedule);
    }

    @Override
    @Transactional
    public int confirmSchedule(String scheduleId)
    {
        XmWorkSchedule schedule = new XmWorkSchedule();
        schedule.setScheduleId(scheduleId);
        schedule.setStatus("1"); // 已确认
        schedule.setUpdateTime(DateUtils.getNowDate());
        return xmWorkScheduleMapper.updateXmWorkSchedule(schedule);
    }
}