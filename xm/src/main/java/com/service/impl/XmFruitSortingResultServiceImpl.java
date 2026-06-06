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
 * 分果结果Service业务层处理
 */
@Service
public class XmFruitSortingResultServiceImpl implements IXmFruitSortingResultService
{
    @Autowired
    private XmFruitSortingResultMapper xmFruitSortingResultMapper;

    @Override
    public XmFruitSortingResult selectXmFruitSortingResultByResultId(String resultId)
    {
        return xmFruitSortingResultMapper.selectXmFruitSortingResultByResultId(resultId);
    }

    @Override
    public List<XmFruitSortingResult> selectXmFruitSortingResultList(XmFruitSortingResult xmFruitSortingResult)
    {
        return xmFruitSortingResultMapper.selectXmFruitSortingResultList(xmFruitSortingResult);
    }

    @Override
    public int insertXmFruitSortingResult(XmFruitSortingResult xmFruitSortingResult)
    {
        Date now = DateUtils.getNowDate();
        if (xmFruitSortingResult.getResultId() == null || xmFruitSortingResult.getResultId().length() == 0)
        {
            xmFruitSortingResult.setResultId(IdUtils.fastUUID());
        }
        if (xmFruitSortingResult.getRecordTime() == null)
        {
            xmFruitSortingResult.setRecordTime(now);
        }
        if (xmFruitSortingResult.getCreateTime() == null)
        {
            xmFruitSortingResult.setCreateTime(now);
        }
        if (xmFruitSortingResult.getUpdateTime() == null)
        {
            xmFruitSortingResult.setUpdateTime(now);
        }
        return xmFruitSortingResultMapper.insertXmFruitSortingResult(xmFruitSortingResult);
    }

    @Override
    public int updateXmFruitSortingResult(XmFruitSortingResult xmFruitSortingResult)
    {
        xmFruitSortingResult.setUpdateTime(DateUtils.getNowDate());
        return xmFruitSortingResultMapper.updateXmFruitSortingResult(xmFruitSortingResult);
    }

    @Override
    public int deleteXmFruitSortingResultByResultIds(String[] resultIds)
    {
        return xmFruitSortingResultMapper.deleteXmFruitSortingResultByResultIds(resultIds);
    }

    @Override
    public int deleteXmFruitSortingResultByResultId(String resultId)
    {
        return xmFruitSortingResultMapper.deleteXmFruitSortingResultByResultId(resultId);
    }
}
