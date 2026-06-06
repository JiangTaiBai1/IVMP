package com.mapper;

import com.domain.XmFruitSortingResult;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;

/**
 * 分果结果Mapper接口
 */
@Mapper

public interface XmFruitSortingResultMapper
{
    public XmFruitSortingResult selectXmFruitSortingResultByResultId(String resultId);

    public List<XmFruitSortingResult> selectXmFruitSortingResultList(XmFruitSortingResult xmFruitSortingResult);

    public int insertXmFruitSortingResult(XmFruitSortingResult xmFruitSortingResult);

    public int updateXmFruitSortingResult(XmFruitSortingResult xmFruitSortingResult);

    public int deleteXmFruitSortingResultByResultId(String resultId);

    public int deleteXmFruitSortingResultByResultIds(String[] resultIds);

    /**
     * 根据任务ID查询分果结果
     */
    public List<XmFruitSortingResult> selectByTaskId(@Param("taskId") String taskId);
}