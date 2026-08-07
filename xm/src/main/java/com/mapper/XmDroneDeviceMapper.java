package com.mapper;

import java.util.List;
import com.domain.XmDroneDevice;
import org.apache.ibatis.annotations.Mapper;

/**
 * 无人机设备Mapper接口
 * 
 * @author HanderHuo
 * @date 2026-02-13
 */
@Mapper

public interface XmDroneDeviceMapper 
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
     * 删除无人机设备
     * 
     * @param droneId 无人机设备主键
     * @return 结果
     */
    public int deleteXmDroneDeviceByDroneId(String droneId);

    /**
     * 批量删除无人机设备
     * 
     * @param droneIds 需要删除的数据主键集合
     * @return 结果
     */
    public int deleteXmDroneDeviceByDroneIds(String[] droneIds);

    /**
     * 无人机机队统计：按 status 分组计数
     * 
     * @return 每行 {status, count}
     */
    public java.util.List<java.util.Map<String, Object>> selectDroneStats();
}
