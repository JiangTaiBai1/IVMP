package com.service;

import com.domain.XmDailyReport;
import java.util.Date;
import java.util.List;

/**
 * 日报上报Service接口
 */
public interface IXmDailyReportService {

    /**
     * 查询日报上报
     */
    public XmDailyReport selectXmDailyReportByReportId(String reportId);

    /**
     * 查询日报上报列表
     */
    public List<XmDailyReport> selectXmDailyReportList(XmDailyReport xmDailyReport);

    /**
     * 新增日报上报
     */
    public int insertXmDailyReport(XmDailyReport xmDailyReport);

    /**
     * 修改日报上报
     */
    public int updateXmDailyReport(XmDailyReport xmDailyReport);

    /**
     * 批量删除日报上报
     */
    public int deleteXmDailyReportByReportIds(String[] reportIds);

    /**
     * 删除日报上报
     */
    public int deleteXmDailyReportByReportId(String reportId);

    /**
     * 计算当日调用人数
     */
    public XmDailyReport calculateDailyResourceUsage(Date reportDate);

    /**
     * 生成日报复盘
     */
    public XmDailyReport generateDailyReview(String reporterId, String reporterName, Date reportDate);

    /**
     * 提交日报给厂长
     */
    public int submitReportToDirector(String reportId, String directorId, String directorName);

    /**
     * 确认设备状态
     */
    public int confirmEquipmentStatus(Date reportDate);

    /**
     * 汇总采摘数据
     */
    public String summaryHarvestData(Date reportDate);

    /**
     * 汇总异常情况
     */
    public String summaryExceptions(Date reportDate);

    /**
     * 生成明日计划
     */
    public String generateTomorrowPlan(Date reportDate);

    /**
     * 根据日期查询日报
     */
    public XmDailyReport selectByReportDate(Date reportDate);

    /**
     * 根据状态查询日报
     */
    public List<XmDailyReport> selectByReportStatus(String reportStatus);

    /**
     * 根据设备状态确认状态查询日报
     */
    public List<XmDailyReport> selectByEquipmentConfirmStatus(String equipmentConfirmStatus);
}