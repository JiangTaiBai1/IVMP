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
 * 水果等级配置 Controller
 */
@RestController
@RequestMapping("/xm/sorting/grade")
public class XmFruitGradeConfigController extends BaseController
{
    @Autowired
    private IXmFruitGradeConfigService xmFruitGradeConfigService;

    /**
     * 查询水果等级配置列表（管理端）
     */
    @PreAuthorize("@ss.hasPermi('fruitgrade:list')")
    @XmLog(moduleName = "水果等级配置", businessType = BusinessType.OTHER, content = "查询等级配置列表")
    @GetMapping("/list")
    public TableDataInfo list(XmFruitGradeConfig xmFruitGradeConfig)
    {
        startPage();
        List<XmFruitGradeConfig> list = xmFruitGradeConfigService.selectXmFruitGradeConfigList(xmFruitGradeConfig);
        return getDataTable(list);
    }

    /**
     * 导出水果等级配置列表（管理端）
     */
    @PreAuthorize("@ss.hasPermi('fruitgrade:export')")
    @XmLog(moduleName = "水果等级配置", businessType = BusinessType.EXPORT, content = "导出等级配置数据")
    @PostMapping("/export")
    public void export(HttpServletResponse response, XmFruitGradeConfig xmFruitGradeConfig)
    {
        List<XmFruitGradeConfig> list = xmFruitGradeConfigService.selectXmFruitGradeConfigList(xmFruitGradeConfig);
        ExcelUtil<XmFruitGradeConfig> util = new ExcelUtil<XmFruitGradeConfig>(XmFruitGradeConfig.class);
        util.exportExcel((javax.servlet.http.HttpServletResponse) response, list, "水果等级配置数据");
    }

    /**
     * 获取水果等级配置详细信息（管理端）
     */
    @PreAuthorize("@ss.hasPermi('fruitgrade:query')")
    @XmLog(moduleName = "水果等级配置", businessType = BusinessType.OTHER, content = "查看等级配置详情")
    @GetMapping(value = "/{gradeId}")
    public AjaxResult getInfo(@PathVariable("gradeId") String gradeId)
    {
        return success(xmFruitGradeConfigService.selectXmFruitGradeConfigByGradeId(gradeId));
    }

    /**
     * 新增水果等级配置（管理端）
     */
    @PreAuthorize("@ss.hasPermi('fruitgrade:add')")
    @XmLog(moduleName = "水果等级配置", businessType = BusinessType.INSERT, content = "新增等级配置")
    @PostMapping
    public AjaxResult add(@RequestBody XmFruitGradeConfig xmFruitGradeConfig)
    {
        return toAjax(xmFruitGradeConfigService.insertXmFruitGradeConfig(xmFruitGradeConfig));
    }

    /**
     * 修改水果等级配置（管理端）
     */
    @PreAuthorize("@ss.hasPermi('fruitgrade:edit')")
    @XmLog(moduleName = "水果等级配置", businessType = BusinessType.UPDATE, content = "修改等级配置")
    @PutMapping
    public AjaxResult edit(@RequestBody XmFruitGradeConfig xmFruitGradeConfig)
    {
        return toAjax(xmFruitGradeConfigService.updateXmFruitGradeConfig(xmFruitGradeConfig));
    }

    /**
     * 删除水果等级配置（管理端）
     */
    @PreAuthorize("@ss.hasPermi('fruitgrade:delete')")
    @XmLog(moduleName = "水果等级配置", businessType = BusinessType.DELETE, content = "删除等级配置")
    @DeleteMapping("/{gradeIds}")
    public AjaxResult remove(@PathVariable String[] gradeIds)
    {
        return toAjax(xmFruitGradeConfigService.deleteXmFruitGradeConfigByGradeIds(gradeIds));
    }
}