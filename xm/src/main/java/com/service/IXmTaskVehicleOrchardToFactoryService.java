package com.service;

import com.domain.*;
import com.domain.vo.*;

import java.util.Date;
import java.util.List;
import java.util.Map;
/**
 * 车辆运输（园→厂）Service接口
 * 
 * @author HanderHuo
 * @date 2026-02-13
 */
public interface IXmTaskVehicleOrchardToFactoryService 
{
    /**
     * 查询车辆运输（园→厂）
     * 
     * @param taskId 车辆运输（园→厂）主键
     * @return 车辆运输（园→厂）
     */
    public XmTaskVehicleOrchardToFactory selectXmTaskVehicleOrchardToFactoryByTaskId(String taskId);

    /**
     * 查询车辆运输（园→厂）列表
     * 
     * @param xmTaskVehicleOrchardToFactory 车辆运输（园→厂）
     * @return 车辆运输（园→厂）集合
     */
    public List<XmTaskVehicleOrchardToFactory> selectXmTaskVehicleOrchardToFactoryList(XmTaskVehicleOrchardToFactory xmTaskVehicleOrchardToFactory);

    /**
     * 新增车辆运输（园→厂）
     * 
     * @param xmTaskVehicleOrchardToFactory 车辆运输（园→厂）
     * @return 结果
     */
    public int insertXmTaskVehicleOrchardToFactory(XmTaskVehicleOrchardToFactory xmTaskVehicleOrchardToFactory);

    /**
     * 修改车辆运输（园→厂）
     * 
     * @param xmTaskVehicleOrchardToFactory 车辆运输（园→厂）
     * @return 结果
     */
    public int updateXmTaskVehicleOrchardToFactory(XmTaskVehicleOrchardToFactory xmTaskVehicleOrchardToFactory);

    /**
     * 批量删除车辆运输（园→厂）
     * 
     * @param taskIds 需要删除的车辆运输（园→厂）主键集合
     * @return 结果
     */
    public int deleteXmTaskVehicleOrchardToFactoryByTaskIds(String[] taskIds);

    /**
     * 删除车辆运输（园→厂）信息
     * 
     * @param taskId 车辆运输（园→厂）主键
     * @return 结果
     */
    public int deleteXmTaskVehicleOrchardToFactoryByTaskId(String taskId);
}
