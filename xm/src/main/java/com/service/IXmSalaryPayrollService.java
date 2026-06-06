package com.service;

import com.domain.*;
import com.domain.vo.*;

import java.util.Date;
import java.util.List;
import java.util.Map;

/**
 * 薪资核算服务：岗位计薪规则 + 工作量汇总 + 工资单生成 + 核对/驳回 + 员工查询。
 */
public interface IXmSalaryPayrollService
{
    /**
     * 按月自动生成工资记录（基于 xm_user_task_relation.complete_time 统计完成任务数量）。
     *
     * @param salaryMonth YYYY-MM
     * @param overwrite   是否覆盖已存在的记录
     * @param operatorXmUserId 操作人（XM 员工ID）
     * @return 生成（插入/覆盖更新）的记录条数
     */
    public int generateMonthlyPayroll(String salaryMonth, boolean overwrite, String operatorXmUserId);

    /**
     * 核对通过/驳回。
     *
     * @param salaryId 薪资记录ID
     * @param approved true=核对通过；false=驳回
     * @param remark   备注/驳回原因
     * @param operatorXmUserId 操作人（XM 员工ID）
     */
    public int checkOrReject(String salaryId, boolean approved, String remark, String operatorXmUserId);

    /**
     * 发放工资。
     */
    public int pay(String salaryId, String operatorXmUserId, String remark);

    /**
     * 获取工资单（视图）。
     */
    public XmSalarySlipVo getSalarySlip(String salaryId);

    /**
     * 员工端：查询自己的工资单列表（可按月过滤）。
     */
    public List<XmSalarySlipVo> listMySalarySlips(String xmUserId, String salaryMonth);
    
    /**
     * 财务端：自动汇总所有员工工作量
     */
    Map<String, Object> autoCollectWorkSummary(String salaryMonth);
    
    /**
     * 财务端：计算指定员工的薪资（基于工作量）
     */
    Map<String, Object> calculateEmployeeSalary(String xmUserId, String salaryMonth);
    
    /**
     * 财务端：抽查岗位计薪准确性
     */
    Map<String, Object> auditRoleSalary(String roleId, String salaryMonth);
    
    /**
     * 财务端：一键生成工资单（自动汇总+计算+生成）
     */
    int autoGeneratePayroll(String salaryMonth, String operatorXmUserId);
    
    /**
     * 财务端：提交给厂长审批
     */
    int submitForApproval(String salaryMonth, String operatorXmUserId);
    
    List<XmSalaryRecord> selectXmSalaryRecordList(XmSalaryRecord record);
}