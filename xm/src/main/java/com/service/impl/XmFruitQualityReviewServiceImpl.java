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
 * 分果质检复核Service业务层处理
 */
@Service
public class XmFruitQualityReviewServiceImpl implements IXmFruitQualityReviewService
{
    @Autowired
    private XmFruitQualityReviewMapper xmFruitQualityReviewMapper;

    @Override
    public XmFruitQualityReview selectXmFruitQualityReviewByReviewId(String reviewId)
    {
        return xmFruitQualityReviewMapper.selectXmFruitQualityReviewByReviewId(reviewId);
    }

    @Override
    public List<XmFruitQualityReview> selectXmFruitQualityReviewList(XmFruitQualityReview xmFruitQualityReview)
    {
        return xmFruitQualityReviewMapper.selectXmFruitQualityReviewList(xmFruitQualityReview);
    }

    @Override
    public int insertXmFruitQualityReview(XmFruitQualityReview xmFruitQualityReview)
    {
        Date now = DateUtils.getNowDate();
        if (xmFruitQualityReview.getReviewId() == null || xmFruitQualityReview.getReviewId().length() == 0)
        {
            xmFruitQualityReview.setReviewId(IdUtils.fastUUID());
        }
        if (xmFruitQualityReview.getReviewTime() == null)
        {
            xmFruitQualityReview.setReviewTime(now);
        }
        if (xmFruitQualityReview.getCreateTime() == null)
        {
            xmFruitQualityReview.setCreateTime(now);
        }
        if (xmFruitQualityReview.getUpdateTime() == null)
        {
            xmFruitQualityReview.setUpdateTime(now);
        }
        return xmFruitQualityReviewMapper.insertXmFruitQualityReview(xmFruitQualityReview);
    }

    @Override
    public int updateXmFruitQualityReview(XmFruitQualityReview xmFruitQualityReview)
    {
        xmFruitQualityReview.setUpdateTime(DateUtils.getNowDate());
        return xmFruitQualityReviewMapper.updateXmFruitQualityReview(xmFruitQualityReview);
    }

    @Override
    public int deleteXmFruitQualityReviewByReviewIds(String[] reviewIds)
    {
        return xmFruitQualityReviewMapper.deleteXmFruitQualityReviewByReviewIds(reviewIds);
    }

    @Override
    public int deleteXmFruitQualityReviewByReviewId(String reviewId)
    {
        return xmFruitQualityReviewMapper.deleteXmFruitQualityReviewByReviewId(reviewId);
    }
}
