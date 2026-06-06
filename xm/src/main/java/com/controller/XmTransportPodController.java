package com.controller;

import java.time.LocalDate;
import java.time.ZoneId;
import java.util.Date;
import java.util.List;
import java.util.Map;

import com.common.*;
import com.domain.*;
import com.domain.vo.XmSysUserVo;
import com.service.IXmTransportPodService;
import io.swagger.annotations.Api;
import io.swagger.annotations.ApiOperation;
import com.service.IXmSysUserService;
import com.utils.ExcelUtil;
import com.utils.SecurityUtils;
import com.utils.StringUtils;
import javax.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import com.domain.vo.XmFinanceProfitLossVo;

import javax.validation.Valid;

/**
 * 回单（POD）Controller
 */
@RestController
@RequestMapping("/xm/transport/pod")
public class XmTransportPodController extends BaseController
{
    @Autowired
    private IXmTransportPodService xmTransportPodService;

    @Autowired
    private IXmSysUserService xmSysUserService;

    /**
     * 查询回单列表（管理端）
     */
    @PreAuthorize("@ss.hasPermi('transportpod:list')")
    @XmLog(moduleName = "运输回单", businessType = BusinessType.OTHER, content = "查询回单列表")
    @GetMapping("/list")
    public TableDataInfo list(XmTransportPod xmTransportPod)
    {
        startPage();
        List<XmTransportPod> list = xmTransportPodService.selectXmTransportPodList(xmTransportPod);
        return getDataTable(list);
    }

    /**
     * 导出回单列表（管理端）
     */
    @PreAuthorize("@ss.hasPermi('transportpod:export')")
    @XmLog(moduleName = "运输回单", businessType = BusinessType.EXPORT, content = "导出回单数据")
    @PostMapping("/export")
    public void export(HttpServletResponse response, XmTransportPod xmTransportPod)
    {
        List<XmTransportPod> list = xmTransportPodService.selectXmTransportPodList(xmTransportPod);
        ExcelUtil<XmTransportPod> util = new ExcelUtil<XmTransportPod>(XmTransportPod.class);
        util.exportExcel((javax.servlet.http.HttpServletResponse) response, list, "运输回单数据");
    }

    /**
     * 获取回单详细信息（管理端）
     */
    @PreAuthorize("@ss.hasPermi('transportpod:query')")
    @XmLog(moduleName = "运输回单", businessType = BusinessType.OTHER, content = "查看回单详情")
    @GetMapping(value = "/{podId}")
    public AjaxResult getInfo(@PathVariable("podId") String podId)
    {
        return success(xmTransportPodService.selectXmTransportPodByPodId(podId));
    }

    /**
     * 根据运输任务ID获取回单（管理端/员工端共用，按权限控制）
     */
    @PreAuthorize("@ss.hasPermi('transportpod:query')")
    @XmLog(moduleName = "运输回单", businessType = BusinessType.OTHER, content = "根据任务查询回单")
    @GetMapping(value = "/byTask/{transportTaskId}")
    public AjaxResult getByTask(@PathVariable("transportTaskId") String transportTaskId)
    {
        return success(xmTransportPodService.selectXmTransportPodByTransportTaskId(transportTaskId));
    }

    /**
     * 新增/更新回单（员工上报，幂等 upsert）
     */
    @PreAuthorize("isAuthenticated()")  // 允许登录员工提交回单
    @XmLog(moduleName = "运输回单", businessType = BusinessType.INSERT, content = "提交回单")
    @PostMapping
    public AjaxResult save(@RequestBody XmTransportPod xmTransportPod)
    {
        if (StringUtils.isBlank(xmTransportPod.getSubmitUserId()))
        {
            String account = SecurityUtils.getUsername();
            XmSysUser xmUser = xmSysUserService.selectXmSysUserByAccount(account);
            if (xmUser == null || StringUtils.isBlank(xmUser.getUserId()))
            {
                return AjaxResult.error("当前登录账号未在 XM 员工表中登记，无法提交回单：account=" + account);
            }
            xmTransportPod.setSubmitUserId(xmUser.getUserId());
        }
        if (xmTransportPod.getSubmitTime() == null)
        {
            xmTransportPod.setSubmitTime(new java.util.Date());
        }
        return toAjax(xmTransportPodService.saveXmTransportPod(xmTransportPod));
    }

    /**
     * 修改回单（管理端）
     */
    @PreAuthorize("@ss.hasPermi('transportpod:edit')")
    @XmLog(moduleName = "运输回单", businessType = BusinessType.UPDATE, content = "修改回单")
    @PutMapping
    public AjaxResult edit(@RequestBody XmTransportPod xmTransportPod)
    {
        return toAjax(xmTransportPodService.updateXmTransportPod(xmTransportPod));
    }

    /**
     * 删除回单（管理端）
     */
    @PreAuthorize("@ss.hasPermi('transportpod:delete')")
    @XmLog(moduleName = "运输回单", businessType = BusinessType.DELETE, content = "删除回单")
    @DeleteMapping("/{podIds}")
    public AjaxResult remove(@PathVariable String[] podIds)
    {
        return toAjax(xmTransportPodService.deleteXmTransportPodByPodIds(podIds));
    }
}