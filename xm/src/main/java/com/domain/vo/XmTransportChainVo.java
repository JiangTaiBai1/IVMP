package com.domain.vo;

import java.util.List;

/**
 * 打包+搬运+运输闭环聚合：箱单→扫码交接→运输节点→回单
 */
public class XmTransportChainVo
{
    private String transportTaskId;
    private List<XmPackingBoxDetailVo> boxes;
    private List<XmBoxHandoverScanDetailVo> handovers;
    private List<XmTransportNodeDetailVo> nodes;
    private XmTransportPodDetailVo pod;

    public String getTransportTaskId()
    {
        return transportTaskId;
    }

    public void setTransportTaskId(String transportTaskId)
    {
        this.transportTaskId = transportTaskId;
    }

    public List<XmPackingBoxDetailVo> getBoxes()
    {
        return boxes;
    }

    public void setBoxes(List<XmPackingBoxDetailVo> boxes)
    {
        this.boxes = boxes;
    }

    public List<XmBoxHandoverScanDetailVo> getHandovers()
    {
        return handovers;
    }

    public void setHandovers(List<XmBoxHandoverScanDetailVo> handovers)
    {
        this.handovers = handovers;
    }

    public List<XmTransportNodeDetailVo> getNodes()
    {
        return nodes;
    }

    public void setNodes(List<XmTransportNodeDetailVo> nodes)
    {
        this.nodes = nodes;
    }

    public XmTransportPodDetailVo getPod()
    {
        return pod;
    }

    public void setPod(XmTransportPodDetailVo pod)
    {
        this.pod = pod;
    }
}
