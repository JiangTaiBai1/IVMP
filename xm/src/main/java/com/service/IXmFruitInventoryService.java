package com.service;

import com.domain.*;
import com.domain.vo.*;

import java.math.BigDecimal;
import java.util.Date;
import java.util.List;
import java.util.Map;
/**
 * 水果库存Service接口
 * 
 * @author HanderHuo
 * @date 2026-02-13
 */
public interface IXmFruitInventoryService 
{
    /**
     * 查询水果库存
     * 
     * @param inventoryId 水果库存主键
     * @return 水果库存
     */
    public XmFruitInventory selectXmFruitInventoryByInventoryId(String inventoryId);

    /**
     * 查询水果库存列表
     * 
     * @param xmFruitInventory 水果库存
     * @return 水果库存集合
     */
    public List<XmFruitInventory> selectXmFruitInventoryList(XmFruitInventory xmFruitInventory);

    /**
     * 新增水果库存
     * 
     * @param xmFruitInventory 水果库存
     * @return 结果
     */
    public int insertXmFruitInventory(XmFruitInventory xmFruitInventory);

    /**
     * 修改水果库存
     * 
     * @param xmFruitInventory 水果库存
     * @return 结果
     */
    public int updateXmFruitInventory(XmFruitInventory xmFruitInventory);

    /**
     * 批量删除水果库存
     * 
     * @param inventoryIds 需要删除的水果库存主键集合
     * @return 结果
     */
    public int deleteXmFruitInventoryByInventoryIds(String[] inventoryIds);

    /**
     * 删除水果库存信息
     * 
     * @param inventoryId 水果库存主键
     * @return 结果
     */
    public int deleteXmFruitInventoryByInventoryId(String inventoryId);

    /**
     * 按来源分果任务ID查询原材料库存
     */
    public List<XmFruitInventory> selectBySourceTaskId(String sourceTaskId);

    /**
     * 扣减原材料库存（分果完成后，原材料转移至成品库存）
     * 
     * @param sourceTaskId 来源分果任务ID
     * @param deductQuantity 扣减量
     * @return 影响行数
     */
    public int deductBySourceTaskId(String sourceTaskId, BigDecimal deductQuantity);

    /** 按水果类型查询原材料库存 */
    public List<XmFruitInventory> selectByFruitType(String fruitType);

    /** 按水果类型扣减原材料库存 */
    public int deductByFruitType(String fruitType, BigDecimal deductQuantity);
}
