package com.mapper;

import com.domain.XmOrderReceive;
import org.apache.ibatis.annotations.Mapper;

import java.util.List;

/**
 * 订单收货信息Mapper接口
 * 
 * @author HanderHuo
 * @date 2026-02-13
 */
@Mapper

public interface XmOrderReceiveMapper 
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
     * 删除订单收货信息
     * 
     * @param receiveId 订单收货信息主键
     * @return 结果
     */
    public int deleteXmOrderReceiveByReceiveId(Long receiveId);

    /**
     * 批量删除订单收货信息
     * 
     * @param receiveIds 需要删除的数据主键集合
     * @return 结果
     */
    public int deleteXmOrderReceiveByReceiveIds(Long[] receiveIds);
}
