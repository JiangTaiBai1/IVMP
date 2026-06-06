package com.mapper;

import com.domain.XmOrderPaymentRecord;
import org.apache.ibatis.annotations.Mapper;

import java.util.List;

/**
 * 订单支付记录Mapper接口
 */
@Mapper

public interface XmOrderPaymentRecordMapper
{
    public XmOrderPaymentRecord selectXmOrderPaymentRecordByRecordId(String recordId);

    public List<XmOrderPaymentRecord> selectXmOrderPaymentRecordList(XmOrderPaymentRecord xmOrderPaymentRecord);

    public int insertXmOrderPaymentRecord(XmOrderPaymentRecord xmOrderPaymentRecord);

    public int updateXmOrderPaymentRecord(XmOrderPaymentRecord xmOrderPaymentRecord);

    public int deleteXmOrderPaymentRecordByRecordId(String recordId);

    public int deleteXmOrderPaymentRecordByRecordIds(String[] recordIds);
}
