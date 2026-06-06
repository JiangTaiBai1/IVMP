package com.mapper;

import java.util.List;
import com.domain.*;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

/**
 * 任务规划Mapper接口
 * 
 * @author HanderHuo
 * @date 2026-02-13
 */
@Mapper

public interface XmTaskPlanMapper 
{
    /**
     * 查询任务规划
     * 
     * @param planId 任务规划主键
     * @return 任务规划
     */
    public XmTaskPlan selectXmTaskPlanByPlanId(String planId);

    /**
     * 查询任务规划列表
     * 
     * @param xmTaskPlan 任务规划
     * @return 任务规划集合
     */
    public List<XmTaskPlan> selectXmTaskPlanList(XmTaskPlan xmTaskPlan);

    /**
     * 新增任务规划
     * 
     * @param xmTaskPlan 任务规划
     * @return 结果
     */
    public int insertXmTaskPlan(XmTaskPlan xmTaskPlan);

    /**
     * 修改任务规划
     * 
     * @param xmTaskPlan 任务规划
     * @return 结果
     */
    public int updateXmTaskPlan(XmTaskPlan xmTaskPlan);

    /**
     * 删除任务规划
     * 
     * @param planId 任务规划主键
     * @return 结果
     */
    public int deleteXmTaskPlanByPlanId(String planId);

    /**
     * 批量删除任务规划
     * 
     * @param planIds 需要删除的数据主键集合
     * @return 结果
     */
    public int deleteXmTaskPlanByPlanIds(String[] planIds);
}
