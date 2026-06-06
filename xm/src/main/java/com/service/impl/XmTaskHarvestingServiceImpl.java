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
 * 采摘任务Service业务层处理
 * 
 * @author HanderHuo
 * @date 2026-02-13
 */
@Service
public class XmTaskHarvestingServiceImpl implements IXmTaskHarvestingService 
{
    @Autowired
    private XmTaskHarvestingMapper xmTaskHarvestingMapper;

    /**
     * 查询采摘任务
     * 
     * @param taskId 采摘任务主键
     * @return 采摘任务
     */
    @Override
    public XmTaskHarvesting selectXmTaskHarvestingByTaskId(String taskId)
    {
        return xmTaskHarvestingMapper.selectXmTaskHarvestingByTaskId(taskId);
    }

    /**
     * 查询采摘任务列表
     * 
     * @param xmTaskHarvesting 采摘任务
     * @return 采摘任务
     */
    @Override
    public List<XmTaskHarvesting> selectXmTaskHarvestingList(XmTaskHarvesting xmTaskHarvesting)
    {
        return xmTaskHarvestingMapper.selectXmTaskHarvestingList(xmTaskHarvesting);
    }

    /**
     * 新增采摘任务
     * 
     * @param xmTaskHarvesting 采摘任务
     * @return 结果
     */
    @Override
    public int insertXmTaskHarvesting(XmTaskHarvesting xmTaskHarvesting)
    {
        return xmTaskHarvestingMapper.insertXmTaskHarvesting(xmTaskHarvesting);
    }

    /**
     * 修改采摘任务
     * 
     * @param xmTaskHarvesting 采摘任务
     * @return 结果
     */
    @Override
    public int updateXmTaskHarvesting(XmTaskHarvesting xmTaskHarvesting)
    {
        return xmTaskHarvestingMapper.updateXmTaskHarvesting(xmTaskHarvesting);
    }

    /**
     * 批量删除采摘任务
     * 
     * @param taskIds 需要删除的采摘任务主键
     * @return 结果
     */
    @Override
    public int deleteXmTaskHarvestingByTaskIds(String[] taskIds)
    {
        return xmTaskHarvestingMapper.deleteXmTaskHarvestingByTaskIds(taskIds);
    }

    /**
     * 删除采摘任务信息
     * 
     * @param taskId 采摘任务主键
     * @return 结果
     */
    @Override
    public int deleteXmTaskHarvestingByTaskId(String taskId)
    {
        return xmTaskHarvestingMapper.deleteXmTaskHarvestingByTaskId(taskId);
    }
}
