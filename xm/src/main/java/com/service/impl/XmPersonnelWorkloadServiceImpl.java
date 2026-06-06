package com.service.impl;

import com.utils.IdUtils;
import com.utils.SecurityUtils;
import com.domain.XmPersonnelWorkload;
import com.mapper.XmPersonnelWorkloadMapper;
import com.service.IXmPersonnelWorkloadService;
import com.utils.DateUtils;
import com.utils.StringUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Date;
import java.util.List;

/**
 * 人员工作量统计Service业务层处理
 */
@Service
public class XmPersonnelWorkloadServiceImpl implements IXmPersonnelWorkloadService
{
    @Autowired
    private XmPersonnelWorkloadMapper xmPersonnelWorkloadMapper;

    @Override
    public XmPersonnelWorkload selectXmPersonnelWorkloadByWorkloadId(String workloadId)
    {
        return xmPersonnelWorkloadMapper.selectXmPersonnelWorkloadByWorkloadId(workloadId);
    }

    @Override
    public List<XmPersonnelWorkload> selectXmPersonnelWorkloadList(XmPersonnelWorkload xmPersonnelWorkload)
    {
        return xmPersonnelWorkloadMapper.selectXmPersonnelWorkloadList(xmPersonnelWorkload);
    }

    @Override
    @Transactional
    public int insertXmPersonnelWorkload(XmPersonnelWorkload xmPersonnelWorkload)
    {
        if (xmPersonnelWorkload != null && StringUtils.isBlank(xmPersonnelWorkload.getWorkloadId()))
        {
            xmPersonnelWorkload.setWorkloadId(IdUtils.fastUUID());
        }
        return xmPersonnelWorkloadMapper.insertXmPersonnelWorkload(xmPersonnelWorkload);
    }

    @Override
    @Transactional
    public int updateXmPersonnelWorkload(XmPersonnelWorkload xmPersonnelWorkload)
    {
        xmPersonnelWorkload.setUpdateTime(DateUtils.getNowDate());
        return xmPersonnelWorkloadMapper.updateXmPersonnelWorkload(xmPersonnelWorkload);
    }

    @Override
    @Transactional
    public int deleteXmPersonnelWorkloadByWorkloadIds(String[] workloadIds)
    {
        return xmPersonnelWorkloadMapper.deleteXmPersonnelWorkloadByWorkloadIds(workloadIds);
    }

    @Override
    @Transactional
    public int deleteXmPersonnelWorkloadByWorkloadId(String workloadId)
    {
        return xmPersonnelWorkloadMapper.deleteXmPersonnelWorkloadByWorkloadId(workloadId);
    }

    @Override
    public List<XmPersonnelWorkload> selectByReportDate(Date reportDate)
    {
        return xmPersonnelWorkloadMapper.selectByReportDate(reportDate);
    }

    @Override
    public XmPersonnelWorkload selectByUserIdAndDate(String userId, Date reportDate)
    {
        return xmPersonnelWorkloadMapper.selectByUserIdAndDate(userId, reportDate);
    }

    @Override
    public List<XmPersonnelWorkload> selectByPosition(String position)
    {
        return xmPersonnelWorkloadMapper.selectByPosition(position);
    }

    @Override
    public List<XmPersonnelWorkload> statisticsDailyWorkload(Date reportDate)
    {
        return xmPersonnelWorkloadMapper.selectByReportDate(reportDate);
    }

    @Override
    @Transactional
    public int batchStatisticsWorkload(List<XmPersonnelWorkload> workloads)
    {
        int count = 0;
        for (XmPersonnelWorkload workload : workloads) {
            int rows = insertXmPersonnelWorkload(workload);
            if (rows > 0) {
                count++;
            }
        }
        return count;
    }

    @Override
    public Double calculateAverageWorkload(String position, Date reportDate)
    {
        List<XmPersonnelWorkload> workloads = xmPersonnelWorkloadMapper.selectByReportDate(reportDate);
        if (workloads == null || workloads.isEmpty()) {
            return 0.0;
        }
        
        double totalWorkload = 0;
        int count = 0;
        for (XmPersonnelWorkload workload : workloads) {
            if (position.equals(workload.getPosition())) {
                if (workload.getWorkload() != null) {
                    totalWorkload += workload.getWorkload();
                    count++;
                }
            }
        }
        
        return count > 0 ? totalWorkload / count : 0.0;
    }

    @Override
    public Double calculateTotalWorkload(String position, Date reportDate)
    {
        List<XmPersonnelWorkload> workloads = xmPersonnelWorkloadMapper.selectByReportDate(reportDate);
        if (workloads == null || workloads.isEmpty()) {
            return 0.0;
        }
        
        double totalWorkload = 0;
        for (XmPersonnelWorkload workload : workloads) {
            if (position.equals(workload.getPosition())) {
                if (workload.getWorkload() != null) {
                    totalWorkload += workload.getWorkload();
                }
            }
        }
        
        return totalWorkload;
    }
}