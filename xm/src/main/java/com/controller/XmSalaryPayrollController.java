package com.controller;

import java.time.LocalDate;
import java.time.ZoneId;
import java.util.Date;
import java.util.List;
import java.util.Map;

import com.common.*;
import com.domain.XmAttendanceRecord;
import com.domain.XmBoxHandoverScan;
import com.domain.XmFinanceLedgerEntry;
import com.domain.XmSalaryRecord;
import com.domain.XmSysUser;
import com.domain.vo.XmSalarySlipVo;
import com.service.*;
import com.utils.ExcelUtil;
import com.utils.SecurityUtils;
import com.utils.StringUtils;
import javax.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import com.domain.vo.XmFinanceProfitLossVo;
/**
 * 工资核算 Controller（生成工资单/核对驳回/发放/员工端查询）
 */
@RestController
@RequestMapping("/xm/salary/payroll")
public class XmSalaryPayrollController extends BaseController
{
    @Autowired
    private IXmSalaryPayrollService xmSalaryPayrollService;

    @Autowired
    private IXmSysUserService xmSysUserService;

    private XmSysUser getCurrentXmUserOrThrow()
    {
        String account = SecurityUtils.getUsername();
        XmSysUser xmUser = xmSysUserService.selectXmSysUserByAccount(account);
        if (xmUser == null || StringUtils.isBlank(xmUser.getUserId()))
        {
            throw new IllegalStateException("当前登录账号未在 XM 员工表中登记：account=" + account);
        }
        return xmUser;
    }

    /**
     * 一键生成某月工资单（管理端）
     *
     * @param salaryMonth YYYY-MM
     * @param overwrite   是否覆盖已存在记录（true 覆盖；false 跳过）
     */
    @PreAuthorize("@ss.hasPermi('salary:payroll:generate')")
    @XmLog(moduleName = "工资核算", businessType = BusinessType.INSERT, content = "生成月度工资单")
    @PostMapping("/generate")
    public AjaxResult generate(@RequestParam("salaryMonth") String salaryMonth,
                               @RequestParam(value = "overwrite", required = false, defaultValue = "false") boolean overwrite)
    {
        XmSysUser operator = getCurrentXmUserOrThrow();
        int affected = xmSalaryPayrollService.generateMonthlyPayroll(salaryMonth, overwrite, operator.getUserId());
        return AjaxResult.success("生成完成", affected);
    }

    /**
     * 核对通过（管理端）
     */
    @PreAuthorize("@ss.hasPermi('salary:payroll:check')")
    @XmLog(moduleName = "工资核算", businessType = BusinessType.UPDATE, content = "核对通过")
    @PostMapping("/check")
    public AjaxResult check(@RequestBody Map<String, String> body)
    {
        String salaryId = body.get("salaryId");
        String remark = body.get("remark");
        XmSysUser operator = getCurrentXmUserOrThrow();
        return toAjax(xmSalaryPayrollService.checkOrReject(salaryId, true, remark, operator.getUserId()));
    }

    /**
     * 驳回（管理端）
     */
    @PreAuthorize("@ss.hasPermi('salary:payroll:reject')")
    @XmLog(moduleName = "工资核算", businessType = BusinessType.UPDATE, content = "驳回工资单")
    @PostMapping("/reject")
    public AjaxResult reject(@RequestBody Map<String, String> body)
    {
        String salaryId = body.get("salaryId");
        String reason = body.get("reason");
        XmSysUser operator = getCurrentXmUserOrThrow();
        return toAjax(xmSalaryPayrollService.checkOrReject(salaryId, false, reason, operator.getUserId()));
    }

    /**
     * 发放（回单/打款确认）（管理端）
     */
    @PreAuthorize("@ss.hasPermi('salary:payroll:pay')")
    @XmLog(moduleName = "工资核算", businessType = BusinessType.UPDATE, content = "发放工资")
    @PostMapping("/pay")
    public AjaxResult pay(@RequestBody Map<String, String> body)
    {
        String salaryId = body.get("salaryId");
        String remark = body.get("remark");
        XmSysUser operator = getCurrentXmUserOrThrow();
        return toAjax(xmSalaryPayrollService.pay(salaryId, operator.getUserId(), remark));
    }

