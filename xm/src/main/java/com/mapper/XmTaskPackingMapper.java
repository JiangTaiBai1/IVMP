package com.mapper;

import java.util.List;
import com.domain.*;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
/**
 * 打包任务Mapper接口
 * 
 * @author HanderHuo
 * @date 2026-02-13
 */
@Mapper

public interface XmTaskPackingMapper 
{
    /**
     * 查询打包任务
     * 
     * @param detailId 打包任务主键
     * @return 打包任务
     */
    public XmTaskPacking selectXmTaskPackingByDetailId(String detailId);

    /**
     * 查询打包任务列表
     * 
     * @param xmTaskPacking 打包任务
     * @return 打包任务集合
     */
    public List<XmTaskPacking> selectXmTaskPackingList(XmTaskPacking xmTaskPacking);

    /**
     * 新增打包任务
     * 
     * @param xmTaskPacking 打包任务
     * @return 结果
     */
    public int insertXmTaskPacking(XmTaskPacking xmTaskPacking);

    /**
     * 修改打包任务
     * 
     * @param xmTaskPacking 打包任务
     * @return 结果
     */
    public int updateXmTaskPacking(XmTaskPacking xmTaskPacking);

    /**
     * 删除打包任务
     * 
     * @param detailId 打包任务主键
     * @return 结果
     */
    public int deleteXmTaskPackingByDetailId(String detailId);

    /**
     * 批量删除打包任务
     * 
     * @param detailIds 需要删除的数据主键集合
     * @return 结果
     */
    public int deleteXmTaskPackingByDetailIds(String[] detailIds);
}
