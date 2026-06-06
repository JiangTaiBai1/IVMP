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
public class XmFinanceLedgerEntryServiceImpl implements IXmFinanceLedgerEntryService
{
    @Autowired
    private XmFinanceLedgerEntryMapper xmFinanceLedgerEntryMapper;

    @Override
    public XmFinanceLedgerEntry selectXmFinanceLedgerEntryByEntryId(String entryId)
    {
        return xmFinanceLedgerEntryMapper.selectXmFinanceLedgerEntryByEntryId(entryId);
    }

    @Override
    public List<XmFinanceLedgerEntry> selectXmFinanceLedgerEntryList(XmFinanceLedgerEntry xmFinanceLedgerEntry)
    {
        return xmFinanceLedgerEntryMapper.selectXmFinanceLedgerEntryList(xmFinanceLedgerEntry);
    }

    @Override
    public int insertXmFinanceLedgerEntry(XmFinanceLedgerEntry xmFinanceLedgerEntry)
    {
        if (xmFinanceLedgerEntry.getEntryId() == null)
        {
            xmFinanceLedgerEntry.setEntryId(IdUtils.fastUUID());
        }
        return xmFinanceLedgerEntryMapper.insertXmFinanceLedgerEntry(xmFinanceLedgerEntry);
    }

    @Override
    public int updateXmFinanceLedgerEntry(XmFinanceLedgerEntry xmFinanceLedgerEntry)
    {
        return xmFinanceLedgerEntryMapper.updateXmFinanceLedgerEntry(xmFinanceLedgerEntry);
    }

    @Override
    public int deleteXmFinanceLedgerEntryByEntryIds(String[] entryIds)
    {
        return xmFinanceLedgerEntryMapper.deleteXmFinanceLedgerEntryByEntryIds(entryIds);
    }

    @Override
    public int deleteXmFinanceLedgerEntryByEntryId(String entryId)
    {
        return xmFinanceLedgerEntryMapper.deleteXmFinanceLedgerEntryByEntryId(entryId);
    }

    @Override
    public List<XmFinanceProfitLossVo> selectProfitLossSummary(Date startDate, Date endDate)
    {
        return xmFinanceLedgerEntryMapper.selectProfitLossSummary(startDate, endDate);
    }
}
