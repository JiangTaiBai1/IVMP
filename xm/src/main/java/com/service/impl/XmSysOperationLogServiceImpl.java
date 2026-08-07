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
public class XmSysOperationLogServiceImpl implements IXmSysOperationLogService {
    @Autowired
    private XmSysOperationLogMapper xmSysOperationLogMapper;

    @Autowired
    private IXmSysUserService xmSysUserService;

    /**
     * 查询系统操作日志
     * 
     * @param logId 系统操作日志主键
     * @return 系统操作日志
     */
    @Override
    public XmSysOperationLog selectXmSysOperationLogByLogId(String logId) {
        return xmSysOperationLogMapper.selectXmSysOperationLogByLogId(logId);
    }

    /**
     * 查询系统操作日志列表
     * 
     * @param xmSysOperationLog 系统操作日志
     * @return 系统操作日志
     */
    @Override
    public List<XmSysOperationLog> selectXmSysOperationLogList(XmSysOperationLog xmSysOperationLog) {
        return xmSysOperationLogMapper.selectXmSysOperationLogList(xmSysOperationLog);
    }

    /**
     * 新增系统操作日志
     * 
     * @param xmSysOperationLog 系统操作日志
     * @return 结果
     */
    @Override
    public int insertXmSysOperationLog(XmSysOperationLog xmSysOperationLog) {
        // 解析 userId：前端可能传的是账号名（如 "admin"），需转换为真实的 user_id
        // 日志表的 user_id 有外键约束引用 xm_sys_user.user_id
        resolveUserId(xmSysOperationLog);
        return xmSysOperationLogMapper.insertXmSysOperationLog(xmSysOperationLog);
    }

    /**
     * 将日志中的 userId 从账号名解析为真实的 user_id
     * 若无法解析（如登录失败时用户不存在），则置为 null 以避免外键约束冲突
     */
    private void resolveUserId(XmSysOperationLog log) {
        String userId = log.getUserId();
        if (StringUtils.isEmpty(userId)) {
            return;
        }
        // 如果已经是 UUID 格式（36位或32位），直接使用
        if (userId.length() >= 32 && !userId.contains("@")) {
            return;
        }
        try {
            XmSysUser user = xmSysUserService.selectXmSysUserByAccount(userId);
            if (user != null && StringUtils.isNotEmpty(user.getUserId())) {
                log.setUserId(user.getUserId());
            } else {
                // 用户不存在（如登录失败时输入了不存在的账号），置为 null
                log.setUserId(null);
            }
        } catch (Exception e) {
            // 解析失败时置为 null，避免因外键约束导致插入失败
            log.setUserId(null);
        }
    }

    /**
     * 修改系统操作日志
     * 
     * @param xmSysOperationLog 系统操作日志
     * @return 结果
     */
    @Override
    public int updateXmSysOperationLog(XmSysOperationLog xmSysOperationLog) {
        return xmSysOperationLogMapper.updateXmSysOperationLog(xmSysOperationLog);
    }

    /**
     * 批量删除系统操作日志
     * 
     * @param logIds 需要删除的系统操作日志主键
     * @return 结果
     */
    @Override
    public int deleteXmSysOperationLogByLogIds(String[] logIds) {
        return xmSysOperationLogMapper.deleteXmSysOperationLogByLogIds(logIds);
    }

    /**
     * 删除系统操作日志信息
     * 
     * @param logId 系统操作日志主键
     * @return 结果
     */
    @Override
    public int deleteXmSysOperationLogByLogId(String logId) {
        return xmSysOperationLogMapper.deleteXmSysOperationLogByLogId(logId);
    }
}
