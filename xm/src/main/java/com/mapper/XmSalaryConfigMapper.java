package com.mapper;

import java.util.List;

import com.domain.XmSalaryConfig;
import com.domain.vo.XmSalaryTaskBonusRuleVo;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;


/**
 * 薪资配置Mapper接口
 * 
 * @author HanderHuo
 * @date 2026-02-13
 */
@Mapper

public interface XmSalaryConfigMapper 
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
     * 删除薪资配置
     * 
     * @param configId 薪资配置主键
     * @return 结果
     */
    public int deleteXmSalaryConfigByConfigId(String configId);

    /**
     * 批量删除薪资配置
     * 
     * @param configIds 需要删除的数据主键集合
     * @return 结果
     */
    public int deleteXmSalaryConfigByConfigIds(String[] configIds);

    /**
     * 查询某岗位启用的基本工资配置（salary_calc_type=BASE）。
     */
    public XmSalaryConfig selectActiveBaseSalaryConfigByRoleId(@Param("roleId") String roleId);

    /**
     * 查询某岗位启用的“按任务数计提”奖金规则（salary_calc_type=TASK_COUNT），按 taskType 展开。
     */
    public List<XmSalaryTaskBonusRuleVo> selectActiveTaskCountBonusRulesByRoleId(@Param("roleId") String roleId);
}
