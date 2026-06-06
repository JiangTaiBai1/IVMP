package com.service.impl;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.ArrayList;
import java.util.Date;
import java.util.List;
import java.util.concurrent.ThreadLocalRandom;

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
/**
 * 合作方对账结算Service业务层处理
 */
@Service
public class XmPartnerSettlementServiceImpl implements IXmPartnerSettlementService
{
    @Autowired
    private XmPartnerSettlementMapper xmPartnerSettlementMapper;

    @Autowired
    private XmPartnerTaskRelationMapper xmPartnerTaskRelationMapper;

    private static LocalDate parseMonth(String month)
    {
        if (StringUtils.isBlank(month) || month.length() != 7)
        {
            throw new IllegalArgumentException("month 必须为 YYYY-MM");
        }
        String[] parts = month.split("-");
        if (parts.length != 2)
        {
            throw new IllegalArgumentException("month 必须为 YYYY-MM");
        }
        return LocalDate.of(Integer.parseInt(parts[0]), Integer.parseInt(parts[1]), 1);
    }

    private static Date toDate(LocalDateTime ldt)
    {
        return Date.from(ldt.atZone(ZoneId.systemDefault()).toInstant());
    }

    private static BigDecimal nvl(BigDecimal v)
    {
        return v == null ? BigDecimal.ZERO : v;
    }

    private static String buildSettlementNo(String month)
    {
        // JS-202603-123456：可读、低冲突（不要求严格连续）
        String ym = month.replace("-", "");
        int rnd = ThreadLocalRandom.current().nextInt(100000, 1000000);
        return "JS-" + ym + "-" + rnd;
    }

    @Override
    public XmPartnerSettlement selectXmPartnerSettlementBySettlementId(String settlementId)
    {
        return xmPartnerSettlementMapper.selectXmPartnerSettlementBySettlementId(settlementId);
    }

    @Override
    public List<XmPartnerSettlement> selectXmPartnerSettlementList(XmPartnerSettlement xmPartnerSettlement)
    {
        return xmPartnerSettlementMapper.selectXmPartnerSettlementList(xmPartnerSettlement);
    }

    @Override
    public int insertXmPartnerSettlement(XmPartnerSettlement xmPartnerSettlement)
    {
        if (xmPartnerSettlement != null && StringUtils.isBlank(xmPartnerSettlement.getSettlementId()))
        {
            xmPartnerSettlement.setSettlementId(IdUtils.fastUUID());
        }
        return xmPartnerSettlementMapper.insertXmPartnerSettlement(xmPartnerSettlement);
    }

    @Override
    public int updateXmPartnerSettlement(XmPartnerSettlement xmPartnerSettlement)
    {
        return xmPartnerSettlementMapper.updateXmPartnerSettlement(xmPartnerSettlement);
    }

    @Override
    public int deleteXmPartnerSettlementBySettlementIds(String[] settlementIds)
    {
        return xmPartnerSettlementMapper.deleteXmPartnerSettlementBySettlementIds(settlementIds);
    }

    @Override
    public int deleteXmPartnerSettlementBySettlementId(String settlementId)
    {
        return xmPartnerSettlementMapper.deleteXmPartnerSettlementBySettlementId(settlementId);
    }

    @Override
    @Transactional
    public int generateMonthlySettlement(String partnerId, String settlementMonth, boolean overwrite, String operatorXmUserId)
    {
        LocalDate firstDay = parseMonth(settlementMonth);
        Date startTime = toDate(firstDay.atStartOfDay());
        Date endTime = toDate(firstDay.plusMonths(1).atStartOfDay());

        XmPartnerSettlement existing = xmPartnerSettlementMapper.selectXmPartnerSettlementByPartnerIdAndMonth(partnerId,
                settlementMonth);
        if (existing != null && !overwrite)
        {
            return 0;
        }

        BigDecimal totalTaskAmount = nvl(xmPartnerTaskRelationMapper.sumPartnerTaskAmountInRange(partnerId, startTime, endTime));
        BigDecimal deductionAmount = BigDecimal.ZERO;
        BigDecimal settlementAmount = totalTaskAmount.subtract(deductionAmount);

        XmPartnerSettlement settlement = existing != null ? existing : new XmPartnerSettlement();
        if (existing == null)
        {
            settlement.setSettlementId(IdUtils.fastUUID());
            settlement.setSettlementNo(buildSettlementNo(settlementMonth));
            settlement.setPartnerId(partnerId);
            settlement.setSettlementMonth(settlementMonth);
        }

        settlement.setTotalTaskAmount(totalTaskAmount);
        settlement.setDeductionAmount(deductionAmount);
        settlement.setSettlementAmount(settlementAmount);
        settlement.setSettlementStatus("待核对");
        settlement.setApplyUserId(operatorXmUserId);
        settlement.setApplyTime(new Date());

        if (existing == null)
        {
            return xmPartnerSettlementMapper.insertXmPartnerSettlement(settlement);
        }
        return xmPartnerSettlementMapper.updateXmPartnerSettlement(settlement);
    }

    @Override
    public int confirm(String settlementId, String operatorXmUserId)
    {
        XmPartnerSettlement s = xmPartnerSettlementMapper.selectXmPartnerSettlementBySettlementId(settlementId);
        if (s == null)
        {
            return 0;
        }
        s.setSettlementStatus("已确认");
        s.setCheckUserId(operatorXmUserId);
        s.setCheckTime(new Date());
        return xmPartnerSettlementMapper.updateXmPartnerSettlement(s);
    }

    @Override
    public int pay(String settlementId, String operatorXmUserId)
    {
        XmPartnerSettlement s = xmPartnerSettlementMapper.selectXmPartnerSettlementBySettlementId(settlementId);
        if (s == null)
        {
            return 0;
        }
        // 状态门控：仅"已确认"或"已开票"状态可付款
        if (!"已确认".equals(s.getSettlementStatus()) && !"已开票".equals(s.getSettlementStatus()))
        {
            return -1; // 状态不正确，无法付款
        }
        s.setSettlementStatus("已付款");
        s.setPayTime(new Date());
        if (StringUtils.isBlank(s.getCheckUserId()))
        {
            s.setCheckUserId(operatorXmUserId);
            s.setCheckTime(new Date());
        }
        return xmPartnerSettlementMapper.updateXmPartnerSettlement(s);
    }

    @Override
    public int invoice(String settlementId, String invoiceNo, String operatorXmUserId)
    {
        XmPartnerSettlement s = xmPartnerSettlementMapper.selectXmPartnerSettlementBySettlementId(settlementId);
        if (s == null)
        {
            return 0;
        }
        // 状态门控：仅"已确认"状态可开票
        if (!"已确认".equals(s.getSettlementStatus()))
        {
            return -1; // 状态不正确，无法开票
        }
        s.setSettlementStatus("已开票");
        s.setInvoiceNo(invoiceNo);
        if (StringUtils.isBlank(s.getCheckUserId()))
        {
            s.setCheckUserId(operatorXmUserId);
            s.setCheckTime(new Date());
        }
        return xmPartnerSettlementMapper.updateXmPartnerSettlement(s);
    }
}