    /**
     * 工资单详情（管理端）
     */
    @PreAuthorize("@ss.hasPermi('salary:payroll:query')")
    @XmLog(moduleName = "工资核算", businessType = BusinessType.OTHER, content = "查看工资单详情")
    @GetMapping("/slip/{salaryId}")
    public AjaxResult slip(@PathVariable("salaryId") String salaryId)
    {
        XmSalarySlipVo vo = xmSalaryPayrollService.getSalarySlip(salaryId);
        return AjaxResult.success(vo);
    }

    /**
     * 员工端：我的工资单列表
     */
    @PreAuthorize("isAuthenticated()")
    @XmLog(moduleName = "工资核算", businessType = BusinessType.OTHER, content = "查询我的工资单列表")
    @GetMapping("/my/list")
    public AjaxResult myList(@RequestParam(value = "salaryMonth", required = false) String salaryMonth)
    {
        XmSysUser xmUser = getCurrentXmUserOrThrow();
        List<XmSalarySlipVo> list = xmSalaryPayrollService.listMySalarySlips(xmUser.getUserId(), salaryMonth);
        return AjaxResult.success(list);
    }
    
    @PreAuthorize("@ss.isFinance()")
    @XmLog(moduleName = "工资核算", businessType = BusinessType.OTHER, content = "自动汇总工作量")
    @GetMapping("/collect-work-summary")
    public AjaxResult autoCollectWorkSummary(@RequestParam String salaryMonth)
    {
        Map<String, Object> result = xmSalaryPayrollService.autoCollectWorkSummary(salaryMonth);
        return AjaxResult.success(result);
    }
    
    @PreAuthorize("@ss.isFinance()")
    @XmLog(moduleName = "工资核算", businessType = BusinessType.OTHER, content = "计算员工薪资")
    @GetMapping("/calculate-employee-salary")
    public AjaxResult calculateEmployeeSalary(
            @RequestParam String xmUserId,
            @RequestParam String salaryMonth)
    {
        Map<String, Object> result = xmSalaryPayrollService.calculateEmployeeSalary(xmUserId, salaryMonth);
        return AjaxResult.success(result);
    }
    
    @PreAuthorize("@ss.isFinance()")
    @XmLog(moduleName = "工资核算", businessType = BusinessType.OTHER, content = "抽查岗位计薪准确性")
    @GetMapping("/audit-role-salary")
    public AjaxResult auditRoleSalary(
            @RequestParam String roleId,
            @RequestParam String salaryMonth)
    {
        Map<String, Object> result = xmSalaryPayrollService.auditRoleSalary(roleId, salaryMonth);
        return AjaxResult.success(result);
    }
    
    @PreAuthorize("@ss.isFinance()")
    @XmLog(moduleName = "工资核算", businessType = BusinessType.INSERT, content = "一键生成工资单")
    @PostMapping("/auto-generate")
    public AjaxResult autoGeneratePayroll(@RequestParam String salaryMonth)
    {
        XmSysUser operator = getCurrentXmUserOrThrow();
        int count = xmSalaryPayrollService.autoGeneratePayroll(salaryMonth, operator.getUserId());
        return AjaxResult.success("成功生成" + count + "条工资记录");
    }
    
    @PreAuthorize("@ss.isFinance()")
    @XmLog(moduleName = "工资核算", businessType = BusinessType.UPDATE, content = "提交给厂长审批")
    @PostMapping("/submit-approval")
    public AjaxResult submitForApproval(@RequestParam String salaryMonth)
    {
        XmSysUser operator = getCurrentXmUserOrThrow();
        int count = xmSalaryPayrollService.submitForApproval(salaryMonth, operator.getUserId());
        return AjaxResult.success("成功提交" + count + "条工资记录给厂长审批");
    }
    
    @PreAuthorize("@ss.isFinance()")
    @XmLog(moduleName = "工资核算", businessType = BusinessType.EXPORT, content = "导出工资表")
    @GetMapping("/export")
    public void exportPayroll(HttpServletResponse response, @RequestParam String salaryMonth)
    {
        XmSalaryRecord query = new XmSalaryRecord();
        query.setSalaryMonth(salaryMonth);
        List<XmSalaryRecord> list = xmSalaryPayrollService.selectXmSalaryRecordList(query);
        
        ExcelUtil<XmSalaryRecord> util = new ExcelUtil<>(XmSalaryRecord.class);
        util.exportExcel(response, list, "工资表-" + salaryMonth);
    }
}