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
 * 车辆运输（园→厂）Service业务层处理
 * 
 * @author HanderHuo
 * @date 2026-02-13
 */
@Service
public class XmTaskVehicleOrchardToFactoryServiceImpl implements IXmTaskVehicleOrchardToFactoryService 
{
    @Autowired
    private XmTaskVehicleOrchardToFactoryMapper xmTaskVehicleOrchardToFactoryMapper;

    /**
     * 查询车辆运输（园→厂）
     * 
     * @param taskId 车辆运输（园→厂）主键
     * @return 车辆运输（园→厂）
     */
    @Override
    public XmTaskVehicleOrchardToFactory selectXmTaskVehicleOrchardToFactoryByTaskId(String taskId)
    {
        return xmTaskVehicleOrchardToFactoryMapper.selectXmTaskVehicleOrchardToFactoryByTaskId(taskId);
    }

    /**
     * 查询车辆运输（园→厂）列表
     * 
     * @param xmTaskVehicleOrchardToFactory 车辆运输（园→厂）
     * @return 车辆运输（园→厂）
     */
    @Override
    public List<XmTaskVehicleOrchardToFactory> selectXmTaskVehicleOrchardToFactoryList(XmTaskVehicleOrchardToFactory xmTaskVehicleOrchardToFactory)
    {
        return xmTaskVehicleOrchardToFactoryMapper.selectXmTaskVehicleOrchardToFactoryList(xmTaskVehicleOrchardToFactory);
    }

    /**
     * 新增车辆运输（园→厂）
     * 
     * @param xmTaskVehicleOrchardToFactory 车辆运输（园→厂）
     * @return 结果
     */
    @Override
    public int insertXmTaskVehicleOrchardToFactory(XmTaskVehicleOrchardToFactory xmTaskVehicleOrchardToFactory)
    {
        return xmTaskVehicleOrchardToFactoryMapper.insertXmTaskVehicleOrchardToFactory(xmTaskVehicleOrchardToFactory);
    }

    /**
     * 修改车辆运输（园→厂）
     * 
     * @param xmTaskVehicleOrchardToFactory 车辆运输（园→厂）
     * @return 结果
     */
    @Override
    public int updateXmTaskVehicleOrchardToFactory(XmTaskVehicleOrchardToFactory xmTaskVehicleOrchardToFactory)
    {
        return xmTaskVehicleOrchardToFactoryMapper.updateXmTaskVehicleOrchardToFactory(xmTaskVehicleOrchardToFactory);
    }

    /**
     * 批量删除车辆运输（园→厂）
     * 
     * @param taskIds 需要删除的车辆运输（园→厂）主键
     * @return 结果
     */
    @Override
    public int deleteXmTaskVehicleOrchardToFactoryByTaskIds(String[] taskIds)
    {
        return xmTaskVehicleOrchardToFactoryMapper.deleteXmTaskVehicleOrchardToFactoryByTaskIds(taskIds);
    }

    /**
     * 删除车辆运输（园→厂）信息
     * 
     * @param taskId 车辆运输（园→厂）主键
     * @return 结果
     */
    @Override
    public int deleteXmTaskVehicleOrchardToFactoryByTaskId(String taskId)
    {
        return xmTaskVehicleOrchardToFactoryMapper.deleteXmTaskVehicleOrchardToFactoryByTaskId(taskId);
    }
}
