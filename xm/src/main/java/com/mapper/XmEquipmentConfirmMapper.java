package com.mapper;

import com.domain.XmEquipmentConfirm;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.Date;
import java.util.List;

/**
 * 设备状态确认 Mapper
 */
@Mapper
public interface XmEquipmentConfirmMapper
{
    /**
     * 新增设备状态确认
     */
    int insertXmEquipmentConfirm(XmEquipmentConfirm xmEquipmentConfirm);

    /**
     * 查询设备状态确认列表
     */
    List<XmEquipmentConfirm> selectXmEquipmentConfirmList(XmEquipmentConfirm xmEquipmentConfirm);

    /**
     * 根据确认ID查询设备状态确认
     */
    XmEquipmentConfirm selectXmEquipmentConfirmByConfirmId(String confirmId);

    /**
     * 根据日期查询设备状态确认
     */
    List<XmEquipmentConfirm> selectByReportDate(@Param("reportDate") Date reportDate);

    /**
     * 根据设备类型查询设备状态确认
     */
    List<XmEquipmentConfirm> selectByEquipmentType(@Param("equipmentType") String equipmentType);

    /**
     * 更新设备状态确认
     */
    int updateXmEquipmentConfirm(XmEquipmentConfirm xmEquipmentConfirm);

    /**
     * 删除设备状态确认
     */
    int deleteXmEquipmentConfirmByConfirmId(String confirmId);

    /**
     * 批量删除设备状态确认
     */
    int deleteXmEquipmentConfirmByConfirmIds(@Param("confirmIds") String[] confirmIds);
}