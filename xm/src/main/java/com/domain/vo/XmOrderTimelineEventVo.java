package com.domain.vo;

import java.io.Serializable;
import java.util.Date;

/**
 * 订单生命周期事件（用于前端展示时间轴）。
 */
public class XmOrderTimelineEventVo implements Serializable
{
    private static final long serialVersionUID = 1L;

    /** 事件类型：order/pay/status/logistics 等 */
    private String type;

    /** 展示标题 */
    private String title;

    /** 展示内容 */
    private String detail;

    /** 事件时间（可能为空） */
    private Date time;

    public XmOrderTimelineEventVo()
    {
    }

    public XmOrderTimelineEventVo(String type, String title, String detail, Date time)
    {
        this.type = type;
        this.title = title;
        this.detail = detail;
        this.time = time;
    }

    public String getType()
    {
        return type;
    }

    public void setType(String type)
    {
        this.type = type;
    }

    public String getTitle()
    {
        return title;
    }

    public void setTitle(String title)
    {
        this.title = title;
    }

    public String getDetail()
    {
        return detail;
    }

    public void setDetail(String detail)
    {
        this.detail = detail;
    }

    public Date getTime()
    {
        return time;
    }

    public void setTime(Date time)
    {
        this.time = time;
    }
}
