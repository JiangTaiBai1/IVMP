package com.service;

import com.domain.*;
import com.domain.vo.*;

import java.util.Date;
import java.util.List;
import java.util.Map;
/**
 * 薪资记录Service接口
 * 
 * @author HanderHuo
 * @date 2026-02-13
 */
public interface IXmSalaryRecordService 
{
    /**
     * 查询薪资记录
     * 
     * @param salaryId 薪资记录主键
     * @return 薪资记录
     */
    public XmSalaryRecord selectXmSalaryRecordBySalaryId(String salaryId);

    /**
     * 查询薪资记录列表
     * 
     * @param xmSalaryRecord 薪资记录
     * @return 薪资记录集合
     */
    public List<XmSalaryRecord> selectXmSalaryRecordList(XmSalaryRecord xmSalaryRecord);

    /**
     * 新增薪资记录
     * 
     * @param xmSalaryRecord 薪资记录
     * @return 结果
     */
    public int insertXmSalaryRecord(XmSalaryRecord xmSalaryRecord);

    /**
     * 修改薪资记录
     * 
     * @param xmSalaryRecord 薪资记录
     * @return 结果
     */
    public int updateXmSalaryRecord(XmSalaryRecord xmSalaryRecord);

    /**
     * 批量删除薪资记录
     * 
     * @param salaryIds 需要删除的薪资记录主键集合
     * @return 结果
     */
    public int deleteXmSalaryRecordBySalaryIds(String[] salaryIds);

    /**
     * 删除薪资记录信息
     * 
     * @param salaryId 薪资记录主键
     * @return 结果
     */
    public int deleteXmSalaryRecordBySalaryId(String salaryId);
}
