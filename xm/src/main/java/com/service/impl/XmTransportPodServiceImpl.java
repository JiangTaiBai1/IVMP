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
public class XmTransportPodServiceImpl implements IXmTransportPodService
{
    @Autowired
    private XmTransportPodMapper xmTransportPodMapper;

    @Override
    public XmTransportPod selectXmTransportPodByPodId(String podId)
    {
        return xmTransportPodMapper.selectXmTransportPodByPodId(podId);
    }

    @Override
    public XmTransportPod selectXmTransportPodByTransportTaskId(String transportTaskId)
    {
        return xmTransportPodMapper.selectXmTransportPodByTransportTaskId(transportTaskId);
    }

    @Override
    public List<XmTransportPod> selectXmTransportPodList(XmTransportPod xmTransportPod)
    {
        return xmTransportPodMapper.selectXmTransportPodList(xmTransportPod);
    }

    @Override
    public int saveXmTransportPod(XmTransportPod xmTransportPod)
    {
        if (xmTransportPod == null || StringUtils.isEmpty(xmTransportPod.getTransportTaskId()))
        {
            return 0;
        }
        XmTransportPod existing = xmTransportPodMapper.selectXmTransportPodByTransportTaskId(xmTransportPod.getTransportTaskId());
        if (existing == null)
        {
            return insertXmTransportPod(xmTransportPod);
        }
        xmTransportPod.setPodId(existing.getPodId());
        return updateXmTransportPod(xmTransportPod);
    }

    @Override
    public int insertXmTransportPod(XmTransportPod xmTransportPod)
    {
        Date now = new Date();
        if (StringUtils.isEmpty(xmTransportPod.getPodId()))
        {
            xmTransportPod.setPodId(IdUtils.fastUUID());
        }
        if (xmTransportPod.getCreateTime() == null)
        {
            xmTransportPod.setCreateTime(now);
        }
        if (xmTransportPod.getUpdateTime() == null)
        {
            xmTransportPod.setUpdateTime(now);
        }
        return xmTransportPodMapper.insertXmTransportPod(xmTransportPod);
    }

    @Override
    public int updateXmTransportPod(XmTransportPod xmTransportPod)
    {
        xmTransportPod.setUpdateTime(new Date());
        return xmTransportPodMapper.updateXmTransportPod(xmTransportPod);
    }

    @Override
    public int deleteXmTransportPodByPodIds(String[] podIds)
    {
        return xmTransportPodMapper.deleteXmTransportPodByPodIds(podIds);
    }

    @Override
    public int deleteXmTransportPodByPodId(String podId)
    {
        return xmTransportPodMapper.deleteXmTransportPodByPodId(podId);
    }
}
