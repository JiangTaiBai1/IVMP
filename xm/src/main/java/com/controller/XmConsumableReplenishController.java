package com.controller;

import java.util.Date;
import java.util.List;
import java.util.Map;

import com.common.*;
import com.domain.XmAttendanceRecord;
import com.domain.XmBoxHandoverScan;
import com.domain.XmConsumableReplenish;
import com.domain.XmSysUser;
import com.service.IXmAttendanceRecordService;
import com.service.IXmBoxHandoverScanService;
import com.service.IXmConsumableReplenishService;
import com.service.IXmSysUserService;
import com.utils.ExcelUtil;
import com.utils.SecurityUtils;
import com.utils.StringUtils;
import javax.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

/**
 * 耗材补货申请Controller
 *
 * @author HanderHuo
 * @date 2026-02-13
 */
@RestController
@RequestMapping("/xm/replenish")
public class XmConsumableReplenishController extends BaseController
{
    @Autowired
    private IXmConsumableReplenishService xmConsumableReplenishService;

    /**
     * 查询耗材补货申请列表（管理端）
     */
    @PreAuthorize("@ss.hasPermi('replenish:list')")
    @XmLog(moduleName = "耗材补货申请", businessType = BusinessType.OTHER, content = "查询补货申请列表")
    @GetMapping("/list")
    public TableDataInfo list(XmConsumableReplenish xmConsumableReplenish)
    {
        startPage();
        List<XmConsumableReplenish> list = xmConsumableReplenishService.selectXmConsumableReplenishList(xmConsumableReplenish);
        return getDataTable(list);
    }

    /**
     * 导出耗材补货申请列表（管理端）
     */
    @PreAuthorize("@ss.hasPermi('replenish:export')")
    @XmLog(moduleName = "耗材补货申请", businessType = BusinessType.EXPORT, content = "导出补货申请数据")
    @PostMapping("/export")
    public void export(HttpServletResponse response, XmConsumableReplenish xmConsumableReplenish)
    {
        List<XmConsumableReplenish> list = xmConsumableReplenishService.selectXmConsumableReplenishList(xmConsumableReplenish);
        ExcelUtil<XmConsumableReplenish> util = new ExcelUtil<XmConsumableReplenish>(XmConsumableReplenish.class);
        util.exportExcel((javax.servlet.http.HttpServletResponse) response, list, "耗材补货申请数据");
    }

    /**
     * 获取耗材补货申请详细信息（管理端）
     */
    @PreAuthorize("@ss.hasPermi('replenish:query')")
    @XmLog(moduleName = "耗材补货申请", businessType = BusinessType.OTHER, content = "查看补货申请详情")
    @GetMapping(value = "/{applyId}")
    public AjaxResult getInfo(@PathVariable("applyId") String applyId)
    {
        return success(xmConsumableReplenishService.selectXmConsumableReplenishByApplyId(applyId));
    }

    /**
     * 新增耗材补货申请（员工端/管理端均可）
     * 若允许员工提交申请，可仅用 isAuthenticated()，此处用权限控制以示例
     */
    @PreAuthorize("@ss.hasPermi('replenish:add')")
    @XmLog(moduleName = "耗材补货申请", businessType = BusinessType.INSERT, content = "新增补货申请")
    @PostMapping
    public AjaxResult add(@RequestBody XmConsumableReplenish xmConsumableReplenish)
    {
        return toAjax(xmConsumableReplenishService.insertXmConsumableReplenish(xmConsumableReplenish));
    }

    /**
     * 修改耗材补货申请（管理端）
     */
    @PreAuthorize("@ss.hasPermi('replenish:edit')")
    @XmLog(moduleName = "耗材补货申请", businessType = BusinessType.UPDATE, content = "修改补货申请")
    @PutMapping
    public AjaxResult edit(@RequestBody XmConsumableReplenish xmConsumableReplenish)
    {
        return toAjax(xmConsumableReplenishService.updateXmConsumableReplenish(xmConsumableReplenish));
    }

    /**
     * 删除耗材补货申请（管理端）
     */
    @PreAuthorize("@ss.hasPermi('replenish:delete')")
    @XmLog(moduleName = "耗材补货申请", businessType = BusinessType.DELETE, content = "删除补货申请")
    @DeleteMapping("/{applyIds}")
    public AjaxResult remove(@PathVariable String[] applyIds)
    {
        return toAjax(xmConsumableReplenishService.deleteXmConsumableReplenishByApplyIds(applyIds));
    }
}