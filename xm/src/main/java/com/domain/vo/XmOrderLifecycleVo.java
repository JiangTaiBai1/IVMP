package com.domain.vo;

import com.domain.*;

import java.io.Serializable;
import java.util.List;



/**
 * 订单生命周期详情（订单主 + 明细 + 收货 + 物流 + 时间轴事件）。
 */
public class XmOrderLifecycleVo implements Serializable
{
    private static final long serialVersionUID = 1L;

    private XmOrderMain order;

    private List<XmOrderItem> items;

    /** 一般一个订单只会有一条收货信息；如存在多条，服务层会选择第一条放入此字段。 */
    private XmOrderReceive receive;

    /** 物流信息（可能为 0-N 条） */
    private List<XmLogistics> logisticsList;

    /** 支付记录（可能为 0-N 条） */
    private List<XmOrderPaymentRecord> paymentRecords;

    /** 售后记录（可能为 0-N 条） */
    private List<XmOrderAfterSale> afterSales;

    /** 物流节点（可能为 0-N 条，通常为更细粒度的轨迹信息） */
    private List<XmLogisticsNode> logisticsNodes;

    /** 订单状态时间轴（根据现有字段推导，时间可能为空） */
    private List<XmOrderTimelineEventVo> timeline;

    public XmOrderMain getOrder()
    {
        return order;
    }

    public void setOrder(XmOrderMain order)
    {
        this.order = order;
    }

    public List<XmOrderItem> getItems()
    {
        return items;
    }

    public void setItems(List<XmOrderItem> items)
    {
        this.items = items;
    }

    public XmOrderReceive getReceive()
    {
        return receive;
    }

    public void setReceive(XmOrderReceive receive)
    {
        this.receive = receive;
    }

    public List<XmLogistics> getLogisticsList()
    {
        return logisticsList;
    }

    public void setLogisticsList(List<XmLogistics> logisticsList)
    {
        this.logisticsList = logisticsList;
    }

    public List<XmOrderPaymentRecord> getPaymentRecords()
    {
        return paymentRecords;
    }

    public void setPaymentRecords(List<XmOrderPaymentRecord> paymentRecords)
    {
        this.paymentRecords = paymentRecords;
    }

    public List<XmOrderAfterSale> getAfterSales()
    {
        return afterSales;
    }

    public void setAfterSales(List<XmOrderAfterSale> afterSales)
    {
        this.afterSales = afterSales;
    }

    public List<XmLogisticsNode> getLogisticsNodes()
    {
        return logisticsNodes;
    }

    public void setLogisticsNodes(List<XmLogisticsNode> logisticsNodes)
    {
        this.logisticsNodes = logisticsNodes;
    }

    public List<XmOrderTimelineEventVo> getTimeline()
    {
        return timeline;
    }

    public void setTimeline(List<XmOrderTimelineEventVo> timeline)
    {
        this.timeline = timeline;
    }
}
