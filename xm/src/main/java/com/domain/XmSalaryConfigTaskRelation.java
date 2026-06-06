package com.domain;

import com.common.BaseEntity;
import com.common.Excel;
import org.apache.commons.lang3.builder.ToStringBuilder;
import org.apache.commons.lang3.builder.ToStringStyle;

/**
 * 薪资配置-任务关联对象 xm_salary_config_task_relation
 * 
 * @author HanderHuo
 * @date 2026-02-13
 */
public class XmSalaryConfigTaskRelation extends BaseEntity
{
    private static final long serialVersionUID = 1L;

    /** 关联ID */
    private Long id;

    /** 关联配置ID */
    @Excel(name = "关联配置ID")
    private String configId;

    /** 任务类型 */
    @Excel(name = "任务类型")
    private String taskType;

    public void setId(Long id) 
    {
        this.id = id;
    }

    public Long getId() 
    {
        return id;
    }

    public void setConfigId(String configId) 
    {
        this.configId = configId;
    }

    public String getConfigId() 
    {
        return configId;
    }

    public void setTaskType(String taskType) 
    {
        this.taskType = taskType;
    }

    public String getTaskType() 
    {
        return taskType;
    }

    @Override
    public String toString() {
        return new ToStringBuilder(this,ToStringStyle.MULTI_LINE_STYLE)
            .append("id", getId())
            .append("configId", getConfigId())
            .append("taskType", getTaskType())
            .append("createTime", getCreateTime())
            .toString();
    }
}
