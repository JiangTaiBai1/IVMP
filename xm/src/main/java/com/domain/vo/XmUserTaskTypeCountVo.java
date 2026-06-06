package com.domain.vo;

import java.io.Serializable;

/**
 * 员工在时间范围内按任务类型统计完成数量。
 */
public class XmUserTaskTypeCountVo implements Serializable
{
    private static final long serialVersionUID = 1L;

    private String userId;

    private String taskType;

    private Long count;

    public XmUserTaskTypeCountVo()
    {
    }

    public XmUserTaskTypeCountVo(String userId, String taskType, Long count)
    {
        this.userId = userId;
        this.taskType = taskType;
        this.count = count;
    }

    public String getUserId()
    {
        return userId;
    }

    public void setUserId(String userId)
    {
        this.userId = userId;
    }

    public String getTaskType()
    {
        return taskType;
    }

    public void setTaskType(String taskType)
    {
        this.taskType = taskType;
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
