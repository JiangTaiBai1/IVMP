package com.mapper;

import java.util.List;
import com.domain.*;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

/**
 * 车辆运输（厂→厂）Mapper接口
 * 
 * @author HanderHuo
 * @date 2026-02-13
 */
@Mapper

public interface XmTaskVehicleFactoryToPlantMapper 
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
     * 删除车辆运输（厂→厂）
     * 
     * @param taskId 车辆运输（厂→厂）主键
     * @return 结果
     */
    public int deleteXmTaskVehicleFactoryToPlantByTaskId(String taskId);

    /**
     * 批量删除车辆运输（厂→厂）
     * 
     * @param taskIds 需要删除的数据主键集合
     * @return 结果
     */
    public int deleteXmTaskVehicleFactoryToPlantByTaskIds(String[] taskIds);
}
