package com.mapper;

import java.util.List;
import com.domain.*;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

/**
 * 运输回单/签收（POD）Mapper接口
 */
@Mapper

public interface XmTransportPodMapper
{
    XmTransportPod selectXmTransportPodByPodId(@Param("podId") String podId);

    XmTransportPod selectXmTransportPodByTransportTaskId(@Param("transportTaskId") String transportTaskId);

    List<XmTransportPod> selectXmTransportPodList(XmTransportPod xmTransportPod);

    int insertXmTransportPod(XmTransportPod xmTransportPod);

    int updateXmTransportPod(XmTransportPod xmTransportPod);

    int deleteXmTransportPodByPodId(@Param("podId") String podId);

    int deleteXmTransportPodByPodIds(String[] podIds);
}
