package com.controller;

import java.time.LocalDate;
import java.time.ZoneId;
import java.util.Date;
import java.util.List;
import java.util.Map;

import com.common.*;
import com.domain.*;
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
 * 薪资记录Controller
 *
 * @author HanderHuo
 * @date 2026-02-13
 */
@RestController
@RequestMapping("/xm/salary_record")
public class XmSalaryRecordController extends BaseController
{
    @Autowired
    private IXmSalaryRecordService xmSalaryRecordService;

    /**
     * 查询薪资记录列表（管理端）
     */
    @PreAuthorize("@ss.hasPermi('salaryrecord:list')")
    @XmLog(moduleName = "薪资记录", businessType = BusinessType.OTHER, content = "查询薪资记录列表")
    @GetMapping("/list")
    public TableDataInfo list(XmSalaryRecord xmSalaryRecord)
    {
        startPage();
        List<XmSalaryRecord> list = xmSalaryRecordService.selectXmSalaryRecordList(xmSalaryRecord);
        return getDataTable(list);
    }

    /**
     * 导出薪资记录列表（管理端）
     */
    @PreAuthorize("@ss.hasPermi('salaryrecord:export')")
    @XmLog(moduleName = "薪资记录", businessType = BusinessType.EXPORT, content = "导出薪资记录数据")
    @PostMapping("/export")
    public void export(HttpServletResponse response, XmSalaryRecord xmSalaryRecord)
    {
        List<XmSalaryRecord> list = xmSalaryRecordService.selectXmSalaryRecordList(xmSalaryRecord);
        ExcelUtil<XmSalaryRecord> util = new ExcelUtil<XmSalaryRecord>(XmSalaryRecord.class);
        util.exportExcel((javax.servlet.http.HttpServletResponse) response, list, "薪资记录数据");
    }

    /**
     * 获取薪资记录详细信息（管理端）
     */
    @PreAuthorize("@ss.hasPermi('salaryrecord:query')")
    @XmLog(moduleName = "薪资记录", businessType = BusinessType.OTHER, content = "查看薪资记录详情")
    @GetMapping(value = "/{salaryId}")
    public AjaxResult getInfo(@PathVariable("salaryId") String salaryId)
    {
        return success(xmSalaryRecordService.selectXmSalaryRecordBySalaryId(salaryId));
    }

    /**
     * 新增薪资记录（管理端）
     */
    @PreAuthorize("@ss.hasPermi('salaryrecord:add')")
    @XmLog(moduleName = "薪资记录", businessType = BusinessType.INSERT, content = "新增薪资记录")
    @PostMapping
    public AjaxResult add(@RequestBody XmSalaryRecord xmSalaryRecord)
    {
        return toAjax(xmSalaryRecordService.insertXmSalaryRecord(xmSalaryRecord));
    }

    /**
     * 修改薪资记录（管理端）
     */
    @PreAuthorize("@ss.hasPermi('salaryrecord:edit')")
    @XmLog(moduleName = "薪资记录", businessType = BusinessType.UPDATE, content = "修改薪资记录")
    @PutMapping
    public AjaxResult edit(@RequestBody XmSalaryRecord xmSalaryRecord)
    {
        return toAjax(xmSalaryRecordService.updateXmSalaryRecord(xmSalaryRecord));
    }

    /**
     * 删除薪资记录（管理端）
     */
    @PreAuthorize("@ss.hasPermi('salaryrecord:delete')")
    @XmLog(moduleName = "薪资记录", businessType = BusinessType.DELETE, content = "删除薪资记录")
    @DeleteMapping("/{salaryIds}")
    public AjaxResult remove(@PathVariable String[] salaryIds)
    {
        return toAjax(xmSalaryRecordService.deleteXmSalaryRecordBySalaryIds(salaryIds));
    }
}