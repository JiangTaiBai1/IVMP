package com.service;

import com.domain.*;
import com.domain.vo.*;

import java.util.Date;
import java.util.List;
import java.util.Map;

/**
 * 运输节点（时间轴）Service接口
 */
public interface IXmTransportNodeService
{
    XmTransportNode selectXmTransportNodeByNodeId(String nodeId);

    List<XmTransportNode> selectXmTransportNodeList(XmTransportNode xmTransportNode);

    int insertXmTransportNode(XmTransportNode xmTransportNode);

    int updateXmTransportNode(XmTransportNode xmTransportNode);

    int deleteXmTransportNodeByNodeIds(String[] nodeIds);

    int deleteXmTransportNodeByNodeId(String nodeId);
}
