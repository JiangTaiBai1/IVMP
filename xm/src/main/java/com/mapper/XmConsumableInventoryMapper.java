package com.mapper;

import java.util.List;

import com.domain.XmConsumableInventory;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;


/**
 * 耗材库存Mapper接口
 * 
 * @author HanderHuo
 * @date 2026-02-13
 */
@Mapper
public interface XmConsumableInventoryMapper 
{
    /**
     * 查询耗材库存
     * 
     * @param inventoryId 耗材库存主键
     * @return 耗材库存
     */
    public XmConsumableInventory selectXmConsumableInventoryByInventoryId(String inventoryId);

    /**
     * 查询耗材库存（行锁），用于事务内扣减避免并发问题
     * 
     * @param inventoryId 耗材库存主键
     * @return 耗材库存
     */
    public XmConsumableInventory selectXmConsumableInventoryByInventoryIdForUpdate(String inventoryId);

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
     * 删除耗材库存
     * 
     * @param inventoryId 耗材库存主键
     * @return 结果
     */
    public int deleteXmConsumableInventoryByInventoryId(String inventoryId);

    /**
     * 批量删除耗材库存
     * 
     * @param inventoryIds 需要删除的数据主键集合
     * @return 结果
     */
    public int deleteXmConsumableInventoryByInventoryIds(String[] inventoryIds);

    /**
     * 按库存ID扣减库存数量（原子更新，避免并发超扣）
     * 
     * @param inventoryId 库存ID
     * @param decreaseQuantity 扣减数量（必须大于0）
     * @param updateUserId 更新人ID
     * @param updateTime 更新时间
     * @return 影响行数（1=成功；0=库存不足或记录不存在）
     */
    public int decreaseConsumableQuantity(@Param("inventoryId") String inventoryId,
            @Param("decreaseQuantity") java.math.BigDecimal decreaseQuantity,
            @Param("updateUserId") String updateUserId,
            @Param("updateTime") java.util.Date updateTime);
}
