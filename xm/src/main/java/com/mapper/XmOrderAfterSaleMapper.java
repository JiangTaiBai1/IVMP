package com.mapper;

import com.domain.XmOrderAfterSale;
import org.apache.ibatis.annotations.Mapper;

import java.util.List;

/**
 * 订单售后Mapper接口
 */
@Mapper

public interface XmOrderAfterSaleMapper
{
    public XmOrderAfterSale selectXmOrderAfterSaleByAfterSaleId(String afterSaleId);

    public List<XmOrderAfterSale> selectXmOrderAfterSaleList(XmOrderAfterSale xmOrderAfterSale);

    public int insertXmOrderAfterSale(XmOrderAfterSale xmOrderAfterSale);

    public int updateXmOrderAfterSale(XmOrderAfterSale xmOrderAfterSale);

    public int deleteXmOrderAfterSaleByAfterSaleId(String afterSaleId);

    public int deleteXmOrderAfterSaleByAfterSaleIds(String[] afterSaleIds);
}
