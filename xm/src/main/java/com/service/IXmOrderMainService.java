package com.service;

import com.domain.*;
import com.domain.vo.*;

import java.util.Date;
import java.util.List;
import java.util.Map;

/**
 * 订单主Service接口
 * 
 * @author HanderHuo
 * @date 2026-02-13
 */
public interface IXmOrderMainService 
{
    /**
     * 查询订单主
     * 
     * @param orderId 订单主主键
     * @return 订单主
     */
    public XmOrderMain selectXmOrderMainByOrderId(String orderId);

    /**
     * 订单生命周期详情：订单主 + 明细 + 收货 + 物流 + 时间轴事件。
     */
    public XmOrderLifecycleVo selectXmOrderLifecycleByOrderId(String orderId);

    /**
     * 订单生命周期详情（增强版）：在基础生命周期之上，追加支付记录/售后记录/物流节点。
     *
     * 依赖表：xm_order_payment_record、xm_order_after_sale、xm_logistics_node（见缺失表脚本）。
     */
    public XmOrderLifecycleVo selectXmOrderLifecycleFullByOrderId(String orderId);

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
     * 批量删除订单主
     * 
     * @param orderIds 需要删除的订单主主键集合
     * @return 结果
     */
    public int deleteXmOrderMainByOrderIds(String[] orderIds);

    /**
     * 删除订单主信息
     * 
     * @param orderId 订单主主键
     * @return 结果
     */
    public int deleteXmOrderMainByOrderId(String orderId);

    public Map<String, Object> getOrderStatistics();
}
