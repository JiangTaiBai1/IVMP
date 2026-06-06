package com.mapper;

import java.util.List;
import com.domain.vo.*;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

/**
 * 打包+搬运+运输闭环聚合 Mapper
 */
@Mapper

public interface XmTransportChainAggregationMapper
{
    List<XmPackingBoxDetailVo> selectBoxesByTransportTaskId(@Param("transportTaskId") String transportTaskId);

    List<XmBoxHandoverScanDetailVo> selectHandoverScansByTransportTaskId(@Param("transportTaskId") String transportTaskId);

    List<XmTransportNodeDetailVo> selectNodesByTransportTaskId(@Param("transportTaskId") String transportTaskId);

    XmTransportPodDetailVo selectPodByTransportTaskId(@Param("transportTaskId") String transportTaskId);
}
