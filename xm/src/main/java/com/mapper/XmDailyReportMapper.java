package com.mapper;

import com.domain.XmDailyReport;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.Date;
import java.util.List;

/**
 * 日报上报 Mapper
 */
@Mapper
public interface XmDailyReportMapper
{
    /**
     * 新增日报上报
     */
    int insertXmDailyReport(XmDailyReport xmDailyReport);

    /**
     * 查询日报上报列表
     */
    List<XmDailyReport> selectXmDailyReportList(XmDailyReport xmDailyReport);

    /**
     * 根据日报ID查询日报上报
     */
    XmDailyReport selectXmDailyReportByReportId(String reportId);

    /**
     * 根据上报日期查询日报
     */
    XmDailyReport selectByReportDate(@Param("reportDate") Date reportDate);

    /**
     * 根据采摘总负责人ID和时间范围查询日报
     */
    List<XmDailyReport> selectByReporterIdAndTimeRange(@Param("reporterId") String reporterId, @Param("startTime") Date startTime, @Param("endTime") Date endTime);

    /**
     * 根据状态查询日报
     */
    List<XmDailyReport> selectByReportStatus(@Param("reportStatus") String reportStatus);

    /**
     * 根据设备状态确认状态查询日报
     */
    List<XmDailyReport> selectByEquipmentConfirmStatus(@Param("equipmentConfirmStatus") String equipmentConfirmStatus);

    /**
     * 更新日报上报
     */
    int updateXmDailyReport(XmDailyReport xmDailyReport);

    /**
     * 删除日报上报
     */
    int deleteXmDailyReportByReportId(String reportId);

    /**
     * 批量删除日报上报
     */
    int deleteXmDailyReportByReportIds(@Param("reportIds") String[] reportIds);
}