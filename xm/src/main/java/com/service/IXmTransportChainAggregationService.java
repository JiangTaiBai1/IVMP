package com.service;

import com.domain.*;
import com.domain.vo.*;

import java.util.Date;
import java.util.List;
import java.util.Map;
/**
 * 打包+搬运+运输闭环聚合 Service
 */
public interface IXmTransportChainAggregationService
{
    XmTransportChainVo getTransportChain(String transportTaskId);
}
