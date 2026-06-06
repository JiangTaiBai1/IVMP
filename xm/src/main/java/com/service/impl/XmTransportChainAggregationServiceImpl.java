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
public class XmTransportChainAggregationServiceImpl implements IXmTransportChainAggregationService
{
    @Autowired
    private XmTransportChainAggregationMapper xmTransportChainAggregationMapper;

    @Override
    public XmTransportChainVo getTransportChain(String transportTaskId)
    {
        XmTransportChainVo vo = new XmTransportChainVo();
        vo.setTransportTaskId(transportTaskId);
        vo.setBoxes(xmTransportChainAggregationMapper.selectBoxesByTransportTaskId(transportTaskId));
        vo.setHandovers(xmTransportChainAggregationMapper.selectHandoverScansByTransportTaskId(transportTaskId));
        vo.setNodes(xmTransportChainAggregationMapper.selectNodesByTransportTaskId(transportTaskId));
        vo.setPod(xmTransportChainAggregationMapper.selectPodByTransportTaskId(transportTaskId));
        return vo;
    }
}
