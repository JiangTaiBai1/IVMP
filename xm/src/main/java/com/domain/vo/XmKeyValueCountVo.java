package com.domain.vo;

import java.io.Serializable;

/**
 * 通用分组统计（key + count）。
 */
public class XmKeyValueCountVo implements Serializable
{
    private static final long serialVersionUID = 1L;

    private String key;

    private Long count;

    public XmKeyValueCountVo()
    {
    }

    public XmKeyValueCountVo(String key, Long count)
    {
        this.key = key;
        this.count = count;
    }

    public String getKey()
    {
        return key;
    }

    public void setKey(String key)
    {
        this.key = key;
    }

    public Long getCount()
    {
        return count;
    }

    public void setCount(Long count)
    {
        this.count = count;
    }
}
