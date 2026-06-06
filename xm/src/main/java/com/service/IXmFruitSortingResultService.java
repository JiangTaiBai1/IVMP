package com.service;

import com.domain.*;
import com.domain.vo.*;

import java.util.Date;
import java.util.List;
import java.util.Map;

/**
 * 分果结果Service接口
 */
public interface IXmFruitSortingResultService
{
    public XmFruitSortingResult selectXmFruitSortingResultByResultId(String resultId);

    public List<XmFruitSortingResult> selectXmFruitSortingResultList(XmFruitSortingResult xmFruitSortingResult);

    public int insertXmFruitSortingResult(XmFruitSortingResult xmFruitSortingResult);

    public int updateXmFruitSortingResult(XmFruitSortingResult xmFruitSortingResult);

    public int deleteXmFruitSortingResultByResultIds(String[] resultIds);

    public int deleteXmFruitSortingResultByResultId(String resultId);
}
