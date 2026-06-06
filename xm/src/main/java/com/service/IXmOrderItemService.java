package com.service;

import com.domain.*;
import com.domain.vo.*;

import java.util.Date;
import java.util.List;
import java.util.Map;

/**
 * 订单明细Service接口
 * 
 * @author HanderHuo
 * @date 2026-02-13
 */
public interface IXmOrderItemService 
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
     * 批量删除订单明细
     * 
     * @param itemIds 需要删除的订单明细主键集合
     * @return 结果
     */
    public int deleteXmOrderItemByItemIds(Long[] itemIds);

    /**
     * 删除订单明细信息
     * 
     * @param itemId 订单明细主键
     * @return 结果
     */
    public int deleteXmOrderItemByItemId(Long itemId);
}
