package com.service;

import com.domain.*;
import com.domain.vo.*;

import java.util.Date;
import java.util.List;
import java.util.Map;
/**
 * 损耗记录Service接口
 * 
 * @author HanderHuo
 * @date 2026-02-13
 */
public interface IXmLossRecordService 
{
    /**
     * 查询损耗记录
     * 
     * @param lossId 损耗记录主键
     * @return 损耗记录
     */
    public XmLossRecord selectXmLossRecordByLossId(String lossId);

    /**
     * 查询损耗记录列表
     * 
     * @param xmLossRecord 损耗记录
     * @return 损耗记录集合
     */
    public List<XmLossRecord> selectXmLossRecordList(XmLossRecord xmLossRecord);

    /**
     * 新增损耗记录
     * 
     * @param xmLossRecord 损耗记录
     * @return 结果
     */
    public int insertXmLossRecord(XmLossRecord xmLossRecord);

    /**
     * 修改损耗记录
     * 
     * @param xmLossRecord 损耗记录
     * @return 结果
     */
    public int updateXmLossRecord(XmLossRecord xmLossRecord);

    /**
     * 批量删除损耗记录
     * 
     * @param lossIds 需要删除的损耗记录主键集合
     * @return 结果
     */
    public int deleteXmLossRecordByLossIds(String[] lossIds);

    /**
     * 删除损耗记录信息
     * 
     * @param lossId 损耗记录主键
     * @return 结果
     */
    public int deleteXmLossRecordByLossId(String lossId);

    /**
     * 审核损耗记录
     * 
     * @param lossId 损耗记录主键
     * @param auditStatus 审核状态
     * @param auditReason 审核原因
     * @return 结果
     */
    public int auditLossRecord(String lossId, String auditStatus, String auditReason);
}