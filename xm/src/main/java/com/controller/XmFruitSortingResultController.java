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
 * 分果结果 Controller（结果上报/维护）
 */
@RestController
@RequestMapping("/xm/sorting/result")
public class XmFruitSortingResultController extends BaseController
{
    @Autowired
    private IXmFruitSortingResultService xmFruitSortingResultService;

    @Autowired
    private IXmSysUserService xmSysUserService;

    /**
     * 查询分果结果列表（管理端）
     */
    @PreAuthorize("@ss.hasPermi('fruitresult:list')")
    @XmLog(moduleName = "分果结果", businessType = BusinessType.OTHER, content = "查询分果结果列表")
    @GetMapping("/list")
    public TableDataInfo list(XmFruitSortingResult xmFruitSortingResult)
    {
        startPage();
        List<XmFruitSortingResult> list = xmFruitSortingResultService.selectXmFruitSortingResultList(xmFruitSortingResult);
        return getDataTable(list);
    }

    /**
     * 导出分果结果列表（管理端）
     */
    @PreAuthorize("@ss.hasPermi('fruitresult:export')")
    @XmLog(moduleName = "分果结果", businessType = BusinessType.EXPORT, content = "导出分果结果数据")
    @PostMapping("/export")
    public void export(HttpServletResponse response, XmFruitSortingResult xmFruitSortingResult)
    {
        List<XmFruitSortingResult> list = xmFruitSortingResultService.selectXmFruitSortingResultList(xmFruitSortingResult);
        ExcelUtil<XmFruitSortingResult> util = new ExcelUtil<XmFruitSortingResult>(XmFruitSortingResult.class);
        util.exportExcel((javax.servlet.http.HttpServletResponse) response, list, "分果结果数据");
    }

    /**
     * 获取分果结果详细信息（管理端）
     */
    @PreAuthorize("@ss.hasPermi('fruitresult:query')")
    @XmLog(moduleName = "分果结果", businessType = BusinessType.OTHER, content = "查看分果结果详情")
    @GetMapping(value = "/{resultId}")
    public AjaxResult getInfo(@PathVariable("resultId") String resultId)
    {
        return success(xmFruitSortingResultService.selectXmFruitSortingResultByResultId(resultId));
    }

    /**
     * 新增分果结果（员工上报）
     */
    @PreAuthorize("isAuthenticated()")  // 允许登录员工上报，无需特定权限
    @XmLog(moduleName = "分果结果", businessType = BusinessType.INSERT, content = "新增分果结果")
    @PostMapping
    public AjaxResult add(@RequestBody XmFruitSortingResult xmFruitSortingResult)
    {
        if (StringUtils.isBlank(xmFruitSortingResult.getRecordUserId()))
        {
            String account = SecurityUtils.getUsername();
            XmSysUser xmUser = xmSysUserService.selectXmSysUserByAccount(account);
            if (xmUser == null || StringUtils.isBlank(xmUser.getUserId()))
            {
                return AjaxResult.error("当前登录账号未在 XM 员工表中登记，无法上报分果结果：account=" + account);
            }
            xmFruitSortingResult.setRecordUserId(xmUser.getUserId());
        }
        return toAjax(xmFruitSortingResultService.insertXmFruitSortingResult(xmFruitSortingResult));
    }

    /**
     * 修改分果结果（管理端）
     */
    @PreAuthorize("@ss.hasPermi('fruitresult:edit')")
    @XmLog(moduleName = "分果结果", businessType = BusinessType.UPDATE, content = "修改分果结果")
    @PutMapping
    public AjaxResult edit(@RequestBody XmFruitSortingResult xmFruitSortingResult)
    {
        return toAjax(xmFruitSortingResultService.updateXmFruitSortingResult(xmFruitSortingResult));
    }

    /**
     * 删除分果结果（管理端）
     */
    @PreAuthorize("@ss.hasPermi('fruitresult:delete')")
    @XmLog(moduleName = "分果结果", businessType = BusinessType.DELETE, content = "删除分果结果")
    @DeleteMapping("/{resultIds}")
    public AjaxResult remove(@PathVariable String[] resultIds)
    {
        return toAjax(xmFruitSortingResultService.deleteXmFruitSortingResultByResultIds(resultIds));
    }
}