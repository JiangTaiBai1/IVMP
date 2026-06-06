package com.mapper;

import java.util.List;
import com.domain.XmVehicle;
import org.apache.ibatis.annotations.Mapper;

/**
 * 车辆信息Mapper接口
 *
 * @author HanderHuo
 * @date 2026-05-28
 */
@Mapper
public interface XmVehicleMapper
{
    /**
     * 查询车辆信息
     *
     * @param vehicleId 车辆信息主键
     * @return 车辆信息
     */
    public XmVehicle selectXmVehicleByVehicleId(String vehicleId);

    /**
     * 查询车辆信息列表
     *
     * @param xmVehicle 车辆信息
     * @return 车辆信息集合
     */
    public List<XmVehicle> selectXmVehicleList(XmVehicle xmVehicle);

    /**
     * 新增车辆信息
     *
     * @param xmVehicle 车辆信息
     * @return 结果
     */
    public int insertXmVehicle(XmVehicle xmVehicle);

    /**
     * 修改车辆信息
     *
     * @param xmVehicle 车辆信息
     * @return 结果
     */
    public int updateXmVehicle(XmVehicle xmVehicle);

    /**
     * 删除车辆信息
     *
     * @param vehicleId 车辆信息主键
     * @return 结果
     */
    public int deleteXmVehicleByVehicleId(String vehicleId);

    /**
     * 批量删除车辆信息
     *
     * @param vehicleIds 需要删除的数据主键集合
     * @return 结果
     */
    public int deleteXmVehicleByVehicleIds(String[] vehicleIds);
}
