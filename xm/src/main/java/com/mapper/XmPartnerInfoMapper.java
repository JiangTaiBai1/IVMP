package com.mapper;

import com.domain.XmPartnerInfo;
import org.apache.ibatis.annotations.Mapper;

import java.util.List;

/**
 * 合作方信息Mapper接口
 */
@Mapper

public interface XmPartnerInfoMapper
{
    public XmPartnerInfo selectXmPartnerInfoByPartnerId(String partnerId);

    public List<XmPartnerInfo> selectXmPartnerInfoList(XmPartnerInfo xmPartnerInfo);

    public int insertXmPartnerInfo(XmPartnerInfo xmPartnerInfo);

    public int updateXmPartnerInfo(XmPartnerInfo xmPartnerInfo);

    public int deleteXmPartnerInfoByPartnerId(String partnerId);

    public int deleteXmPartnerInfoByPartnerIds(String[] partnerIds);
}
