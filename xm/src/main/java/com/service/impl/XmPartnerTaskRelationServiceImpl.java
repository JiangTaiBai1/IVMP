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
 * 合作方-任务分配关联Service业务层处理
 */
@Service
public class XmPartnerTaskRelationServiceImpl implements IXmPartnerTaskRelationService
{
    @Autowired
    private XmPartnerTaskRelationMapper xmPartnerTaskRelationMapper;

    @Override
    public XmPartnerTaskRelation selectXmPartnerTaskRelationById(Long id)
    {
        return xmPartnerTaskRelationMapper.selectXmPartnerTaskRelationById(id);
    }

    @Override
    public List<XmPartnerTaskRelation> selectXmPartnerTaskRelationList(XmPartnerTaskRelation xmPartnerTaskRelation)
    {
        return xmPartnerTaskRelationMapper.selectXmPartnerTaskRelationList(xmPartnerTaskRelation);
    }

    @Override
    public int insertXmPartnerTaskRelation(XmPartnerTaskRelation xmPartnerTaskRelation)
    {
        if (xmPartnerTaskRelation != null && xmPartnerTaskRelation.getAssignTime() == null)
        {
            xmPartnerTaskRelation.setAssignTime(new Date());
        }
        return xmPartnerTaskRelationMapper.insertXmPartnerTaskRelation(xmPartnerTaskRelation);
    }

    @Override
    public int updateXmPartnerTaskRelation(XmPartnerTaskRelation xmPartnerTaskRelation)
    {
        return xmPartnerTaskRelationMapper.updateXmPartnerTaskRelation(xmPartnerTaskRelation);
    }

    @Override
    public int deleteXmPartnerTaskRelationByIds(Long[] ids)
    {
        return xmPartnerTaskRelationMapper.deleteXmPartnerTaskRelationByIds(ids);
    }

    @Override
    public int deleteXmPartnerTaskRelationById(Long id)
    {
        return xmPartnerTaskRelationMapper.deleteXmPartnerTaskRelationById(id);
    }
    
    @Override
    public List<XmPartnerTaskRelation> selectByPartnerId(String partnerId) {
        XmPartnerTaskRelation query = new XmPartnerTaskRelation();
        query.setPartnerId(partnerId);
        return xmPartnerTaskRelationMapper.selectXmPartnerTaskRelationList(query);
    }
    
    @Override
    @Transactional
    public int receiveTask(Long id) {
        XmPartnerTaskRelation update = new XmPartnerTaskRelation();
        update.setId(id);
        update.setTaskStatus("1");
        update.setReceiveTime(new Date());
        update.setUpdateTime(new Date());
        return xmPartnerTaskRelationMapper.updateXmPartnerTaskRelation(update);
    }
    
    @Override
    @Transactional
    public int reportCapacity(Long id, BigDecimal largeWeight, BigDecimal mediumWeight, BigDecimal smallWeight) {
        XmPartnerTaskRelation update = new XmPartnerTaskRelation();
        update.setId(id);
        update.setCapacityLargeWeight(largeWeight);
        update.setCapacityMediumWeight(mediumWeight);
        update.setCapacitySmallWeight(smallWeight);
        update.setCapacityReportTime(new Date());
        update.setTaskStatus("2");
        update.setUpdateTime(new Date());
        return xmPartnerTaskRelationMapper.updateXmPartnerTaskRelation(update);
    }
    
    @Override
    @Transactional
    public int completeTask(Long id) {
        XmPartnerTaskRelation update = new XmPartnerTaskRelation();
        update.setId(id);
        update.setTaskStatus("3");
        update.setCompleteTime(new Date());
        update.setUpdateTime(new Date());
        return xmPartnerTaskRelationMapper.updateXmPartnerTaskRelation(update);
    }
    
    @Override
    @Transactional
    public int confirmReconciliation(Long id) {
        XmPartnerTaskRelation update = new XmPartnerTaskRelation();
        update.setId(id);
        update.setTaskStatus("4");
        update.setReconciliationStatus("1");
        update.setConfirmTime(new Date());
        update.setUpdateTime(new Date());
        return xmPartnerTaskRelationMapper.updateXmPartnerTaskRelation(update);
    }
    
    @Override
    @Transactional
    public int reportDispute(Long id, String disputeDescription) {
        XmPartnerTaskRelation update = new XmPartnerTaskRelation();
        update.setId(id);
        update.setReconciliationStatus("2");
        update.setDisputeDescription(disputeDescription);
        update.setUpdateTime(new Date());
        return xmPartnerTaskRelationMapper.updateXmPartnerTaskRelation(update);
    }
    
    @Override
    @Transactional
    public int handover(Long id) {
        XmPartnerTaskRelation update = new XmPartnerTaskRelation();
        update.setId(id);
        update.setHandoverStatus("1");
        update.setHandoverTime(new Date());
        update.setUpdateTime(new Date());
        return xmPartnerTaskRelationMapper.updateXmPartnerTaskRelation(update);
    }
}