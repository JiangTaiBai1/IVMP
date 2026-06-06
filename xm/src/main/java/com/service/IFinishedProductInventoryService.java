package com.service;

import com.domain.FinishedProductInventory;
import java.util.List;

/**
 * 成品库存服务接口
 */
public interface IFinishedProductInventoryService
{
    /**
     * 查询成品库存列表
     */
    List<FinishedProductInventory> selectFinishedProductInventoryList(FinishedProductInventory finishedProductInventory);

    /**
     * 新增成品库存
     */
    int insertFinishedProductInventory(FinishedProductInventory finishedProductInventory);

    /**
     * 批量新增成品库存
     */
    int batchInsertFinishedProductInventory(List<FinishedProductInventory> list);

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
    int deleteFinishedProductInventoryByIds(Long[] ids);

    /**
     * 根据任务ID查询成品库存
     */
    List<FinishedProductInventory> selectByTaskId(String taskId);

    /**
     * 根据批次号查询成品库存
     */
    List<FinishedProductInventory> selectByBatchNo(String batchNo);

    /**
     * 从分果结果创建成品库存
     */
    void createFromSortingResult(String taskId);
}