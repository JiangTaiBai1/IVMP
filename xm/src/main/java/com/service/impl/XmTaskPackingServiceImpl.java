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
 * 打包任务Service业务层处理
 * 
 * @author HanderHuo
 * @date 2026-02-13
 */
@Service
public class XmTaskPackingServiceImpl implements IXmTaskPackingService 
{
    @Autowired
    private XmTaskPackingMapper xmTaskPackingMapper;

    /**
     * 查询打包任务
     * 
     * @param detailId 打包任务主键
     * @return 打包任务
     */
    @Override
    public XmTaskPacking selectXmTaskPackingByDetailId(String detailId)
    {
        return xmTaskPackingMapper.selectXmTaskPackingByDetailId(detailId);
    }

    /**
     * 查询打包任务列表
     * 
     * @param xmTaskPacking 打包任务
     * @return 打包任务
     */
    @Override
    public List<XmTaskPacking> selectXmTaskPackingList(XmTaskPacking xmTaskPacking)
    {
        return xmTaskPackingMapper.selectXmTaskPackingList(xmTaskPacking);
    }

    /**
     * 新增打包任务
     * 
     * @param xmTaskPacking 打包任务
     * @return 结果
     */
    @Override
    public int insertXmTaskPacking(XmTaskPacking xmTaskPacking)
    {
        return xmTaskPackingMapper.insertXmTaskPacking(xmTaskPacking);
    }

    /**
     * 修改打包任务
     * 
     * @param xmTaskPacking 打包任务
     * @return 结果
     */
    @Override
    public int updateXmTaskPacking(XmTaskPacking xmTaskPacking)
    {
        return xmTaskPackingMapper.updateXmTaskPacking(xmTaskPacking);
    }

    /**
     * 批量删除打包任务
     * 
     * @param detailIds 需要删除的打包任务主键
     * @return 结果
     */
    @Override
    public int deleteXmTaskPackingByDetailIds(String[] detailIds)
    {
        return xmTaskPackingMapper.deleteXmTaskPackingByDetailIds(detailIds);
    }

    /**
     * 删除打包任务信息
     * 
     * @param detailId 打包任务主键
     * @return 结果
     */
    @Override
    public int deleteXmTaskPackingByDetailId(String detailId)
    {
        return xmTaskPackingMapper.deleteXmTaskPackingByDetailId(detailId);
    }
}
