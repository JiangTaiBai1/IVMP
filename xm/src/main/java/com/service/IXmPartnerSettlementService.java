package com.service;

import com.domain.*;
import com.domain.vo.*;

import java.util.Date;
import java.util.List;
import java.util.Map;
/**
 * 合作方对账结算Service接口
 */
public interface IXmPartnerSettlementService
{
    public XmPartnerSettlement selectXmPartnerSettlementBySettlementId(String settlementId);

    public List<XmPartnerSettlement> selectXmPartnerSettlementList(XmPartnerSettlement xmPartnerSettlement);

    public int insertXmPartnerSettlement(XmPartnerSettlement xmPartnerSettlement);

    public int updateXmPartnerSettlement(XmPartnerSettlement xmPartnerSettlement);

    public int deleteXmPartnerSettlementBySettlementIds(String[] settlementIds);

    public int deleteXmPartnerSettlementBySettlementId(String settlementId);

    /**
     * 生成某合作方某月结算账单（从合作方-任务分配表汇总金额）。
     */
    public int generateMonthlySettlement(String partnerId, String settlementMonth, boolean overwrite, String operatorXmUserId);

    /**
     * 在线确认（核对通过）。
     */
    public int confirm(String settlementId, String operatorXmUserId);

    /**
     * 付款确认。
     */
    public int pay(String settlementId, String operatorXmUserId);

    /**
     * 开票登记。
     */
    public int invoice(String settlementId, String invoiceNo, String operatorXmUserId);
}
