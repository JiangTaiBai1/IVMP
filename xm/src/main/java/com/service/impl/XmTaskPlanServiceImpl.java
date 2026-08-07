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
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import com.utils.IdUtils;


/**
 * 任务规划Service业务层处理
 * 
 * @author HanderHuo
 * @date 2026-02-13
 */
@Service
public class XmTaskPlanServiceImpl implements IXmTaskPlanService 
{
    private static final Logger log = LoggerFactory.getLogger(XmTaskPlanServiceImpl.class);

    @Autowired
    private XmTaskPlanMapper xmTaskPlanMapper;

    @Autowired
    private IPredictionService predictionService;

    /**
     * 查询任务规划
     * 
     * @param planId 任务规划主键
     * @return 任务规划
     */
    @Override
    public XmTaskPlan selectXmTaskPlanByPlanId(String planId)
    {
        return xmTaskPlanMapper.selectXmTaskPlanByPlanId(planId);
    }

    /**
     * 查询任务规划列表
     * 
     * @param xmTaskPlan 任务规划
     * @return 任务规划
     */
    @Override
    public List<XmTaskPlan> selectXmTaskPlanList(XmTaskPlan xmTaskPlan)
    {
        return xmTaskPlanMapper.selectXmTaskPlanList(xmTaskPlan);
    }

    /**
     * 新增任务规划（自动执行资源预测，填充 recommend* 字段）
     */
    @Override
    @Transactional
    public int insertXmTaskPlan(XmTaskPlan xmTaskPlan)
    {
        if (xmTaskPlan != null && StringUtils.isBlank(xmTaskPlan.getPlanId())) {
            xmTaskPlan.setPlanId(IdUtils.fastUUID());
        }
        int rows = xmTaskPlanMapper.insertXmTaskPlan(xmTaskPlan);

        // 自动执行资源预测，填充 recommendWorkers/Drones/Trucks/Boxes/Days 等字段
        if (rows > 0 && xmTaskPlan != null && xmTaskPlan.getEstimatedWeight() != null
                && xmTaskPlan.getEstimatedWeight().compareTo(BigDecimal.ZERO) > 0) {
            try {
                predictionService.predictAndUpdatePlan(xmTaskPlan.getPlanId());
            } catch (Exception e) {
                log.error("任务规划插入后自动预测失败 planId={}: {}", xmTaskPlan.getPlanId(), e.getMessage());
                // 不阻断主流程，预测失败时 recommend* 字段留空即可
            }
        }
        return rows;
    }

    /**
     * 修改任务规划（若修改了预估重量，自动重新执行资源预测）
     */
    @Override
    @Transactional
    public int updateXmTaskPlan(XmTaskPlan xmTaskPlan)
    {
        xmTaskPlan.setUpdateTime(DateUtils.getNowDate());
        int rows = xmTaskPlanMapper.updateXmTaskPlan(xmTaskPlan);

        // 若修改了预估重量，自动重算推荐值
        if (rows > 0 && xmTaskPlan != null && xmTaskPlan.getEstimatedWeight() != null
                && xmTaskPlan.getEstimatedWeight().compareTo(BigDecimal.ZERO) > 0) {
            try {
                predictionService.predictAndUpdatePlan(xmTaskPlan.getPlanId());
            } catch (Exception e) {
                log.error("任务规划更新后自动预测失败 planId={}: {}", xmTaskPlan.getPlanId(), e.getMessage());
            }
        }
        return rows;
    }

    /**
     * 批量删除任务规划
     * 
     * @param planIds 需要删除的任务规划主键
     * @return 结果
     */
    @Override
    @Transactional
    public int deleteXmTaskPlanByPlanIds(String[] planIds)
    {
        return xmTaskPlanMapper.deleteXmTaskPlanByPlanIds(planIds);
    }

    /**
     * 删除任务规划信息
     * 
     * @param planId 任务规划主键
     * @return 结果
     */
    @Override
    @Transactional
    public int deleteXmTaskPlanByPlanId(String planId)
    {
        return xmTaskPlanMapper.deleteXmTaskPlanByPlanId(planId);
    }

    /**
     * 生成时间线
     * 
     * @param planId 任务规划主键
     */
    @Override
    public void generateTimeline(String planId)
    {
        XmTaskPlan plan = xmTaskPlanMapper.selectXmTaskPlanByPlanId(planId);
        if (plan == null)
        {
            throw new ServiceException("任务规划不存在");
        }
    }

    /**
     * 任务拆解
     * 
     * @param planId 任务规划主键
     * @return 任务分配列表
     */
    @Override
    public List<XmTaskAllocation> decomposeTask(String planId)
    {
        XmTaskPlan plan = xmTaskPlanMapper.selectXmTaskPlanByPlanId(planId);
        if (plan == null)
        {
            throw new ServiceException("任务规划不存在");
        }
        return new ArrayList<>();
    }

    /**
     * 预估资源需求
     * 
     * @param plan 任务规划
     * @return 任务分配
     */
    @Override
    public XmTaskAllocation estimateResource需求(XmTaskPlan plan)
    {
        if (plan == null)
        {
            throw new ServiceException("任务规划不能为空");
        }
        XmTaskAllocation allocation = new XmTaskAllocation();
        return allocation;
    }

    /**
     * 分配资源
     * 
     * @param allocations 任务分配列表
     * @return 结果
     */
    @Override
    public int allocateResources(List<XmTaskAllocation> allocations)
    {
        if (allocations == null || allocations.isEmpty())
        {
            return 0;
        }
        return 0;
    }
}