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
 * 任务主Service业务层处理
 * 
 * @author HanderHuo
 * @date 2026-02-13
 */
@Service
public class XmTaskServiceImpl implements IXmTaskService 
{
    @Autowired
    private XmTaskMapper xmTaskMapper;

    /**
     * 查询任务主
     * 
     * @param taskId 任务主主键
     * @return 任务主
     */
    @Override
    public XmTask selectXmTaskByTaskId(String taskId)
    {
        return xmTaskMapper.selectXmTaskByTaskId(taskId);
    }

    /**
     * 查询任务主列表
     * 
     * @param xmTask 任务主
     * @return 任务主
     */
    @Override
    public List<XmTask> selectXmTaskList(XmTask xmTask)
    {
        return xmTaskMapper.selectXmTaskList(xmTask);
    }

    /**
     * 新增任务主
     * 
     * @param xmTask 任务主
     * @return 结果
     */
    @Override
    public int insertXmTask(XmTask xmTask)
    {
        xmTask.setCreateTime(DateUtils.getNowDate());
        return xmTaskMapper.insertXmTask(xmTask);
    }

    /**
     * 修改任务主
     * 
     * @param xmTask 任务主
     * @return 结果
     */
    @Override
    public int updateXmTask(XmTask xmTask)
    {
        xmTask.setUpdateTime(DateUtils.getNowDate());
        return xmTaskMapper.updateXmTask(xmTask);
    }

    /**
     * 批量删除任务主
     * 
     * @param taskIds 需要删除的任务主主键
     * @return 结果
     */
    @Override
    public int deleteXmTaskByTaskIds(String[] taskIds)
    {
        return xmTaskMapper.deleteXmTaskByTaskIds(taskIds);
    }

    /**
     * 删除任务主信息
     * 
     * @param taskId 任务主主键
     * @return 结果
     */
    @Override
    public int deleteXmTaskByTaskId(String taskId)
    {
        return xmTaskMapper.deleteXmTaskByTaskId(taskId);
    }
}
