package com.mapper;

import com.domain.XmEquipmentUsage;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.Date;
import java.util.List;

/**
 * 设备使用统计 Mapper
 */
@Mapper
public interface XmEquipmentUsageMapper
{
    /**
     * 新增设备使用统计
     */
    int insertXmEquipmentUsage(XmEquipmentUsage xmEquipmentUsage);

    /**
     * 查询设备使用统计列表
     */
    List<XmEquipmentUsage> selectXmEquipmentUsageList(XmEquipmentUsage xmEquipmentUsage);

    /**
     * 根据使用ID查询设备使用统计
     */
    XmEquipmentUsage selectXmEquipmentUsageByUsageId(String usageId);

    /**
     * 根据日期查询设备使用统计
     */
    List<XmEquipmentUsage> selectByReportDate(@Param("reportDate") Date reportDate);

    /**
     * 根据设备类型查询设备使用统计
     */
    List<XmEquipmentUsage> selectByEquipmentType(@Param("equipmentType") String equipmentType);

    /**
     * 根据设备ID查询设备使用统计
     */
    List<XmEquipmentUsage> selectByEquipmentId(@Param("equipmentId") String equipmentId);

    /**
     * 更新设备使用统计
     */
    int updateXmEquipmentUsage(XmEquipmentUsage xmEquipmentUsage);

    /**
     * 删除设备使用统计
     */
    int deleteXmEquipmentUsageByUsageId(String usageId);

    /**
     * 批量删除设备使用统计
     */
    int deleteXmEquipmentUsageByUsageIds(@Param("usageIds") String[] usageIds);
}