package com.mapper;

import java.util.Date;
import java.util.List;

import com.domain.XmPartnerTaskRelation;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;


/**
 * 合作方-任务分配关联Mapper接口
 */
@Mapper

public interface XmPartnerTaskRelationMapper
{
    public XmPartnerTaskRelation selectXmPartnerTaskRelationById(Long id);

    public List<XmPartnerTaskRelation> selectXmPartnerTaskRelationList(XmPartnerTaskRelation xmPartnerTaskRelation);

    /**
     * 汇总某合作方在时间范围内的任务金额（按 xm_task.update_time 过滤）。
     */
    public java.math.BigDecimal sumPartnerTaskAmountInRange(@Param("partnerId") String partnerId,
            @Param("startTime") Date startTime, @Param("endTime") Date endTime);

    public int insertXmPartnerTaskRelation(XmPartnerTaskRelation xmPartnerTaskRelation);

    public int updateXmPartnerTaskRelation(XmPartnerTaskRelation xmPartnerTaskRelation);

    public int deleteXmPartnerTaskRelationById(Long id);

    public int deleteXmPartnerTaskRelationByIds(Long[] ids);
}
