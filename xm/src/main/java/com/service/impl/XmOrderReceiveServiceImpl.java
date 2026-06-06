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
 * 订单收货信息Service业务层处理
 * 
 * @author HanderHuo
 * @date 2026-02-13
 */
@Service
public class XmOrderReceiveServiceImpl implements IXmOrderReceiveService 
{
    @Autowired
    private XmOrderReceiveMapper xmOrderReceiveMapper;

    /**
     * 查询订单收货信息
     * 
     * @param receiveId 订单收货信息主键
     * @return 订单收货信息
     */
    @Override
    public XmOrderReceive selectXmOrderReceiveByReceiveId(Long receiveId)
    {
        return xmOrderReceiveMapper.selectXmOrderReceiveByReceiveId(receiveId);
    }

    /**
     * 查询订单收货信息列表
     * 
     * @param xmOrderReceive 订单收货信息
     * @return 订单收货信息
     */
    @Override
    public List<XmOrderReceive> selectXmOrderReceiveList(XmOrderReceive xmOrderReceive)
    {
        return xmOrderReceiveMapper.selectXmOrderReceiveList(xmOrderReceive);
    }

    /**
     * 新增订单收货信息
     * 
     * @param xmOrderReceive 订单收货信息
     * @return 结果
     */
    @Override
    public int insertXmOrderReceive(XmOrderReceive xmOrderReceive)
    {
        return xmOrderReceiveMapper.insertXmOrderReceive(xmOrderReceive);
    }

    /**
     * 修改订单收货信息
     * 
     * @param xmOrderReceive 订单收货信息
     * @return 结果
     */
    @Override
    public int updateXmOrderReceive(XmOrderReceive xmOrderReceive)
    {
        return xmOrderReceiveMapper.updateXmOrderReceive(xmOrderReceive);
    }

    /**
     * 批量删除订单收货信息
     * 
     * @param receiveIds 需要删除的订单收货信息主键
     * @return 结果
     */
    @Override
    public int deleteXmOrderReceiveByReceiveIds(Long[] receiveIds)
    {
        return xmOrderReceiveMapper.deleteXmOrderReceiveByReceiveIds(receiveIds);
    }

    /**
     * 删除订单收货信息信息
     * 
     * @param receiveId 订单收货信息主键
     * @return 结果
     */
    @Override
    public int deleteXmOrderReceiveByReceiveId(Long receiveId)
    {
        return xmOrderReceiveMapper.deleteXmOrderReceiveByReceiveId(receiveId);
    }
}
