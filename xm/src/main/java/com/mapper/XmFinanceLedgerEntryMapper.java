package com.mapper;

import java.util.Date;
import java.util.List;

import com.domain.XmFinanceLedgerEntry;
import com.domain.vo.XmFinanceProfitLossVo;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

/**
 * 财务收支台账 Mapper
 */
@Mapper

public interface XmFinanceLedgerEntryMapper
{
    public XmFinanceLedgerEntry selectXmFinanceLedgerEntryByEntryId(String entryId);

    public List<XmFinanceLedgerEntry> selectXmFinanceLedgerEntryList(XmFinanceLedgerEntry xmFinanceLedgerEntry);

    public int insertXmFinanceLedgerEntry(XmFinanceLedgerEntry xmFinanceLedgerEntry);

    public int updateXmFinanceLedgerEntry(XmFinanceLedgerEntry xmFinanceLedgerEntry);

    public int deleteXmFinanceLedgerEntryByEntryId(String entryId);

    public int deleteXmFinanceLedgerEntryByEntryIds(String[] entryIds);

    /**
     * 盈亏汇总（按月）
     */
    public List<XmFinanceProfitLossVo> selectProfitLossSummary(@Param("startDate") Date startDate,
                                                               @Param("endDate") Date endDate);
}
