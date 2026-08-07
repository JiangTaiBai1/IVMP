package com.mapper;

import java.util.List;
import java.util.Map;
import com.domain.*;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

/**
 * 员工-任务关联Mapper接口
 * 
 * @author HanderHuo
 * @date 2026-02-13
 */
@Mapper

public interface XmUserTaskRelationMapper 
{
    /**
     * 查询员工-任务关联
     * 
     * @param id 员工-任务关联主键
     * @return 员工-任务关联
     */
    public XmUserTaskRelation selectXmUserTaskRelationById(Long id);

    /**
     * 查询员工-任务关联列表
     * 
     * @param xmUserTaskRelation 员工-任务关联
     * @return 员工-任务关联集合
     */
    public List<XmUserTaskRelation> selectXmUserTaskRelationList(XmUserTaskRelation xmUserTaskRelation);

    /**
     * 新增员工-任务关联
     * 
     * @param xmUserTaskRelation 员工-任务关联
     * @return 结果
     */
    public int insertXmUserTaskRelation(XmUserTaskRelation xmUserTaskRelation);

    /**
     * 修改员工-任务关联
     * 
     * @param xmUserTaskRelation 员工-任务关联
     * @return 结果
     */
    public int updateXmUserTaskRelation(XmUserTaskRelation xmUserTaskRelation);

    /**
     * 删除员工-任务关联
     * 
     * @param id 员工-任务关联主键
     * @return 结果
     */
    public int deleteXmUserTaskRelationById(Long id);

    /**
     * 批量删除员工-任务关联
     * 
     * @param ids 需要删除的数据主键集合
     * @return 结果
     */
    public int deleteXmUserTaskRelationByIds(Long[] ids);
    /**
     * 按人员分组查询任务进度（JOIN xm_task_allocation）
     * 
     * @return 人员进度列表（workerId, workerName, totalTasks, completedTasks, totalWeight, avgCompletionRate）
     */
    public List<Map<String, Object>> selectProgressByPerson();}
