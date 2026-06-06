package com.mapper;

import java.util.List;
import com.domain.XmLandPlot;
import org.apache.ibatis.annotations.Mapper;

/**
 * 地块信息Mapper接口
 *
 * @author HanderHuo
 * @date 2026-05-29
 */
@Mapper
public interface XmLandPlotMapper
{
    /**
     * 查询地块信息
     *
     * @param plotId 地块信息主键
     * @return 地块信息
     */
    public XmLandPlot selectXmLandPlotByPlotId(String plotId);

    /**
     * 查询地块信息列表
     *
     * @param xmLandPlot 地块信息
     * @return 地块信息集合
     */
    public List<XmLandPlot> selectXmLandPlotList(XmLandPlot xmLandPlot);

    /**
     * 新增地块信息
     *
     * @param xmLandPlot 地块信息
     * @return 结果
     */
    public int insertXmLandPlot(XmLandPlot xmLandPlot);

    /**
     * 修改地块信息
     *
     * @param xmLandPlot 地块信息
     * @return 结果
     */
    public int updateXmLandPlot(XmLandPlot xmLandPlot);

    /**
     * 删除地块信息
     *
     * @param plotId 地块信息主键
     * @return 结果
     */
    public int deleteXmLandPlotByPlotId(String plotId);

    /**
     * 批量删除地块信息
     *
     * @param plotIds 需要删除的数据主键集合
     * @return 结果
     */
    public int deleteXmLandPlotByPlotIds(String[] plotIds);
}
