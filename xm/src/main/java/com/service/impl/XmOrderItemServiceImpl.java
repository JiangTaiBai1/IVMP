package com.service.impl;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.Date;
import java.util.List;

import com.common.*;
import com.domain.*;
import com.domain.vo.*;
import com.mapper.*;
import com.service.*;

import org.springframework.transaction.annotation.Transactional;
import com.service.IXmConsumableUsageService;
import com.service.IXmSysUserService;
import com.utils.DateUtils;
import com.utils.*;
import com.utils.StringUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import com.utils.SecurityUtils;

/**
 * 订单明细Service业务层处理
 * 
 * @author HanderHuo
 * @date 2026-02-13
 */
@Service
public class XmOrderItemServiceImpl implements IXmOrderItemService 
{
    @Autowired
    private XmOrderItemMapper xmOrderItemMapper;

    /**
     * 查询订单明细
     * 
     * @param itemId 订单明细主键
     * @return 订单明细
     */
    @Override
    public XmOrderItem selectXmOrderItemByItemId(Long itemId)
    {
        return xmOrderItemMapper.selectXmOrderItemByItemId(itemId);
    }

    /**
     * 查询订单明细列表
     * 
     * @param xmOrderItem 订单明细
     * @return 订单明细
     */
    @Override
    public List<XmOrderItem> selectXmOrderItemList(XmOrderItem xmOrderItem)
    {
        return xmOrderItemMapper.selectXmOrderItemList(xmOrderItem);
    }

    /**
     * 新增订单明细
     * 
     * @param xmOrderItem 订单明细
     * @return 结果
     */
    @Override
    public int insertXmOrderItem(XmOrderItem xmOrderItem)
    {
        return xmOrderItemMapper.insertXmOrderItem(xmOrderItem);
    }

    /**
     * 修改订单明细
     * 
     * @param xmOrderItem 订单明细
     * @return 结果
     */
    @Override
    public int updateXmOrderItem(XmOrderItem xmOrderItem)
    {
        return xmOrderItemMapper.updateXmOrderItem(xmOrderItem);
    }

    /**
     * 批量删除订单明细
     * 
     * @param itemIds 需要删除的订单明细主键
     * @return 结果
     */
    @Override
    public int deleteXmOrderItemByItemIds(Long[] itemIds)
    {
        return xmOrderItemMapper.deleteXmOrderItemByItemIds(itemIds);
    }

    /**
     * 删除订单明细信息
     * 
     * @param itemId 订单明细主键
     * @return 结果
     */
    @Override
    public int deleteXmOrderItemByItemId(Long itemId)
    {
        return xmOrderItemMapper.deleteXmOrderItemByItemId(itemId);
    }
}
