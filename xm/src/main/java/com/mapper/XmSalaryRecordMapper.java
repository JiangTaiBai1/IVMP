package com.mapper;

import java.util.List;
import com.domain.*;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

/**
 * 薪资记录Mapper接口
 * 
 * @author HanderHuo
 * @date 2026-02-13
 */
@Mapper

public interface XmSalaryRecordMapper 
{
    /**
     * 查询薪资记录
     * 
     * @param salaryId 薪资记录主键
     * @return 薪资记录
     */
    public XmSalaryRecord selectXmSalaryRecordBySalaryId(String salaryId);

        /**
         * 按员工 + 月份查询薪资记录（用于生成时查重/覆盖）。
         */
        public XmSalaryRecord selectXmSalaryRecordByUserIdAndMonth(@Param("userId") String userId,
            @Param("salaryMonth") String salaryMonth);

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
     * 删除薪资记录
     * 
     * @param salaryId 薪资记录主键
     * @return 结果
     */
    public int deleteXmSalaryRecordBySalaryId(String salaryId);

    /**
     * 批量删除薪资记录
     * 
     * @param salaryIds 需要删除的数据主键集合
     * @return 结果
     */
    public int deleteXmSalaryRecordBySalaryIds(String[] salaryIds);
}
