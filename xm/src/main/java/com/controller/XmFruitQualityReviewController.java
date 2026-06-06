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
 * 分果质检复核 Controller
 */
@RestController
@RequestMapping("/xm/sorting/review")
public class XmFruitQualityReviewController extends BaseController
{
    @Autowired
    private IXmFruitQualityReviewService xmFruitQualityReviewService;

    @Autowired
    private IXmSysUserService xmSysUserService;

    /**
     * 查询质检复核列表（管理端）
     */
    @PreAuthorize("@ss.hasPermi('fruitreview:list')")
    @XmLog(moduleName = "分果质检复核", businessType = BusinessType.OTHER, content = "查询质检复核列表")
    @GetMapping("/list")
    public TableDataInfo list(XmFruitQualityReview xmFruitQualityReview)
    {
        startPage();
        List<XmFruitQualityReview> list = xmFruitQualityReviewService.selectXmFruitQualityReviewList(xmFruitQualityReview);
        return getDataTable(list);
    }

    /**
     * 导出质检复核列表（管理端）
     */
    @PreAuthorize("@ss.hasPermi('fruitreview:export')")
    @XmLog(moduleName = "分果质检复核", businessType = BusinessType.EXPORT, content = "导出质检复核数据")
    @PostMapping("/export")
    public void export(HttpServletResponse response, XmFruitQualityReview xmFruitQualityReview)
    {
        List<XmFruitQualityReview> list = xmFruitQualityReviewService.selectXmFruitQualityReviewList(xmFruitQualityReview);
        ExcelUtil<XmFruitQualityReview> util = new ExcelUtil<XmFruitQualityReview>(XmFruitQualityReview.class);
        util.exportExcel((javax.servlet.http.HttpServletResponse) response, list, "分果质检复核数据");
    }

    /**
     * 获取质检复核详细信息（管理端）
     */
    @PreAuthorize("@ss.hasPermi('fruitreview:query')")
    @XmLog(moduleName = "分果质检复核", businessType = BusinessType.OTHER, content = "查看质检复核详情")
    @GetMapping(value = "/{reviewId}")
    public AjaxResult getInfo(@PathVariable("reviewId") String reviewId)
    {
        return success(xmFruitQualityReviewService.selectXmFruitQualityReviewByReviewId(reviewId));
    }

    /**
     * 新增质检复核（员工上报）
     */
    @PreAuthorize("isAuthenticated()")  // 允许登录员工上报，无需特定权限
    @XmLog(moduleName = "分果质检复核", businessType = BusinessType.INSERT, content = "新增质检复核")
    @PostMapping
    public AjaxResult add(@RequestBody XmFruitQualityReview xmFruitQualityReview)
    {
        if (StringUtils.isBlank(xmFruitQualityReview.getReviewerUserId()))
        {
            String account = SecurityUtils.getUsername();
            XmSysUser xmUser = xmSysUserService.selectXmSysUserByAccount(account);
            if (xmUser == null || StringUtils.isBlank(xmUser.getUserId()))
            {
                return AjaxResult.error("当前登录账号未在 XM 员工表中登记，无法上报质检复核：account=" + account);
            }
            xmFruitQualityReview.setReviewerUserId(xmUser.getUserId());
        }
        return toAjax(xmFruitQualityReviewService.insertXmFruitQualityReview(xmFruitQualityReview));
    }

    /**
     * 修改质检复核（管理端）
     */
    @PreAuthorize("@ss.hasPermi('fruitreview:edit')")
    @XmLog(moduleName = "分果质检复核", businessType = BusinessType.UPDATE, content = "修改质检复核")
    @PutMapping
    public AjaxResult edit(@RequestBody XmFruitQualityReview xmFruitQualityReview)
    {
        return toAjax(xmFruitQualityReviewService.updateXmFruitQualityReview(xmFruitQualityReview));
    }

    /**
     * 删除质检复核（管理端）
     */
    @PreAuthorize("@ss.hasPermi('fruitreview:delete')")
    @XmLog(moduleName = "分果质检复核", businessType = BusinessType.DELETE, content = "删除质检复核")
    @DeleteMapping("/{reviewIds}")
    public AjaxResult remove(@PathVariable String[] reviewIds)
    {
        return toAjax(xmFruitQualityReviewService.deleteXmFruitQualityReviewByReviewIds(reviewIds));
    }
}