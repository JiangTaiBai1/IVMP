package com.mapper;

import com.domain.XmScanHandover;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.Date;
import java.util.List;

/**
 * 扫码交接记录 Mapper
 */
@Mapper
public interface XmScanHandoverMapper
{
    /**
     * 新增扫码交接记录
     */
    int insertXmScanHandover(XmScanHandover xmScanHandover);

    /**
     * 查询扫码交接记录列表
     */
    List<XmScanHandover> selectXmScanHandoverList(XmScanHandover xmScanHandover);

    /**
     * 根据交接ID查询扫码交接记录
     */
    XmScanHandover selectXmScanHandoverByHandoverId(String handoverId);

    /**
     * 根据任务分配ID查询交接记录
     */
    List<XmScanHandover> selectByAllocationId(@Param("allocationId") String allocationId);

    /**
     * 根据扫码码值查询交接记录
     */
    XmScanHandover selectByScanCode(@Param("scanCode") String scanCode);

    /**
     * 根据时间范围查询交接记录
     */
    List<XmScanHandover> selectByTimeRange(@Param("startTime") Date startTime, @Param("endTime") Date endTime);

    /**
     * 更新扫码交接记录
     */
    int updateXmScanHandover(XmScanHandover xmScanHandover);

    /**
     * 删除扫码交接记录
     */
    int deleteXmScanHandoverByHandoverId(String handoverId);

    /**
     * 批量删除扫码交接记录
     */
    int deleteXmScanHandoverByHandoverIds(@Param("handoverIds") String[] handoverIds);
}