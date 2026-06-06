package com.service;

import com.domain.*;
import com.domain.vo.*;

import java.util.Date;
import java.util.List;
import java.util.Map;
/**
 * 物流Service接口
 * 
 * @author HanderHuo
 * @date 2026-02-13
 */
public interface IXmLogisticsService 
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
     * 批量删除物流
     * 
     * @param logisticsIds 需要删除的物流主键集合
     * @return 结果
     */
    public int deleteXmLogisticsByLogisticsIds(String[] logisticsIds);

    /**
     * 删除物流信息
     * 
     * @param logisticsId 物流主键
     * @return 结果
     */
    public int deleteXmLogisticsByLogisticsId(String logisticsId);

    public Map<String, Object> getLogisticsStatistics();
}
