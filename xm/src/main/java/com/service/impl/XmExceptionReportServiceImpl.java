package com.service.impl;

import com.utils.IdUtils;
import com.utils.SecurityUtils;
import com.domain.XmExceptionReport;
import com.mapper.XmExceptionReportMapper;
import com.service.IXmExceptionReportService;
import com.utils.DateUtils;
import com.utils.StringUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Date;
import java.util.List;

/**
 * 异常上报Service业务层处理
 */
@Service
public class XmExceptionReportServiceImpl implements IXmExceptionReportService
{
    @Autowired
    private XmExceptionReportMapper xmExceptionReportMapper;

    @Override
    public XmExceptionReport selectXmExceptionReportByExceptionId(String exceptionId)
    {
        return xmExceptionReportMapper.selectXmExceptionReportByExceptionId(exceptionId);
    }

    @Override
    public List<XmExceptionReport> selectXmExceptionReportList(XmExceptionReport xmExceptionReport)
    {
        return xmExceptionReportMapper.selectXmExceptionReportList(xmExceptionReport);
    }

    @Override
    @Transactional
    public int insertXmExceptionReport(XmExceptionReport xmExceptionReport)
    {
        if (xmExceptionReport != null && StringUtils.isBlank(xmExceptionReport.getExceptionId()))
        {
            xmExceptionReport.setExceptionId(IdUtils.fastUUID());
        }
        xmExceptionReport.setReportTime(DateUtils.getNowDate());
        xmExceptionReport.setHandleStatus("0"); // 待处理
        return xmExceptionReportMapper.insertXmExceptionReport(xmExceptionReport);
    }

    @Override
    @Transactional
    public int updateXmExceptionReport(XmExceptionReport xmExceptionReport)
    {
        xmExceptionReport.setUpdateTime(DateUtils.getNowDate());
        return xmExceptionReportMapper.updateXmExceptionReport(xmExceptionReport);
    }

    @Override
    @Transactional
    public int deleteXmExceptionReportByExceptionIds(String[] exceptionIds)
    {
        return xmExceptionReportMapper.deleteXmExceptionReportByExceptionIds(exceptionIds);
    }

    @Override
    @Transactional
    public int deleteXmExceptionReportByExceptionId(String exceptionId)
    {
        return xmExceptionReportMapper.deleteXmExceptionReportByExceptionId(exceptionId);
    }

    @Override
    public List<XmExceptionReport> selectByAllocationId(String allocationId)
    {
        return xmExceptionReportMapper.selectByAllocationId(allocationId);
    }

    @Override
    public List<XmExceptionReport> selectByUserIdAndTimeRange(String userId, Date startTime, Date endTime)
    {
        return xmExceptionReportMapper.selectByUserIdAndTimeRange(userId, startTime, endTime);
    }

    @Override
    public List<XmExceptionReport> selectUnHandledExceptions()
    {
        return xmExceptionReportMapper.selectUnHandledExceptions();
    }

    @Override
    @Transactional
    public int handleException(String exceptionId, String handlerId, String handlerName, String handleResult)
    {
        XmExceptionReport exceptionReport = new XmExceptionReport();
        exceptionReport.setExceptionId(exceptionId);
        exceptionReport.setHandleStatus("2"); // 已处理
        exceptionReport.setHandlerId(handlerId);
        exceptionReport.setHandlerName(handlerName);
        exceptionReport.setHandleTime(DateUtils.getNowDate());
        exceptionReport.setHandleResult(handleResult);
        exceptionReport.setUpdateTime(DateUtils.getNowDate());
        // 清除升级标记（已处理则不再需要升级）
        exceptionReport.setEscalateLevel(0);
        return xmExceptionReportMapper.updateXmExceptionReport(exceptionReport);
    }

    /**
     * 升级异常到上级（如 采摘工→采摘总负责人→厂长）
     * @param exceptionId 异常ID
     * @param handlerId 当前处理人ID（如采摘总负责人）
     * @param handlerName 当前处理人名称
     * @param escalateReason 升级原因
     * @param targetLevel 目标升级级别（1=总负责人, 2=厂长）
     */
    @Override
    @Transactional
    public int escalateToDirector(String exceptionId, String handlerId, String handlerName,
                                   String escalateReason, Integer targetLevel)
    {
        XmExceptionReport exceptionReport = new XmExceptionReport();
        exceptionReport.setExceptionId(exceptionId);
        exceptionReport.setHandleStatus("1"); // 处理中（升级后等待上级处理）
        exceptionReport.setHandlerId(handlerId);
        exceptionReport.setHandlerName(handlerName);
        exceptionReport.setHandleTime(DateUtils.getNowDate());
        exceptionReport.setEscalateLevel(targetLevel != null ? targetLevel : 1);
        exceptionReport.setEscalateTime(DateUtils.getNowDate());
        exceptionReport.setEscalateReason(escalateReason);
        exceptionReport.setUpdateTime(DateUtils.getNowDate());
        return xmExceptionReportMapper.updateXmExceptionReport(exceptionReport);
    }

    /**
     * 处理并升级异常（处理+升级合二为一，用于总负责人处理后仍需厂长介入的场景）
     */
    @Override
    @Transactional
    public int handleAndEscalateException(String exceptionId, String handlerId, String handlerName,
                                           String handleResult, String escalateReason)
    {
        XmExceptionReport exceptionReport = new XmExceptionReport();
        exceptionReport.setExceptionId(exceptionId);
        exceptionReport.setHandleStatus("1"); // 升级中
        exceptionReport.setHandlerId(handlerId);
        exceptionReport.setHandlerName(handlerName);
        exceptionReport.setHandleTime(DateUtils.getNowDate());
        exceptionReport.setHandleResult(handleResult);
        exceptionReport.setEscalateLevel(2); // 升级到厂长
        exceptionReport.setEscalateTime(DateUtils.getNowDate());
        exceptionReport.setEscalateReason(escalateReason);
        exceptionReport.setUpdateTime(DateUtils.getNowDate());
        return xmExceptionReportMapper.updateXmExceptionReport(exceptionReport);
    }

    @Override
    @Transactional
    public int ignoreException(String exceptionId, String handlerId, String handlerName)
    {
        XmExceptionReport exceptionReport = new XmExceptionReport();
        exceptionReport.setExceptionId(exceptionId);
        exceptionReport.setHandleStatus("3"); // 已忽略
        exceptionReport.setHandlerId(handlerId);
        exceptionReport.setHandlerName(handlerName);
        exceptionReport.setHandleTime(DateUtils.getNowDate());
        exceptionReport.setUpdateTime(DateUtils.getNowDate());
        return xmExceptionReportMapper.updateXmExceptionReport(exceptionReport);
    }
}