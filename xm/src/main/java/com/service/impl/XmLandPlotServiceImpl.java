package com.service.impl;

import java.util.List;
import com.domain.XmLandPlot;
import com.mapper.XmLandPlotMapper;
import com.service.IXmLandPlotService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

/**
 * 地块信息Service业务层处理
 *
 * @author HanderHuo
 * @date 2026-05-29
 */
@Service
public class XmLandPlotServiceImpl implements IXmLandPlotService
{
    @Autowired
    private XmLandPlotMapper xmLandPlotMapper;

    /**
     * 查询地块信息
     *
     * @param plotId 地块信息主键
     * @return 地块信息
     */
    @Override
    public XmLandPlot selectXmLandPlotByPlotId(String plotId)
    {
        return xmLandPlotMapper.selectXmLandPlotByPlotId(plotId);
    }

    /**
     * 查询地块信息列表
     *
     * @param xmLandPlot 地块信息
     * @return 地块信息
     */
    @Override
    public List<XmLandPlot> selectXmLandPlotList(XmLandPlot xmLandPlot)
    {
        return xmLandPlotMapper.selectXmLandPlotList(xmLandPlot);
    }

    /**
     * 新增地块信息
     *
     * @param xmLandPlot 地块信息
     * @return 结果
     */
    @Override
    public int insertXmLandPlot(XmLandPlot xmLandPlot)
    {
        return xmLandPlotMapper.insertXmLandPlot(xmLandPlot);
    }

    /**
     * 修改地块信息
     *
     * @param xmLandPlot 地块信息
     * @return 结果
     */
    @Override
    public int updateXmLandPlot(XmLandPlot xmLandPlot)
    {
        return xmLandPlotMapper.updateXmLandPlot(xmLandPlot);
    }

    /**
     * 批量删除地块信息
     *
     * @param plotIds 需要删除的数据主键集合
     * @return 结果
     */
    @Override
    public int deleteXmLandPlotByPlotIds(String[] plotIds)
    {
        return xmLandPlotMapper.deleteXmLandPlotByPlotIds(plotIds);
    }

    /**
     * 删除地块信息信息
     *
     * @param plotId 地块信息主键
     * @return 结果
     */
    @Override
    public int deleteXmLandPlotByPlotId(String plotId)
    {
        return xmLandPlotMapper.deleteXmLandPlotByPlotId(plotId);
    }
}
