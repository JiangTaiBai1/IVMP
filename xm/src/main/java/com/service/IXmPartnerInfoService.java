package com.service;

import com.domain.*;
import com.domain.vo.*;

import java.util.Date;
import java.util.List;
import java.util.Map;

/**
 * 合作方信息Service接口
 */
public interface IXmPartnerInfoService
{
    public XmPartnerInfo selectXmPartnerInfoByPartnerId(String partnerId);

    public List<XmPartnerInfo> selectXmPartnerInfoList(XmPartnerInfo xmPartnerInfo);

    public int insertXmPartnerInfo(XmPartnerInfo xmPartnerInfo);

    public int updateXmPartnerInfo(XmPartnerInfo xmPartnerInfo);

    public int deleteXmPartnerInfoByPartnerIds(String[] partnerIds);

    public int deleteXmPartnerInfoByPartnerId(String partnerId);

    public int auditPartnerInfo(String partnerId, String auditStatus, String auditReason);
}