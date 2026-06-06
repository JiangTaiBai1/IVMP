package com.service;

import com.domain.*;
import com.domain.vo.*;

import java.util.Date;
import java.util.List;
import java.util.Map;

/**
 * 运输回单/签收（POD）Service接口
 */
public interface IXmTransportPodService
{
    XmTransportPod selectXmTransportPodByPodId(String podId);

    XmTransportPod selectXmTransportPodByTransportTaskId(String transportTaskId);

    List<XmTransportPod> selectXmTransportPodList(XmTransportPod xmTransportPod);

    /**
     * 保存回单：若同 transportTaskId 已存在则更新，否则新增
     */
    int saveXmTransportPod(XmTransportPod xmTransportPod);

    int insertXmTransportPod(XmTransportPod xmTransportPod);

    int updateXmTransportPod(XmTransportPod xmTransportPod);

    int deleteXmTransportPodByPodIds(String[] podIds);

    int deleteXmTransportPodByPodId(String podId);
}
