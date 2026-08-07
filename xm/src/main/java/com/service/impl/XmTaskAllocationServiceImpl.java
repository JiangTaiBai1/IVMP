package com.service.impl;

import com.utils.IdUtils;
import com.utils.SecurityUtils;
import com.domain.XmTaskAllocation;
import com.mapper.XmTaskAllocationMapper;
import com.service.IXmTaskAllocationService;
import com.utils.DateUtils;
import com.utils.StringUtils;
import com.common.ServiceException;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;

/**
 * 任务分配Service业务层处理
 */
@Service
public class XmTaskAllocationServiceImpl implements IXmTaskAllocationService
{
    @Autowired
    private XmTaskAllocationMapper xmTaskAllocationMapper;

    @Override
    public XmTaskAllocation selectXmTaskAllocationByAllocationId(String allocationId)
    {
        return xmTaskAllocationMapper.selectXmTaskAllocationByAllocationId(allocationId);
    }

    @Override
    public List<XmTaskAllocation> selectXmTaskAllocationList(XmTaskAllocation xmTaskAllocation)
    {
        return xmTaskAllocationMapper.selectXmTaskAllocationList(xmTaskAllocation);
    }

    @Override
    @Transactional
    public int insertXmTaskAllocation(XmTaskAllocation xmTaskAllocation)
    {
        if (xmTaskAllocation != null && StringUtils.isBlank(xmTaskAllocation.getAllocationId()))
        {
            xmTaskAllocation.setAllocationId(IdUtils.fastUUID());
        }
        xmTaskAllocation.setAllocationStatus("0"); // 待分配
        return xmTaskAllocationMapper.insertXmTaskAllocation(xmTaskAllocation);
    }

    @Override
    @Transactional
    public int updateXmTaskAllocation(XmTaskAllocation xmTaskAllocation)
    {
        xmTaskAllocation.setUpdateTime(DateUtils.getNowDate());
        return xmTaskAllocationMapper.updateXmTaskAllocation(xmTaskAllocation);
    }

    @Override
    @Transactional
    public int deleteXmTaskAllocationByAllocationIds(String[] allocationIds)
    {
        return xmTaskAllocationMapper.deleteXmTaskAllocationByAllocationIds(allocationIds);
    }

    @Override
    @Transactional
    public int deleteXmTaskAllocationByAllocationId(String allocationId)
    {
        return xmTaskAllocationMapper.deleteXmTaskAllocationByAllocationId(allocationId);
    }

    @Override
    public List<XmTaskAllocation> selectByPlanId(String planId)
    {
        return xmTaskAllocationMapper.selectByPlanId(planId);
    }

    @Override
    @Transactional
    public int allocateTask(XmTaskAllocation xmTaskAllocation)
    {
        // 守卫：只有待分配(0)才能分配
        if (xmTaskAllocation != null && xmTaskAllocation.getAllocationId() != null) {
            XmTaskAllocation existing = xmTaskAllocationMapper.selectXmTaskAllocationByAllocationId(xmTaskAllocation.getAllocationId());
            if (existing == null || !"0".equals(existing.getAllocationStatus())) {
                throw new ServiceException("只有待分配状态的任务才能分配");
            }
        }
        if (xmTaskAllocation != null && StringUtils.isBlank(xmTaskAllocation.getAllocationId()))
        {
            xmTaskAllocation.setAllocationId(IdUtils.fastUUID());
        }
        xmTaskAllocation.setAllocationStatus("1"); // 已分配
        xmTaskAllocation.setUpdateTime(DateUtils.getNowDate());
        return xmTaskAllocationMapper.updateXmTaskAllocation(xmTaskAllocation);
    }

    @Override
    @Transactional
    public int startTask(String allocationId)
    {
        // 守卫：只有已分配(1)才能开始
        XmTaskAllocation existing = xmTaskAllocationMapper.selectXmTaskAllocationByAllocationId(allocationId);
        if (existing == null || !"1".equals(existing.getAllocationStatus())) {
            throw new ServiceException("只有已分配状态的任务才能开始");
        }
        XmTaskAllocation allocation = new XmTaskAllocation();
        allocation.setAllocationId(allocationId);
        allocation.setAllocationStatus("2"); // 进行中
        allocation.setUpdateTime(DateUtils.getNowDate());
        return xmTaskAllocationMapper.updateXmTaskAllocation(allocation);
    }

    @Override
    @Transactional
    public int completeTask(String allocationId)
    {
        // 守卫：只有进行中(2)才能完成
        XmTaskAllocation existing = xmTaskAllocationMapper.selectXmTaskAllocationByAllocationId(allocationId);
        if (existing == null || !"2".equals(existing.getAllocationStatus())) {
            throw new ServiceException("只有进行中状态的任务才能完成");
        }
        XmTaskAllocation allocation = new XmTaskAllocation();
        allocation.setAllocationId(allocationId);
        allocation.setAllocationStatus("3"); // 已完成
        allocation.setUpdateTime(DateUtils.getNowDate());
        return xmTaskAllocationMapper.updateXmTaskAllocation(allocation);
    }

    /**
     * 按设备（无人机）分组查询任务进度（动态数据）
     */
    @Override
    public List<Map<String, Object>> selectProgressByDevice()
    {
        return xmTaskAllocationMapper.selectProgressByDevice();
    }

    /**
     * 实时进度动态数据聚合
     */
    @Override
    public List<Map<String, Object>> selectRealtimeProgressAggregation()
    {
        return xmTaskAllocationMapper.selectRealtimeProgressAggregation();
    }
}