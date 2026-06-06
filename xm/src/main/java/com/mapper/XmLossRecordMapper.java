package com.mapper;

import com.domain.XmLossRecord;
import org.apache.ibatis.annotations.Mapper;

import java.util.List;

/**
 * 损耗记录Mapper接口
 * 
 * @author HanderHuo
 * @date 2026-02-13
 */
@Mapper

public interface XmLossRecordMapper 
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
     * 删除损耗记录
     * 
     * @param lossId 损耗记录主键
     * @return 结果
     */
    public int deleteXmLossRecordByLossId(String lossId);

    /**
     * 批量删除损耗记录
     * 
     * @param lossIds 需要删除的数据主键集合
     * @return 结果
     */
    public int deleteXmLossRecordByLossIds(String[] lossIds);
}
