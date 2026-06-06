package com.mapper;

import com.domain.XmOrderItem;
import org.apache.ibatis.annotations.Mapper;

import java.util.List;

/**
 * 订单明细Mapper接口
 * 
 * @author HanderHuo
 * @date 2026-02-13
 */
@Mapper

public interface XmOrderItemMapper 
{
    /**
     * 查询订单明细
     * 
     * @param itemId 订单明细主键
     * @return 订单明细
     */
    public XmOrderItem selectXmOrderItemByItemId(Long itemId);

    /**
     * 查询订单明细列表
     * 
     * @param xmOrderItem 订单明细
     * @return 订单明细集合
     */
    public List<XmOrderItem> selectXmOrderItemList(XmOrderItem xmOrderItem);

    /**
     * 新增订单明细
     * 
     * @param xmOrderItem 订单明细
     * @return 结果
     */
    public int insertXmOrderItem(XmOrderItem xmOrderItem);

    /**
     * 修改订单明细
     * 
     * @param xmOrderItem 订单明细
     * @return 结果
     */
    public int updateXmOrderItem(XmOrderItem xmOrderItem);

    /**
     * 删除订单明细
     * 
     * @param itemId 订单明细主键
     * @return 结果
     */
    public int deleteXmOrderItemByItemId(Long itemId);

    /**
     * 批量删除订单明细
     * 
     * @param itemIds 需要删除的数据主键集合
     * @return 结果
     */
    public int deleteXmOrderItemByItemIds(Long[] itemIds);
}
