package com.service;

import com.domain.*;
import java.util.Date;
import java.util.List;
import java.util.Map;

/**
 * 耗材库存Service接口
 * 
 * @author HanderHuo
 * @date 2026-02-13
 */
public interface IXmConsumableInventoryService 
{
    /**
     * 查询耗材库存
     * 
     * @param inventoryId 耗材库存主键
     * @return 耗材库存
     */
    public XmConsumableInventory selectXmConsumableInventoryByInventoryId(String inventoryId);

    /**
     * 查询耗材库存列表
     * 
     * @param xmConsumableInventory 耗材库存
     * @return 耗材库存集合
     */
    public List<XmConsumableInventory> selectXmConsumableInventoryList(XmConsumableInventory xmConsumableInventory);

    /**
     * 新增耗材库存
     * 
     * @param xmConsumableInventory 耗材库存
     * @return 结果
     */
    public int insertXmConsumableInventory(XmConsumableInventory xmConsumableInventory);

    /**
     * 修改耗材库存
     * 
     * @param xmConsumableInventory 耗材库存
     * @return 结果
     */
    public int updateXmConsumableInventory(XmConsumableInventory xmConsumableInventory);

    /**
     * 批量删除耗材库存
     * 
     * @param inventoryIds 需要删除的耗材库存主键集合
     * @return 结果
     */
    public int deleteXmConsumableInventoryByInventoryIds(String[] inventoryIds);

    /**
     * 删除耗材库存信息
     * 
     * @param inventoryId 耗材库存主键
     * @return 结果
     */
    public int deleteXmConsumableInventoryByInventoryId(String inventoryId);
}
