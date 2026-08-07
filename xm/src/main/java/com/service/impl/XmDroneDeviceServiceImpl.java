package com.service.impl;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.Date;
import java.util.List;
import java.util.Map;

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
 * 无人机设备Service业务层处理
 * 
 * @author HanderHuo
 * @date 2026-02-13
 */
@Service
public class XmDroneDeviceServiceImpl implements IXmDroneDeviceService 
{
    @Autowired
    private XmDroneDeviceMapper xmDroneDeviceMapper;

    /**
     * 查询无人机设备
     * 
     * @param droneId 无人机设备主键
     * @return 无人机设备
     */
    @Override
    public XmDroneDevice selectXmDroneDeviceByDroneId(String droneId)
    {
        return xmDroneDeviceMapper.selectXmDroneDeviceByDroneId(droneId);
    }

    /**
     * 查询无人机设备列表
     * 
     * @param xmDroneDevice 无人机设备
     * @return 无人机设备
     */
    @Override
    public List<XmDroneDevice> selectXmDroneDeviceList(XmDroneDevice xmDroneDevice)
    {
        return xmDroneDeviceMapper.selectXmDroneDeviceList(xmDroneDevice);
    }

    /**
     * 新增无人机设备
     * 
     * @param xmDroneDevice 无人机设备
     * @return 结果
     */
    @Override
    public int insertXmDroneDevice(XmDroneDevice xmDroneDevice)
    {
        if (xmDroneDevice != null && StringUtils.isBlank(xmDroneDevice.getDroneId()))
        {
            xmDroneDevice.setDroneId(IdUtils.fastUUID());
        }
        return xmDroneDeviceMapper.insertXmDroneDevice(xmDroneDevice);
    }

    /**
     * 修改无人机设备
     * 
     * @param xmDroneDevice 无人机设备
     * @return 结果
     */
    @Override
    public int updateXmDroneDevice(XmDroneDevice xmDroneDevice)
    {
        xmDroneDevice.setUpdateTime(DateUtils.getNowDate());
        return xmDroneDeviceMapper.updateXmDroneDevice(xmDroneDevice);
    }

    /**
     * 批量删除无人机设备
     * 
     * @param droneIds 需要删除的无人机设备主键
     * @return 结果
     */
    @Override
    public int deleteXmDroneDeviceByDroneIds(String[] droneIds)
    {
        return xmDroneDeviceMapper.deleteXmDroneDeviceByDroneIds(droneIds);
    }

    /**
     * 删除无人机设备信息
     * 
     * @param droneId 无人机设备主键
     * @return 结果
     */
    @Override
    public int deleteXmDroneDeviceByDroneId(String droneId)
    {
        return xmDroneDeviceMapper.deleteXmDroneDeviceByDroneId(droneId);
    }

    /**
     * 无人机出库（状态从 idle → working）
     */
    @Override
    public int droneOut(String droneId)
    {
        XmDroneDevice droneDevice = xmDroneDeviceMapper.selectXmDroneDeviceByDroneId(droneId);
        if (droneDevice == null)
        {
            throw new RuntimeException("无人机设备不存在");
        }
        if (!"idle".equals(droneDevice.getStatus()))
        {
            throw new RuntimeException("无人机设备状态不是空闲，无法出库");
        }

        XmDroneDevice update = new XmDroneDevice();
        update.setDroneId(droneId);
        update.setStatus("working");
        update.setLastOutTime(new Date());
        update.setUpdateTime(DateUtils.getNowDate());
        return xmDroneDeviceMapper.updateXmDroneDevice(update);
    }

    /**
     * 无人机入库（状态 → idle）
     */
    @Override
    public int droneIn(String droneId)
    {
        XmDroneDevice droneDevice = xmDroneDeviceMapper.selectXmDroneDeviceByDroneId(droneId);
        if (droneDevice == null)
        {
            throw new RuntimeException("无人机设备不存在");
        }

        XmDroneDevice update = new XmDroneDevice();
        update.setDroneId(droneId);
        update.setStatus("idle");
        update.setLastInTime(new Date());
        update.setUpdateTime(DateUtils.getNowDate());
        return xmDroneDeviceMapper.updateXmDroneDevice(update);
    }

    /**
     * 查询无人机库存状态
     */
    @Override
    public List<XmDroneDevice> selectDroneStockStatus()
    {
        return xmDroneDeviceMapper.selectXmDroneDeviceList(new XmDroneDevice());
    }

    /**
     * 无人机机队统计：按 status 聚合计数
     */
    @Override
    public Map<String, Object> getDroneStats()
    {
        List<Map<String, Object>> rows = xmDroneDeviceMapper.selectDroneStats();
        Map<String, Object> stats = new java.util.HashMap<>();
        int total = 0;
        int idle = 0;
        int working = 0;
        int maintenance = 0;
        int other = 0;
        for (Map<String, Object> row : rows)
        {
            String status = (String) row.get("status");
            int count = ((Number) row.get("count")).intValue();
            total += count;
            if ("idle".equals(status))
            {
                idle = count;
            }
            else if ("working".equals(status))
            {
                working = count;
            }
            else if ("maintenance".equals(status))
            {
                maintenance = count;
            }
            else
            {
                other += count;
            }
        }
        int safeStock = 5; // 默认安全库存阈值，后续可从 xm_sys_config 读取
        stats.put("total", total);
        stats.put("idle", idle);
        stats.put("working", working);
        stats.put("maintenance", maintenance);
        stats.put("other", other);
        stats.put("safeStock", safeStock);
        stats.put("belowSafe", idle < safeStock);
        return stats;
    }
}