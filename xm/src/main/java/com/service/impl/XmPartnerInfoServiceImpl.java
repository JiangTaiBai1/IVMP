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
 * 合作方信息Service业务层处理
 */
@Service
public class XmPartnerInfoServiceImpl implements IXmPartnerInfoService
{
    @Autowired
    private XmPartnerInfoMapper xmPartnerInfoMapper;

    @Override
    public XmPartnerInfo selectXmPartnerInfoByPartnerId(String partnerId)
    {
        return xmPartnerInfoMapper.selectXmPartnerInfoByPartnerId(partnerId);
    }

    @Override
    public List<XmPartnerInfo> selectXmPartnerInfoList(XmPartnerInfo xmPartnerInfo)
    {
        return xmPartnerInfoMapper.selectXmPartnerInfoList(xmPartnerInfo);
    }

    @Override
    public int insertXmPartnerInfo(XmPartnerInfo xmPartnerInfo)
    {
        if (xmPartnerInfo != null && StringUtils.isBlank(xmPartnerInfo.getPartnerId()))
        {
            xmPartnerInfo.setPartnerId(IdUtils.fastUUID());
        }
        // 新创建的合作方信息默认为待审核状态
        xmPartnerInfo.setAuditStatus("0");
        return xmPartnerInfoMapper.insertXmPartnerInfo(xmPartnerInfo);
    }

    @Override
    public int updateXmPartnerInfo(XmPartnerInfo xmPartnerInfo)
    {
        // 修改合作方信息时，重置为待审核状态
        xmPartnerInfo.setAuditStatus("0");
        xmPartnerInfo.setAuditUserId(null);
        xmPartnerInfo.setAuditUserName(null);
        xmPartnerInfo.setAuditTime(null);
        xmPartnerInfo.setAuditReason(null);
        return xmPartnerInfoMapper.updateXmPartnerInfo(xmPartnerInfo);
    }

    @Override
    public int deleteXmPartnerInfoByPartnerIds(String[] partnerIds)
    {
        return xmPartnerInfoMapper.deleteXmPartnerInfoByPartnerIds(partnerIds);
    }

    @Override
    public int deleteXmPartnerInfoByPartnerId(String partnerId)
    {
        return xmPartnerInfoMapper.deleteXmPartnerInfoByPartnerId(partnerId);
    }

    /**
     * 审核合作方信息
     */
    @Override
    public int auditPartnerInfo(String partnerId, String auditStatus, String auditReason)
    {
        XmPartnerInfo partnerInfo = new XmPartnerInfo();
        partnerInfo.setPartnerId(partnerId);
        partnerInfo.setAuditStatus(auditStatus);
        partnerInfo.setAuditUserId(SecurityUtils.getUserId());
        partnerInfo.setAuditUserName(SecurityUtils.getUsername());
        partnerInfo.setAuditTime(new Date());
        partnerInfo.setAuditReason(auditReason);
        return xmPartnerInfoMapper.updateXmPartnerInfo(partnerInfo);
    }
}