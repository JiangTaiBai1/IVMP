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
 * 薪资配置Controller
 *
 * @author HanderHuo
 * @date 2026-02-13
 */
@RestController
@RequestMapping("/xm/config")
public class XmSalaryConfigController extends BaseController
{
    @Autowired
    private IXmSalaryConfigService xmSalaryConfigService;

    /**
     * 查询薪资配置列表（管理端）
     */
    @PreAuthorize("@ss.hasPermi('salaryconfig:list')")
    @XmLog(moduleName = "薪资配置", businessType = BusinessType.OTHER, content = "查询薪资配置列表")
    @GetMapping("/list")
    public TableDataInfo list(XmSalaryConfig xmSalaryConfig)
    {
        startPage();
        List<XmSalaryConfig> list = xmSalaryConfigService.selectXmSalaryConfigList(xmSalaryConfig);
        return getDataTable(list);
    }

    /**
     * 导出薪资配置列表（管理端）
     */
    @PreAuthorize("@ss.hasPermi('salaryconfig:export')")
    @XmLog(moduleName = "薪资配置", businessType = BusinessType.EXPORT, content = "导出薪资配置数据")
    @PostMapping("/export")
    public void export(HttpServletResponse response, XmSalaryConfig xmSalaryConfig)
    {
        List<XmSalaryConfig> list = xmSalaryConfigService.selectXmSalaryConfigList(xmSalaryConfig);
        ExcelUtil<XmSalaryConfig> util = new ExcelUtil<XmSalaryConfig>(XmSalaryConfig.class);
        util.exportExcel((javax.servlet.http.HttpServletResponse) response, list, "薪资配置数据");
    }

    /**
     * 获取薪资配置详细信息（管理端）
     */
    @PreAuthorize("@ss.hasPermi('salaryconfig:query')")
    @XmLog(moduleName = "薪资配置", businessType = BusinessType.OTHER, content = "查看薪资配置详情")
    @GetMapping(value = "/{configId}")
    public AjaxResult getInfo(@PathVariable("configId") String configId)
    {
        return success(xmSalaryConfigService.selectXmSalaryConfigByConfigId(configId));
    }

    /**
     * 新增薪资配置（管理端）
     */
    @PreAuthorize("@ss.hasPermi('salaryconfig:add')")
    @XmLog(moduleName = "薪资配置", businessType = BusinessType.INSERT, content = "新增薪资配置")
    @PostMapping
    public AjaxResult add(@RequestBody XmSalaryConfig xmSalaryConfig)
    {
        return toAjax(xmSalaryConfigService.insertXmSalaryConfig(xmSalaryConfig));
    }

    /**
     * 修改薪资配置（管理端）
     */
    @PreAuthorize("@ss.hasPermi('salaryconfig:edit')")
    @XmLog(moduleName = "薪资配置", businessType = BusinessType.UPDATE, content = "修改薪资配置")
    @PutMapping
    public AjaxResult edit(@RequestBody XmSalaryConfig xmSalaryConfig)
    {
        return toAjax(xmSalaryConfigService.updateXmSalaryConfig(xmSalaryConfig));
    }

    /**
     * 删除薪资配置（管理端）
     */
    @PreAuthorize("@ss.hasPermi('salaryconfig:delete')")
    @XmLog(moduleName = "薪资配置", businessType = BusinessType.DELETE, content = "删除薪资配置")
    @DeleteMapping("/{configIds}")
    public AjaxResult remove(@PathVariable String[] configIds)
    {
        return toAjax(xmSalaryConfigService.deleteXmSalaryConfigByConfigIds(configIds));
    }
}