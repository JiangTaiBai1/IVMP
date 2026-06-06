package com.mapper;

import com.domain.XmPartnerSettlement;
import org.apache.ibatis.annotations.Mapper;

import java.util.List;

/**
 * 合作方对账结算Mapper接口
 */
@Mapper

public interface XmPartnerSettlementMapper
{
    public XmPartnerSettlement selectXmPartnerSettlementBySettlementId(String settlementId);

    public List<XmPartnerSettlement> selectXmPartnerSettlementList(XmPartnerSettlement xmPartnerSettlement);

    public XmPartnerSettlement selectXmPartnerSettlementByPartnerIdAndMonth(String partnerId, String settlementMonth);

    public int insertXmPartnerSettlement(XmPartnerSettlement xmPartnerSettlement);

    public int updateXmPartnerSettlement(XmPartnerSettlement xmPartnerSettlement);

    public int deleteXmPartnerSettlementBySettlementId(String settlementId);

    public int deleteXmPartnerSettlementBySettlementIds(String[] settlementIds);
}
