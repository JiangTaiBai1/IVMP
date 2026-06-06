package com.controller;

import java.time.LocalDate;
import java.time.ZoneId;
import java.util.Date;
import java.util.List;
import java.util.Map;

import com.common.*;
import com.domain.*;
import com.domain.vo.XmSysUserVo;
import com.service.IXmTransportChainAggregationService;
import io.swagger.annotations.Api;
import io.swagger.annotations.ApiOperation;
import com.service.IXmSysUserService;
import com.utils.ExcelUtil;
import com.utils.SecurityUtils;
import com.utils.StringUtils;
import javax.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import com.domain.vo.XmFinanceProfitLossVo;

import javax.validation.Valid;

/**
 * 打包+搬运+运输闭环聚合：箱单→扫码交接→运输节点→回单
 */
@RestController
@RequestMapping("/xm/transport/chain")
public class XmTransportChainController extends BaseController
{
    @Autowired
    private IXmTransportChainAggregationService xmTransportChainAggregationService;

    /**
     * 获取运输链聚合数据（箱单、扫码交接、运输节点、回单）
     */
    @PreAuthorize("@ss.hasPermi('transport:chain')")
    @XmLog(moduleName = "运输闭环", businessType = BusinessType.OTHER, content = "查看运输链聚合数据")
    @GetMapping("/{transportTaskId}")
    public AjaxResult getChain(@PathVariable("transportTaskId") String transportTaskId)
    {
        return success(xmTransportChainAggregationService.getTransportChain(transportTaskId));
    }
}