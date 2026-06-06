package com.service;

import com.domain.*;
import com.domain.vo.XmConsumableUsageReportResultVo;

import java.util.Date;
import java.util.List;
import java.util.Map;
/**
 * 耗材使用记录Service接口
 * 
 * @author HanderHuo
 * @date 2026-02-13
 */
public interface IXmConsumableUsageService 
{
    /**
     * 查询耗材使用记录
     * 
     * @param usageId 耗材使用记录主键
     * @return 耗材使用记录
     */
    public XmConsumableUsage selectXmConsumableUsageByUsageId(String usageId);

    /**
     * 查询耗材使用记录列表
     * 
     * @param xmConsumableUsage 耗材使用记录
     * @return 耗材使用记录集合
     */
    public List<XmConsumableUsage> selectXmConsumableUsageList(XmConsumableUsage xmConsumableUsage);

    /**
     * 新增耗材使用记录
     * 
     * @param xmConsumableUsage 耗材使用记录
     * @return 结果
     */
    public int insertXmConsumableUsage(XmConsumableUsage xmConsumableUsage);

    /**
     * 修改耗材使用记录
     * 
     * @param xmConsumableUsage 耗材使用记录
     * @return 结果
     */
    public int updateXmConsumableUsage(XmConsumableUsage xmConsumableUsage);

    /**
     * 批量删除耗材使用记录
     * 
     * @param usageIds 需要删除的耗材使用记录主键集合
     * @return 结果
     */
    public int deleteXmConsumableUsageByUsageIds(String[] usageIds);

    /**
     * 删除耗材使用记录信息
     * 
     * @param usageId 耗材使用记录主键
     * @return 结果
     */
    public int deleteXmConsumableUsageByUsageId(String usageId);

    /**
     * 耗材使用上报：按库存ID扣减库存，并写入使用记录。
     * 库存不足时会自动生成补货申请，并抛出 ServiceException。
     *
     * @param xmConsumableUsage 使用上报信息（需包含 inventoryId、taskId、consumableQuantity）
     * @return 扣减结果
     */
    public XmConsumableUsageReportResultVo reportUsageByInventoryId(XmConsumableUsage xmConsumableUsage);
}
