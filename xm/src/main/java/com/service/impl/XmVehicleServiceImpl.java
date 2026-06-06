package com.service.impl;

import java.util.List;
import com.domain.XmVehicle;
import com.mapper.XmVehicleMapper;
import com.service.IXmVehicleService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

/**
 * 车辆信息Service业务层处理
 *
 * @author HanderHuo
 * @date 2026-05-28
 */
@Service
public class XmVehicleServiceImpl implements IXmVehicleService
{
    @Autowired
    private XmVehicleMapper xmVehicleMapper;

    /**
     * 查询车辆信息
     *
     * @param vehicleId 车辆信息主键
     * @return 车辆信息
     */
    @Override
    public XmVehicle selectXmVehicleByVehicleId(String vehicleId)
    {
        return xmVehicleMapper.selectXmVehicleByVehicleId(vehicleId);
    }

    /**
     * 查询车辆信息列表
     *
     * @param xmVehicle 车辆信息
     * @return 车辆信息
     */
    @Override
    public List<XmVehicle> selectXmVehicleList(XmVehicle xmVehicle)
    {
        return xmVehicleMapper.selectXmVehicleList(xmVehicle);
    }

    /**
     * 新增车辆信息
     *
     * @param xmVehicle 车辆信息
     * @return 结果
     */
    @Override
    public int insertXmVehicle(XmVehicle xmVehicle)
    {
        return xmVehicleMapper.insertXmVehicle(xmVehicle);
    }

    /**
     * 修改车辆信息
     *
     * @param xmVehicle 车辆信息
     * @return 结果
     */
    @Override
    public int updateXmVehicle(XmVehicle xmVehicle)
    {
        return xmVehicleMapper.updateXmVehicle(xmVehicle);
    }

    /**
     * 批量删除车辆信息
     *
     * @param vehicleIds 需要删除的数据主键集合
     * @return 结果
     */
    @Override
    public int deleteXmVehicleByVehicleIds(String[] vehicleIds)
    {
        return xmVehicleMapper.deleteXmVehicleByVehicleIds(vehicleIds);
    }

    /**
     * 删除车辆信息信息
     *
     * @param vehicleId 车辆信息主键
     * @return 结果
     */
    @Override
    public int deleteXmVehicleByVehicleId(String vehicleId)
    {
        return xmVehicleMapper.deleteXmVehicleByVehicleId(vehicleId);
    }
}
