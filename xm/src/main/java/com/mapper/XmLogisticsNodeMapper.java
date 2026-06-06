package com.mapper;

import com.domain.XmLogisticsNode;
import org.apache.ibatis.annotations.Mapper;

import java.util.List;

/**
 * 物流节点Mapper接口
 */
@Mapper

public interface XmLogisticsNodeMapper
{
    public XmLogisticsNode selectXmLogisticsNodeByNodeId(String nodeId);

    public List<XmLogisticsNode> selectXmLogisticsNodeList(XmLogisticsNode xmLogisticsNode);

    public int insertXmLogisticsNode(XmLogisticsNode xmLogisticsNode);

    public int updateXmLogisticsNode(XmLogisticsNode xmLogisticsNode);

    public int deleteXmLogisticsNodeByNodeId(String nodeId);

    public int deleteXmLogisticsNodeByNodeIds(String[] nodeIds);
}
