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
 * 损耗记录Service业务层处理
 * 
 * @author HanderHuo
 * @date 2026-02-13
 */
@Service
public class XmLossRecordServiceImpl implements IXmLossRecordService 
{
    @Autowired
    private XmLossRecordMapper xmLossRecordMapper;

    /**
     * 查询损耗记录
     * 
     * @param lossId 损耗记录主键
     * @return 损耗记录
     */
    @Override
    public XmLossRecord selectXmLossRecordByLossId(String lossId)
    {
        return xmLossRecordMapper.selectXmLossRecordByLossId(lossId);
    }

    /**
     * 查询损耗记录列表
     * 
     * @param xmLossRecord 损耗记录
     * @return 损耗记录
     */
    @Override
    public List<XmLossRecord> selectXmLossRecordList(XmLossRecord xmLossRecord)
    {
        return xmLossRecordMapper.selectXmLossRecordList(xmLossRecord);
    }

    /**
     * 新增损耗记录
     * 
     * @param xmLossRecord 损耗记录
     * @return 结果
     */
    @Override
    public int insertXmLossRecord(XmLossRecord xmLossRecord)
    {
        if (xmLossRecord != null && StringUtils.isBlank(xmLossRecord.getLossId()))
        {
            xmLossRecord.setLossId(IdUtils.fastUUID());
        }
        if (xmLossRecord.getRecordTime() == null)
        {
            xmLossRecord.setRecordTime(new Date());
        }
        // 新创建的损耗记录默认为待审核状态
        xmLossRecord.setAuditStatus("0");
        return xmLossRecordMapper.insertXmLossRecord(xmLossRecord);
    }

    /**
     * 修改损耗记录
     * 
     * @param xmLossRecord 损耗记录
     * @return 结果
     */
    @Override
    public int updateXmLossRecord(XmLossRecord xmLossRecord)
    {
        // 修改损耗记录时，重置为待审核状态
        xmLossRecord.setAuditStatus("0");
        xmLossRecord.setAuditUserId(null);
        xmLossRecord.setAuditUserName(null);
        xmLossRecord.setAuditTime(null);
        xmLossRecord.setAuditReason(null);
        return xmLossRecordMapper.updateXmLossRecord(xmLossRecord);
    }

    /**
     * 批量删除损耗记录
     * 
     * @param lossIds 需要删除的损耗记录主键
     * @return 结果
     */
    @Override
    public int deleteXmLossRecordByLossIds(String[] lossIds)
    {
        return xmLossRecordMapper.deleteXmLossRecordByLossIds(lossIds);
    }

    /**
     * 删除损耗记录信息
     * 
     * @param lossId 损耗记录主键
     * @return 结果
     */
    @Override
    public int deleteXmLossRecordByLossId(String lossId)
    {
        return xmLossRecordMapper.deleteXmLossRecordByLossId(lossId);
    }

    /**
     * 审核损耗记录
     */
    @Override
    public int auditLossRecord(String lossId, String auditStatus, String auditReason)
    {
        XmLossRecord lossRecord = new XmLossRecord();
        lossRecord.setLossId(lossId);
        lossRecord.setAuditStatus(auditStatus);
        lossRecord.setAuditUserId(SecurityUtils.getUserId());
        lossRecord.setAuditUserName(SecurityUtils.getUsername());
        lossRecord.setAuditTime(new Date());
        lossRecord.setAuditReason(auditReason);
        return xmLossRecordMapper.updateXmLossRecord(lossRecord);
    }
}