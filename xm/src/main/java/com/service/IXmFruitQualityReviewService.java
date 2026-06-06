package com.service;

import com.domain.*;
import com.domain.vo.*;

import java.util.Date;
import java.util.List;
import java.util.Map;

/**
 * 分果质检复核Service接口
 */
public interface IXmFruitQualityReviewService
{
    public XmFruitQualityReview selectXmFruitQualityReviewByReviewId(String reviewId);

    public List<XmFruitQualityReview> selectXmFruitQualityReviewList(XmFruitQualityReview xmFruitQualityReview);

    public int insertXmFruitQualityReview(XmFruitQualityReview xmFruitQualityReview);

    public int updateXmFruitQualityReview(XmFruitQualityReview xmFruitQualityReview);

    public int deleteXmFruitQualityReviewByReviewIds(String[] reviewIds);

    public int deleteXmFruitQualityReviewByReviewId(String reviewId);
}
