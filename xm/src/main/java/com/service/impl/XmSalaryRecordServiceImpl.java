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

/**
 * 薪资记录Service业务层处理
 * 
 * @author HanderHuo
 * @date 2026-02-13
 */
@Service
public class XmSalaryRecordServiceImpl implements IXmSalaryRecordService 
{
    @Autowired
    private XmSalaryRecordMapper xmSalaryRecordMapper;

    /**
     * 查询薪资记录
     * 
     * @param salaryId 薪资记录主键
     * @return 薪资记录
     */
    @Override
    public XmSalaryRecord selectXmSalaryRecordBySalaryId(String salaryId)
    {
        return xmSalaryRecordMapper.selectXmSalaryRecordBySalaryId(salaryId);
    }

    /**
     * 查询薪资记录列表
     * 
     * @param xmSalaryRecord 薪资记录
     * @return 薪资记录
     */
    @Override
    public List<XmSalaryRecord> selectXmSalaryRecordList(XmSalaryRecord xmSalaryRecord)
    {
        return xmSalaryRecordMapper.selectXmSalaryRecordList(xmSalaryRecord);
    }

    /**
     * 新增薪资记录
     * 
     * @param xmSalaryRecord 薪资记录
     * @return 结果
     */
    @Override
    public int insertXmSalaryRecord(XmSalaryRecord xmSalaryRecord)
    {
        // 自动填充创建人ID（从当前登录用户获取）
        if (xmSalaryRecord.getCreateUserId() == null || xmSalaryRecord.getCreateUserId().isEmpty()) {
            xmSalaryRecord.setCreateUserId(SecurityUtils.getUserId());
        }
        return xmSalaryRecordMapper.insertXmSalaryRecord(xmSalaryRecord);
    }

    /**
     * 修改薪资记录
     * 
     * @param xmSalaryRecord 薪资记录
     * @return 结果
     */
    @Override
    public int updateXmSalaryRecord(XmSalaryRecord xmSalaryRecord)
    {
        return xmSalaryRecordMapper.updateXmSalaryRecord(xmSalaryRecord);
    }

    /**
     * 批量删除薪资记录
     * 
     * @param salaryIds 需要删除的薪资记录主键
     * @return 结果
     */
    @Override
    public int deleteXmSalaryRecordBySalaryIds(String[] salaryIds)
    {
        return xmSalaryRecordMapper.deleteXmSalaryRecordBySalaryIds(salaryIds);
    }

    /**
     * 删除薪资记录信息
     * 
     * @param salaryId 薪资记录主键
     * @return 结果
     */
    @Override
    public int deleteXmSalaryRecordBySalaryId(String salaryId)
    {
        return xmSalaryRecordMapper.deleteXmSalaryRecordBySalaryId(salaryId);
    }
}
