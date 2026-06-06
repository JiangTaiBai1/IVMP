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
public class XmPackingBoxServiceImpl implements IXmPackingBoxService
{
    @Autowired
    private XmPackingBoxMapper xmPackingBoxMapper;

    @Override
    public XmPackingBox selectXmPackingBoxByBoxId(String boxId)
    {
        return xmPackingBoxMapper.selectXmPackingBoxByBoxId(boxId);
    }

    @Override
    public XmPackingBox selectXmPackingBoxByBoxCode(String boxCode)
    {
        return xmPackingBoxMapper.selectXmPackingBoxByBoxCode(boxCode);
    }

    @Override
    public List<XmPackingBox> selectXmPackingBoxList(XmPackingBox xmPackingBox)
    {
        return xmPackingBoxMapper.selectXmPackingBoxList(xmPackingBox);
    }

    @Override
    public int insertXmPackingBox(XmPackingBox xmPackingBox)
    {
        Date now = new Date();
        if (xmPackingBox.getBoxId() == null || xmPackingBox.getBoxId().isEmpty())
        {
            xmPackingBox.setBoxId(IdUtils.fastUUID());
        }
        if (xmPackingBox.getCreateTime() == null)
        {
            xmPackingBox.setCreateTime(now);
        }
        if (xmPackingBox.getUpdateTime() == null)
        {
            xmPackingBox.setUpdateTime(now);
        }
        return xmPackingBoxMapper.insertXmPackingBox(xmPackingBox);
    }

    @Override
    public int updateXmPackingBox(XmPackingBox xmPackingBox)
    {
        xmPackingBox.setUpdateTime(new Date());
        return xmPackingBoxMapper.updateXmPackingBox(xmPackingBox);
    }

    @Override
    public int deleteXmPackingBoxByBoxIds(String[] boxIds)
    {
        return xmPackingBoxMapper.deleteXmPackingBoxByBoxIds(boxIds);
    }

    @Override
    public int deleteXmPackingBoxByBoxId(String boxId)
    {
        return xmPackingBoxMapper.deleteXmPackingBoxByBoxId(boxId);
    }
}
