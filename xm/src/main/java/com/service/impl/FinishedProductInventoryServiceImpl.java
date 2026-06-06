package com.service.impl;

import com.utils.StringUtils;
import com.domain.FinishedProductInventory;
import com.domain.XmFruitSortingResult;
import com.mapper.FinishedProductInventoryMapper;
import com.mapper.XmFruitSortingResultMapper;
import com.service.IFinishedProductInventoryService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

/**
 * 成品库存服务实现
 */
@Service
public class FinishedProductInventoryServiceImpl implements IFinishedProductInventoryService {

    @Autowired
    private FinishedProductInventoryMapper finishedProductInventoryMapper;

    @Autowired
    private XmFruitSortingResultMapper xmFruitSortingResultMapper;

    @Override
    public List<FinishedProductInventory> selectFinishedProductInventoryList(FinishedProductInventory finishedProductInventory) {
        return finishedProductInventoryMapper.selectFinishedProductInventoryList(finishedProductInventory);
    }

    @Override
    public int insertFinishedProductInventory(FinishedProductInventory finishedProductInventory) {
        if (StringUtils.isBlank(finishedProductInventory.getProductId())) {
            finishedProductInventory.setProductId(UUID.randomUUID().toString().replace("-", ""));
        }
        return finishedProductInventoryMapper.insertFinishedProductInventory(finishedProductInventory);
    }

    @Override
    public int batchInsertFinishedProductInventory(List<FinishedProductInventory> list) {
        for (FinishedProductInventory item : list) {
            if (StringUtils.isBlank(item.getProductId())) {
                item.setProductId(UUID.randomUUID().toString().replace("-", ""));
            }
        }
        return finishedProductInventoryMapper.batchInsertFinishedProductInventory(list);
    }

    @Override
    public int updateFinishedProductInventory(FinishedProductInventory finishedProductInventory) {
        return finishedProductInventoryMapper.updateFinishedProductInventory(finishedProductInventory);
    }

    @Override
    public int deleteFinishedProductInventoryById(Long id) {
        return finishedProductInventoryMapper.deleteFinishedProductInventoryById(id);
    }

    @Override
    public int deleteFinishedProductInventoryByIds(Long[] ids) {
        return finishedProductInventoryMapper.deleteFinishedProductInventoryByIds(ids);
    }

    @Override
    public List<FinishedProductInventory> selectByTaskId(String taskId) {
        return finishedProductInventoryMapper.selectByTaskId(taskId);
    }

    @Override
    public List<FinishedProductInventory> selectByBatchNo(String batchNo) {
        return finishedProductInventoryMapper.selectByBatchNo(batchNo);
    }

    @Override
    public void createFromSortingResult(String taskId) {
        // 查询分果结果
        List<XmFruitSortingResult> sortingResults = xmFruitSortingResultMapper.selectByTaskId(taskId);
        
        if (sortingResults == null || sortingResults.isEmpty()) {
            return;
        }

        List<FinishedProductInventory> inventoryList = new ArrayList<>();

        for (XmFruitSortingResult result : sortingResults) {
            FinishedProductInventory inventory = new FinishedProductInventory();
            inventory.setProductId(UUID.randomUUID().toString().replace("-", ""));
            inventory.setProductName(result.getFruitType() + " - " + result.getGrade());
            inventory.setFruitType(result.getFruitType());
            inventory.setGrade(result.getGrade());
            inventory.setQuantity(result.getWeight());
            inventory.setUnit("kg");
            inventory.setBatchNo(result.getBatchNo());
            inventory.setTaskId(taskId);
            
            inventoryList.add(inventory);
        }

        if (!inventoryList.isEmpty()) {
            batchInsertFinishedProductInventory(inventoryList);
        }
    }
}