package com.mapper;

import java.util.List;
import com.domain.*;
import org.apache.ibatis.annotations.Mapper;

/**
 * 薪资配置-任务关联Mapper接口
 * 
 * @author HanderHuo
 * @date 2026-02-13
 */
@Mapper

public interface XmSalaryConfigTaskRelationMapper 
{
    /**
     * 查询薪资配置-任务关联
     * 
     * @param id 薪资配置-任务关联主键
     * @return 薪资配置-任务关联
     */
    public XmSalaryConfigTaskRelation selectXmSalaryConfigTaskRelationById(Long id);

    /**
     * 查询薪资配置-任务关联列表
     * 
     * @param xmSalaryConfigTaskRelation 薪资配置-任务关联
     * @return 薪资配置-任务关联集合
     */
    public List<XmSalaryConfigTaskRelation> selectXmSalaryConfigTaskRelationList(XmSalaryConfigTaskRelation xmSalaryConfigTaskRelation);

    /**
     * 新增薪资配置-任务关联
     * 
     * @param xmSalaryConfigTaskRelation 薪资配置-任务关联
     * @return 结果
     */
    public int insertXmSalaryConfigTaskRelation(XmSalaryConfigTaskRelation xmSalaryConfigTaskRelation);

    /**
     * 修改薪资配置-任务关联
     * 
     * @param xmSalaryConfigTaskRelation 薪资配置-任务关联
     * @return 结果
     */
    public int updateXmSalaryConfigTaskRelation(XmSalaryConfigTaskRelation xmSalaryConfigTaskRelation);

    /**
     * 删除薪资配置-任务关联
     * 
     * @param id 薪资配置-任务关联主键
     * @return 结果
     */
    public int deleteXmSalaryConfigTaskRelationById(Long id);

    /**
     * 批量删除薪资配置-任务关联
     * 
     * @param ids 需要删除的数据主键集合
     * @return 结果
     */
    public int deleteXmSalaryConfigTaskRelationByIds(Long[] ids);
}
