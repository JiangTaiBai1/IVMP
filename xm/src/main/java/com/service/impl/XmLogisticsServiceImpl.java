package com.service.impl;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.Date;
import java.util.List;
import java.util.Map;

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
 * 物流Service业务层处理
 * 
 * @author HanderHuo
 * @date 2026-02-13
 */
@Service
public class XmLogisticsServiceImpl implements IXmLogisticsService 
{
    @Autowired
    private XmLogisticsMapper xmLogisticsMapper;

    /**
     * 查询物流
     * 
     * @param logisticsId 物流主键
     * @return 物流
     */
    @Override
    public XmLogistics selectXmLogisticsByLogisticsId(String logisticsId)
    {
        return xmLogisticsMapper.selectXmLogisticsByLogisticsId(logisticsId);
    }

    /**
     * 查询物流列表
     * 
     * @param xmLogistics 物流
     * @return 物流
     */
    @Override
    public List<XmLogistics> selectXmLogisticsList(XmLogistics xmLogistics)
    {
        return xmLogisticsMapper.selectXmLogisticsList(xmLogistics);
    }

    /**
     * 新增物流
     * 
     * @param xmLogistics 物流
     * @return 结果
     */
    @Override
    public int insertXmLogistics(XmLogistics xmLogistics)
    {
        return xmLogisticsMapper.insertXmLogistics(xmLogistics);
    }

    /**
     * 修改物流
     * 
     * @param xmLogistics 物流
     * @return 结果
     */
    @Override
    public int updateXmLogistics(XmLogistics xmLogistics)
    {
        return xmLogisticsMapper.updateXmLogistics(xmLogistics);
    }

    /**
     * 批量删除物流
     * 
     * @param logisticsIds 需要删除的物流主键
     * @return 结果
     */
    @Override
    public int deleteXmLogisticsByLogisticsIds(String[] logisticsIds)
    {
        return xmLogisticsMapper.deleteXmLogisticsByLogisticsIds(logisticsIds);
    }

    /**
     * 删除物流信息
     * 
     * @param logisticsId 物流主键
     * @return 结果
     */
    @Override
    public int deleteXmLogisticsByLogisticsId(String logisticsId)
    {
        return xmLogisticsMapper.deleteXmLogisticsByLogisticsId(logisticsId);
    }

    @Override
    public Map<String, Object> getLogisticsStatistics()
    {
        return xmLogisticsMapper.getLogisticsStatistics();
    }
}
