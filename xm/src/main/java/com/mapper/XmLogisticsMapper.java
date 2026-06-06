package com.mapper;

import com.domain.XmLogistics;
import org.apache.ibatis.annotations.Mapper;

import java.util.List;
import java.util.Map;

/**
 * 物流Mapper接口
 * 
 * @author HanderHuo
 * @date 2026-02-13
 */
@Mapper

public interface XmLogisticsMapper 
{
    /**
     * 查询物流
     * 
     * @param logisticsId 物流主键
     * @return 物流
     */
    public XmLogistics selectXmLogisticsByLogisticsId(String logisticsId);

    /**
     * 查询物流列表
     * 
     * @param xmLogistics 物流
     * @return 物流集合
     */
    public List<XmLogistics> selectXmLogisticsList(XmLogistics xmLogistics);

    /**
     * 新增物流
     * 
     * @param xmLogistics 物流
     * @return 结果
     */
    public int insertXmLogistics(XmLogistics xmLogistics);

    /**
     * 修改物流
     * 
     * @param xmLogistics 物流
     * @return 结果
     */
    public int updateXmLogistics(XmLogistics xmLogistics);

    /**
     * 删除物流
     * 
     * @param logisticsId 物流主键
     * @return 结果
     */
    public int deleteXmLogisticsByLogisticsId(String logisticsId);

    /**
     * 批量删除物流
     * 
     * @param logisticsIds 需要删除的数据主键集合
     * @return 结果
     */
    public int deleteXmLogisticsByLogisticsIds(String[] logisticsIds);

    public Map<String, Object> getLogisticsStatistics();
}
