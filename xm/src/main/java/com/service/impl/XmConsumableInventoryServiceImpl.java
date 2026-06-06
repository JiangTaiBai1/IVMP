package com.service.impl;

import java.util.Date;
import java.util.List;

import com.common.ServiceException;
import com.domain.XmBoxHandoverScan;
import com.domain.XmConsumableInventory;
import com.domain.XmPackingBox;
import com.mapper.XmBoxHandoverScanMapper;
import com.mapper.XmConsumableInventoryMapper;
import com.mapper.XmPackingBoxMapper;
import com.service.IXmBoxHandoverScanService;

import com.service.IXmConsumableInventoryService;
import com.utils.DateUtils;
import com.utils.IdUtils;
import com.utils.StringUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

/**
 * 耗材库存Service业务层处理
 * 
 * @author HanderHuo
 * @date 2026-02-13
 */
@Service
public class XmConsumableInventoryServiceImpl implements IXmConsumableInventoryService
{
    @Autowired
    private XmConsumableInventoryMapper xmConsumableInventoryMapper;

    /**
     * 查询耗材库存
     * 
     * @param inventoryId 耗材库存主键
     * @return 耗材库存
     */
    @Override
    public XmConsumableInventory selectXmConsumableInventoryByInventoryId(String inventoryId)
    {
        return xmConsumableInventoryMapper.selectXmConsumableInventoryByInventoryId(inventoryId);
    }

    /**
     * 查询耗材库存列表
     * 
     * @param xmConsumableInventory 耗材库存
     * @return 耗材库存
     */
    @Override
    public List<XmConsumableInventory> selectXmConsumableInventoryList(XmConsumableInventory xmConsumableInventory)
    {
        return xmConsumableInventoryMapper.selectXmConsumableInventoryList(xmConsumableInventory);
    }

    /**
     * 新增耗材库存
     * 
     * @param xmConsumableInventory 耗材库存
     * @return 结果
     */
    @Override
    public int insertXmConsumableInventory(XmConsumableInventory xmConsumableInventory)
    {
        return xmConsumableInventoryMapper.insertXmConsumableInventory(xmConsumableInventory);
    }

    /**
     * 修改耗材库存
     * 
     * @param xmConsumableInventory 耗材库存
     * @return 结果
     */
    @Override
    public int updateXmConsumableInventory(XmConsumableInventory xmConsumableInventory)
    {
        xmConsumableInventory.setUpdateTime(DateUtils.getNowDate());
        return xmConsumableInventoryMapper.updateXmConsumableInventory(xmConsumableInventory);
    }

    /**
     * 批量删除耗材库存
     * 
     * @param inventoryIds 需要删除的耗材库存主键
     * @return 结果
     */
    @Override
    public int deleteXmConsumableInventoryByInventoryIds(String[] inventoryIds)
    {
        return xmConsumableInventoryMapper.deleteXmConsumableInventoryByInventoryIds(inventoryIds);
    }

    /**
     * 删除耗材库存信息
     * 
     * @param inventoryId 耗材库存主键
     * @return 结果
     */
    @Override
    public int deleteXmConsumableInventoryByInventoryId(String inventoryId)
    {
        return xmConsumableInventoryMapper.deleteXmConsumableInventoryByInventoryId(inventoryId);
    }
}
