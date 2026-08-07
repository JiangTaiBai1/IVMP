package com.service.impl;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.Date;
import java.util.List;
import java.util.Map;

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
 * 员工-任务关联Service业务层处理
 * 
 * @author HanderHuo
 * @date 2026-02-13
 */
@Service
public class XmUserTaskRelationServiceImpl implements IXmUserTaskRelationService 
{
    @Autowired
    private XmUserTaskRelationMapper xmUserTaskRelationMapper;

    /**
     * 查询员工-任务关联
     * 
     * @param id 员工-任务关联主键
     * @return 员工-任务关联
     */
    @Override
    public XmUserTaskRelation selectXmUserTaskRelationById(Long id)
    {
        return xmUserTaskRelationMapper.selectXmUserTaskRelationById(id);
    }

    /**
     * 查询员工-任务关联列表
     * 
     * @param xmUserTaskRelation 员工-任务关联
     * @return 员工-任务关联
     */
    @Override
    public List<XmUserTaskRelation> selectXmUserTaskRelationList(XmUserTaskRelation xmUserTaskRelation)
    {
        return xmUserTaskRelationMapper.selectXmUserTaskRelationList(xmUserTaskRelation);
    }

    /**
     * 新增员工-任务关联
     * 
     * @param xmUserTaskRelation 员工-任务关联
     * @return 结果
     */
    @Override
    public int insertXmUserTaskRelation(XmUserTaskRelation xmUserTaskRelation)
    {
        xmUserTaskRelation.setCreateTime(DateUtils.getNowDate());
        return xmUserTaskRelationMapper.insertXmUserTaskRelation(xmUserTaskRelation);
    }

    /**
     * 修改员工-任务关联
     * 
     * @param xmUserTaskRelation 员工-任务关联
     * @return 结果
     */
    @Override
    public int updateXmUserTaskRelation(XmUserTaskRelation xmUserTaskRelation)
    {
        return xmUserTaskRelationMapper.updateXmUserTaskRelation(xmUserTaskRelation);
    }

    /**
     * 批量删除员工-任务关联
     * 
     * @param ids 需要删除的员工-任务关联主键
     * @return 结果
     */
    @Override
    public int deleteXmUserTaskRelationByIds(Long[] ids)
    {
        return xmUserTaskRelationMapper.deleteXmUserTaskRelationByIds(ids);
    }

    /**
     * 删除员工-任务关联信息
     * 
     * @param id 员工-任务关联主键
     * @return 结果
     */
    @Override
    public int deleteXmUserTaskRelationById(Long id)
    {
        return xmUserTaskRelationMapper.deleteXmUserTaskRelationById(id);
    }

    /**
     * 按人员分组查询任务进度（动态数据）
     */
    @Override
    public List<Map<String, Object>> selectProgressByPerson()
    {
        return xmUserTaskRelationMapper.selectProgressByPerson();
    }
}
