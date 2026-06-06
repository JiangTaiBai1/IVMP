package com.service;

import com.domain.*;
import com.domain.vo.*;

import java.math.BigDecimal;
import java.util.Date;
import java.util.List;
import java.util.Map;
/**
 * 合作方-任务分配关联Service接口
 */
public interface IXmPartnerTaskRelationService
{
    public XmPartnerTaskRelation selectXmPartnerTaskRelationById(Long id);

    public List<XmPartnerTaskRelation> selectXmPartnerTaskRelationList(XmPartnerTaskRelation xmPartnerTaskRelation);

    public int insertXmPartnerTaskRelation(XmPartnerTaskRelation xmPartnerTaskRelation);

    public int updateXmPartnerTaskRelation(XmPartnerTaskRelation xmPartnerTaskRelation);

    public int deleteXmPartnerTaskRelationByIds(Long[] ids);

    public int deleteXmPartnerTaskRelationById(Long id);
    
    List<XmPartnerTaskRelation> selectByPartnerId(String partnerId);
    
    int receiveTask(Long id);
    
    int reportCapacity(Long id, BigDecimal largeWeight, BigDecimal mediumWeight, BigDecimal smallWeight);
    
    int completeTask(Long id);
    
    int confirmReconciliation(Long id);
    
    int reportDispute(Long id, String disputeDescription);
    
    int handover(Long id);
}