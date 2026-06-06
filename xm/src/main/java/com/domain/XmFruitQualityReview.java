package com.domain;

import java.util.Date;
import com.common.BaseEntity;
import com.common.Excel;
import com.fasterxml.jackson.annotation.JsonFormat;
import org.apache.commons.lang3.builder.ToStringBuilder;
import org.apache.commons.lang3.builder.ToStringStyle;


/**
 * 分果质检复核对象 xm_fruit_quality_review
 */
public class XmFruitQualityReview extends BaseEntity
{
    private static final long serialVersionUID = 1L;

    /** 复核ID */
    private String reviewId;

    /** 任务ID */
    @Excel(name = "任务ID")
    private String taskId;

    /** 等级ID */
    @Excel(name = "等级ID")
    private String gradeId;

    /** 质检员（XM 员工ID） */
    private String reviewerUserId;

    /** 复核结论 */
    private String reviewResult;

    /** 复核时间 */
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private Date reviewTime;

    /** 问题描述 */
    private String issueDesc;

    public String getReviewId()
    {
        return reviewId;
    }

    public void setReviewId(String reviewId)
    {
        this.reviewId = reviewId;
    }

    public String getTaskId()
    {
        return taskId;
    }

    public void setTaskId(String taskId)
    {
        this.taskId = taskId;
    }

    public String getGradeId()
    {
        return gradeId;
    }

    public void setGradeId(String gradeId)
    {
        this.gradeId = gradeId;
    }

    public String getReviewerUserId()
    {
        return reviewerUserId;
    }

    public void setReviewerUserId(String reviewerUserId)
    {
        this.reviewerUserId = reviewerUserId;
    }

    public String getReviewResult()
    {
        return reviewResult;
    }

    public void setReviewResult(String reviewResult)
    {
        this.reviewResult = reviewResult;
    }

    public Date getReviewTime()
    {
        return reviewTime;
    }

    public void setReviewTime(Date reviewTime)
    {
        this.reviewTime = reviewTime;
    }

    public String getIssueDesc()
    {
        return issueDesc;
    }

    public void setIssueDesc(String issueDesc)
    {
        this.issueDesc = issueDesc;
    }

    @Override
    public String toString()
    {
        return new ToStringBuilder(this, ToStringStyle.MULTI_LINE_STYLE)
            .append("reviewId", getReviewId())
            .append("taskId", getTaskId())
            .append("gradeId", getGradeId())
            .append("reviewerUserId", getReviewerUserId())
            .append("reviewResult", getReviewResult())
            .append("reviewTime", getReviewTime())
            .append("issueDesc", getIssueDesc())
            .append("remark", getRemark())
            .append("createTime", getCreateTime())
            .append("updateTime", getUpdateTime())
            .toString();
    }
}
