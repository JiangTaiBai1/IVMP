package com.service.impl;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.Date;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.stream.Collectors;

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
 * 订单主Service业务层处理
 * 
 * @author HanderHuo
 * @date 2026-02-13
 */
@Service
public class XmOrderMainServiceImpl implements IXmOrderMainService {
    @Autowired
    private XmOrderMainMapper xmOrderMainMapper;

    @Autowired
    private XmOrderItemMapper xmOrderItemMapper;

    @Autowired
    private XmOrderReceiveMapper xmOrderReceiveMapper;

    @Autowired
    private XmLogisticsMapper xmLogisticsMapper;

    @Autowired
    private XmOrderPaymentRecordMapper xmOrderPaymentRecordMapper;

    @Autowired
    private XmOrderAfterSaleMapper xmOrderAfterSaleMapper;

    @Autowired
    private XmLogisticsNodeMapper xmLogisticsNodeMapper;

    @Autowired
    private XmTaskMapper xmTaskMapper;

    @Autowired
    private XmTaskPackingMapper xmTaskPackingMapper;

    /**
     * 查询订单主
     * 
     * @param orderId 订单主主键
     * @return 订单主
     */
    @Override
    public XmOrderMain selectXmOrderMainByOrderId(String orderId) {
        return xmOrderMainMapper.selectXmOrderMainByOrderId(orderId);
    }

    @Override
    public XmOrderLifecycleVo selectXmOrderLifecycleByOrderId(String orderId) {
        XmOrderMain order = xmOrderMainMapper.selectXmOrderMainByOrderId(orderId);

        XmOrderItem itemQuery = new XmOrderItem();
        itemQuery.setOrderId(orderId);
        List<XmOrderItem> items = xmOrderItemMapper.selectXmOrderItemList(itemQuery);

        XmOrderReceive receiveQuery = new XmOrderReceive();
        receiveQuery.setOrderId(orderId);
        List<XmOrderReceive> receives = xmOrderReceiveMapper.selectXmOrderReceiveList(receiveQuery);
        XmOrderReceive receive = (receives == null || receives.isEmpty()) ? null : receives.get(0);

        XmLogistics logisticsQuery = new XmLogistics();
        logisticsQuery.setOrderId(orderId);
        List<XmLogistics> logisticsList = xmLogisticsMapper.selectXmLogisticsList(logisticsQuery);

        List<XmOrderTimelineEventVo> timeline = new ArrayList<>();
        if (order != null) {
            timeline.add(new XmOrderTimelineEventVo(
                    "order",
                    "下单",
                    "订单已创建，订单号：" + order.getOrderId(),
                    order.getOrderTime()));

            String payDetail = "支付状态：" + Objects.toString(order.getPayStatus(), "");
            if (order.getPayMethod() != null && !order.getPayMethod().trim().isEmpty()) {
                payDetail += "，支付方式：" + order.getPayMethod();
            }
            timeline.add(new XmOrderTimelineEventVo("pay", "支付", payDetail, null));

            timeline.add(new XmOrderTimelineEventVo(
                    "status",
                    "订单状态",
                    "当前订单状态：" + Objects.toString(order.getOrderStatus(), ""),
                    null));
        }

        if (receive != null) {
            String detail = "收件人：" + Objects.toString(receive.getReceiverName(), "")
                    + "，电话：" + Objects.toString(receive.getReceiverPhone(), "")
                    + "，地址：" + Objects.toString(receive.getReceiverAddress(), "");
            timeline.add(new XmOrderTimelineEventVo("receive", "收货信息", detail, null));
        }

        if (logisticsList != null && !logisticsList.isEmpty()) {
            for (XmLogistics logistics : logisticsList) {
                String base = "物流公司：" + Objects.toString(logistics.getLogisticsCompany(), "")
                        + "，状态：" + Objects.toString(logistics.getLogisticsStatus(), "")
                        + "，运单：" + Objects.toString(logistics.getLogisticsId(), "");

                if (logistics.getShipTime() != null) {
                    timeline.add(new XmOrderTimelineEventVo("logistics", "发货", base, logistics.getShipTime()));
                }
                if (logistics.getCollectTime() != null) {
                    timeline.add(new XmOrderTimelineEventVo("logistics", "揽收", base, logistics.getCollectTime()));
                }
                if (logistics.getSignTime() != null) {
                    timeline.add(new XmOrderTimelineEventVo("logistics", "签收", base, logistics.getSignTime()));
                }

                // 若没有时间字段，也提供一条状态快照，便于前端展示
                if (logistics.getShipTime() == null && logistics.getCollectTime() == null
                        && logistics.getSignTime() == null) {
                    timeline.add(new XmOrderTimelineEventVo("logistics", "物流状态", base, null));
                }
            }
        }

        // 保证时间轴顺序：有时间的按 time 排序，无时间的放最后
        List<XmOrderTimelineEventVo> orderedTimeline = timeline.stream()
                .sorted((a, b) -> {
                    if (a.getTime() == null && b.getTime() == null) {
                        return 0;
                    }
                    if (a.getTime() == null) {
                        return 1;
                    }
                    if (b.getTime() == null) {
                        return -1;
                    }
                    return a.getTime().compareTo(b.getTime());
                })
                .collect(Collectors.toList());

        XmOrderLifecycleVo vo = new XmOrderLifecycleVo();
        vo.setOrder(order);
        vo.setItems(items);
        vo.setReceive(receive);
        vo.setLogisticsList(logisticsList);
        vo.setTimeline(orderedTimeline);
        return vo;
    }

