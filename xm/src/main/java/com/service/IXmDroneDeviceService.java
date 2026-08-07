package com.service;

import com.domain.*;
import com.domain.vo.*;

import java.util.Date;
import java.util.List;
import java.util.Map;

/**
 * 无人机设备Service接口
 * 
 * @author HanderHuo
 * @date 2026-02-13
 */
public interface IXmDroneDeviceService 
{
    /**
     * 查询无人机设备
     * 
     * @param droneId 无人机设备主键
     * @return 无人机设备
     */
    public XmDroneDevice selectXmDroneDeviceByDroneId(String droneId);

    /**
     * 查询无人机设备列表
     * 
     * @param xmDroneDevice 无人机设备
     * @return 无人机设备集合
     */
    public List<XmDroneDevice> selectXmDroneDeviceList(XmDroneDevice xmDroneDevice);

    /**
     * 新增无人机设备
     * 
     * @param xmDroneDevice 无人机设备
     * @return 结果
     */
    public int insertXmDroneDevice(XmDroneDevice xmDroneDevice);

    /**
     * 修改无人机设备
     * 
     * @param xmDroneDevice 无人机设备
     * @return 结果
     */
    public int updateXmDroneDevice(XmDroneDevice xmDroneDevice);

    /**
     * 批量删除无人机设备
     * 
     * @param droneIds 需要删除的无人机设备主键集合
     * @return 结果
     */
    public int deleteXmDroneDeviceByDroneIds(String[] droneIds);

    /**
     * 删除无人机设备信息
     * 
     * @param droneId 无人机设备主键
     * @return 结果
     */
    public int deleteXmDroneDeviceByDroneId(String droneId);

    /**
     * 无人机出库
     * 
     * @param droneId 无人机设备主键
     * @return 结果
     */
    public int droneOut(String droneId);

    /**
     * 无人机入库
     * 
     * @param droneId 无人机设备主键
     * @return 结果
     */
    public int droneIn(String droneId);

    /**
     * 查询无人机库存状态
     * 
     * @return 无人机设备集合
     */
    public List<XmDroneDevice> selectDroneStockStatus();

    /**
     * 无人机机队统计（按 status 聚合）
     * 
     * @return {total, idle, working, maintenance, other, safeStock}
     */
    public java.util.Map<String, Object> getDroneStats();
}