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
 * 薪资配置-任务关联Controller
 *
 * @author HanderHuo
 * @date 2026-02-13
 */
@RestController
@RequestMapping("/xm/salary_relation")
public class XmSalaryConfigTaskRelationController extends BaseController
{
    @Autowired
    private IXmSalaryConfigTaskRelationService xmSalaryConfigTaskRelationService;

    /**
     * 查询薪资配置-任务关联列表（管理端）
     */
    @PreAuthorize("@ss.hasPermi('salaryrelation:list')")
    @XmLog(moduleName = "薪资配置-任务关联", businessType = BusinessType.OTHER, content = "查询关联列表")
    @GetMapping("/list")
    public TableDataInfo list(XmSalaryConfigTaskRelation xmSalaryConfigTaskRelation)
    {
        startPage();
        List<XmSalaryConfigTaskRelation> list = xmSalaryConfigTaskRelationService.selectXmSalaryConfigTaskRelationList(xmSalaryConfigTaskRelation);
        return getDataTable(list);
    }

    /**
     * 导出薪资配置-任务关联列表（管理端）
     */
    @PreAuthorize("@ss.hasPermi('salaryrelation:export')")
    @XmLog(moduleName = "薪资配置-任务关联", businessType = BusinessType.EXPORT, content = "导出关联数据")
    @PostMapping("/export")
    public void export(HttpServletResponse response, XmSalaryConfigTaskRelation xmSalaryConfigTaskRelation)
    {
        List<XmSalaryConfigTaskRelation> list = xmSalaryConfigTaskRelationService.selectXmSalaryConfigTaskRelationList(xmSalaryConfigTaskRelation);
        ExcelUtil<XmSalaryConfigTaskRelation> util = new ExcelUtil<XmSalaryConfigTaskRelation>(XmSalaryConfigTaskRelation.class);
        util.exportExcel((javax.servlet.http.HttpServletResponse) response, list, "薪资配置-任务关联数据");
    }

    /**
     * 获取薪资配置-任务关联详细信息（管理端）
     */
    @PreAuthorize("@ss.hasPermi('salaryrelation:query')")
    @XmLog(moduleName = "薪资配置-任务关联", businessType = BusinessType.OTHER, content = "查看关联详情")
    @GetMapping(value = "/{id}")
    public AjaxResult getInfo(@PathVariable("id") Long id)
    {
        return success(xmSalaryConfigTaskRelationService.selectXmSalaryConfigTaskRelationById(id));
    }

    /**
     * 新增薪资配置-任务关联（管理端）
     */
    @PreAuthorize("@ss.hasPermi('salaryrelation:add')")
    @XmLog(moduleName = "薪资配置-任务关联", businessType = BusinessType.INSERT, content = "新增关联")
    @PostMapping
    public AjaxResult add(@RequestBody XmSalaryConfigTaskRelation xmSalaryConfigTaskRelation)
    {
        return toAjax(xmSalaryConfigTaskRelationService.insertXmSalaryConfigTaskRelation(xmSalaryConfigTaskRelation));
    }

    /**
     * 修改薪资配置-任务关联（管理端）
     */
    @PreAuthorize("@ss.hasPermi('salaryrelation:edit')")
    @XmLog(moduleName = "薪资配置-任务关联", businessType = BusinessType.UPDATE, content = "修改关联")
    @PutMapping
    public AjaxResult edit(@RequestBody XmSalaryConfigTaskRelation xmSalaryConfigTaskRelation)
    {
        return toAjax(xmSalaryConfigTaskRelationService.updateXmSalaryConfigTaskRelation(xmSalaryConfigTaskRelation));
    }

    /**
     * 删除薪资配置-任务关联（管理端）
     */
    @PreAuthorize("@ss.hasPermi('salaryrelation:delete')")
    @XmLog(moduleName = "薪资配置-任务关联", businessType = BusinessType.DELETE, content = "删除关联")
    @DeleteMapping("/{ids}")
    public AjaxResult remove(@PathVariable Long[] ids)
    {
        return toAjax(xmSalaryConfigTaskRelationService.deleteXmSalaryConfigTaskRelationByIds(ids));
    }
}