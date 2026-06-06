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
 * 水果库存Service业务层处理
 * 
 * @author HanderHuo
 * @date 2026-02-13
 */
@Service
public class XmFruitInventoryServiceImpl implements IXmFruitInventoryService 
{
    @Autowired
    private XmFruitInventoryMapper xmFruitInventoryMapper;

    /**
     * 查询水果库存
     * 
     * @param inventoryId 水果库存主键
     * @return 水果库存
     */
    @Override
    public XmFruitInventory selectXmFruitInventoryByInventoryId(String inventoryId)
    {
        return xmFruitInventoryMapper.selectXmFruitInventoryByInventoryId(inventoryId);
    }

    /**
     * 查询水果库存列表
     * 
     * @param xmFruitInventory 水果库存
     * @return 水果库存
     */
    @Override
    public List<XmFruitInventory> selectXmFruitInventoryList(XmFruitInventory xmFruitInventory)
    {
        return xmFruitInventoryMapper.selectXmFruitInventoryList(xmFruitInventory);
    }

    /**
     * 新增水果库存
     * 
     * @param xmFruitInventory 水果库存
     * @return 结果
     */
    @Override
    public int insertXmFruitInventory(XmFruitInventory xmFruitInventory)
    {
        return xmFruitInventoryMapper.insertXmFruitInventory(xmFruitInventory);
    }

    /**
     * 修改水果库存
     * 
     * @param xmFruitInventory 水果库存
     * @return 结果
     */
    @Override
    public int updateXmFruitInventory(XmFruitInventory xmFruitInventory)
    {
        xmFruitInventory.setUpdateTime(DateUtils.getNowDate());
        return xmFruitInventoryMapper.updateXmFruitInventory(xmFruitInventory);
    }

    /**
     * 批量删除水果库存
     * 
     * @param inventoryIds 需要删除的水果库存主键
     * @return 结果
     */
    @Override
    public int deleteXmFruitInventoryByInventoryIds(String[] inventoryIds)
    {
        return xmFruitInventoryMapper.deleteXmFruitInventoryByInventoryIds(inventoryIds);
    }

    /**
     * 删除水果库存信息
     * 
     * @param inventoryId 水果库存主键
     * @return 结果
     */
    @Override
    public int deleteXmFruitInventoryByInventoryId(String inventoryId)
    {
        return xmFruitInventoryMapper.deleteXmFruitInventoryByInventoryId(inventoryId);
    }
}
