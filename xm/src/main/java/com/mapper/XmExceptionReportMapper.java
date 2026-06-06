package com.mapper;

import com.domain.XmExceptionReport;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.Date;
import java.util.List;

/**
 * 异常上报 Mapper
 */
@Mapper
public interface XmExceptionReportMapper
{
    /**
     * 新增异常上报
     */
    int insertXmExceptionReport(XmExceptionReport xmExceptionReport);

    /**
     * 查询异常上报列表
     */
    List<XmExceptionReport> selectXmExceptionReportList(XmExceptionReport xmExceptionReport);

    /**
     * 根据异常ID查询异常上报
     */
    XmExceptionReport selectXmExceptionReportByExceptionId(String exceptionId);

    /**
     * 根据任务分配ID查询异常
     */
    List<XmExceptionReport> selectByAllocationId(@Param("allocationId") String allocationId);

    /**
     * 根据员工ID和时间范围查询异常
     */
    List<XmExceptionReport> selectByUserIdAndTimeRange(@Param("userId") String userId, @Param("startTime") Date startTime, @Param("endTime") Date endTime);

    /**
     * 查询未处理的异常
     */
    List<XmExceptionReport> selectUnHandledExceptions();

    /**
     * 更新异常上报
     */
    int updateXmExceptionReport(XmExceptionReport xmExceptionReport);

    /**
     * 删除异常上报
     */
    int deleteXmExceptionReportByExceptionId(String exceptionId);

    /**
     * 批量删除异常上报
     */
    int deleteXmExceptionReportByExceptionIds(@Param("exceptionIds") String[] exceptionIds);
}