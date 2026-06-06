package com.domain.vo;

import java.io.Serializable;
import java.util.Date;

import com.fasterxml.jackson.annotation.JsonFormat;

/**
 * 质检复核明细（复核 + 等级名称 + 质检员姓名）。
 */
public class XmFruitQualityReviewDetailVo implements Serializable
{
    private static final long serialVersionUID = 1L;

    private String reviewId;

    private String taskId;

    private String gradeId;

    private String gradeName;

    private String reviewerUserId;

    private String reviewerUserName;

    private String reviewResult;

    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private Date reviewTime;

    private String issueDesc;

    private String remark;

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

    public String getGradeName()
    {
        return gradeName;
    }

    public void setGradeName(String gradeName)
    {
        this.gradeName = gradeName;
    }

    public String getReviewerUserId()
    {
        return reviewerUserId;
    }

    public void setReviewerUserId(String reviewerUserId)
    {
        this.reviewerUserId = reviewerUserId;
    }

    public String getReviewerUserName()
    {
        return reviewerUserName;
    }

    public void setReviewerUserName(String reviewerUserName)
    {
        this.reviewerUserName = reviewerUserName;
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

    public String getRemark()
    {
        return remark;
    }

    public void setRemark(String remark)
    {
        this.remark = remark;
    }
}
