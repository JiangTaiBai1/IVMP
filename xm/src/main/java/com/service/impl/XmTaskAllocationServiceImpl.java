package com.service.impl;

import com.utils.IdUtils;
import com.utils.SecurityUtils;
import com.domain.XmTaskAllocation;
import com.mapper.XmTaskAllocationMapper;
import com.service.IXmTaskAllocationService;
import com.utils.DateUtils;
import com.utils.StringUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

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
        XmTaskAllocation allocation = new XmTaskAllocation();
        allocation.setAllocationId(allocationId);
        allocation.setAllocationStatus("3"); // 已完成
        allocation.setUpdateTime(DateUtils.getNowDate());
        return xmTaskAllocationMapper.updateXmTaskAllocation(allocation);
    }
}