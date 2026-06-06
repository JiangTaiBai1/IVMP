package com.service.impl;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.Date;
import java.util.List;

import com.common.*;
import com.domain.*;
import com.domain.vo.*;
import com.mapper.*;
import com.service.*;

import org.springframework.transaction.annotation.Transactional;
import com.service.IXmConsumableUsageService;
import com.service.IXmSysUserService;
import com.utils.DateUtils;
import com.utils.*;
import com.utils.StringUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import com.utils.SecurityUtils;


/**
 * 车辆运输（厂→厂）Service业务层处理
 * 
 * @author HanderHuo
 * @date 2026-02-13
 */
@Service
public class XmTaskVehicleFactoryToPlantServiceImpl implements IXmTaskVehicleFactoryToPlantService 
{
    @Autowired
    private XmTaskVehicleFactoryToPlantMapper xmTaskVehicleFactoryToPlantMapper;

    /**
     * 查询车辆运输（厂→厂）
     * 
     * @param taskId 车辆运输（厂→厂）主键
     * @return 车辆运输（厂→厂）
     */
    @Override
    public XmTaskVehicleFactoryToPlant selectXmTaskVehicleFactoryToPlantByTaskId(String taskId)
    {
        return xmTaskVehicleFactoryToPlantMapper.selectXmTaskVehicleFactoryToPlantByTaskId(taskId);
    }

    /**
     * 查询车辆运输（厂→厂）列表
     * 
     * @param xmTaskVehicleFactoryToPlant 车辆运输（厂→厂）
     * @return 车辆运输（厂→厂）
     */
    @Override
    public List<XmTaskVehicleFactoryToPlant> selectXmTaskVehicleFactoryToPlantList(XmTaskVehicleFactoryToPlant xmTaskVehicleFactoryToPlant)
    {
        return xmTaskVehicleFactoryToPlantMapper.selectXmTaskVehicleFactoryToPlantList(xmTaskVehicleFactoryToPlant);
    }

    /**
     * 新增车辆运输（厂→厂）
     * 
     * @param xmTaskVehicleFactoryToPlant 车辆运输（厂→厂）
     * @return 结果
     */
    @Override
    public int insertXmTaskVehicleFactoryToPlant(XmTaskVehicleFactoryToPlant xmTaskVehicleFactoryToPlant)
    {
        return xmTaskVehicleFactoryToPlantMapper.insertXmTaskVehicleFactoryToPlant(xmTaskVehicleFactoryToPlant);
    }

    /**
     * 修改车辆运输（厂→厂）
     * 
     * @param xmTaskVehicleFactoryToPlant 车辆运输（厂→厂）
     * @return 结果
     */
    @Override
    public int updateXmTaskVehicleFactoryToPlant(XmTaskVehicleFactoryToPlant xmTaskVehicleFactoryToPlant)
    {
        return xmTaskVehicleFactoryToPlantMapper.updateXmTaskVehicleFactoryToPlant(xmTaskVehicleFactoryToPlant);
    }

    /**
     * 批量删除车辆运输（厂→厂）
     * 
     * @param taskIds 需要删除的车辆运输（厂→厂）主键
     * @return 结果
     */
    @Override
    public int deleteXmTaskVehicleFactoryToPlantByTaskIds(String[] taskIds)
    {
        return xmTaskVehicleFactoryToPlantMapper.deleteXmTaskVehicleFactoryToPlantByTaskIds(taskIds);
    }

    /**
     * 删除车辆运输（厂→厂）信息
     * 
     * @param taskId 车辆运输（厂→厂）主键
     * @return 结果
     */
    @Override
    public int deleteXmTaskVehicleFactoryToPlantByTaskId(String taskId)
    {
        return xmTaskVehicleFactoryToPlantMapper.deleteXmTaskVehicleFactoryToPlantByTaskId(taskId);
    }
}
