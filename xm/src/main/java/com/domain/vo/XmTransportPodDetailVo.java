package com.domain.vo;

import java.util.Date;

import com.fasterxml.jackson.annotation.JsonFormat;

public class XmTransportPodDetailVo
{
    private String podId;
    private String transportTaskId;
    private String podStatus;
    private String signName;
    private String signPhone;

    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private Date signTime;

    private String podImages;
    private String submitUserId;
    private String submitUserName;

    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private Date submitTime;

    private String remark;

    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private Date createTime;

    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private Date updateTime;

    public String getPodId()
    {
        return podId;
    }

    public void setPodId(String podId)
    {
        this.podId = podId;
    }

    public String getTransportTaskId()
    {
        return transportTaskId;
    }

    public void setTransportTaskId(String transportTaskId)
    {
        this.transportTaskId = transportTaskId;
    }

    public String getPodStatus()
    {
        return podStatus;
    }

    public void setPodStatus(String podStatus)
    {
        this.podStatus = podStatus;
    }

    public String getSignName()
    {
        return signName;
    }

    public void setSignName(String signName)
    {
        this.signName = signName;
    }

    public String getSignPhone()
    {
        return signPhone;
    }

    public void setSignPhone(String signPhone)
    {
        this.signPhone = signPhone;
    }

    public Date getSignTime()
    {
        return signTime;
    }

    public void setSignTime(Date signTime)
    {
        this.signTime = signTime;
    }

    public String getPodImages()
    {
        return podImages;
    }

    public void setPodImages(String podImages)
    {
        this.podImages = podImages;
    }

    public String getSubmitUserId()
    {
        return submitUserId;
    }

    public void setSubmitUserId(String submitUserId)
    {
        this.submitUserId = submitUserId;
    }

    public String getSubmitUserName()
    {
        return submitUserName;
    }

    public void setSubmitUserName(String submitUserName)
    {
        this.submitUserName = submitUserName;
    }

    public Date getSubmitTime()
    {
        return submitTime;
    }

    public void setSubmitTime(Date submitTime)
    {
        this.submitTime = submitTime;
    }

    public String getRemark()
    {
        return remark;
    }

    public void setRemark(String remark)
    {
        this.remark = remark;
    }

    public Date getCreateTime()
    {
        return createTime;
    }

    public void setCreateTime(Date createTime)
    {
        this.createTime = createTime;
    }

    public Date getUpdateTime()
    {
        return updateTime;
    }

    public void setUpdateTime(Date updateTime)
    {
        this.updateTime = updateTime;
    }
}
