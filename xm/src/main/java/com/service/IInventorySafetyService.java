package com.service;

import com.domain.XmFruitInventory;

import java.util.List;

/**
 * 库存安全指标服务接口
 */
public interface IInventorySafetyService
{
    /**
     * 查询库存安全指标列表
     */
    List<XmFruitInventory> selectInventorySafetyList(XmFruitInventory inventory);

    /**
     * 更新库存安全指标
     */
    int updateInventorySafety(XmFruitInventory inventory);

    /**
     * 查询库存预警
     */
    List<XmFruitInventory> selectInventoryWarning();
}