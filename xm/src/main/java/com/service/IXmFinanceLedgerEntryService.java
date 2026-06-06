package com.service;

import com.domain.*;
import com.domain.vo.*;

import java.util.Date;
import java.util.List;
import java.util.Map;

/**
 * 财务收支台账 Service
 */
public interface IXmFinanceLedgerEntryService
{
    public XmFinanceLedgerEntry selectXmFinanceLedgerEntryByEntryId(String entryId);

    public List<XmFinanceLedgerEntry> selectXmFinanceLedgerEntryList(XmFinanceLedgerEntry xmFinanceLedgerEntry);

    public int insertXmFinanceLedgerEntry(XmFinanceLedgerEntry xmFinanceLedgerEntry);

    public int updateXmFinanceLedgerEntry(XmFinanceLedgerEntry xmFinanceLedgerEntry);

    public int deleteXmFinanceLedgerEntryByEntryIds(String[] entryIds);

    public int deleteXmFinanceLedgerEntryByEntryId(String entryId);

    public List<XmFinanceProfitLossVo> selectProfitLossSummary(Date startDate, Date endDate);
}
