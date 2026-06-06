package com.service;

import com.domain.*;
import com.domain.vo.*;

import java.util.Date;
import java.util.List;
import java.util.Map;
/**
 * 车辆运输（厂→厂）Service接口
 * 
 * @author HanderHuo
 * @date 2026-02-13
 */
public interface IXmTaskVehicleFactoryToPlantService 
{
    /**
     * 查询车辆运输（厂→厂）
     * 
     * @param taskId 车辆运输（厂→厂）主键
     * @return 车辆运输（厂→厂）
     */
    public XmTaskVehicleFactoryToPlant selectXmTaskVehicleFactoryToPlantByTaskId(String taskId);

    /**
     * 查询车辆运输（厂→厂）列表
     * 
     * @param xmTaskVehicleFactoryToPlant 车辆运输（厂→厂）
     * @return 车辆运输（厂→厂）集合
     */
    public List<XmTaskVehicleFactoryToPlant> selectXmTaskVehicleFactoryToPlantList(XmTaskVehicleFactoryToPlant xmTaskVehicleFactoryToPlant);

    /**
     * 新增车辆运输（厂→厂）
     * 
     * @param xmTaskVehicleFactoryToPlant 车辆运输（厂→厂）
     * @return 结果
     */
    public int insertXmTaskVehicleFactoryToPlant(XmTaskVehicleFactoryToPlant xmTaskVehicleFactoryToPlant);

    /**
     * 修改车辆运输（厂→厂）
     * 
     * @param xmTaskVehicleFactoryToPlant 车辆运输（厂→厂）
     * @return 结果
     */
    public int updateXmTaskVehicleFactoryToPlant(XmTaskVehicleFactoryToPlant xmTaskVehicleFactoryToPlant);

    /**
     * 批量删除车辆运输（厂→厂）
     * 
     * @param taskIds 需要删除的车辆运输（厂→厂）主键集合
     * @return 结果
     */
    public int deleteXmTaskVehicleFactoryToPlantByTaskIds(String[] taskIds);

    /**
     * 删除车辆运输（厂→厂）信息
     * 
     * @param taskId 车辆运输（厂→厂）主键
     * @return 结果
     */
    public int deleteXmTaskVehicleFactoryToPlantByTaskId(String taskId);
}
