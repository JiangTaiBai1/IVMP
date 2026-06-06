package com.service;

import com.domain.*;
import com.domain.vo.*;

import java.util.Date;
import java.util.List;
import java.util.Map;
/**
 * 订单收货信息Service接口
 * 
 * @author HanderHuo
 * @date 2026-02-13
 */
public interface IXmOrderReceiveService 
{
    /**
     * 查询订单收货信息
     * 
     * @param receiveId 订单收货信息主键
     * @return 订单收货信息
     */
    public XmOrderReceive selectXmOrderReceiveByReceiveId(Long receiveId);

    /**
     * 查询订单收货信息列表
     * 
     * @param xmOrderReceive 订单收货信息
     * @return 订单收货信息集合
     */
    public List<XmOrderReceive> selectXmOrderReceiveList(XmOrderReceive xmOrderReceive);

    /**
     * 新增订单收货信息
     * 
     * @param xmOrderReceive 订单收货信息
     * @return 结果
     */
    public int insertXmOrderReceive(XmOrderReceive xmOrderReceive);

    /**
     * 修改订单收货信息
     * 
     * @param xmOrderReceive 订单收货信息
     * @return 结果
     */
    public int updateXmOrderReceive(XmOrderReceive xmOrderReceive);

    /**
     * 批量删除订单收货信息
     * 
     * @param receiveIds 需要删除的订单收货信息主键集合
     * @return 结果
     */
    public int deleteXmOrderReceiveByReceiveIds(Long[] receiveIds);

    /**
     * 删除订单收货信息信息
     * 
     * @param receiveId 订单收货信息主键
     * @return 结果
     */
    public int deleteXmOrderReceiveByReceiveId(Long receiveId);
}
