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
 * 薪资配置Service业务层处理
 * 
 * @author HanderHuo
 * @date 2026-02-13
 */
@Service
public class XmSalaryConfigServiceImpl implements IXmSalaryConfigService 
{
    @Autowired
    private XmSalaryConfigMapper xmSalaryConfigMapper;

    /**
     * 查询薪资配置
     * 
     * @param configId 薪资配置主键
     * @return 薪资配置
     */
    @Override
    public XmSalaryConfig selectXmSalaryConfigByConfigId(String configId)
    {
        return xmSalaryConfigMapper.selectXmSalaryConfigByConfigId(configId);
    }

    /**
     * 查询薪资配置列表
     * 
     * @param xmSalaryConfig 薪资配置
     * @return 薪资配置
     */
    @Override
    public List<XmSalaryConfig> selectXmSalaryConfigList(XmSalaryConfig xmSalaryConfig)
    {
        return xmSalaryConfigMapper.selectXmSalaryConfigList(xmSalaryConfig);
    }

    /**
     * 新增薪资配置
     * 
     * @param xmSalaryConfig 薪资配置
     * @return 结果
     */
    @Override
    public int insertXmSalaryConfig(XmSalaryConfig xmSalaryConfig)
    {
        xmSalaryConfig.setCreateTime(DateUtils.getNowDate());
        return xmSalaryConfigMapper.insertXmSalaryConfig(xmSalaryConfig);
    }

    /**
     * 修改薪资配置
     * 
     * @param xmSalaryConfig 薪资配置
     * @return 结果
     */
    @Override
    public int updateXmSalaryConfig(XmSalaryConfig xmSalaryConfig)
    {
        xmSalaryConfig.setUpdateTime(DateUtils.getNowDate());
        return xmSalaryConfigMapper.updateXmSalaryConfig(xmSalaryConfig);
    }

    /**
     * 批量删除薪资配置
     * 
     * @param configIds 需要删除的薪资配置主键
     * @return 结果
     */
    @Override
    public int deleteXmSalaryConfigByConfigIds(String[] configIds)
    {
        return xmSalaryConfigMapper.deleteXmSalaryConfigByConfigIds(configIds);
    }

    /**
     * 删除薪资配置信息
     * 
     * @param configId 薪资配置主键
     * @return 结果
     */
    @Override
    public int deleteXmSalaryConfigByConfigId(String configId)
    {
        return xmSalaryConfigMapper.deleteXmSalaryConfigByConfigId(configId);
    }
}
