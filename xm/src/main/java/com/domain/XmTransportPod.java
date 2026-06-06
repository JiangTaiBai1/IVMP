package com.domain;

import java.util.Date;
import com.common.BaseEntity;
import com.fasterxml.jackson.annotation.JsonFormat;

/**
 * 运输回单/签收（POD）对象 xm_transport_pod
 */
public class XmTransportPod extends BaseEntity
{
    private static final long serialVersionUID = 1L;

    /** 回单ID */
    private String podId;

    /** 运输任务ID */
    private String transportTaskId;

    /** 回单状态 */
    private String podStatus;

    /** 签收人姓名 */
    private String signName;

    /** 签收人电话 */
    private String signPhone;

    /** 签收时间 */
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private Date signTime;

    /** 回单图片（JSON数组/逗号分隔URL等） */
    private String podImages;

    /** 提交人 */
    private String submitUserId;

    /** 提交时间 */
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private Date submitTime;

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

    public Date getSubmitTime()
    {
        return submitTime;
    }

    public void setSubmitTime(Date submitTime)
    {
        this.submitTime = submitTime;
    }
}
