package com.mapper;

import com.domain.XmOrderMain;
import org.apache.ibatis.annotations.Mapper;

import java.util.List;
import java.util.Map;

/**
 * 订单主Mapper接口
 * 
 * @author HanderHuo
 * @date 2026-02-13
 */
@Mapper

public interface XmOrderMainMapper 
{
    /**
     * 查询订单主
     * 
     * @param orderId 订单主主键
     * @return 订单主
     */
    public XmOrderMain selectXmOrderMainByOrderId(String orderId);

    /**
     * 查询订单主列表
     * 
     * @param xmOrderMain 订单主
     * @return 订单主集合
     */
    public List<XmOrderMain> selectXmOrderMainList(XmOrderMain xmOrderMain);

    /**
     * 新增订单主
     * 
     * @param xmOrderMain 订单主
     * @return 结果
     */
    public int insertXmOrderMain(XmOrderMain xmOrderMain);

    /**
     * 修改订单主
     * 
     * @param xmOrderMain 订单主
     * @return 结果
     */
    public int updateXmOrderMain(XmOrderMain xmOrderMain);

    /**
     * 删除订单主
     * 
     * @param orderId 订单主主键
     * @return 结果
     */
    public int deleteXmOrderMainByOrderId(String orderId);

    /**
     * 批量删除订单主
     * 
     * @param orderIds 需要删除的数据主键集合
     * @return 结果
     */
    public int deleteXmOrderMainByOrderIds(String[] orderIds);

    public Map<String, Object> getOrderStatistics();
}
