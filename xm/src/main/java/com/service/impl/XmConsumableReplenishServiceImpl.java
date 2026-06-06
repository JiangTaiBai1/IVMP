package com.service.impl;

import java.util.Date;
import java.util.List;

import com.common.ServiceException;
import com.domain.XmBoxHandoverScan;
import com.domain.XmConsumableReplenish;
import com.domain.XmPackingBox;
import com.mapper.XmBoxHandoverScanMapper;
import com.mapper.XmConsumableReplenishMapper;
import com.mapper.XmPackingBoxMapper;
import com.service.IXmBoxHandoverScanService;

import com.service.IXmConsumableReplenishService;
import com.utils.IdUtils;
import com.utils.StringUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

/**
 * 耗材补货申请Service业务层处理
 * 
 * @author HanderHuo
 * @date 2026-02-13
 */
@Service
public class XmConsumableReplenishServiceImpl implements IXmConsumableReplenishService
{
    @Autowired
    private XmConsumableReplenishMapper xmConsumableReplenishMapper;

    /**
     * 查询耗材补货申请
     * 
     * @param applyId 耗材补货申请主键
     * @return 耗材补货申请
     */
    @Override
    public XmConsumableReplenish selectXmConsumableReplenishByApplyId(String applyId)
    {
        return xmConsumableReplenishMapper.selectXmConsumableReplenishByApplyId(applyId);
    }

    /**
     * 查询耗材补货申请列表
     * 
     * @param xmConsumableReplenish 耗材补货申请
     * @return 耗材补货申请
     */
    @Override
    public List<XmConsumableReplenish> selectXmConsumableReplenishList(XmConsumableReplenish xmConsumableReplenish)
    {
        return xmConsumableReplenishMapper.selectXmConsumableReplenishList(xmConsumableReplenish);
    }

    /**
     * 新增耗材补货申请
     * 
     * @param xmConsumableReplenish 耗材补货申请
     * @return 结果
     */
    @Override
    public int insertXmConsumableReplenish(XmConsumableReplenish xmConsumableReplenish)
    {
        return xmConsumableReplenishMapper.insertXmConsumableReplenish(xmConsumableReplenish);
    }

    /**
     * 修改耗材补货申请
     * 
     * @param xmConsumableReplenish 耗材补货申请
     * @return 结果
     */
    @Override
    public int updateXmConsumableReplenish(XmConsumableReplenish xmConsumableReplenish)
    {
        return xmConsumableReplenishMapper.updateXmConsumableReplenish(xmConsumableReplenish);
    }

    /**
     * 批量删除耗材补货申请
     * 
     * @param applyIds 需要删除的耗材补货申请主键
     * @return 结果
     */
    @Override
    public int deleteXmConsumableReplenishByApplyIds(String[] applyIds)
    {
        return xmConsumableReplenishMapper.deleteXmConsumableReplenishByApplyIds(applyIds);
    }

    /**
     * 删除耗材补货申请信息
     * 
     * @param applyId 耗材补货申请主键
     * @return 结果
     */
    @Override
    public int deleteXmConsumableReplenishByApplyId(String applyId)
    {
        return xmConsumableReplenishMapper.deleteXmConsumableReplenishByApplyId(applyId);
    }
}
