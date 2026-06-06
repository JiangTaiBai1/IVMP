package com.mapper;

import java.util.List;
import com.domain.*;
import com.domain.vo.XmDailyReportVo;
import com.domain.vo.XmPlanScheduleDetailVo;
import com.domain.vo.XmTaskProgressRecordVo;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

/**
 * 采摘规划聚合查询 Mapper（多表联查）。
 */
@Mapper

public interface XmTaskPlanAggregationMapper
{
    /** 排班明细：xm_plan_schedule + xm_team + xm_land_plot + xm_team_member + xm_sys_user */
    public List<XmPlanScheduleDetailVo> selectScheduleDetailByPlanId(String planId);

    /** 进度记录：xm_task_progress_record + xm_task + xm_sys_user */
    public List<XmTaskProgressRecordVo> selectProgressRecordByPlanId(String planId);

    /** 日报：xm_daily_report + xm_team + xm_land_plot + xm_sys_user */
    public List<XmDailyReportVo> selectDailyReportsByPlanId(String planId);
}
