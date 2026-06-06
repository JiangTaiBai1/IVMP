package com.mapper;

import java.util.List;
import com.domain.XmFruitSortingRough;
import org.apache.ibatis.annotations.Mapper;

/**
 * 水果分拣（粗分）Mapper接口
 * 
 * @author HanderHuo
 * @date 2026-02-13
 */
@Mapper

public interface XmFruitSortingRoughMapper 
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
     * 删除水果分拣（粗分）
     * 
     * @param roughId 水果分拣（粗分）主键
     * @return 结果
     */
    public int deleteXmFruitSortingRoughByRoughId(String roughId);

    /**
     * 批量删除水果分拣（粗分）
     * 
     * @param roughIds 需要删除的数据主键集合
     * @return 结果
     */
    public int deleteXmFruitSortingRoughByRoughIds(String[] roughIds);
}
