package com.mapper;

import com.domain.XmFruitInventory;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.math.BigDecimal;
import java.util.Date;
import java.util.List;


/**
 * 水果库存Mapper接口
 * 
 * @author HanderHuo
 * @date 2026-02-13
 */
@Mapper

public interface XmFruitInventoryMapper 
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
     * 删除水果库存
     * 
     * @param inventoryId 水果库存主键
     * @return 结果
     */
    public int deleteXmFruitInventoryByInventoryId(String inventoryId);

    /**
     * 批量删除水果库存
     * 
     * @param inventoryIds 需要删除的数据主键集合
     * @return 结果
     */
    public int deleteXmFruitInventoryByInventoryIds(String[] inventoryIds);

    /**
     * 按来源分果任务ID查询原材料库存
     */
    public List<XmFruitInventory> selectBySourceTaskId(@Param("sourceTaskId") String sourceTaskId);

    /**
     * 按来源分果任务ID扣减库存
     */
    public int deductBySourceTaskId(@Param("sourceTaskId") String sourceTaskId,
                                     @Param("deductQuantity") java.math.BigDecimal deductQuantity,
                                     @Param("updateTime") Date updateTime);

    /** 按水果类型查询原材料库存 */
    public List<XmFruitInventory> selectByFruitType(@Param("fruitType") String fruitType);

    /** 按水果类型扣减原材料库存 */
    public int deductByFruitType(@Param("fruitType") String fruitType,
                                  @Param("deductQuantity") java.math.BigDecimal deductQuantity,
                                  @Param("updateTime") Date updateTime);
}
