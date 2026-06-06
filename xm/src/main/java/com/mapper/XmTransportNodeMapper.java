package com.mapper;

import java.util.List;
import com.domain.*;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

/**
 * 运输节点（时间轴）Mapper接口
 */
@Mapper

public interface XmTransportNodeMapper
{
    XmTransportNode selectXmTransportNodeByNodeId(@Param("nodeId") String nodeId);

    List<XmTransportNode> selectXmTransportNodeList(XmTransportNode xmTransportNode);

    int insertXmTransportNode(XmTransportNode xmTransportNode);

    int updateXmTransportNode(XmTransportNode xmTransportNode);

    int deleteXmTransportNodeByNodeId(@Param("nodeId") String nodeId);

    int deleteXmTransportNodeByNodeIds(String[] nodeIds);
}
