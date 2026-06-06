package com.service;

import com.domain.*;
import com.domain.vo.*;

import java.util.Date;
import java.util.List;
import java.util.Map;

/**
 * 薪资配置Service接口
 * 
 * @author HanderHuo
 * @date 2026-02-13
 */
public interface IXmSalaryConfigService 
{
    /**
     * 查询薪资配置
     * 
     * @param configId 薪资配置主键
     * @return 薪资配置
     */
    public XmSalaryConfig selectXmSalaryConfigByConfigId(String configId);

    /**
     * 查询薪资配置列表
     * 
     * @param xmSalaryConfig 薪资配置
     * @return 薪资配置集合
     */
    public List<XmSalaryConfig> selectXmSalaryConfigList(XmSalaryConfig xmSalaryConfig);

    /**
     * 新增薪资配置
     * 
     * @param xmSalaryConfig 薪资配置
     * @return 结果
     */
    public int insertXmSalaryConfig(XmSalaryConfig xmSalaryConfig);

    /**
     * 修改薪资配置
     * 
     * @param xmSalaryConfig 薪资配置
     * @return 结果
     */
    public int updateXmSalaryConfig(XmSalaryConfig xmSalaryConfig);

    /**
     * 批量删除薪资配置
     * 
     * @param configIds 需要删除的薪资配置主键集合
     * @return 结果
     */
    public int deleteXmSalaryConfigByConfigIds(String[] configIds);

    /**
     * 删除薪资配置信息
     * 
     * @param configId 薪资配置主键
     * @return 结果
     */
    public int deleteXmSalaryConfigByConfigId(String configId);
}
