package com.service.impl;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.Date;
import java.util.List;

import com.common.*;
import com.domain.*;
import com.domain.vo.*;
import com.mapper.*;
import com.service.*;

import org.springframework.transaction.annotation.Transactional;
import com.service.IXmConsumableUsageService;
import com.service.IXmSysUserService;
import com.utils.DateUtils;
import com.utils.*;
import com.utils.StringUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import com.utils.SecurityUtils;

/**
 * 系统操作日志Service业务层处理
 * 
 * @author HanderHuo
 * @date 2026-02-13
 */
@Service
public class XmSysOperationLogServiceImpl implements IXmSysOperationLogService 
{
    @Autowired
    private XmSysOperationLogMapper xmSysOperationLogMapper;

    /**
     * 查询系统操作日志
     * 
     * @param logId 系统操作日志主键
     * @return 系统操作日志
     */
    @Override
    public XmSysOperationLog selectXmSysOperationLogByLogId(String logId)
    {
        return xmSysOperationLogMapper.selectXmSysOperationLogByLogId(logId);
    }

    /**
     * 查询系统操作日志列表
     * 
     * @param xmSysOperationLog 系统操作日志
     * @return 系统操作日志
     */
    @Override
    public List<XmSysOperationLog> selectXmSysOperationLogList(XmSysOperationLog xmSysOperationLog)
    {
        return xmSysOperationLogMapper.selectXmSysOperationLogList(xmSysOperationLog);
    }

    /**
     * 新增系统操作日志
     * 
     * @param xmSysOperationLog 系统操作日志
     * @return 结果
     */
    @Override
    public int insertXmSysOperationLog(XmSysOperationLog xmSysOperationLog)
    {
        return xmSysOperationLogMapper.insertXmSysOperationLog(xmSysOperationLog);
    }

    /**
     * 修改系统操作日志
     * 
     * @param xmSysOperationLog 系统操作日志
     * @return 结果
     */
    @Override
    public int updateXmSysOperationLog(XmSysOperationLog xmSysOperationLog)
    {
        return xmSysOperationLogMapper.updateXmSysOperationLog(xmSysOperationLog);
    }

    /**
     * 批量删除系统操作日志
     * 
     * @param logIds 需要删除的系统操作日志主键
     * @return 结果
     */
    @Override
    public int deleteXmSysOperationLogByLogIds(String[] logIds)
    {
        return xmSysOperationLogMapper.deleteXmSysOperationLogByLogIds(logIds);
    }

    /**
     * 删除系统操作日志信息
     * 
     * @param logId 系统操作日志主键
     * @return 结果
     */
    @Override
    public int deleteXmSysOperationLogByLogId(String logId)
    {
        return xmSysOperationLogMapper.deleteXmSysOperationLogByLogId(logId);
    }
}
