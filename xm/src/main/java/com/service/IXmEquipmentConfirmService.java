package com.service;

import com.domain.XmEquipmentConfirm;

import java.util.Date;
import java.util.List;

/**
 * 设备状态确认Service接口
 */
public interface IXmEquipmentConfirmService
{
    /**
     * 查询设备状态确认
     */
    public XmEquipmentConfirm selectXmEquipmentConfirmByConfirmId(String confirmId);

    /**
     * 查询设备状态确认列表
     */
    public List<XmEquipmentConfirm> selectXmEquipmentConfirmList(XmEquipmentConfirm xmEquipmentConfirm);

    /**
     * 新增设备状态确认
     */
    public int insertXmEquipmentConfirm(XmEquipmentConfirm xmEquipmentConfirm);

    /**
     * 修改设备状态确认
     */
    public int updateXmEquipmentConfirm(XmEquipmentConfirm xmEquipmentConfirm);

    /**
     * 批量删除设备状态确认
     */
    public int deleteXmEquipmentConfirmByConfirmIds(String[] confirmIds);

    /**
     * 删除设备状态确认
     */
    public int deleteXmEquipmentConfirmByConfirmId(String confirmId);

    /**
     * 根据日期查询设备状态确认
     */
    public List<XmEquipmentConfirm> selectByReportDate(Date reportDate);

    /**
     * 根据设备类型查询设备状态确认
     */
    public List<XmEquipmentConfirm> selectByEquipmentType(String equipmentType);

    /**
     * 确认设备状态
     */
    public int confirmEquipmentStatus(XmEquipmentConfirm xmEquipmentConfirm);

    /**
     * 批量确认设备状态
     */
    public int batchConfirmEquipmentStatus(List<XmEquipmentConfirm> equipmentConfirms);

    /**
     * 标记设备为维修中
     */
    public int markEquipmentAsMaintenance(String confirmId, String remark);

    /**
     * 标记设备为可用
     */
    public int markEquipmentAsAvailable(String confirmId);
}