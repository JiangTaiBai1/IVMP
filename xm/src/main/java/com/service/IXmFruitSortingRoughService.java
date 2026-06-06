package com.service;

import com.domain.*;
import com.domain.vo.*;

import java.util.Date;
import java.util.List;
import java.util.Map;

/**
 * 水果分拣（粗分）Service接口
 * 
 * @author HanderHuo
 * @date 2026-02-13
 */
public interface IXmFruitSortingRoughService 
{
    /**
     * 查询水果分拣（粗分）
     * 
     * @param roughId 水果分拣（粗分）主键
     * @return 水果分拣（粗分）
     */
    public XmFruitSortingRough selectXmFruitSortingRoughByRoughId(String roughId);

    /**
     * 查询水果分拣（粗分）列表
     * 
     * @param xmFruitSortingRough 水果分拣（粗分）
     * @return 水果分拣（粗分）集合
     */
    public List<XmFruitSortingRough> selectXmFruitSortingRoughList(XmFruitSortingRough xmFruitSortingRough);

    /**
     * 新增水果分拣（粗分）
     * 
     * @param xmFruitSortingRough 水果分拣（粗分）
     * @return 结果
     */
    public int insertXmFruitSortingRough(XmFruitSortingRough xmFruitSortingRough);

    /**
     * 修改水果分拣（粗分）
     * 
     * @param xmFruitSortingRough 水果分拣（粗分）
     * @return 结果
     */
    public int updateXmFruitSortingRough(XmFruitSortingRough xmFruitSortingRough);

    /**
     * 批量删除水果分拣（粗分）
     * 
     * @param roughIds 需要删除的水果分拣（粗分）主键集合
     * @return 结果
     */
    public int deleteXmFruitSortingRoughByRoughIds(String[] roughIds);

    /**
     * 删除水果分拣（粗分）信息
     * 
     * @param roughId 水果分拣（粗分）主键
     * @return 结果
     */
    public int deleteXmFruitSortingRoughByRoughId(String roughId);
}
