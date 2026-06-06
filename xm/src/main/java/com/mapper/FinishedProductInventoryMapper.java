package com.mapper;

import com.domain.FinishedProductInventory;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;

/**
 * 成品库存 Mapper
 */
@Mapper
public interface FinishedProductInventoryMapper
{
    /**
     * 新增成品库存
     */
    int insertFinishedProductInventory(FinishedProductInventory finishedProductInventory);

    /**
     * 批量新增成品库存
     */
    int batchInsertFinishedProductInventory(@Param("list") List<FinishedProductInventory> list);

    /**
     * 查询成品库存列表
     */
    List<FinishedProductInventory> selectFinishedProductInventoryList(FinishedProductInventory finishedProductInventory);

    /**
     * 根据任务ID查询成品库存
     */
    List<FinishedProductInventory> selectByTaskId(@Param("taskId") String taskId);

    /**
     * 根据批次号查询成品库存
     */
    List<FinishedProductInventory> selectByBatchNo(@Param("batchNo") String batchNo);

    /**
     * 更新成品库存
     */
    int updateFinishedProductInventory(FinishedProductInventory finishedProductInventory);

    /**
     * 删除成品库存
     */
    int deleteFinishedProductInventoryById(Long id);

    /**
     * 批量删除成品库存
     */
    int deleteFinishedProductInventoryByIds(@Param("ids") Long[] ids);
}