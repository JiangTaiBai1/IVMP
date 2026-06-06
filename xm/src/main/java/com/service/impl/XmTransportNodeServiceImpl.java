package com.service.impl;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.Date;
import java.util.List;

import com.common.*;
import com.domain.*;
import com.domain.vo.*;
import com.mapper.*;
import com.service.*;

import org.springframework.transaction.annotation.Transactional;
import com.service.IXmConsumableUsageService;
import com.service.IXmSysUserService;
import com.utils.DateUtils;
import com.utils.*;
import com.utils.StringUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import com.utils.SecurityUtils;

@Service
public class XmTransportNodeServiceImpl implements IXmTransportNodeService
{
    @Autowired
    private XmTransportNodeMapper xmTransportNodeMapper;

    @Override
    public XmTransportNode selectXmTransportNodeByNodeId(String nodeId)
    {
        return xmTransportNodeMapper.selectXmTransportNodeByNodeId(nodeId);
    }

    @Override
    public List<XmTransportNode> selectXmTransportNodeList(XmTransportNode xmTransportNode)
    {
        return xmTransportNodeMapper.selectXmTransportNodeList(xmTransportNode);
    }

    @Override
    public int insertXmTransportNode(XmTransportNode xmTransportNode)
    {
        Date now = new Date();
        if (StringUtils.isEmpty(xmTransportNode.getNodeId()))
        {
            xmTransportNode.setNodeId(IdUtils.fastUUID());
        }
        if (xmTransportNode.getNodeTime() == null)
        {
            xmTransportNode.setNodeTime(now);
        }
        if (xmTransportNode.getCreateTime() == null)
        {
            xmTransportNode.setCreateTime(now);
        }
        if (xmTransportNode.getUpdateTime() == null)
        {
            xmTransportNode.setUpdateTime(now);
        }
        return xmTransportNodeMapper.insertXmTransportNode(xmTransportNode);
    }

    @Override
    public int updateXmTransportNode(XmTransportNode xmTransportNode)
    {
        xmTransportNode.setUpdateTime(new Date());
        return xmTransportNodeMapper.updateXmTransportNode(xmTransportNode);
    }

    @Override
    public int deleteXmTransportNodeByNodeIds(String[] nodeIds)
    {
        return xmTransportNodeMapper.deleteXmTransportNodeByNodeIds(nodeIds);
    }

    @Override
    public int deleteXmTransportNodeByNodeId(String nodeId)
    {
        return xmTransportNodeMapper.deleteXmTransportNodeByNodeId(nodeId);
    }
}
