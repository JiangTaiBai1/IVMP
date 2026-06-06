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
 * 薪资配置-任务关联Service业务层处理
 * 
 * @author HanderHuo
 * @date 2026-02-13
 */
@Service
public class XmSalaryConfigTaskRelationServiceImpl implements IXmSalaryConfigTaskRelationService 
{
    @Autowired
    private XmSalaryConfigTaskRelationMapper xmSalaryConfigTaskRelationMapper;

    /**
     * 查询薪资配置-任务关联
     * 
     * @param id 薪资配置-任务关联主键
     * @return 薪资配置-任务关联
     */
    @Override
    public XmSalaryConfigTaskRelation selectXmSalaryConfigTaskRelationById(Long id)
    {
        return xmSalaryConfigTaskRelationMapper.selectXmSalaryConfigTaskRelationById(id);
    }

    /**
     * 查询薪资配置-任务关联列表
     * 
     * @param xmSalaryConfigTaskRelation 薪资配置-任务关联
     * @return 薪资配置-任务关联
     */
    @Override
    public List<XmSalaryConfigTaskRelation> selectXmSalaryConfigTaskRelationList(XmSalaryConfigTaskRelation xmSalaryConfigTaskRelation)
    {
        return xmSalaryConfigTaskRelationMapper.selectXmSalaryConfigTaskRelationList(xmSalaryConfigTaskRelation);
    }

    /**
     * 新增薪资配置-任务关联
     * 
     * @param xmSalaryConfigTaskRelation 薪资配置-任务关联
     * @return 结果
     */
    @Override
    public int insertXmSalaryConfigTaskRelation(XmSalaryConfigTaskRelation xmSalaryConfigTaskRelation)
    {
        xmSalaryConfigTaskRelation.setCreateTime(DateUtils.getNowDate());
        return xmSalaryConfigTaskRelationMapper.insertXmSalaryConfigTaskRelation(xmSalaryConfigTaskRelation);
    }

    /**
     * 修改薪资配置-任务关联
     * 
     * @param xmSalaryConfigTaskRelation 薪资配置-任务关联
     * @return 结果
     */
    @Override
    public int updateXmSalaryConfigTaskRelation(XmSalaryConfigTaskRelation xmSalaryConfigTaskRelation)
    {
        return xmSalaryConfigTaskRelationMapper.updateXmSalaryConfigTaskRelation(xmSalaryConfigTaskRelation);
    }

    /**
     * 批量删除薪资配置-任务关联
     * 
     * @param ids 需要删除的薪资配置-任务关联主键
     * @return 结果
     */
    @Override
    public int deleteXmSalaryConfigTaskRelationByIds(Long[] ids)
    {
        return xmSalaryConfigTaskRelationMapper.deleteXmSalaryConfigTaskRelationByIds(ids);
    }

    /**
     * 删除薪资配置-任务关联信息
     * 
     * @param id 薪资配置-任务关联主键
     * @return 结果
     */
    @Override
    public int deleteXmSalaryConfigTaskRelationById(Long id)
    {
        return xmSalaryConfigTaskRelationMapper.deleteXmSalaryConfigTaskRelationById(id);
    }
}
