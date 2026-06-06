package com.service.impl;

import com.utils.IdUtils;
import com.utils.SecurityUtils;
import com.domain.XmTaskProgress;
import com.mapper.XmTaskProgressMapper;
import com.service.IXmTaskProgressService;
import com.utils.DateUtils;
import com.utils.StringUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Date;
import java.util.List;

/**
 * 任务进度上报Service业务层处理
 */
@Service
public class XmTaskProgressServiceImpl implements IXmTaskProgressService
{
    @Autowired
    private XmTaskProgressMapper xmTaskProgressMapper;

    @Override
    public XmTaskProgress selectXmTaskProgressByProgressId(String progressId)
    {
        return xmTaskProgressMapper.selectXmTaskProgressByProgressId(progressId);
    }

    @Override
    public List<XmTaskProgress> selectXmTaskProgressList(XmTaskProgress xmTaskProgress)
    {
        return xmTaskProgressMapper.selectXmTaskProgressList(xmTaskProgress);
    }

    @Override
    @Transactional
    public int insertXmTaskProgress(XmTaskProgress xmTaskProgress)
    {
        if (xmTaskProgress != null && StringUtils.isBlank(xmTaskProgress.getProgressId()))
        {
            xmTaskProgress.setProgressId(IdUtils.fastUUID());
        }
        xmTaskProgress.setReportTime(DateUtils.getNowDate());
        return xmTaskProgressMapper.insertXmTaskProgress(xmTaskProgress);
    }

    @Override
    @Transactional
    public int updateXmTaskProgress(XmTaskProgress xmTaskProgress)
    {
        xmTaskProgress.setUpdateTime(DateUtils.getNowDate());
        return xmTaskProgressMapper.updateXmTaskProgress(xmTaskProgress);
    }

    @Override
    @Transactional
    public int deleteXmTaskProgressByProgressIds(String[] progressIds)
    {
        return xmTaskProgressMapper.deleteXmTaskProgressByProgressIds(progressIds);
    }

    @Override
    @Transactional
    public int deleteXmTaskProgressByProgressId(String progressId)
    {
        return xmTaskProgressMapper.deleteXmTaskProgressByProgressId(progressId);
    }

    @Override
    public List<XmTaskProgress> selectByAllocationId(String allocationId)
    {
        return xmTaskProgressMapper.selectByAllocationId(allocationId);
    }

    @Override
    public List<XmTaskProgress> selectByUserIdAndTimeRange(String userId, Date startTime, Date endTime)
    {
        return xmTaskProgressMapper.selectByUserIdAndTimeRange(userId, startTime, endTime);
    }

    @Override
    public Double calculateTaskProgress(String allocationId)
    {
        List<XmTaskProgress> progressList = xmTaskProgressMapper.selectByAllocationId(allocationId);
        if (progressList == null || progressList.isEmpty()) {
            return 0.0;
        }
        
        // 计算总进度
        double totalProgress = 0;
        for (XmTaskProgress progress : progressList) {
            if (progress.getTotalProgress() != null) {
                totalProgress += progress.getTotalProgress();
            }
        }
        
        // 这里需要根据任务总量计算完成率，暂时返回总进度
        return totalProgress;
    }

    @Override
    public Double calculateAreaProgress(String workArea)
    {
        XmTaskProgress progress = new XmTaskProgress();
        progress.setWorkArea(workArea);
        List<XmTaskProgress> progressList = xmTaskProgressMapper.selectXmTaskProgressList(progress);
        
        if (progressList == null || progressList.isEmpty()) {
            return 0.0;
        }
        
        // 计算区域总进度
        double totalProgress = 0;
        for (XmTaskProgress p : progressList) {
            if (p.getTotalProgress() != null) {
                totalProgress += p.getTotalProgress();
            }
        }
        
        return totalProgress;
    }
}