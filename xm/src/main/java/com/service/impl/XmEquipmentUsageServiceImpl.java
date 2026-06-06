package com.service.impl;

import com.utils.IdUtils;
import com.utils.SecurityUtils;
import com.domain.XmEquipmentUsage;
import com.mapper.XmEquipmentUsageMapper;
import com.service.IXmEquipmentUsageService;
import com.utils.DateUtils;
import com.utils.StringUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Date;
import java.util.List;

/**
 * 设备使用统计Service业务层处理
 */
@Service
public class XmEquipmentUsageServiceImpl implements IXmEquipmentUsageService
{
    @Autowired
    private XmEquipmentUsageMapper xmEquipmentUsageMapper;

    @Override
    public XmEquipmentUsage selectXmEquipmentUsageByUsageId(String usageId)
    {
        return xmEquipmentUsageMapper.selectXmEquipmentUsageByUsageId(usageId);
    }

    @Override
    public List<XmEquipmentUsage> selectXmEquipmentUsageList(XmEquipmentUsage xmEquipmentUsage)
    {
        return xmEquipmentUsageMapper.selectXmEquipmentUsageList(xmEquipmentUsage);
    }

    @Override
    @Transactional
    public int insertXmEquipmentUsage(XmEquipmentUsage xmEquipmentUsage)
    {
        if (xmEquipmentUsage != null && StringUtils.isBlank(xmEquipmentUsage.getUsageId()))
        {
            xmEquipmentUsage.setUsageId(IdUtils.fastUUID());
        }
        return xmEquipmentUsageMapper.insertXmEquipmentUsage(xmEquipmentUsage);
    }

    @Override
    @Transactional
    public int updateXmEquipmentUsage(XmEquipmentUsage xmEquipmentUsage)
    {
        xmEquipmentUsage.setUpdateTime(DateUtils.getNowDate());
        return xmEquipmentUsageMapper.updateXmEquipmentUsage(xmEquipmentUsage);
    }

    @Override
    @Transactional
    public int deleteXmEquipmentUsageByUsageIds(String[] usageIds)
    {
        return xmEquipmentUsageMapper.deleteXmEquipmentUsageByUsageIds(usageIds);
    }

    @Override
    @Transactional
    public int deleteXmEquipmentUsageByUsageId(String usageId)
    {
        return xmEquipmentUsageMapper.deleteXmEquipmentUsageByUsageId(usageId);
    }

    @Override
    public List<XmEquipmentUsage> selectByReportDate(Date reportDate)
    {
        return xmEquipmentUsageMapper.selectByReportDate(reportDate);
    }

    @Override
    public List<XmEquipmentUsage> selectByEquipmentType(String equipmentType)
    {
        return xmEquipmentUsageMapper.selectByEquipmentType(equipmentType);
    }

    @Override
    public List<XmEquipmentUsage> selectByEquipmentId(String equipmentId)
    {
        return xmEquipmentUsageMapper.selectByEquipmentId(equipmentId);
    }

    @Override
    public List<XmEquipmentUsage> statisticsDailyEquipmentUsage(Date reportDate)
    {
        return xmEquipmentUsageMapper.selectByReportDate(reportDate);
    }

    @Override
    @Transactional
    public int batchStatisticsEquipmentUsage(List<XmEquipmentUsage> usages)
    {
        int count = 0;
        for (XmEquipmentUsage usage : usages) {
            int rows = insertXmEquipmentUsage(usage);
            if (rows > 0) {
                count++;
            }
        }
        return count;
    }

    @Override
    public Double calculateTotalUsageHours(String equipmentType, Date reportDate)
    {
        List<XmEquipmentUsage> usages = xmEquipmentUsageMapper.selectByReportDate(reportDate);
        if (usages == null || usages.isEmpty()) {
            return 0.0;
        }
        
        double totalHours = 0;
        for (XmEquipmentUsage usage : usages) {
            if (equipmentType.equals(usage.getEquipmentType())) {
                if (usage.getUsageHours() != null) {
                    totalHours += usage.getUsageHours();
                }
            }
        }
        
        return totalHours;
    }

    @Override
    public Integer calculateTotalUsageTimes(String equipmentType, Date reportDate)
    {
        List<XmEquipmentUsage> usages = xmEquipmentUsageMapper.selectByReportDate(reportDate);
        if (usages == null || usages.isEmpty()) {
            return 0;
        }
        
        int totalTimes = 0;
        for (XmEquipmentUsage usage : usages) {
            if (equipmentType.equals(usage.getEquipmentType())) {
                if (usage.getUsageTimes() != null) {
                    totalTimes += usage.getUsageTimes();
                }
            }
        }
        
        return totalTimes;
    }
}