package com.mapper;

import com.domain.XmFruitQualityReview;
import org.apache.ibatis.annotations.Mapper;

import java.util.List;

/**
 * 分果质检复核Mapper接口
 */
@Mapper

public interface XmFruitQualityReviewMapper
{
    public XmFruitQualityReview selectXmFruitQualityReviewByReviewId(String reviewId);

    public List<XmFruitQualityReview> selectXmFruitQualityReviewList(XmFruitQualityReview xmFruitQualityReview);

    public int insertXmFruitQualityReview(XmFruitQualityReview xmFruitQualityReview);

    public int updateXmFruitQualityReview(XmFruitQualityReview xmFruitQualityReview);

    public int deleteXmFruitQualityReviewByReviewId(String reviewId);

    public int deleteXmFruitQualityReviewByReviewIds(String[] reviewIds);
}