    @Override
    public XmOrderLifecycleVo selectXmOrderLifecycleFullByOrderId(String orderId) {
        XmOrderLifecycleVo vo = selectXmOrderLifecycleByOrderId(orderId);
        if (vo == null) {
            return null;
        }

        XmOrderPaymentRecord payQuery = new XmOrderPaymentRecord();
        payQuery.setOrderId(orderId);
        List<XmOrderPaymentRecord> paymentRecords = xmOrderPaymentRecordMapper.selectXmOrderPaymentRecordList(payQuery);

        XmOrderAfterSale afterSaleQuery = new XmOrderAfterSale();
        afterSaleQuery.setOrderId(orderId);
        List<XmOrderAfterSale> afterSales = xmOrderAfterSaleMapper.selectXmOrderAfterSaleList(afterSaleQuery);

        XmLogisticsNode nodeQuery = new XmLogisticsNode();
        nodeQuery.setOrderId(orderId);
        List<XmLogisticsNode> logisticsNodes = xmLogisticsNodeMapper.selectXmLogisticsNodeList(nodeQuery);

        vo.setPaymentRecords(paymentRecords);
        vo.setAfterSales(afterSales);
        vo.setLogisticsNodes(logisticsNodes);

        // 将新增信息补充进时间轴（不破坏原有排序规则：有时间的按 time 排序，无时间的放最后）
        List<XmOrderTimelineEventVo> timeline = new ArrayList<>();
        if (vo.getTimeline() != null) {
            timeline.addAll(vo.getTimeline());
        }

        if (paymentRecords != null) {
            for (XmOrderPaymentRecord p : paymentRecords) {
                String detail = "金额：" + Objects.toString(p.getPayAmount(), "")
                        + "，状态：" + Objects.toString(p.getPayStatus(), "")
                        + "，方式：" + Objects.toString(p.getPayMethod(), "")
                        + "，流水号：" + Objects.toString(p.getChannelTradeNo(), "");
                timeline.add(new XmOrderTimelineEventVo("payRecord", "支付记录", detail, p.getPayTime()));
            }
        }

        if (afterSales != null) {
            for (XmOrderAfterSale a : afterSales) {
                String detail = "类型：" + Objects.toString(a.getAfterSaleType(), "")
                        + "，状态：" + Objects.toString(a.getAfterSaleStatus(), "")
                        + "，退款：" + Objects.toString(a.getRefundAmount(), "")
                        + "，原因：" + Objects.toString(a.getApplyReason(), "");
                timeline.add(new XmOrderTimelineEventVo("afterSale", "售后", detail, a.getApplyTime()));

                if (a.getProcessTime() != null) {
                    timeline.add(new XmOrderTimelineEventVo("afterSale", "售后处理", detail, a.getProcessTime()));
                }
            }
        }

        if (logisticsNodes != null) {
            for (XmLogisticsNode n : logisticsNodes) {
                String detail = "状态：" + Objects.toString(n.getNodeStatus(), "")
                        + "，描述：" + Objects.toString(n.getNodeDesc(), "")
                        + "，地点：" + Objects.toString(n.getLocation(), "");
                timeline.add(new XmOrderTimelineEventVo("logisticsNode", "物流节点", detail, n.getNodeTime()));
            }
        }

        List<XmOrderTimelineEventVo> orderedTimeline = timeline.stream()
                .sorted((a, b) -> {
                    if (a.getTime() == null && b.getTime() == null) {
                        return 0;
                    }
                    if (a.getTime() == null) {
                        return 1;
                    }
                    if (b.getTime() == null) {
                        return -1;
                    }
                    return a.getTime().compareTo(b.getTime());
                })
                .collect(Collectors.toList());

        vo.setTimeline(orderedTimeline);
        return vo;
    }

    /**
     * 查询订单主列表
     * 
     * @param xmOrderMain 订单主
     * @return 订单主
     */
    @Override
    public List<XmOrderMain> selectXmOrderMainList(XmOrderMain xmOrderMain) {
        return xmOrderMainMapper.selectXmOrderMainList(xmOrderMain);
    }

    /**
     * 新增订单主
     * 
     * @param xmOrderMain 订单主
     * @return 结果
     */
    @Override
    public int insertXmOrderMain(XmOrderMain xmOrderMain) {
        return xmOrderMainMapper.insertXmOrderMain(xmOrderMain);
    }

    /**
     * 修改订单主
     * 
     * @param xmOrderMain 订单主
     * @return 结果
     */
    @Override
    public int updateXmOrderMain(XmOrderMain xmOrderMain) {
        return xmOrderMainMapper.updateXmOrderMain(xmOrderMain);
    }

    /**
     * 批量删除订单主
     * 
     * @param orderIds 需要删除的订单主主键
     * @return 结果
     */
    @Override
    @Transactional
    public int deleteXmOrderMainByOrderIds(String[] orderIds) {
        return xmOrderMainMapper.deleteXmOrderMainByOrderIds(orderIds);
    }

    /**
     * 删除订单主信息
     * 
     * @param orderId 订单主主键
     * @return 结果
     */
    @Override
    @Transactional
    public int deleteXmOrderMainByOrderId(String orderId) {
        return xmOrderMainMapper.deleteXmOrderMainByOrderId(orderId);
    }

    @Override
    public Map<String, Object> getOrderStatistics() {
        return xmOrderMainMapper.getOrderStatistics();
    }
}