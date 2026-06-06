package com.mapper;

import com.domain.XmConsumableReplenish;
import org.apache.ibatis.annotations.Mapper;

import java.util.List;


/**
 * 耗材补货申请Mapper接口
 * 
 * @author HanderHuo
 * @date 2026-02-13
 */
@Mapper
public interface XmConsumableReplenishMapper 
{
    /**
     * 查询耗材补货申请
     * 
     * @param applyId 耗材补货申请主键
     * @return 耗材补货申请
     */
    public XmConsumableReplenish selectXmConsumableReplenishByApplyId(String applyId);

    /**
     * 查询耗材补货申请列表
     * 
     * @param xmConsumableReplenish 耗材补货申请
     * @return 耗材补货申请集合
     */
    public List<XmConsumableReplenish> selectXmConsumableReplenishList(XmConsumableReplenish xmConsumableReplenish);

    /**
     * 新增耗材补货申请
     * 
     * @param xmConsumableReplenish 耗材补货申请
     * @return 结果
     */
    public int insertXmConsumableReplenish(XmConsumableReplenish xmConsumableReplenish);

    /**
     * 修改耗材补货申请
     * 
     * @param xmConsumableReplenish 耗材补货申请
     * @return 结果
     */
    public int updateXmConsumableReplenish(XmConsumableReplenish xmConsumableReplenish);

    /**
     * 删除耗材补货申请
     * 
     * @param applyId 耗材补货申请主键
     * @return 结果
     */
    public int deleteXmConsumableReplenishByApplyId(String applyId);

    /**
     * 批量删除耗材补货申请
     * 
     * @param applyIds 需要删除的数据主键集合
     * @return 结果
     */
    public int deleteXmConsumableReplenishByApplyIds(String[] applyIds);
}
