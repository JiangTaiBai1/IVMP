package com.service;

import com.domain.XmEquipmentUsage;

import java.util.Date;
import java.util.List;

/**
 * 设备使用统计Service接口
 */
public interface IXmEquipmentUsageService
{
    /**
     * 查询设备使用统计
     */
    public XmEquipmentUsage selectXmEquipmentUsageByUsageId(String usageId);

    /**
     * 查询设备使用统计列表
     */
    public List<XmEquipmentUsage> selectXmEquipmentUsageList(XmEquipmentUsage xmEquipmentUsage);

    /**
     * 新增设备使用统计
     */
    public int insertXmEquipmentUsage(XmEquipmentUsage xmEquipmentUsage);

    /**
     * 修改设备使用统计
     */
    public int updateXmEquipmentUsage(XmEquipmentUsage xmEquipmentUsage);

    /**
     * 批量删除设备使用统计
     */
    public int deleteXmEquipmentUsageByUsageIds(String[] usageIds);

    /**
     * 删除设备使用统计
     */
    public int deleteXmEquipmentUsageByUsageId(String usageId);

    /**
     * 根据日期查询设备使用统计
     */
    public List<XmEquipmentUsage> selectByReportDate(Date reportDate);

    /**
     * 根据设备类型查询设备使用统计
     */
    public List<XmEquipmentUsage> selectByEquipmentType(String equipmentType);

    /**
     * 根据设备ID查询设备使用统计
     */
    public List<XmEquipmentUsage> selectByEquipmentId(String equipmentId);

    /**
     * 统计当日设备使用情况
     */
    public List<XmEquipmentUsage> statisticsDailyEquipmentUsage(Date reportDate);

    /**
     * 批量统计设备使用情况
     */
    public int batchStatisticsEquipmentUsage(List<XmEquipmentUsage> usages);

    /**
     * 计算设备总使用时长
     */
    public Double calculateTotalUsageHours(String equipmentType, Date reportDate);

    /**
     * 计算设备总使用次数
     */
    public Integer calculateTotalUsageTimes(String equipmentType, Date reportDate);
}