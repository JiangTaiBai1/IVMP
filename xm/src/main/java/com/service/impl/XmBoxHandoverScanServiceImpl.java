package com.service.impl;

import java.util.Date;
import java.util.List;

import com.common.ServiceException;
import com.domain.XmBoxHandoverScan;
import com.domain.XmPackingBox;
import com.mapper.XmBoxHandoverScanMapper;
import com.mapper.XmPackingBoxMapper;
import com.service.IXmBoxHandoverScanService;

import com.utils.IdUtils;
import com.utils.StringUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;



@Service
public class XmBoxHandoverScanServiceImpl implements IXmBoxHandoverScanService
{
    @Autowired
    private XmBoxHandoverScanMapper xmBoxHandoverScanMapper;

    @Autowired
    private XmPackingBoxMapper xmPackingBoxMapper;

    @Override
    public XmBoxHandoverScan selectXmBoxHandoverScanByScanId(String scanId)
    {
        return xmBoxHandoverScanMapper.selectXmBoxHandoverScanByScanId(scanId);
    }

    @Override
    public List<XmBoxHandoverScan> selectXmBoxHandoverScanList(XmBoxHandoverScan xmBoxHandoverScan)
    {
        return xmBoxHandoverScanMapper.selectXmBoxHandoverScanList(xmBoxHandoverScan);
    }

    @Override
    public int handoverScan(XmBoxHandoverScan xmBoxHandoverScan)
    {
        if (xmBoxHandoverScan == null || StringUtils.isEmpty(xmBoxHandoverScan.getBoxCode()))
        {
            throw new ServiceException("箱码不能为空");
        }

        XmPackingBox box = xmPackingBoxMapper.selectXmPackingBoxByBoxCode(xmBoxHandoverScan.getBoxCode());
        if (box == null)
        {
            throw new ServiceException("箱码未建档，请先创建箱单记录：" + xmBoxHandoverScan.getBoxCode());
        }

        if (StringUtils.isEmpty(xmBoxHandoverScan.getBoxId()))
        {
            xmBoxHandoverScan.setBoxId(box.getBoxId());
        }
        if (StringUtils.isEmpty(xmBoxHandoverScan.getTaskId()))
        {
            xmBoxHandoverScan.setTaskId(box.getTaskId());
        }

        int rows = insertXmBoxHandoverScan(xmBoxHandoverScan);

        // 同步更新箱单当前持有人/状态（仅做最小闭环联动）
        if (!StringUtils.isEmpty(xmBoxHandoverScan.getToUserId()))
        {
            XmPackingBox updateBox = new XmPackingBox();
            updateBox.setBoxId(box.getBoxId());
            updateBox.setCurrentHolderUserId(xmBoxHandoverScan.getToUserId());
            updateBox.setBoxStatus(mapBoxStatusByScanType(xmBoxHandoverScan.getScanType()));
            updateBox.setUpdateTime(new Date());
            xmPackingBoxMapper.updateXmPackingBox(updateBox);
        }

        return rows;
    }

    private String mapBoxStatusByScanType(String scanType)
    {
        if (StringUtils.isEmpty(scanType))
        {
            return "HANDED_OVER";
        }
        String normalized = scanType.trim().toUpperCase();
        if ("LOAD".equals(normalized))
        {
            return "IN_TRANSIT";
        }
        if ("UNLOAD".equals(normalized) || "ARRIVE".equals(normalized))
        {
            return "ARRIVED";
        }
        if ("DELIVER".equals(normalized) || "SIGN".equals(normalized))
        {
            return "DELIVERED";
        }
        return "HANDED_OVER";
    }

    @Override
    public int insertXmBoxHandoverScan(XmBoxHandoverScan xmBoxHandoverScan)
    {
        Date now = new Date();
        if (StringUtils.isEmpty(xmBoxHandoverScan.getScanId()))
        {
            xmBoxHandoverScan.setScanId(IdUtils.fastUUID());
        }
        if (xmBoxHandoverScan.getScanTime() == null)
        {
            xmBoxHandoverScan.setScanTime(now);
        }
        if (xmBoxHandoverScan.getCreateTime() == null)
        {
            xmBoxHandoverScan.setCreateTime(now);
        }
        if (xmBoxHandoverScan.getUpdateTime() == null)
        {
            xmBoxHandoverScan.setUpdateTime(now);
        }
        return xmBoxHandoverScanMapper.insertXmBoxHandoverScan(xmBoxHandoverScan);
    }

    @Override
    public int updateXmBoxHandoverScan(XmBoxHandoverScan xmBoxHandoverScan)
    {
        xmBoxHandoverScan.setUpdateTime(new Date());
        return xmBoxHandoverScanMapper.updateXmBoxHandoverScan(xmBoxHandoverScan);
    }

    @Override
    public int deleteXmBoxHandoverScanByScanIds(String[] scanIds)
    {
        return xmBoxHandoverScanMapper.deleteXmBoxHandoverScanByScanIds(scanIds);
    }

    @Override
    public int deleteXmBoxHandoverScanByScanId(String scanId)
    {
        return xmBoxHandoverScanMapper.deleteXmBoxHandoverScanByScanId(scanId);
    }
}
