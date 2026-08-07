package com.service;

import com.domain.*;
import com.domain.vo.*;

import java.util.Date;
import java.util.List;
import java.util.Map;

/**
 * 员工-任务关联Service接口
 * 
 * @author HanderHuo
 * @date 2026-02-13
 */
public interface IXmUserTaskRelationService 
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
     * 批量删除员工-任务关联
     * 
     * @param ids 需要删除的员工-任务关联主键集合
     * @return 结果
     */
    public int deleteXmUserTaskRelationByIds(Long[] ids);

    /**
     * 删除员工-任务关联信息
     * 
     * @param id 员工-任务关联主键
     * @return 结果
     */
    public int deleteXmUserTaskRelationById(Long id);

    /**
     * 按人员分组查询任务进度（动态数据）
     * JOIN xm_task_allocation 获取实时进度、完成率等
     * 
     * @return 人员进度列表
     */
    public List<Map<String, Object>> selectProgressByPerson();
}
