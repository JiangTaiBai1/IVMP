package com.mapper;

import java.util.List;
import com.domain.XmConsumableUsage;
import org.apache.ibatis.annotations.Mapper;

/**
 * 耗材使用记录Mapper接口
 * 
 * @author HanderHuo
 * @date 2026-02-13
 */
@Mapper

public interface XmConsumableUsageMapper 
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
     * 删除耗材使用记录
     * 
     * @param usageId 耗材使用记录主键
     * @return 结果
     */
    public int deleteXmConsumableUsageByUsageId(String usageId);

    /**
     * 批量删除耗材使用记录
     * 
     * @param usageIds 需要删除的数据主键集合
     * @return 结果
     */
    public int deleteXmConsumableUsageByUsageIds(String[] usageIds);
}
