package com.service.impl;

import com.utils.IdUtils;
import com.utils.SecurityUtils;
import com.domain.XmFruitInventory;
import com.mapper.XmFruitInventoryMapper;
import com.service.IInventorySafetyService;
import com.utils.DateUtils;
import com.utils.StringUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/**
 * 库存安全指标服务实现
 */
@Service
public class InventorySafetyServiceImpl implements IInventorySafetyService
{
    @Autowired
    private XmFruitInventoryMapper xmFruitInventoryMapper;

    @Override
    public List<XmFruitInventory> selectInventorySafetyList(XmFruitInventory inventory)
    {
        return xmFruitInventoryMapper.selectXmFruitInventoryList(inventory);
    }

    @Override
    @Transactional
    public int updateInventorySafety(XmFruitInventory inventory)
    {
        inventory.setUpdateTime(DateUtils.getNowDate());
        inventory.setUpdateUserId(SecurityUtils.getUserId());
        return xmFruitInventoryMapper.updateXmFruitInventory(inventory);
    }

    @Override
    public List<XmFruitInventory> selectInventoryWarning()
    {
        // 查询所有库存
        List<XmFruitInventory> inventoryList = xmFruitInventoryMapper.selectXmFruitInventoryList(new XmFruitInventory());

        // 过滤出低于安全库存的记录
        for (int i = inventoryList.size() - 1; i >= 0; i--) {
            XmFruitInventory inventory = inventoryList.get(i);
            if (inventory.getFruitQuantity() >= inventory.getSafeStock()) {
                inventoryList.remove(i);
            }
        }

        return inventoryList;
    }
}
