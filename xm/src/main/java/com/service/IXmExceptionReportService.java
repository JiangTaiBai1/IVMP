package com.service;

import com.domain.XmExceptionReport;

import java.util.Date;
import java.util.List;

/**
 * 异常上报Service接口
 */
public interface IXmExceptionReportService
{
    /**
     * 查询异常上报
     */
    public XmExceptionReport selectXmExceptionReportByExceptionId(String exceptionId);

    /**
     * 查询异常上报列表
     */
    public List<XmExceptionReport> selectXmExceptionReportList(XmExceptionReport xmExceptionReport);

    /**
     * 新增异常上报
     */
    public int insertXmExceptionReport(XmExceptionReport xmExceptionReport);

    /**
     * 修改异常上报
     */
    public int updateXmExceptionReport(XmExceptionReport xmExceptionReport);

    /**
     * 批量删除异常上报
     */
    public int deleteXmExceptionReportByExceptionIds(String[] exceptionIds);

    /**
     * 删除异常上报
     */
    public int deleteXmExceptionReportByExceptionId(String exceptionId);

    /**
     * 根据任务分配ID查询异常
     */
    public List<XmExceptionReport> selectByAllocationId(String allocationId);

    /**
     * 根据员工ID和时间范围查询异常
     */
    public List<XmExceptionReport> selectByUserIdAndTimeRange(String userId, Date startTime, Date endTime);

    /**
     * 查询未处理的异常
     */
    public List<XmExceptionReport> selectUnHandledExceptions();

    /**
     * 处理异常
     */
    public int handleException(String exceptionId, String handlerId, String handlerName, String handleResult);

    /**
     * 忽略异常
     */
    public int ignoreException(String exceptionId, String handlerId, String handlerName);

    /**
     * 升级异常到上级（采摘工→采摘总负责人→厂长）
     * @param targetLevel 目标升级级别（1=总负责人, 2=厂长）
     */
    public int escalateToDirector(String exceptionId, String handlerId, String handlerName,
                                   String escalateReason, Integer targetLevel);

    /**
     * 处理并升级异常（总负责人处理后仍需厂长介入）
     */
    public int handleAndEscalateException(String exceptionId, String handlerId, String handlerName,
                                           String handleResult, String escalateReason);
}