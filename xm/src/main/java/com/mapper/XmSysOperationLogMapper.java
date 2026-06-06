package com.mapper;

import java.util.List;
import com.domain.*;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

/**
 * 系统操作日志Mapper接口
 * 
 * @author HanderHuo
 * @date 2026-02-13
 */
@Mapper

public interface XmSysOperationLogMapper 
{
    /**
     * 查询系统操作日志
     * 
     * @param logId 系统操作日志主键
     * @return 系统操作日志
     */
    public XmSysOperationLog selectXmSysOperationLogByLogId(String logId);

    /**
     * 查询系统操作日志列表
     * 
     * @param xmSysOperationLog 系统操作日志
     * @return 系统操作日志集合
     */
    public List<XmSysOperationLog> selectXmSysOperationLogList(XmSysOperationLog xmSysOperationLog);

    /**
     * 新增系统操作日志
     * 
     * @param xmSysOperationLog 系统操作日志
     * @return 结果
     */
    public int insertXmSysOperationLog(XmSysOperationLog xmSysOperationLog);

    /**
     * 修改系统操作日志
     * 
     * @param xmSysOperationLog 系统操作日志
     * @return 结果
     */
    public int updateXmSysOperationLog(XmSysOperationLog xmSysOperationLog);

    /**
     * 删除系统操作日志
     * 
     * @param logId 系统操作日志主键
     * @return 结果
     */
    public int deleteXmSysOperationLogByLogId(String logId);

    /**
     * 批量删除系统操作日志
     * 
     * @param logIds 需要删除的数据主键集合
     * @return 结果
     */
    public int deleteXmSysOperationLogByLogIds(String[] logIds);
}
