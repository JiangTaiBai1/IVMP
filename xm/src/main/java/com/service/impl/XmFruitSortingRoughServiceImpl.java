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
 * 水果分拣（粗分）Service业务层处理
 * 
 * @author HanderHuo
 * @date 2026-02-13
 */
@Service
public class XmFruitSortingRoughServiceImpl implements IXmFruitSortingRoughService 
{
    @Autowired
    private XmFruitSortingRoughMapper xmFruitSortingRoughMapper;

    /**
     * 查询水果分拣（粗分）
     * 
     * @param roughId 水果分拣（粗分）主键
     * @return 水果分拣（粗分）
     */
    @Override
    public XmFruitSortingRough selectXmFruitSortingRoughByRoughId(String roughId)
    {
        return xmFruitSortingRoughMapper.selectXmFruitSortingRoughByRoughId(roughId);
    }

    /**
     * 查询水果分拣（粗分）列表
     * 
     * @param xmFruitSortingRough 水果分拣（粗分）
     * @return 水果分拣（粗分）
     */
    @Override
    public List<XmFruitSortingRough> selectXmFruitSortingRoughList(XmFruitSortingRough xmFruitSortingRough)
    {
        return xmFruitSortingRoughMapper.selectXmFruitSortingRoughList(xmFruitSortingRough);
    }

    /**
     * 新增水果分拣（粗分）
     * 
     * @param xmFruitSortingRough 水果分拣（粗分）
     * @return 结果
     */
    @Override
    public int insertXmFruitSortingRough(XmFruitSortingRough xmFruitSortingRough)
    {
        return xmFruitSortingRoughMapper.insertXmFruitSortingRough(xmFruitSortingRough);
    }

    /**
     * 修改水果分拣（粗分）
     * 
     * @param xmFruitSortingRough 水果分拣（粗分）
     * @return 结果
     */
    @Override
    public int updateXmFruitSortingRough(XmFruitSortingRough xmFruitSortingRough)
    {
        return xmFruitSortingRoughMapper.updateXmFruitSortingRough(xmFruitSortingRough);
    }

    /**
     * 批量删除水果分拣（粗分）
     * 
     * @param roughIds 需要删除的水果分拣（粗分）主键
     * @return 结果
     */
    @Override
    public int deleteXmFruitSortingRoughByRoughIds(String[] roughIds)
    {
        return xmFruitSortingRoughMapper.deleteXmFruitSortingRoughByRoughIds(roughIds);
    }

    /**
     * 删除水果分拣（粗分）信息
     * 
     * @param roughId 水果分拣（粗分）主键
     * @return 结果
     */
    @Override
    public int deleteXmFruitSortingRoughByRoughId(String roughId)
    {
        return xmFruitSortingRoughMapper.deleteXmFruitSortingRoughByRoughId(roughId);
    }
}
